import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bell, BellOff, CheckCircle2, Info, AlertTriangle, Loader2, Mail } from "lucide-react";
import PushNotificationToggle from "@/components/PushNotificationToggle";

export default function Notifications() {
  const { t, language } = useI18n();
  const { data: notifications, isLoading, refetch } = trpc.notification.list.useQuery();
  const markRead = trpc.notification.markRead.useMutation({ onSuccess: () => refetch() });

  const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
    status_change: Info,
    sla_warning: AlertTriangle,
    payment_due: AlertTriangle,
    permit_expiry: AlertTriangle,
    system: Bell,
  };

  const colorMap: Record<string, string> = {
    status_change: "bg-blue-100 text-blue-600",
    sla_warning: "bg-amber-100 text-amber-600",
    payment_due: "bg-red-100 text-red-600",
    permit_expiry: "bg-orange-100 text-orange-600",
    system: "bg-gray-100 text-gray-600",
  };

  if (isLoading) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-green-600" /></div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t("notification.title")}</h1>
          <p className="text-sm text-gray-500 mt-1">
            {language === "th" ? "การแจ้งเตือนทั้งหมดของคุณ" : "All your notifications"}
          </p>
        </div>
        <PushNotificationToggle />
      </div>

      {!notifications?.length ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <BellOff className="h-12 w-12 text-gray-300 mb-4" />
            <h3 className="font-semibold text-gray-700">{t("common.noData")}</h3>
            <p className="text-sm text-gray-400">{language === "th" ? "ไม่มีการแจ้งเตือน" : "No notifications"}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {notifications.map((n: any) => {
            const Icon = iconMap[n.type] || Bell;
            const color = colorMap[n.type] || "bg-gray-100 text-gray-600";
            return (
              <Card key={n.id} className={`transition-all ${!n.isRead ? "border-l-4 border-l-green-500 bg-green-50/30" : ""}`}>
                <CardContent className="p-4 flex items-start gap-4">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${color}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm text-gray-900">
                      {language === "th" ? n.titleTh : n.titleEn}
                    </h4>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {language === "th" ? n.messageTh : n.messageEn}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(n.createdAt).toLocaleString(language === "th" ? "th-TH" : "en-US")}
                    </p>
                  </div>
                  {!n.isRead && (
                    <Button size="sm" variant="ghost" className="shrink-0 text-green-600" onClick={() => markRead.mutate({ id: n.id })}>
                      <CheckCircle2 className="h-4 w-4" />
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
