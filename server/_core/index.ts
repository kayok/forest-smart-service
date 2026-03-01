import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  // OAuth callback under /api/oauth/callback
  registerOAuthRoutes(app);

  // SSE endpoint for real-time dashboard events
  const { eventBus } = await import("../realtimeEvents");
  app.get("/api/events", (req, res) => {
    const clientId = `sse-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const userId = req.query.userId ? parseInt(req.query.userId as string) : undefined;
    eventBus.addClient(clientId, res, userId);
    req.on("close", () => eventBus.removeClient(clientId));
  });
  app.get("/api/events/recent", (_req, res) => {
    res.json(eventBus.getRecentEvents(20));
  });
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });

  // Start certificate renewal scheduler (daily checks)
  try {
    const { startCertificateRenewalScheduler } = await import("../certificateRenewalScheduler");
    startCertificateRenewalScheduler();
  } catch (e) {
    console.warn("[CertRenewal] Failed to start scheduler:", e);
  }

  // Start inspection reminder scheduler (every 6 hours)
  try {
    const { startInspectionReminderScheduler } = await import("../inspectionReminderScheduler");
    startInspectionReminderScheduler();
  } catch (e) {
    console.warn("[InspectionReminder] Failed to start scheduler:", e);
  }
}

startServer().catch(console.error);
