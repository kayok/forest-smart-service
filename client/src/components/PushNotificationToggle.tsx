import { Bell, BellOff, BellRing, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { usePushNotification } from "@/hooks/usePushNotification";
import { toast } from "sonner";

interface PushNotificationToggleProps {
  variant?: "button" | "compact";
}

export default function PushNotificationToggle({ variant = "button" }: PushNotificationToggleProps) {
  const { language } = useI18n();
  const isTh = language === "th";
  const { state, isSupported, isSubscribed, subscribe, unsubscribe } = usePushNotification();

  const handleToggle = async () => {
    if (isSubscribed) {
      const ok = await unsubscribe();
      if (ok) {
        toast.success(isTh ? "ปิดการแจ้งเตือนแล้ว" : "Notifications disabled");
      }
    } else {
      const ok = await subscribe();
      if (ok) {
        toast.success(isTh ? "เปิดการแจ้งเตือนแล้ว! คุณจะได้รับแจ้งเตือนเมื่อมีข้อความใหม่" : "Notifications enabled! You'll be notified of new messages");
      } else if (state === "denied") {
        toast.error(isTh ? "กรุณาอนุญาตการแจ้งเตือนในการตั้งค่าเบราว์เซอร์" : "Please allow notifications in browser settings");
      }
    }
  };

  if (!isSupported) return null;

  if (variant === "compact") {
    return (
      <Button
        variant="ghost"
        size="sm"
        className={`h-8 w-8 p-0 ${isSubscribed ? "text-green-600" : "text-muted-foreground"}`}
        onClick={handleToggle}
        disabled={state === "subscribing"}
        title={isSubscribed
          ? (isTh ? "ปิดการแจ้งเตือน" : "Disable notifications")
          : (isTh ? "เปิดการแจ้งเตือน" : "Enable notifications")
        }
      >
        {state === "subscribing" ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : isSubscribed ? (
          <BellRing className="h-4 w-4" />
        ) : state === "denied" ? (
          <BellOff className="h-4 w-4 text-red-400" />
        ) : (
          <Bell className="h-4 w-4" />
        )}
      </Button>
    );
  }

  return (
    <Button
      variant={isSubscribed ? "outline" : "default"}
      size="sm"
      className={`gap-2 ${isSubscribed ? "border-green-200 text-green-700 dark:border-green-800 dark:text-green-400" : "bg-green-600 hover:bg-green-700 text-white"}`}
      onClick={handleToggle}
      disabled={state === "subscribing"}
    >
      {state === "subscribing" ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : isSubscribed ? (
        <BellRing className="h-4 w-4" />
      ) : state === "denied" ? (
        <BellOff className="h-4 w-4" />
      ) : (
        <Bell className="h-4 w-4" />
      )}
      {state === "subscribing"
        ? (isTh ? "กำลังตั้งค่า..." : "Setting up...")
        : isSubscribed
        ? (isTh ? "แจ้งเตือนเปิดอยู่" : "Notifications On")
        : state === "denied"
        ? (isTh ? "ถูกบล็อก" : "Blocked")
        : (isTh ? "เปิดการแจ้งเตือน" : "Enable Notifications")
      }
    </Button>
  );
}
