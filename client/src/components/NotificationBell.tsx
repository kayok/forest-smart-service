import { useState, useEffect, useRef } from "react";
import { Bell, CheckCheck, FileText, CreditCard, Shield, AlertCircle, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";

const NOTIFICATION_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  status_change: FileText,
  payment: CreditCard,
  permit: Shield,
  system: AlertCircle,
};

function timeAgo(date: string | Date, lang: string): string {
  const now = new Date();
  const d = new Date(date);
  const diffMs = now.getTime() - d.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  if (lang === "th") {
    if (diffMin < 1) return "เมื่อสักครู่";
    if (diffMin < 60) return `${diffMin} นาทีที่แล้ว`;
    if (diffHr < 24) return `${diffHr} ชั่วโมงที่แล้ว`;
    if (diffDay < 7) return `${diffDay} วันที่แล้ว`;
    return d.toLocaleDateString("th-TH", { day: "numeric", month: "short" });
  }
  if (diffMin < 1) return "just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDay < 7) return `${diffDay}d ago`;
  return d.toLocaleDateString("en-US", { day: "numeric", month: "short" });
}

export function NotificationBell() {
  const { language } = useI18n();
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const isOfficer = user?.role && user.role !== "citizen";
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const isTh = language === "th";

  const { data: unreadCount = 0 } = trpc.notification.unreadCount.useQuery(undefined, {
    refetchInterval: 30000, // poll every 30s
  });
  const { data: notifications = [] } = trpc.notification.list.useQuery(undefined, {
    enabled: open,
  });
  const markRead = trpc.notification.markRead.useMutation();
  const markAllRead = trpc.notification.markAllRead.useMutation();
  const utils = trpc.useUtils();

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  const handleMarkAllRead = () => {
    markAllRead.mutate(undefined, {
      onSuccess: () => {
        utils.notification.unreadCount.invalidate();
        utils.notification.list.invalidate();
      },
    });
  };

  const handleNotificationClick = (notif: any) => {
    if (!notif.isRead) {
      markRead.mutate({ id: notif.id }, {
        onSuccess: () => {
          utils.notification.unreadCount.invalidate();
          utils.notification.list.invalidate();
        },
      });
    }
    setOpen(false);
    // Navigate to related page if applicable
    if (notif.relatedId) {
      setLocation(isOfficer ? `/officer/applications/${notif.relatedId}` : `/applications/${notif.relatedId}`);
    }
  };

  const recentNotifications = (notifications as any[]).slice(0, 8);

  return (
    <div ref={ref} className="relative">
      <Button
        variant="ghost"
        size="icon"
        className="relative"
        onClick={() => setOpen(!open)}
        aria-label={isTh ? "การแจ้งเตือน" : "Notifications"}
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 h-5 min-w-5 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </Button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-popover text-popover-foreground border border-border rounded-xl shadow-xl z-50 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/50">
            <h3 className="font-semibold text-sm">
              {isTh ? "การแจ้งเตือน" : "Notifications"}
              {unreadCount > 0 && (
                <span className="ml-2 text-xs bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 px-2 py-0.5 rounded-full">
                  {unreadCount} {isTh ? "ใหม่" : "new"}
                </span>
              )}
            </h3>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="text-xs text-primary hover:underline flex items-center gap-1"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                {isTh ? "อ่านทั้งหมด" : "Mark all read"}
              </button>
            )}
          </div>

          {/* Notification List */}
          <div className="max-h-80 overflow-y-auto">
            {recentNotifications.length === 0 ? (
              <div className="py-10 text-center text-sm text-muted-foreground">
                <Bell className="h-8 w-8 mx-auto mb-2 opacity-30" />
                {isTh ? "ไม่มีการแจ้งเตือน" : "No notifications"}
              </div>
            ) : (
              recentNotifications.map((notif: any) => {
                const Icon = NOTIFICATION_ICONS[notif.type] || AlertCircle;
                return (
                  <button
                    key={notif.id}
                    onClick={() => handleNotificationClick(notif)}
                    className={`w-full text-left px-4 py-3 flex items-start gap-3 hover:bg-muted/50 transition-colors border-b border-border/50 last:border-0 ${
                      !notif.isRead ? "bg-primary/5" : ""
                    }`}
                  >
                    <div className={`mt-0.5 h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${
                      !notif.isRead
                        ? "bg-primary/10 text-primary"
                        : "bg-muted text-muted-foreground"
                    }`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm line-clamp-2 ${!notif.isRead ? "font-medium" : "text-muted-foreground"}`}>
                        {notif.title}
                      </p>
                      {notif.message && (
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                          {notif.message}
                        </p>
                      )}
                      <p className="text-[10px] text-muted-foreground mt-1">
                        {timeAgo(notif.createdAt, language)}
                      </p>
                    </div>
                    {!notif.isRead && (
                      <div className="mt-2 h-2 w-2 rounded-full bg-primary shrink-0" />
                    )}
                  </button>
                );
              })
            )}
          </div>

          {/* Footer */}
          {recentNotifications.length > 0 && (
            <div className="border-t border-border">
              <button
                onClick={() => { setOpen(false); setLocation("/notifications"); }}
                className="w-full py-2.5 text-xs text-primary hover:bg-muted/50 transition-colors flex items-center justify-center gap-1 font-medium"
              >
                {isTh ? "ดูทั้งหมด" : "View all"}
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
