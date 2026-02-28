import { useEffect, useRef, useState, useCallback } from "react";
import { toast } from "sonner";
import { useI18n } from "@/lib/i18n";

export interface RealtimeEvent {
  type: string;
  data: Record<string, unknown>;
  timestamp: number;
}

interface UseRealtimeOptions {
  /** Enable/disable the SSE connection */
  enabled?: boolean;
  /** User ID for targeted events */
  userId?: number;
  /** Callback when any event is received */
  onEvent?: (event: RealtimeEvent) => void;
  /** Show toast notifications for events */
  showToasts?: boolean;
}

const STATUS_LABELS_TH: Record<string, string> = {
  draft: "ร่าง", submitted: "ยื่นแล้ว", under_review: "อยู่ระหว่างพิจารณา",
  additional_docs_required: "ต้องส่งเอกสารเพิ่ม", officer_approved: "เจ้าหน้าที่อนุมัติ",
  governor_review: "ผู้ว่าฯ พิจารณา", governor_approved: "ผู้ว่าฯ อนุมัติ",
  committee_review: "คณะกรรมการพิจารณา", committee_approved: "คณะกรรมการอนุมัติ",
  payment_pending: "รอชำระเงิน", payment_completed: "ชำระเงินแล้ว",
  permit_issued: "ออกใบอนุญาตแล้ว", rejected: "ปฏิเสธ",
};

const STATUS_LABELS_EN: Record<string, string> = {
  draft: "Draft", submitted: "Submitted", under_review: "Under Review",
  additional_docs_required: "Additional Docs Required", officer_approved: "Officer Approved",
  governor_review: "Governor Review", governor_approved: "Governor Approved",
  committee_review: "Committee Review", committee_approved: "Committee Approved",
  payment_pending: "Payment Pending", payment_completed: "Payment Completed",
  permit_issued: "Permit Issued", rejected: "Rejected",
};

export function useRealtimeUpdates(options: UseRealtimeOptions = {}) {
  const { enabled = true, userId, onEvent, showToasts = true } = options;
  const { language } = useI18n();
  const isTh = language === "th";
  const [isConnected, setIsConnected] = useState(false);
  const [lastEvent, setLastEvent] = useState<RealtimeEvent | null>(null);
  const [eventCount, setEventCount] = useState(0);
  const eventSourceRef = useRef<EventSource | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 5;

  const showEventToast = useCallback((event: RealtimeEvent) => {
    if (!showToasts) return;
    const d = event.data;
    switch (event.type) {
      case "application_status_changed": {
        const status = d.newStatus as string;
        const label = isTh ? STATUS_LABELS_TH[status] : STATUS_LABELS_EN[status];
        toast.info(
          isTh
            ? `📋 คำขอ ${d.applicationNumber} เปลี่ยนสถานะเป็น "${label || status}"`
            : `📋 Application ${d.applicationNumber} status changed to "${label || status}"`,
          { duration: 5000 }
        );
        break;
      }
      case "new_application":
        toast.info(
          isTh
            ? `📝 คำขอใหม่: ${d.applicationNumber} จาก ${d.applicantName}`
            : `📝 New application: ${d.applicationNumber} from ${d.applicantName}`,
          { duration: 5000 }
        );
        break;
      case "payment_received":
        toast.success(
          isTh
            ? `💰 ชำระเงินแล้ว: ${d.applicationNumber} จำนวน ${d.amount} บาท`
            : `💰 Payment received: ${d.applicationNumber} - ${d.amount} THB`,
          { duration: 5000 }
        );
        break;
      case "permit_issued":
        toast.success(
          isTh
            ? `🎉 ออกใบอนุญาต: ${d.permitNumber} สำหรับ ${d.holderName}`
            : `🎉 Permit issued: ${d.permitNumber} for ${d.holderName}`,
          { duration: 5000 }
        );
        break;
      case "renewal_requested":
        toast.info(
          isTh
            ? `🔄 คำขอต่ออายุ: ใบอนุญาต ${d.permitNumber}`
            : `🔄 Renewal requested: Permit ${d.permitNumber}`,
          { duration: 5000 }
        );
        break;
    }
  }, [isTh, showToasts]);

  const connect = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    const url = userId ? `/api/events?userId=${userId}` : "/api/events";
    const es = new EventSource(url);

    es.onopen = () => {
      setIsConnected(true);
      reconnectAttempts.current = 0;
    };

    es.onmessage = (e) => {
      try {
        const event: RealtimeEvent = JSON.parse(e.data);
        if (event.type === "heartbeat" || event.type === "connected") return;

        // Handle history batch
        if (event.type === "history") {
          return; // Skip history replay for toasts
        }

        setLastEvent(event);
        setEventCount((c) => c + 1);
        showEventToast(event);
        onEvent?.(event);
      } catch {
        // Ignore parse errors
      }
    };

    es.onerror = () => {
      setIsConnected(false);
      es.close();

      // Reconnect with exponential backoff
      if (reconnectAttempts.current < maxReconnectAttempts) {
        const delay = Math.min(1000 * Math.pow(2, reconnectAttempts.current), 30000);
        reconnectAttempts.current++;
        reconnectTimeoutRef.current = setTimeout(connect, delay);
      }
    };

    eventSourceRef.current = es;
  }, [userId, onEvent, showEventToast]);

  useEffect(() => {
    if (!enabled) return;
    connect();

    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, [enabled, connect]);

  return { isConnected, lastEvent, eventCount };
}
