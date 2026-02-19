import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { Clock, AlertTriangle, AlertCircle, CheckCircle, RefreshCw, Bell, Loader2 } from "lucide-react";
import { useState } from "react";

const SLA_COLORS = {
  normal: { bg: "bg-green-100", text: "text-green-700", border: "border-green-200" },
  warning: { bg: "bg-yellow-100", text: "text-yellow-700", border: "border-yellow-200" },
  critical: { bg: "bg-orange-100", text: "text-orange-700", border: "border-orange-200" },
  overdue: { bg: "bg-red-100", text: "text-red-700", border: "border-red-200" },
};

const SLA_ICONS = {
  normal: CheckCircle,
  warning: AlertTriangle,
  critical: AlertCircle,
  overdue: AlertCircle,
};

export default function SLAMonitor() {
  const { language } = useI18n();
  const [selectedLevel, setSelectedLevel] = useState<string>("all");

  const slaData = trpc.workflow.slaStatus.useQuery(undefined, { refetchInterval: 30000 });
  const escalateMutation = trpc.workflow.escalate.useMutation({
    onSuccess: (data) => {
      toast.success(
        language === "th"
          ? `ส่งแจ้งเตือนผู้บริหาร ${data.notified} รายการ`
          : `Sent ${data.notified} escalation notifications`
      );
    },
    onError: (e) => toast.error(e.message),
  });

  const items = slaData.data || [];
  const filtered = selectedLevel === "all" ? items : items.filter(i => i.slaLevel === selectedLevel);

  const counts = {
    normal: items.filter(i => i.slaLevel === "normal").length,
    warning: items.filter(i => i.slaLevel === "warning").length,
    critical: items.filter(i => i.slaLevel === "critical").length,
    overdue: items.filter(i => i.slaLevel === "overdue").length,
  };

  const handleEscalate = (ids: number[]) => {
    escalateMutation.mutate({ applicationIds: ids });
  };

  const handleEscalateAll = () => {
    const criticalAndOverdue = items
      .filter(i => i.slaLevel === "critical" || i.slaLevel === "overdue")
      .map(i => i.id);
    if (criticalAndOverdue.length === 0) {
      toast.info(language === "th" ? "ไม่มีคำขอที่ต้อง escalate" : "No applications to escalate");
      return;
    }
    handleEscalate(criticalAndOverdue);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Clock className="h-6 w-6 text-blue-500" />
            {language === "th" ? "ติดตาม SLA" : "SLA Monitor"}
          </h1>
          <p className="text-muted-foreground mt-1">
            {language === "th"
              ? "ติดตามสถานะ SLA ของคำขอทั้งหมด แจ้งเตือนผู้บริหารเมื่อใกล้ครบกำหนด"
              : "Monitor SLA status for all applications, escalate when approaching deadline"}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => slaData.refetch()}>
            <RefreshCw className="h-4 w-4 mr-1" />
            {language === "th" ? "รีเฟรช" : "Refresh"}
          </Button>
          <Button
            onClick={handleEscalateAll}
            disabled={escalateMutation.isPending || (counts.critical + counts.overdue) === 0}
            variant="destructive"
          >
            {escalateMutation.isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Bell className="h-4 w-4 mr-1" />}
            {language === "th" ? "Escalate ทั้งหมด" : "Escalate All Critical"}
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {(["normal", "warning", "critical", "overdue"] as const).map((level) => {
          const Icon = SLA_ICONS[level];
          const colors = SLA_COLORS[level];
          const labels = {
            normal: { th: "ปกติ", en: "Normal" },
            warning: { th: "เตือน (75%+)", en: "Warning (75%+)" },
            critical: { th: "วิกฤต (90%+)", en: "Critical (90%+)" },
            overdue: { th: "เกินกำหนด", en: "Overdue" },
          };
          return (
            <Card
              key={level}
              className={`cursor-pointer transition-all ${selectedLevel === level ? "ring-2 ring-primary" : ""}`}
              onClick={() => setSelectedLevel(selectedLevel === level ? "all" : level)}
            >
              <CardContent className="pt-4 pb-3">
                <div className="flex items-center gap-2">
                  <div className={`p-1.5 rounded-lg ${colors.bg}`}>
                    <Icon className={`h-4 w-4 ${colors.text}`} />
                  </div>
                  <div>
                    <p className="text-xl font-bold">{counts[level]}</p>
                    <p className="text-xs text-muted-foreground">{labels[level][language]}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Application List */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            {language === "th" ? "รายการคำขอ" : "Applications"}
            {selectedLevel !== "all" && (
              <Badge variant="outline" className="ml-2">
                {selectedLevel === "normal" ? (language === "th" ? "ปกติ" : "Normal") :
                 selectedLevel === "warning" ? (language === "th" ? "เตือน" : "Warning") :
                 selectedLevel === "critical" ? (language === "th" ? "วิกฤต" : "Critical") :
                 (language === "th" ? "เกินกำหนด" : "Overdue")}
              </Badge>
            )}
          </CardTitle>
          <CardDescription>
            {language === "th"
              ? `แสดง ${filtered.length} จาก ${items.length} รายการ`
              : `Showing ${filtered.length} of ${items.length} items`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {slaData.isLoading ? (
            <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Clock className="h-10 w-10 mx-auto mb-2 opacity-30" />
              <p>{language === "th" ? "ไม่มีคำขอที่มี SLA" : "No applications with SLA deadlines"}</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {filtered.map((app) => {
                const colors = SLA_COLORS[app.slaLevel as keyof typeof SLA_COLORS] || SLA_COLORS.normal;
                const Icon = SLA_ICONS[app.slaLevel as keyof typeof SLA_ICONS] || CheckCircle;
                return (
                  <div key={app.id} className={`p-4 rounded-lg border ${colors.border} ${colors.bg}/30`}>
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <Icon className={`h-4 w-4 ${colors.text} flex-shrink-0`} />
                          <span className="font-medium text-sm">{app.applicationNumber}</span>
                          <Badge variant="outline" className="text-xs">{app.status}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">{app.applicantName || "-"}</p>
                        <div className="flex items-center gap-4 mt-2">
                          <div className="flex-1 max-w-xs">
                            <Progress
                              value={Math.min(app.percentUsed, 100)}
                              className="h-2"
                            />
                          </div>
                          <span className={`text-xs font-medium ${colors.text}`}>
                            {app.percentUsed}%
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {app.daysRemaining > 0
                              ? (language === "th" ? `เหลือ ${app.daysRemaining} วัน` : `${app.daysRemaining} days left`)
                              : (language === "th" ? `เกิน ${Math.abs(app.daysRemaining)} วัน` : `${Math.abs(app.daysRemaining)} days overdue`)}
                          </span>
                        </div>
                        {app.slaDeadline && (
                          <p className="text-xs text-muted-foreground mt-1">
                            {language === "th" ? "กำหนด: " : "Deadline: "}
                            {new Date(app.slaDeadline).toLocaleDateString(language === "th" ? "th-TH" : "en-US", { dateStyle: "medium" })}
                          </p>
                        )}
                      </div>
                      {(app.slaLevel === "critical" || app.slaLevel === "overdue") && (
                        <Button
                          size="sm"
                          variant="outline"
                          className={`${colors.text} ${colors.border}`}
                          onClick={() => handleEscalate([app.id])}
                          disabled={escalateMutation.isPending}
                        >
                          <Bell className="h-3 w-3 mr-1" />
                          Escalate
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
