import { useState, useEffect, useCallback } from "react";
import { trpc } from "@/lib/trpc";

type PushState = "idle" | "subscribing" | "subscribed" | "denied" | "unsupported" | "error";

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function usePushNotification() {
  const [state, setState] = useState<PushState>("idle");
  const [error, setError] = useState<string | null>(null);

  const { data: vapidData } = trpc.push.vapidPublicKey.useQuery();
  const { data: statusData, refetch: refetchStatus } = trpc.push.status.useQuery(undefined, {
    retry: false,
  });
  const subscribeMutation = trpc.push.subscribe.useMutation();
  const unsubscribeMutation = trpc.push.unsubscribe.useMutation();

  // Check browser support
  const isSupported = typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window;

  // Check current permission and subscription state
  useEffect(() => {
    if (!isSupported) {
      setState("unsupported");
      return;
    }

    if (Notification.permission === "denied") {
      setState("denied");
      return;
    }

    if (statusData?.isSubscribed) {
      setState("subscribed");
    } else {
      setState("idle");
    }
  }, [isSupported, statusData]);

  // Register service worker
  const registerSW = useCallback(async () => {
    if (!isSupported) return null;
    try {
      const registration = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;
      return registration;
    } catch (err) {
      console.error("[Push] SW registration failed:", err);
      return null;
    }
  }, [isSupported]);

  // Subscribe to push notifications
  const subscribe = useCallback(async () => {
    if (!isSupported || !vapidData?.key) {
      setError("Push notifications not supported or VAPID key missing");
      setState("error");
      return false;
    }

    setState("subscribing");
    setError(null);

    try {
      // Request notification permission
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setState("denied");
        setError("Notification permission denied");
        return false;
      }

      // Register service worker
      const registration = await registerSW();
      if (!registration) {
        setState("error");
        setError("Service worker registration failed");
        return false;
      }

      // Subscribe to push
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidData.key) as BufferSource,
      });

      const subJson = subscription.toJSON();
      if (!subJson.endpoint || !subJson.keys?.p256dh || !subJson.keys?.auth) {
        setState("error");
        setError("Invalid push subscription");
        return false;
      }

      // Save to server
      await subscribeMutation.mutateAsync({
        endpoint: subJson.endpoint,
        keys: {
          p256dh: subJson.keys.p256dh,
          auth: subJson.keys.auth,
        },
      });

      setState("subscribed");
      await refetchStatus();
      return true;
    } catch (err: any) {
      console.error("[Push] Subscribe failed:", err);
      setState("error");
      setError(err.message || "Failed to subscribe");
      return false;
    }
  }, [isSupported, vapidData, registerSW, subscribeMutation, refetchStatus]);

  // Unsubscribe from push notifications
  const unsubscribe = useCallback(async () => {
    if (!isSupported) return false;

    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();

      if (subscription) {
        // Unsubscribe from browser
        await subscription.unsubscribe();

        // Remove from server
        await unsubscribeMutation.mutateAsync({
          endpoint: subscription.endpoint,
        });
      }

      setState("idle");
      await refetchStatus();
      return true;
    } catch (err: any) {
      console.error("[Push] Unsubscribe failed:", err);
      setError(err.message || "Failed to unsubscribe");
      return false;
    }
  }, [isSupported, unsubscribeMutation, refetchStatus]);

  return {
    state,
    error,
    isSupported,
    isSubscribed: state === "subscribed",
    subscribe,
    unsubscribe,
    activeSubscriptions: statusData?.activeSubscriptions ?? 0,
  };
}
