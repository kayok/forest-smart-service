import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, TrendingUp, TrendingDown, Users, FileText, Award, DollarSign, Clock, CheckCircle, AlertTriangle, Download, BarChart3, PieChart } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart as RechartsPie, Pie, Cell, LineChart, Line, AreaChart, Area } from "recharts";
import { toast } from "sonner";

const COLORS = ["#059669", "#0d9488", "#0284c7", "#7c3aed", "#db2777", "#ea580c", "#ca8a04", "#64748b"];

export default function Executive() {
  const { language } = useI18n();
  const isTh = language === "th";

  const { data: kpis, isLoading: kpisLoading } = trpc.executive.kpis.useQuery();
  const { data: topOfficers, isLoading: officersLoading } = trpc.executive.topOfficers.useQuery();
  const { data: yearlyData, isLoading: yearlyLoading } = trpc.executive.yearlyComparison.useQuery();
  const { data: sla, isLoading: slaLoading } = trpc.executive.slaCompliance.useQuery();
  const { data: byStatus } = trpc.reports.byStatus.useQuery();
  const { data: byProvince } = trpc.reports.byProvince.useQuery();

  const isLoading = kpisLoading || officersLoading || yearlyLoading || slaLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
      </div>
    );
  }

  // Calculate change percentages
  const appChange = kpis && kpis.lastMonthApps > 0
    ? Math.round(((kpis.thisMonthApps - kpis.lastMonthApps) / kpis.lastMonthApps) * 100)
    : 0;
  const revChange = kpis && kpis.lastMonthRevenue > 0
    ? Math.round(((kpis.thisMonthRevenue - kpis.lastMonthRevenue) / kpis.lastMonthRevenue) * 100)
    : 0;

  // Format yearly data for chart
  const monthNames = isTh
    ? ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."]
    : ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  const yearlyChartData = (() => {
    if (!yearlyData || yearlyData.length === 0) return [];
    const years = Array.from(new Set(yearlyData.map(d => d.year)));
    const months = Array.from({ length: 12 }, (_, i) => i + 1);
    return months.map(m => {
      const row: any = { month: monthNames[m - 1] };
      years.forEach(y => {
        const found = yearlyData.find(d => d.year === y && d.month === m);
        row[`y${y}`] = found ? Number(found.count) : 0;
      });
      return row;
    });
  })();

  const years = yearlyData ? Array.from(new Set(yearlyData.map(d => d.year))).sort() : [];

  // SLA Pie data
  const slaPieData = sla ? [
    { name: isTh ? "ตรงเวลา" : "On Time", value: sla.onTime },
    { name: isTh ? "เกินกำหนด" : "Overdue", value: sla.overdue },
  ] : [];

  // Status distribution
  const statusLabels: Record<string, string> = isTh ? {
    draft: "ร่าง", submitted: "ยื่นแล้ว", under_review: "พิจารณา",
    additional_docs_required: "ขอเอกสารเพิ่ม", officer_approved: "จนท.อนุมัติ",
    governor_review: "ผู้ว่าฯ พิจารณา", governor_approved: "ผู้ว่าฯ อนุมัติ",
    committee_review: "กก.พิจารณา", committee_approved: "กก.อนุมัติ",
    payment_pending: "รอชำระ", payment_completed: "ชำระแล้ว",
    permit_issued: "ออกใบอนุญาต", rejected: "ปฏิเสธ", cancelled: "ยกเลิก",
  } : {};

  const statusChartData = (byStatus || []).map((s: any) => ({
    name: statusLabels[s.status] || s.status,
    value: Number(s.count),
  }));

  const handleExportPDF = () => {
    window.print();
    toast.success(isTh ? "เปิดหน้าพิมพ์รายงานผู้บริหาร" : "Executive report print view opened");
  };

  const handleExportCSV = () => {
    if (!kpis) return;
    const rows = [
      ["Metric", "Value"],
      [isTh ? "คำขอทั้งหมด" : "Total Applications", String(kpis.totalApplications)],
      [isTh ? "ใบอนุญาต" : "Total Permits", String(kpis.totalPermits)],
      [isTh ? "รายรับรวม" : "Total Revenue", String(kpis.totalRevenue)],
      [isTh ? "อัตราอนุมัติ" : "Approval Rate", `${kpis.approvalRate}%`],
      [isTh ? "รอดำเนินการ" : "Pending", String(kpis.pendingCount)],
      [isTh ? "คำขอเดือนนี้" : "This Month Apps", String(kpis.thisMonthApps)],
      [isTh ? "คำขอเดือนก่อน" : "Last Month Apps", String(kpis.lastMonthApps)],
    ];
    const csv = "\uFEFF" + rows.map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `executive_report_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(isTh ? "ดาวน์โหลด CSV สำเร็จ" : "CSV downloaded");
  };

  return (
    <div className="space-y-6 print:space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {isTh ? "แดชบอร์ดผู้บริหาร" : "Executive Dashboard"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isTh ? "ภาพรวมผลการดำเนินงานระบบบริการอัจฉริยะ กรมป่าไม้" : "Forest Smart Service Performance Overview"}
          </p>
        </div>
        <div className="flex gap-2 print:hidden">
          <Button variant="outline" size="sm" onClick={handleExportCSV}>
            <Download className="h-4 w-4 mr-1" /> CSV
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportPDF}>
            <Download className="h-4 w-4 mr-1" /> {isTh ? "พิมพ์ PDF" : "Print PDF"}
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title={isTh ? "คำขอทั้งหมด" : "Total Applications"}
          value={kpis?.totalApplications || 0}
          icon={FileText}
          change={appChange}
          subtitle={isTh ? `เดือนนี้ ${kpis?.thisMonthApps || 0}` : `This month ${kpis?.thisMonthApps || 0}`}
          color="green"
        />
        <KPICard
          title={isTh ? "ใบอนุญาตออก" : "Permits Issued"}
          value={kpis?.totalPermits || 0}
          icon={Award}
          color="blue"
          subtitle={isTh ? `อัตราอนุมัติ ${kpis?.approvalRate || 0}%` : `Approval rate ${kpis?.approvalRate || 0}%`}
        />
        <KPICard
          title={isTh ? "รายรับรวม" : "Total Revenue"}
          value={kpis?.totalRevenue || 0}
          icon={DollarSign}
          isCurrency
          change={revChange}
          subtitle={isTh ? `เดือนนี้ ฿${(kpis?.thisMonthRevenue || 0).toLocaleString()}` : `This month ฿${(kpis?.thisMonthRevenue || 0).toLocaleString()}`}
          color="emerald"
        />
        <KPICard
          title={isTh ? "รอดำเนินการ" : "Pending"}
          value={kpis?.pendingCount || 0}
          icon={Clock}
          color="amber"
          subtitle={isTh ? `เฉลี่ย ${kpis?.avgProcessingDays || 0} วัน` : `Avg ${kpis?.avgProcessingDays || 0} days`}
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Yearly Comparison */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-green-600" />
              {isTh ? "เปรียบเทียบคำขอรายเดือน (ปีต่อปี)" : "Monthly Applications (Year-over-Year)"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {yearlyChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={yearlyChartData}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  {years.map((y, i) => (
                    <Bar key={y} dataKey={`y${y}`} name={String(y)} fill={COLORS[i % COLORS.length]} radius={[4, 4, 0, 0]} />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[280px] text-muted-foreground text-sm">
                {isTh ? "ยังไม่มีข้อมูล" : "No data available"}
              </div>
            )}
          </CardContent>
        </Card>

        {/* SLA Compliance */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              {isTh ? "การปฏิบัติตาม SLA" : "SLA Compliance"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-6">
              <div className="w-1/2">
                <ResponsiveContainer width="100%" height={200}>
                  <RechartsPie>
                    <Pie data={slaPieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={5} dataKey="value">
                      <Cell fill="#059669" />
                      <Cell fill="#dc2626" />
                    </Pie>
                    <Tooltip />
                  </RechartsPie>
                </ResponsiveContainer>
              </div>
              <div className="w-1/2 space-y-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600">{sla?.complianceRate || 0}%</div>
                  <div className="text-xs text-muted-foreground">{isTh ? "อัตราปฏิบัติตาม SLA" : "SLA Compliance Rate"}</div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-green-600" />
                      {isTh ? "ตรงเวลา" : "On Time"}
                    </span>
                    <span className="font-medium">{sla?.onTime || 0}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-red-600" />
                      {isTh ? "เกินกำหนด" : "Overdue"}
                    </span>
                    <span className="font-medium">{sla?.overdue || 0}</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Status Distribution */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <PieChart className="h-4 w-4 text-green-600" />
              {isTh ? "การกระจายสถานะคำขอ" : "Application Status Distribution"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {statusChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <RechartsPie>
                  <Pie data={statusChartData} cx="50%" cy="50%" outerRadius={100} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                    {statusChartData.map((_: any, i: number) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </RechartsPie>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[280px] text-muted-foreground text-sm">
                {isTh ? "ยังไม่มีข้อมูล" : "No data available"}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Provinces */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-green-600" />
              {isTh ? "จังหวัดที่มีคำขอมากที่สุด" : "Top Provinces by Applications"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {byProvince && byProvince.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={byProvince.slice(0, 10)} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis dataKey="province" type="category" tick={{ fontSize: 11 }} width={100} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#059669" radius={[0, 4, 4, 0]} name={isTh ? "จำนวน" : "Count"} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[280px] text-muted-foreground text-sm">
                {isTh ? "ยังไม่มีข้อมูล" : "No data available"}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Top Officers Table */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Users className="h-4 w-4 text-green-600" />
            {isTh ? "เจ้าหน้าที่ที่ดำเนินการมากที่สุด" : "Top Officers by Processed Applications"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {topOfficers && topOfficers.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 px-3 font-medium text-muted-foreground">#</th>
                    <th className="text-left py-2 px-3 font-medium text-muted-foreground">{isTh ? "ชื่อ" : "Name"}</th>
                    <th className="text-left py-2 px-3 font-medium text-muted-foreground">{isTh ? "ตำแหน่ง" : "Role"}</th>
                    <th className="text-right py-2 px-3 font-medium text-muted-foreground">{isTh ? "จำนวนดำเนินการ" : "Processed"}</th>
                    <th className="text-left py-2 px-3 font-medium text-muted-foreground">{isTh ? "สัดส่วน" : "Share"}</th>
                  </tr>
                </thead>
                <tbody>
                  {topOfficers.map((officer: any, i: number) => {
                    const totalProcessed = topOfficers.reduce((sum: number, o: any) => sum + Number(o.processedCount), 0);
                    const share = totalProcessed > 0 ? Math.round((Number(officer.processedCount) / totalProcessed) * 100) : 0;
                    return (
                      <tr key={officer.actionBy} className="border-b last:border-0 hover:bg-muted/50">
                        <td className="py-2.5 px-3 font-medium">{i + 1}</td>
                        <td className="py-2.5 px-3">{officer.name || `User #${officer.actionBy}`}</td>
                        <td className="py-2.5 px-3">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                            {officer.role}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right font-semibold">{Number(officer.processedCount).toLocaleString()}</td>
                        <td className="py-2.5 px-3">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                              <div className="h-full bg-green-600 rounded-full" style={{ width: `${share}%` }} />
                            </div>
                            <span className="text-xs text-muted-foreground w-8">{share}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex items-center justify-center py-8 text-muted-foreground text-sm">
              {isTh ? "ยังไม่มีข้อมูล" : "No data available"}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// ─── KPI Card Component ───
function KPICard({ title, value, icon: Icon, change, subtitle, color, isCurrency }: {
  title: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  change?: number;
  subtitle?: string;
  color: string;
  isCurrency?: boolean;
}) {
  const colorMap: Record<string, string> = {
    green: "from-green-500 to-green-600",
    blue: "from-blue-500 to-blue-600",
    emerald: "from-emerald-500 to-emerald-600",
    amber: "from-amber-500 to-amber-600",
  };

  return (
    <Card className="relative overflow-hidden">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold tracking-tight">
              {isCurrency ? `฿${value.toLocaleString()}` : value.toLocaleString()}
            </p>
          </div>
          <div className={`p-2 rounded-lg bg-gradient-to-br ${colorMap[color]} shadow-sm`}>
            <Icon className="h-4 w-4 text-white" />
          </div>
        </div>
        <div className="flex items-center gap-2 mt-2">
          {change !== undefined && change !== 0 && (
            <span className={`flex items-center text-xs font-medium ${change > 0 ? "text-green-600" : "text-red-600"}`}>
              {change > 0 ? <TrendingUp className="h-3 w-3 mr-0.5" /> : <TrendingDown className="h-3 w-3 mr-0.5" />}
              {change > 0 ? "+" : ""}{change}%
            </span>
          )}
          {subtitle && <span className="text-xs text-muted-foreground">{subtitle}</span>}
        </div>
      </CardContent>
    </Card>
  );
}
