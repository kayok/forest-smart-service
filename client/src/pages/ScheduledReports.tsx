import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  CalendarClock, FileText, TrendingUp, TrendingDown, DollarSign,
  ClipboardList, MapPin, Download, RefreshCw, BarChart3,
} from "lucide-react";
import { toast } from "sonner";

function formatNum(n: number | string | undefined | null) {
  const num = Number(n) || 0;
  return num.toLocaleString();
}

function formatCurrency(n: number | string | undefined | null) {
  const num = Number(n) || 0;
  return `฿${num.toLocaleString("th-TH", { minimumFractionDigits: 0 })}`;
}

export default function ScheduledReports() {
  const { language } = useI18n();
  const isTh = language === "th";

  const { data, isLoading, refetch } = trpc.scheduledReport.getData.useQuery();
  const generateMutation = trpc.scheduledReport.generate.useMutation({
    onSuccess: (result) => {
      toast.success(
        isTh
          ? `สร้างรายงาน${result.type === "weekly" ? "รายสัปดาห์" : "รายเดือน"}สำเร็จ`
          : `${result.type === "weekly" ? "Weekly" : "Monthly"} report generated`
      );
    },
  });

  const SERVICE_LABELS: Record<string, string> = {
    forest_use: isTh ? "ใช้ประโยชน์ป่าไม้" : "Forest Use",
    wood_processing: isTh ? "แปรรูปไม้" : "Wood Processing",
    wildlife: isTh ? "สัตว์ป่า" : "Wildlife",
    tree_cutting: isTh ? "ตัดไม้" : "Tree Cutting",
    land_use: isTh ? "ใช้ที่ดินป่าไม้" : "Forest Land Use",
    wood_transport: isTh ? "ขนส่งไม้" : "Wood Transport",
    research: isTh ? "วิจัย" : "Research",
    community_forest: isTh ? "ป่าชุมชน" : "Community Forest",
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <CalendarClock className="h-6 w-6 text-primary" />
            {isTh ? "รายงานอัตโนมัติ" : "Scheduled Reports"}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {isTh ? "สรุปรายงานรายสัปดาห์และรายเดือน สำหรับผู้บริหาร" : "Weekly and monthly summary reports for executives"}
          </p>
        </div>
        <Button variant="outline" onClick={() => refetch()} className="gap-2">
          <RefreshCw className="h-4 w-4" />
          {isTh ? "รีเฟรชข้อมูล" : "Refresh Data"}
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Weekly Report */}
          <Card className="border-blue-200 dark:border-blue-800">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                    <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  {isTh ? "รายงานรายสัปดาห์" : "Weekly Report"}
                </CardTitle>
                <Badge variant="outline" className="text-blue-600 border-blue-300">
                  {isTh ? "7 วันล่าสุด" : "Last 7 days"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <StatCard
                  icon={<ClipboardList className="h-4 w-4 text-blue-600" />}
                  label={isTh ? "คำขอใหม่" : "New Applications"}
                  value={formatNum(data?.weekly?.newApps)}
                  color="blue"
                />
                <StatCard
                  icon={<TrendingUp className="h-4 w-4 text-green-600" />}
                  label={isTh ? "ดำเนินการเสร็จ" : "Completed"}
                  value={formatNum(data?.weekly?.completed)}
                  color="green"
                />
                <StatCard
                  icon={<TrendingDown className="h-4 w-4 text-red-600" />}
                  label={isTh ? "ปฏิเสธ" : "Rejected"}
                  value={formatNum(data?.weekly?.rejected)}
                  color="red"
                />
                <StatCard
                  icon={<DollarSign className="h-4 w-4 text-amber-600" />}
                  label={isTh ? "รายได้" : "Revenue"}
                  value={formatCurrency(data?.weekly?.revenue)}
                  color="amber"
                />
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>{isTh ? "รอดำเนินการ:" : "Pending:"} {formatNum(data?.weekly?.pending)}</span>
              </div>
              <Button
                className="w-full gap-2"
                variant="outline"
                onClick={() => generateMutation.mutate({ type: "weekly" })}
                disabled={generateMutation.isPending}
              >
                <Download className="h-4 w-4" />
                {isTh ? "สร้างรายงานรายสัปดาห์" : "Generate Weekly Report"}
              </Button>
            </CardContent>
          </Card>

          {/* Monthly Report */}
          <Card className="border-purple-200 dark:border-purple-800">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/30">
                    <BarChart3 className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  {isTh ? "รายงานรายเดือน" : "Monthly Report"}
                </CardTitle>
                <Badge variant="outline" className="text-purple-600 border-purple-300">
                  {isTh ? "30 วันล่าสุด" : "Last 30 days"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <StatCard
                  icon={<ClipboardList className="h-4 w-4 text-purple-600" />}
                  label={isTh ? "คำขอใหม่" : "New Applications"}
                  value={formatNum(data?.monthly?.newApps)}
                  color="purple"
                />
                <StatCard
                  icon={<TrendingUp className="h-4 w-4 text-green-600" />}
                  label={isTh ? "ดำเนินการเสร็จ" : "Completed"}
                  value={formatNum(data?.monthly?.completed)}
                  color="green"
                />
                <StatCard
                  icon={<TrendingDown className="h-4 w-4 text-red-600" />}
                  label={isTh ? "ปฏิเสธ" : "Rejected"}
                  value={formatNum(data?.monthly?.rejected)}
                  color="red"
                />
                <StatCard
                  icon={<DollarSign className="h-4 w-4 text-amber-600" />}
                  label={isTh ? "รายได้" : "Revenue"}
                  value={formatCurrency(data?.monthly?.revenue)}
                  color="amber"
                />
              </div>

              {/* Top Services */}
              {data?.monthly?.topServices && (data.monthly.topServices as any[]).length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground mb-2">
                    {isTh ? "บริการยอดนิยม" : "Top Services"}
                  </h4>
                  <div className="space-y-1.5">
                    {(data.monthly.topServices as any[]).map((s: any, i: number) => (
                      <div key={i} className="flex items-center justify-between text-sm">
                        <span className="truncate">{SERVICE_LABELS[s.serviceType] || s.serviceType}</span>
                        <Badge variant="secondary" className="text-xs ml-2">{s.count}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Top Provinces */}
              {data?.monthly?.topProvinces && (data.monthly.topProvinces as any[]).length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {isTh ? "จังหวัดยอดนิยม" : "Top Provinces"}
                  </h4>
                  <div className="space-y-1.5">
                    {(data.monthly.topProvinces as any[]).map((p: any, i: number) => (
                      <div key={i} className="flex items-center justify-between text-sm">
                        <span className="truncate">{p.locationProvince}</span>
                        <Badge variant="secondary" className="text-xs ml-2">{p.count}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <Button
                className="w-full gap-2"
                variant="outline"
                onClick={() => generateMutation.mutate({ type: "monthly" })}
                disabled={generateMutation.isPending}
              >
                <Download className="h-4 w-4" />
                {isTh ? "สร้างรายงานรายเดือน" : "Generate Monthly Report"}
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string; color: string }) {
  const bgColors: Record<string, string> = {
    blue: "bg-blue-50 dark:bg-blue-950/30",
    green: "bg-green-50 dark:bg-green-950/30",
    red: "bg-red-50 dark:bg-red-950/30",
    amber: "bg-amber-50 dark:bg-amber-950/30",
    purple: "bg-purple-50 dark:bg-purple-950/30",
  };

  return (
    <div className={`rounded-lg p-3 ${bgColors[color] || bgColors.blue}`}>
      <div className="flex items-center gap-2 mb-1">
        {icon}
        <span className="text-[11px] text-muted-foreground">{label}</span>
      </div>
      <p className="text-lg font-bold">{value}</p>
    </div>
  );
}
