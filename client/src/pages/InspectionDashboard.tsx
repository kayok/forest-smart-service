import { useMemo, useState } from "react";
import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  MapPin, CheckCircle2, XCircle, AlertTriangle, Clock,
  BarChart3, TrendingUp, Calendar, Building2, Download, FileSpreadsheet,
  Bell, Loader2,
} from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  scheduled: "#3b82f6",
  confirmed: "#6366f1",
  in_progress: "#eab308",
  completed: "#22c55e",
  cancelled: "#ef4444",
  rescheduled: "#f97316",
};

const RESULT_COLORS: Record<string, string> = {
  passed: "#22c55e",
  failed: "#ef4444",
  conditional: "#f59e0b",
  pending: "#9ca3af",
};

const STATUS_LABELS: Record<string, { th: string; en: string }> = {
  scheduled: { th: "นัดหมายแล้ว", en: "Scheduled" },
  confirmed: { th: "ยืนยันแล้ว", en: "Confirmed" },
  in_progress: { th: "กำลังดำเนินการ", en: "In Progress" },
  completed: { th: "เสร็จสิ้น", en: "Completed" },
  cancelled: { th: "ยกเลิก", en: "Cancelled" },
  rescheduled: { th: "เลื่อนนัด", en: "Rescheduled" },
};

const RESULT_LABELS: Record<string, { th: string; en: string }> = {
  passed: { th: "ผ่าน", en: "Passed" },
  failed: { th: "ไม่ผ่าน", en: "Failed" },
  conditional: { th: "มีเงื่อนไข", en: "Conditional" },
  pending: { th: "รอผล", en: "Pending" },
};

export default function InspectionDashboard() {
  const { language } = useI18n();
  const isTh = language === "th";

  const [exportFormat, setExportFormat] = useState<"csv" | "json">("csv");
  const [exportStatus, setExportStatus] = useState<string>("all");
  const [exportResult, setExportResult] = useState<string>("all");
  const [exportStartDate, setExportStartDate] = useState("");
  const [exportEndDate, setExportEndDate] = useState("");

  const { data: stats, isLoading } = trpc.inspection.stats.useQuery();

  const exportQuery = trpc.inspection.export.useQuery({
    format: exportFormat,
    status: exportStatus !== "all" ? exportStatus : undefined,
    result: exportResult !== "all" ? exportResult : undefined,
    startDate: exportStartDate ? new Date(exportStartDate) : undefined,
    endDate: exportEndDate ? new Date(exportEndDate) : undefined,
  }, { enabled: false });

  const reminderMutation = trpc.inspection.sendReminders.useMutation({
    onSuccess: (data) => {
      toast.success(isTh ? `ส่งแจ้งเตือนสำเร็จ ${data.sent} รายการ` : `Sent ${data.sent} reminders successfully`);
    },
    onError: (err) => toast.error(isTh ? "เกิดข้อผิดพลาด" : "Error", { description: err.message }),
  });

  const handleExport = async () => {
    try {
      const result = await exportQuery.refetch();
      if (result.data) {
        const blob = new Blob([result.data.data], {
          type: result.data.format === "csv" ? "text/csv;charset=utf-8;" : "application/json",
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `inspection-report-${new Date().toISOString().slice(0,10)}.${result.data.format}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        toast.success(isTh ? `ส่งออก ${result.data.count} รายการสำเร็จ` : `Exported ${result.data.count} records`);
      }
    } catch (err: any) {
      toast.error(isTh ? "เกิดข้อผิดพลาดในการส่งออก" : "Export failed", { description: err.message });
    }
  };

  const totalCompleted = useMemo(() => {
    if (!stats) return 0;
    return stats.byStatus.find(s => s.status === "completed")?.count || 0;
  }, [stats]);

  const totalActive = useMemo(() => {
    if (!stats) return 0;
    return stats.byStatus
      .filter(s => ["scheduled", "confirmed", "in_progress"].includes(s.status))
      .reduce((sum, s) => sum + s.count, 0);
  }, [stats]);

  const passRate = useMemo(() => {
    if (!stats || stats.byResult.length === 0) return 0;
    const totalResults = stats.byResult.reduce((sum, r) => sum + r.count, 0);
    const passed = stats.byResult.find(r => r.result === "passed")?.count || 0;
    return totalResults > 0 ? Math.round((passed / totalResults) * 100) : 0;
  }, [stats]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-64 bg-muted animate-pulse rounded" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <div key={i} className="h-28 bg-muted animate-pulse rounded-lg" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[1,2,3,4].map(i => <div key={i} className="h-64 bg-muted animate-pulse rounded-lg" />)}
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-16 text-muted-foreground">
        <BarChart3 className="h-12 w-12 mx-auto mb-3 opacity-30" />
        <p>{isTh ? "ไม่สามารถโหลดข้อมูลได้" : "Unable to load data"}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-green-600" />
            {isTh ? "สรุปผลการตรวจพื้นที่" : "Inspection Results Dashboard"}
          </h1>
          <p className="text-muted-foreground mt-1">
            {isTh ? "ภาพรวมสถิติการตรวจพื้นที่ แยกตามสถานะ ผลการตรวจ จังหวัด และช่วงเวลา" : "Overview of inspection statistics by status, result, province, and time period"}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="gap-2" onClick={() => reminderMutation.mutate()} disabled={reminderMutation.isPending}>
            {reminderMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Bell className="h-4 w-4" />}
            {isTh ? "ส่งแจ้งเตือน" : "Send Reminders"}
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center">
                <MapPin className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.total}</p>
                <p className="text-xs text-muted-foreground">{isTh ? "ทั้งหมด" : "Total"}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center">
                <Clock className="h-6 w-6 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <p className="text-2xl font-bold">{totalActive}</p>
                <p className="text-xs text-muted-foreground">{isTh ? "กำลังดำเนินการ" : "Active"}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-green-100 dark:bg-green-900/40 flex items-center justify-center">
                <CheckCircle2 className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-2xl font-bold">{totalCompleted}</p>
                <p className="text-xs text-muted-foreground">{isTh ? "เสร็จสิ้น" : "Completed"}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <p className="text-2xl font-bold">{passRate}%</p>
                <p className="text-xs text-muted-foreground">{isTh ? "อัตราผ่าน" : "Pass Rate"}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Calendar className="h-4 w-4 text-blue-600" />
              {isTh ? "สถานะการตรวจ" : "Inspection Status"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {stats.byStatus.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">{isTh ? "ยังไม่มีข้อมูล" : "No data yet"}</p>
            ) : (
              <div className="space-y-3">
                {stats.byStatus.map((item) => {
                  const pct = stats.total > 0 ? Math.round((item.count / stats.total) * 100) : 0;
                  const label = STATUS_LABELS[item.status];
                  return (
                    <div key={item.status} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: STATUS_COLORS[item.status] || "#6b7280" }} />
                          <span>{isTh ? label?.th : label?.en || item.status}</span>
                        </div>
                        <span className="font-medium">{item.count} <span className="text-muted-foreground text-xs">({pct}%)</span></span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: STATUS_COLORS[item.status] || "#6b7280" }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Result Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              {isTh ? "ผลการตรวจ" : "Inspection Results"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {stats.byResult.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">{isTh ? "ยังไม่มีผลการตรวจ" : "No results yet"}</p>
            ) : (
              <div className="space-y-4">
                {/* Donut-style visual */}
                <div className="flex items-center justify-center gap-8 py-4">
                  <div className="relative">
                    <svg viewBox="0 0 120 120" className="w-32 h-32">
                      {(() => {
                        const total = stats.byResult.reduce((s, r) => s + r.count, 0);
                        let cumulative = 0;
                        return stats.byResult.map((item, idx) => {
                          const pct = total > 0 ? item.count / total : 0;
                          const startAngle = cumulative * 360;
                          cumulative += pct;
                          const endAngle = cumulative * 360;
                          const startRad = ((startAngle - 90) * Math.PI) / 180;
                          const endRad = ((endAngle - 90) * Math.PI) / 180;
                          const largeArc = pct > 0.5 ? 1 : 0;
                          const x1 = 60 + 45 * Math.cos(startRad);
                          const y1 = 60 + 45 * Math.sin(startRad);
                          const x2 = 60 + 45 * Math.cos(endRad);
                          const y2 = 60 + 45 * Math.sin(endRad);
                          return (
                            <path key={idx}
                              d={`M 60 60 L ${x1} ${y1} A 45 45 0 ${largeArc} 1 ${x2} ${y2} Z`}
                              fill={RESULT_COLORS[item.result || "pending"] || "#9ca3af"}
                              stroke="white" strokeWidth="2"
                            />
                          );
                        });
                      })()}
                      <circle cx="60" cy="60" r="25" fill="var(--card)" />
                      <text x="60" y="56" textAnchor="middle" className="text-lg font-bold fill-foreground" fontSize="18">{passRate}%</text>
                      <text x="60" y="72" textAnchor="middle" className="fill-muted-foreground" fontSize="10">{isTh ? "ผ่าน" : "Pass"}</text>
                    </svg>
                  </div>
                  <div className="space-y-2">
                    {stats.byResult.map((item) => {
                      const label = RESULT_LABELS[item.result || "pending"];
                      return (
                        <div key={item.result} className="flex items-center gap-2 text-sm">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: RESULT_COLORS[item.result || "pending"] || "#9ca3af" }} />
                          <span>{isTh ? label?.th : label?.en || item.result}</span>
                          <span className="font-medium ml-auto">{item.count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Province Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Building2 className="h-4 w-4 text-purple-600" />
              {isTh ? "แยกตามจังหวัด" : "By Province"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {stats.byProvince.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">{isTh ? "ยังไม่มีข้อมูล" : "No data yet"}</p>
            ) : (
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                {stats.byProvince.sort((a, b) => b.count - a.count).map((item) => (
                  <div key={item.province} className="p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-sm">{item.province}</span>
                      <Badge variant="secondary">{item.count}</Badge>
                    </div>
                    <div className="flex gap-2">
                      {item.passed > 0 && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                          {isTh ? "ผ่าน" : "Pass"} {item.passed}
                        </span>
                      )}
                      {item.failed > 0 && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                          {isTh ? "ไม่ผ่าน" : "Fail"} {item.failed}
                        </span>
                      )}
                      {item.conditional > 0 && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200">
                          {isTh ? "เงื่อนไข" : "Cond."} {item.conditional}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Monthly Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-indigo-600" />
              {isTh ? "แนวโน้มรายเดือน" : "Monthly Trend"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {stats.monthlyTrend.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">{isTh ? "ยังไม่มีข้อมูล" : "No data yet"}</p>
            ) : (
              <div className="space-y-2">
                {/* Simple bar chart */}
                <div className="flex items-end gap-1 h-[180px]">
                  {stats.monthlyTrend.slice(-12).map((item) => {
                    const maxCount = Math.max(...stats.monthlyTrend.map(t => t.count), 1);
                    const height = Math.max((item.count / maxCount) * 160, 4);
                    const completedHeight = Math.max((item.completed / maxCount) * 160, 0);
                    return (
                      <div key={item.month} className="flex-1 flex flex-col items-center justify-end gap-0.5 group">
                        <span className="text-[10px] text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                          {item.count}
                        </span>
                        <div className="w-full relative" style={{ height: `${height}px` }}>
                          <div className="absolute bottom-0 left-0 right-0 bg-blue-200 dark:bg-blue-800 rounded-t" style={{ height: `${height}px` }} />
                          <div className="absolute bottom-0 left-0 right-0 bg-green-500 dark:bg-green-600 rounded-t" style={{ height: `${completedHeight}px` }} />
                        </div>
                        <span className="text-[9px] text-muted-foreground mt-1 rotate-[-45deg] origin-top-left whitespace-nowrap">
                          {item.month?.slice(5) || ""}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center gap-4 justify-center text-xs text-muted-foreground pt-2 border-t">
                  <div className="flex items-center gap-1">
                    <div className="w-3 h-3 rounded bg-blue-200 dark:bg-blue-800" />
                    <span>{isTh ? "ทั้งหมด" : "Total"}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-3 h-3 rounded bg-green-500 dark:bg-green-600" />
                    <span>{isTh ? "เสร็จสิ้น" : "Completed"}</span>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Export Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Download className="h-4 w-4 text-blue-600" />
            {isTh ? "ส่งออกรายงาน" : "Export Report"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-4">
            <div>
              <Label className="text-xs text-muted-foreground">{isTh ? "รูปแบบ" : "Format"}</Label>
              <Select value={exportFormat} onValueChange={(v: any) => setExportFormat(v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="csv">CSV</SelectItem>
                  <SelectItem value="json">JSON</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">{isTh ? "สถานะ" : "Status"}</Label>
              <Select value={exportStatus} onValueChange={setExportStatus}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{isTh ? "ทั้งหมด" : "All"}</SelectItem>
                  {Object.entries(STATUS_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>{isTh ? label.th : label.en}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">{isTh ? "ผลการตรวจ" : "Result"}</Label>
              <Select value={exportResult} onValueChange={setExportResult}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{isTh ? "ทั้งหมด" : "All"}</SelectItem>
                  {Object.entries(RESULT_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>{isTh ? label.th : label.en}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">{isTh ? "ตั้งแต่" : "From"}</Label>
              <Input type="date" value={exportStartDate} onChange={e => setExportStartDate(e.target.value)} />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">{isTh ? "ถึง" : "To"}</Label>
              <Input type="date" value={exportEndDate} onChange={e => setExportEndDate(e.target.value)} />
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleExport} className="gap-2" disabled={exportQuery.isFetching}>
              {exportQuery.isFetching ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileSpreadsheet className="h-4 w-4" />}
              {isTh ? `ดาวน์โหลด ${exportFormat.toUpperCase()}` : `Download ${exportFormat.toUpperCase()}`}
            </Button>
            {(exportStartDate || exportEndDate || exportStatus !== "all" || exportResult !== "all") && (
              <Button variant="ghost" size="sm" onClick={() => {
                setExportStatus("all"); setExportResult("all");
                setExportStartDate(""); setExportEndDate("");
              }}>
                {isTh ? "ล้างตัวกรอง" : "Clear Filters"}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
