/**
 * Real-time Event Bus for SSE (Server-Sent Events)
 * Manages client connections and broadcasts dashboard events
 */
import type { Response } from "express";

interface SSEClient {
  id: string;
  res: Response;
  userId?: number;
}

type EventType =
  | "application_status_changed"
  | "new_application"
  | "payment_received"
  | "permit_issued"
  | "document_uploaded"
  | "renewal_requested"
  | "dashboard_refresh"
  | "heartbeat";

interface DashboardEvent {
  type: EventType;
  data: Record<string, unknown>;
  timestamp: number;
}

class RealtimeEventBus {
  private clients: Map<string, SSEClient> = new Map();
  private eventHistory: DashboardEvent[] = [];
  private maxHistory = 50;
  private heartbeatInterval: ReturnType<typeof setInterval> | null = null;

  constructor() {
    // Send heartbeat every 30 seconds to keep connections alive
    this.heartbeatInterval = setInterval(() => {
      this.broadcast({ type: "heartbeat", data: { time: Date.now() }, timestamp: Date.now() });
    }, 30000);
  }

  addClient(id: string, res: Response, userId?: number): void {
    // Set SSE headers
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    });

    // Send initial connection event
    res.write(`data: ${JSON.stringify({ type: "connected", clientId: id, timestamp: Date.now() })}\n\n`);

    // Send recent event history
    const recentEvents = this.eventHistory.slice(-10);
    if (recentEvents.length > 0) {
      res.write(`data: ${JSON.stringify({ type: "history", events: recentEvents, timestamp: Date.now() })}\n\n`);
    }

    this.clients.set(id, { id, res, userId });

    // Remove client on disconnect
    res.on("close", () => {
      this.clients.delete(id);
    });
  }

  removeClient(id: string): void {
    this.clients.delete(id);
  }

  broadcast(event: DashboardEvent): void {
    // Store in history (skip heartbeats)
    if (event.type !== "heartbeat") {
      this.eventHistory.push(event);
      if (this.eventHistory.length > this.maxHistory) {
        this.eventHistory = this.eventHistory.slice(-this.maxHistory);
      }
    }

    const payload = `data: ${JSON.stringify(event)}\n\n`;
    const deadClients: string[] = [];

    this.clients.forEach((client) => {
      try {
        client.res.write(payload);
      } catch {
        deadClients.push(client.id);
      }
    });

    // Clean up dead connections
    deadClients.forEach((id) => this.clients.delete(id));
  }

  /** Send event to a specific user */
  sendToUser(userId: number, event: DashboardEvent): void {
    const payload = `data: ${JSON.stringify(event)}\n\n`;
    this.clients.forEach((client) => {
      if (client.userId === userId) {
        try {
          client.res.write(payload);
        } catch {
          this.clients.delete(client.id);
        }
      }
    });
  }

  getClientCount(): number {
    return this.clients.size;
  }

  getRecentEvents(count = 10): DashboardEvent[] {
    return this.eventHistory.slice(-count);
  }

  destroy(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
    }
    this.clients.forEach((client) => {
      try { client.res.end(); } catch { /* ignore */ }
    });
    this.clients.clear();
  }
}

// Singleton instance
export const eventBus = new RealtimeEventBus();

// ─── Helper functions for emitting events ───

export function emitApplicationStatusChanged(data: {
  applicationId: number;
  applicationNumber: string;
  newStatus: string;
  oldStatus?: string;
  updatedBy?: string;
}) {
  eventBus.broadcast({
    type: "application_status_changed",
    data,
    timestamp: Date.now(),
  });
}

export function emitNewApplication(data: {
  applicationId: number;
  applicationNumber: string;
  serviceType: string;
  applicantName: string;
}) {
  eventBus.broadcast({
    type: "new_application",
    data,
    timestamp: Date.now(),
  });
}

export function emitPaymentReceived(data: {
  applicationId: number;
  applicationNumber: string;
  amount: number;
  paymentNumber: string;
}) {
  eventBus.broadcast({
    type: "payment_received",
    data,
    timestamp: Date.now(),
  });
}

export function emitPermitIssued(data: {
  permitId: number;
  permitNumber: string;
  applicationNumber: string;
  holderName: string;
}) {
  eventBus.broadcast({
    type: "permit_issued",
    data,
    timestamp: Date.now(),
  });
}

export function emitDocumentUploaded(data: {
  applicationId: number;
  applicationNumber: string;
  documentType: string;
}) {
  eventBus.broadcast({
    type: "document_uploaded",
    data,
    timestamp: Date.now(),
  });
}

export function emitRenewalRequested(data: {
  renewalId: number;
  permitNumber: string;
  requestedBy?: string;
  status?: string;
}) {
  eventBus.broadcast({
    type: "renewal_requested",
    data,
    timestamp: Date.now(),
  });
}

export function emitDashboardRefresh() {
  eventBus.broadcast({
    type: "dashboard_refresh",
    data: {},
    timestamp: Date.now(),
  });
}
