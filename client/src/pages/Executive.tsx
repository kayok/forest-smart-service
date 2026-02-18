import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Loader2, TrendingUp, TrendingDown, Users, FileText, Award, DollarSign,
  Clock, CheckCircle, Download, BarChart3, PieChart, Activity, MapPin,
  Calendar, Printer, Target, Zap, ClipboardCheck, Eye,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, PieChart as RechartsPie, Pie, Cell,
  LineChart, Line, AreaChart, Area, RadialBarChart, RadialBar,
} from "recharts";
import { useState, useMemo, useCallback } from "react";
import { toast } from "sonner";

const COLORS = ["#059669", "#0d9488", "#0284c7", "#7c3aed", "#db2777", "#ea580c", "#ca8a04", "#65a30d", "#64748b", "#dc2626"];

export default function Executive() {
  const { t, language } = useI18n();
  const isTh = language === "th";
  const [dateRange, setDateRange] = useState("all");
  const [activeTab, setActiveTab] = useState("overview");

  const { data: kpis, isLoading: kpisLoading } = trpc.executive.kpis.useQuery();
  const { data: topOfficers } = trpc.executive.topOfficers.useQuery();
  const { data: yearlyData } = trpc.executive.yearlyComparison.useQuery();
  const { data: sla } = trpc.executive.slaCompliance.useQuery();
  const { data: inspectionStats } = trpc.inspection.stats.useQuery();
  const { data: byStatus } = trpc.reports.byStatus.useQuery();
  const { data: byProvince } = trpc.reports.byProvince.useQuery();
  const { data: byService } = trpc.dashboard.byServiceType.useQuery();
  const { data: trend } = trpc.dashboard.monthlyTrend.useQuery();
  const { data: revenueByMonth } = trpc.reports.revenueByMonth.useQuery({
    startDate: dateRange === "all" ? undefined : getStartDate(dateRange),
    endDate: undefined,
  });

  if (kpisLoading) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-green-600" /></div>;
  }

  const appChange = kpis && kpis.lastMonthApps > 0
    ? Math.round(((kpis.thisMonthApps - kpis.lastMonthApps) / kpis.lastMonthApps) * 100) : 0;
  const revChange = kpis && kpis.lastMonthRevenue > 0
    ? Math.round(((kpis.thisMonthRevenue - kpis.lastMonthRevenue) / kpis.lastMonthRevenue) * 100) : 0;

  const monthNames = isTh
    ? ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."]
    : ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  // Yearly comparison chart data
  const yearlyChartData = useMemo(() => {
    if (!yearlyData || yearlyData.length === 0) return [];
    const years = Array.from(new Set(yearlyData.map(d => d.year)));
    return Array.from({ length: 12 }, (_, i) => {
      const row: any = { month: monthNames[i] };
      years.forEach(y => {
        const found = yearlyData.find(d => d.year === y && d.month === i + 1);
        row[`y${y}`] = found ? Number(found.count) : 0;
      });
      return row;
    });
  }, [yearlyData, monthNames]);

  const years = yearlyData ? Array.from(new Set(yearlyData.map(d => d.year))).sort() : [];

  // Monthly trend data
  const trendChartData = useMemo(() => {
    if (!trend) return [];
    return trend.map((t: any) => ({
      month: monthNames[(t.month || 1) - 1] || t.month,
      count: Number(t.count),
    }));
  }, [trend, monthNames]);

  // Revenue trend data
  const revenueChartData = useMemo(() => {
    if (!revenueByMonth) return [];
    return (revenueByMonth as any[]).map((r: any) => ({
      month: monthNames[(r.month || 1) - 1] || r.month,
      revenue: Number(r.revenue || 0),
    }));
  }, [revenueByMonth, monthNames]);

  // Status distribution
  const statusLabels: Record<string, string> = isTh ? {
    draft: "ร่าง", submitted: "ยื่นแล้ว", under_review: "พิจารณา",
    additional_docs_required: "ขอเอกสารเพิ่ม", officer_approved: "จนท.อนุมัติ",
    governor_review: "ผู้ว่าฯ พิจารณา", governor_approved: "ผู้ว่าฯ อนุมัติ",
    committee_review: "กก.พิจารณา", committee_approved: "กก.อนุมัติ",
    payment_pending: "รอชำระ", payment_completed: "ชำระแล้ว",
    permit_issued: "ออกใบอนุญาต", rejected: "ปฏิเสธ", cancelled: "ยกเลิก",
    pending_documents: "รอเอกสารครบ",
  } : {};

  const statusChartData = (byStatus || []).map((s: any) => ({
    name: statusLabels[s.status] || s.status,
    value: Number(s.count),
  }));

  // Service type distribution
  const serviceChartData = (byService || []).map((s: any) => ({
    name: t(`service.${s.serviceType}.short`),
    value: Number(s.count),
  }));

  // SLA data
  const slaPieData = sla ? [
    { name: isTh ? "ตรงเวลา" : "On Time", value: sla.onTime, fill: "#059669" },
    { name: isTh ? "เกินกำหนด" : "Overdue", value: sla.overdue, fill: "#dc2626" },
  ] : [];

  // Province top 15
  const provinceChartData = useMemo(() => {
    if (!byProvince) return [];
    return (byProvince as any[]).slice(0, 15).map((p: any) => ({
      province: p.province || (isTh ? "ไม่ระบุ" : "N/A"),
      count: Number(p.count),
    }));
  }, [byProvince, isTh]);

  // SLA radial gauge
  const slaGaugeData = sla ? [{ name: "SLA", value: sla.complianceRate, fill: sla.complianceRate >= 80 ? "#059669" : sla.complianceRate >= 60 ? "#f59e0b" : "#dc2626" }] : [];

  const handleExportPDF = useCallback(() => {
    const html = generateExecutivePDFHTML(kpis, sla, topOfficers, byStatus, byProvince, isTh, t);
    const w = window.open("", "_blank");
    if (w) { w.document.write(html); w.document.close(); setTimeout(() => w.print(), 500); }
    toast.success(isTh ? "เปิดหน้าพิมพ์รายงานผู้บริหาร" : "Executive report print view opened");
  }, [kpis, sla, topOfficers, byStatus, byProvince, isTh, t]);

  const handleExportCSV = useCallback(() => {
    if (!kpis) return;
    const rows = [
      ["Metric", "Value"],
      [isTh ? "คำขอทั้งหมด" : "Total Applications", String(kpis.totalApplications)],
      [isTh ? "ใบอนุญาต" : "Total Permits", String(kpis.totalPermits)],
      [isTh ? "รายรับรวม" : "Total Revenue", String(kpis.totalRevenue)],
      [isTh ? "อัตราอนุมัติ" : "Approval Rate", `${kpis.approvalRate}%`],
      [isTh ? "รอดำเนินการ" : "Pending", String(kpis.pendingCount)],
      [isTh ? "เฉลี่ยดำเนินการ (วัน)" : "Avg Processing (days)", String(kpis.avgProcessingDays)],
      [isTh ? "คำขอเดือนนี้" : "This Month Apps", String(kpis.thisMonthApps)],
      [isTh ? "คำขอเดือนก่อน" : "Last Month Apps", String(kpis.lastMonthApps)],
      [isTh ? "SLA (%)" : "SLA Compliance (%)", String(sla?.complianceRate || 0)],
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
  }, [kpis, sla, isTh]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Activity className="h-6 w-6 text-green-600" />
            {isTh ? "แดชบอร์ดผู้บริหาร" : "Executive Dashboard"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isTh ? "ภาพรวมผลการดำเนินงานระบบบริการอัจฉริยะ กรมป่าไม้" : "Forest Smart Service Performance Overview"}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-[160px] h-9">
              <Calendar className="h-3.5 w-3.5 mr-1.5 text-muted-foreground" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{isTh ? "ทั้งหมด" : "All Time"}</SelectItem>
              <SelectItem value="7d">{isTh ? "7 วันล่าสุด" : "Last 7 Days"}</SelectItem>
              <SelectItem value="30d">{isTh ? "30 วันล่าสุด" : "Last 30 Days"}</SelectItem>
              <SelectItem value="90d">{isTh ? "90 วันล่าสุด" : "Last 90 Days"}</SelectItem>
              <SelectItem value="1y">{isTh ? "1 ปีล่าสุด" : "Last Year"}</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={handleExportCSV}>
            <Download className="h-4 w-4 mr-1" /> CSV
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportPDF}>
            <Printer className="h-4 w-4 mr-1" /> PDF
          </Button>
        </div>
      </div>

      {/* KPI Cards - 8 cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
        <KPICard title={isTh ? "คำขอทั้งหมด" : "Total Applications"} value={kpis?.totalApplications || 0} icon={FileText} change={appChange} color="green" />
        <KPICard title={isTh ? "รอดำเนินการ" : "Pending"} value={kpis?.pendingCount || 0} icon={Clock} color="amber" />
        <KPICard title={isTh ? "ใบอนุญาตออก" : "Permits Issued"} value={kpis?.totalPermits || 0} icon={Award} color="blue" />
        <KPICard title={isTh ? "อัตราอนุมัติ" : "Approval Rate"} value={kpis?.approvalRate || 0} icon={Target} color="emerald" suffix="%" />
        <KPICard title={isTh ? "รายรับรวม" : "Total Revenue"} value={kpis?.totalRevenue || 0} icon={DollarSign} change={revChange} color="teal" isCurrency />
        <KPICard title={isTh ? "SLA ตรงเวลา" : "SLA On-Time"} value={sla?.complianceRate || 0} icon={Zap} color={sla && sla.complianceRate >= 80 ? "green" : "red"} suffix="%" />
        <KPICard title={isTh ? "ตรวจพื้นที่" : "Inspections"} value={inspectionStats?.total || 0} icon={ClipboardCheck} color="blue" />
        <KPICard title={isTh ? "ผ่านตรวจ" : "Pass Rate"} value={inspectionStats?.total ? Math.round(((inspectionStats.byResult.find((r: any) => r.result === "passed")?.count || 0) / inspectionStats.total) * 100) : 0} icon={Eye} color="emerald" suffix="%" />
      </div>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 border-green-200 dark:border-green-800">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-green-700 dark:text-green-400">{kpis?.thisMonthApps || 0}</p>
            <p className="text-xs text-green-600 dark:text-green-500">{isTh ? "คำขอเดือนนี้" : "This Month"}</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20 border-blue-200 dark:border-blue-800">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-blue-700 dark:text-blue-400">{kpis?.lastMonthApps || 0}</p>
            <p className="text-xs text-blue-600 dark:text-blue-500">{isTh ? "คำขอเดือนก่อน" : "Last Month"}</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-50 to-violet-50 dark:from-purple-950/20 dark:to-violet-950/20 border-purple-200 dark:border-purple-800">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-purple-700 dark:text-purple-400">{kpis?.avgProcessingDays || 0} {isTh ? "วัน" : "days"}</p>
            <p className="text-xs text-purple-600 dark:text-purple-500">{isTh ? "เฉลี่ยดำเนินการ" : "Avg Processing"}</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20 border-amber-200 dark:border-amber-800">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-amber-700 dark:text-amber-400">฿{(kpis?.thisMonthRevenue || 0).toLocaleString()}</p>
            <p className="text-xs text-amber-600 dark:text-amber-500">{isTh ? "รายรับเดือนนี้" : "Revenue This Month"}</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid">
          <TabsTrigger value="overview" className="gap-1.5">
            <BarChart3 className="h-4 w-4" />
            <span className="hidden sm:inline">{isTh ? "ภาพรวม" : "Overview"}</span>
          </TabsTrigger>
          <TabsTrigger value="trends" className="gap-1.5">
            <TrendingUp className="h-4 w-4" />
            <span className="hidden sm:inline">{isTh ? "แนวโน้ม" : "Trends"}</span>
          </TabsTrigger>
          <TabsTrigger value="geography" className="gap-1.5">
            <MapPin className="h-4 w-4" />
            <span className="hidden sm:inline">{isTh ? "ภูมิศาสตร์" : "Geography"}</span>
          </TabsTrigger>
          <TabsTrigger value="team" className="gap-1.5">
            <Users className="h-4 w-4" />
            <span className="hidden sm:inline">{isTh ? "ทีมงาน" : "Team"}</span>
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4 mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Status Distribution Pie */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <PieChart className="h-4 w-4 text-green-600" />
                  {isTh ? "การกระจายสถานะคำขอ" : "Application Status Distribution"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {statusChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <RechartsPie>
                      <Pie data={statusChartData} cx="50%" cy="50%" outerRadius={100} innerRadius={40} dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={{ strokeWidth: 1 }}>
                        {statusChartData.map((_: any, i: number) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value: number) => value.toLocaleString()} />
                    </RechartsPie>
                  </ResponsiveContainer>
                ) : <EmptyChart isTh={isTh} />}
              </CardContent>
            </Card>

            {/* Service Type Distribution */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-green-600" />
                  {isTh ? "จำนวนคำขอตามประเภทบริการ" : "Applications by Service Type"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {serviceChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={serviceChartData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                      <XAxis type="number" tick={{ fontSize: 11 }} />
                      <YAxis dataKey="name" type="category" tick={{ fontSize: 10 }} width={140} />
                      <Tooltip formatter={(value: number) => value.toLocaleString()} />
                      <Bar dataKey="value" fill="#059669" radius={[0, 4, 4, 0]} name={isTh ? "จำนวน" : "Count"} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : <EmptyChart isTh={isTh} />}
              </CardContent>
            </Card>
          </div>

          {/* SLA Compliance */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                {isTh ? "การปฏิบัติตาม SLA" : "SLA Compliance"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                <div className="flex justify-center">
                  <ResponsiveContainer width={200} height={200}>
                    <RadialBarChart cx="50%" cy="50%" innerRadius="60%" outerRadius="90%" data={slaGaugeData} startAngle={180} endAngle={0}>
                      <RadialBar dataKey="value" cornerRadius={10} background={{ fill: "hsl(var(--muted))" }} />
                    </RadialBarChart>
                  </ResponsiveContainer>
                </div>
                <div className="text-center md:text-left">
                  <div className="text-4xl font-bold" style={{ color: sla && sla.complianceRate >= 80 ? "#059669" : sla && sla.complianceRate >= 60 ? "#f59e0b" : "#dc2626" }}>
                    {sla?.complianceRate || 0}%
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">{isTh ? "อัตราปฏิบัติตาม SLA" : "SLA Compliance Rate"}</p>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-green-50 dark:bg-green-950/20">
                    <span className="flex items-center gap-2 text-sm"><span className="w-3 h-3 rounded-full bg-green-600" />{isTh ? "ตรงเวลา" : "On Time"}</span>
                    <span className="font-bold text-green-700 dark:text-green-400">{sla?.onTime || 0}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-red-50 dark:bg-red-950/20">
                    <span className="flex items-center gap-2 text-sm"><span className="w-3 h-3 rounded-full bg-red-600" />{isTh ? "เกินกำหนด" : "Overdue"}</span>
                    <span className="font-bold text-red-700 dark:text-red-400">{sla?.overdue || 0}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Trends Tab */}
        <TabsContent value="trends" className="space-y-4 mt-4">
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
                  <ResponsiveContainer width="100%" height={300}>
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
                ) : <EmptyChart isTh={isTh} />}
              </CardContent>
            </Card>

            {/* Monthly Trend Line */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-green-600" />
                  {isTh ? "แนวโน้มคำขอรายเดือน" : "Monthly Application Trend"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {trendChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={trendChartData}>
                      <defs>
                        <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#059669" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                      <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Area type="monotone" dataKey="count" stroke="#059669" strokeWidth={2} fill="url(#colorCount)" name={isTh ? "จำนวนคำขอ" : "Applications"} />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : <EmptyChart isTh={isTh} />}
              </CardContent>
            </Card>
          </div>

          {/* Revenue Trend */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-green-600" />
                {isTh ? "แนวโน้มรายรับรายเดือน" : "Monthly Revenue Trend"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {revenueChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={revenueChartData}>
                    <defs>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0d9488" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `฿${(v / 1000).toFixed(0)}k`} />
                    <Tooltip formatter={(value: number) => `฿${value.toLocaleString()}`} />
                    <Area type="monotone" dataKey="revenue" stroke="#0d9488" strokeWidth={2} fill="url(#colorRevenue)" name={isTh ? "รายรับ" : "Revenue"} />
                  </AreaChart>
                </ResponsiveContainer>
              ) : <EmptyChart isTh={isTh} />}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Geography Tab */}
        <TabsContent value="geography" className="space-y-4 mt-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <MapPin className="h-4 w-4 text-green-600" />
                {isTh ? "จังหวัดที่มีคำขอมากที่สุด (Top 15)" : "Top 15 Provinces by Applications"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {provinceChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={500}>
                  <BarChart data={provinceChartData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis type="number" tick={{ fontSize: 11 }} />
                    <YAxis dataKey="province" type="category" tick={{ fontSize: 11 }} width={120} />
                    <Tooltip formatter={(value: number) => value.toLocaleString()} />
                    <Bar dataKey="count" fill="#059669" radius={[0, 6, 6, 0]} name={isTh ? "จำนวน" : "Count"}>
                      {provinceChartData.map((_: any, i: number) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : <EmptyChart isTh={isTh} />}
            </CardContent>
          </Card>

          {/* Province Table */}
          {byProvince && (byProvince as any[]).length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold">{isTh ? "รายละเอียดตามจังหวัด" : "Province Details"}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto max-h-[400px] overflow-y-auto">
                  <table className="w-full text-sm">
                    <thead className="sticky top-0 bg-background">
                      <tr className="border-b">
                        <th className="text-left py-2 px-3 font-medium text-muted-foreground">#</th>
                        <th className="text-left py-2 px-3 font-medium text-muted-foreground">{isTh ? "จังหวัด" : "Province"}</th>
                        <th className="text-right py-2 px-3 font-medium text-muted-foreground">{isTh ? "จำนวน" : "Count"}</th>
                        <th className="text-left py-2 px-3 font-medium text-muted-foreground">{isTh ? "สัดส่วน" : "Share"}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(byProvince as any[]).map((p: any, i: number) => {
                        const total = (byProvince as any[]).reduce((s: number, x: any) => s + Number(x.count), 0);
                        const share = total > 0 ? Math.round((Number(p.count) / total) * 100) : 0;
                        return (
                          <tr key={i} className="border-b last:border-0 hover:bg-muted/50">
                            <td className="py-2 px-3 font-medium text-muted-foreground">{i + 1}</td>
                            <td className="py-2 px-3">{p.province || (isTh ? "ไม่ระบุ" : "N/A")}</td>
                            <td className="py-2 px-3 text-right font-semibold">{Number(p.count).toLocaleString()}</td>
                            <td className="py-2 px-3">
                              <div className="flex items-center gap-2">
                                <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden max-w-[100px]">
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
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Team Tab */}
        <TabsContent value="team" className="space-y-4 mt-4">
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
                            <td className="py-2.5 px-3">
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-white text-xs font-bold">
                                  {(officer.name || "?")[0]}
                                </div>
                                {officer.name || `User #${officer.actionBy}`}
                              </div>
                            </td>
                            <td className="py-2.5 px-3">
                              <Badge variant="outline" className="text-xs">{officer.role}</Badge>
                            </td>
                            <td className="py-2.5 px-3 text-right font-semibold">{Number(officer.processedCount).toLocaleString()}</td>
                            <td className="py-2.5 px-3">
                              <div className="flex items-center gap-2">
                                <div className="flex-1 h-2.5 bg-muted rounded-full overflow-hidden">
                                  <div className="h-full bg-gradient-to-r from-green-500 to-emerald-600 rounded-full transition-all" style={{ width: `${share}%` }} />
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
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ─── Helper Components ───

function EmptyChart({ isTh }: { isTh: boolean }) {
  return (
    <div className="flex items-center justify-center h-[300px] text-muted-foreground text-sm">
      {isTh ? "ยังไม่มีข้อมูล" : "No data available"}
    </div>
  );
}

function KPICard({ title, value, icon: Icon, change, color, isCurrency, suffix }: {
  title: string; value: number; icon: React.ComponentType<{ className?: string }>;
  change?: number; color: string; isCurrency?: boolean; suffix?: string;
}) {
  const colorMap: Record<string, string> = {
    green: "from-green-500 to-green-600", blue: "from-blue-500 to-blue-600",
    emerald: "from-emerald-500 to-emerald-600", amber: "from-amber-500 to-amber-600",
    teal: "from-teal-500 to-teal-600", red: "from-red-500 to-red-600",
  };
  return (
    <Card className="relative overflow-hidden">
      <CardContent className="p-3">
        <div className="flex items-start justify-between">
          <div className="space-y-0.5 min-w-0">
            <p className="text-[10px] font-medium text-muted-foreground truncate">{title}</p>
            <p className="text-lg font-bold tracking-tight">
              {isCurrency ? `฿${value.toLocaleString()}` : value.toLocaleString()}{suffix || ""}
            </p>
          </div>
          <div className={`p-1.5 rounded-lg bg-gradient-to-br ${colorMap[color] || colorMap.green} shadow-sm shrink-0`}>
            <Icon className="h-3.5 w-3.5 text-white" />
          </div>
        </div>
        {change !== undefined && change !== 0 && (
          <span className={`flex items-center text-[10px] font-medium mt-1 ${change > 0 ? "text-green-600" : "text-red-600"}`}>
            {change > 0 ? <TrendingUp className="h-3 w-3 mr-0.5" /> : <TrendingDown className="h-3 w-3 mr-0.5" />}
            {change > 0 ? "+" : ""}{change}%
          </span>
        )}
      </CardContent>
    </Card>
  );
}

// ─── Helper Functions ───

function getStartDate(range: string): string {
  const now = new Date();
  if (range === "7d") now.setDate(now.getDate() - 7);
  else if (range === "30d") now.setDate(now.getDate() - 30);
  else if (range === "90d") now.setDate(now.getDate() - 90);
  else if (range === "1y") now.setFullYear(now.getFullYear() - 1);
  return now.toISOString().slice(0, 10);
}

function generateExecutivePDFHTML(
  kpis: any, sla: any, topOfficers: any, byStatus: any, byProvince: any, isTh: boolean, t: (key: string) => string
): string {
  const title = isTh ? "รายงานสรุปผู้บริหาร - ระบบบริการอัจฉริยะ กรมป่าไม้" : "Executive Summary Report - Forest Smart Service";
  const date = new Date().toLocaleDateString(isTh ? "th-TH" : "en-US", { year: "numeric", month: "long", day: "numeric" });

  const statusRows = (byStatus || []).map((s: any, i: number) =>
    `<tr><td>${i + 1}</td><td>${t(`status.${s.status}`)}</td><td style="text-align:right;font-weight:600">${Number(s.count).toLocaleString()}</td></tr>`
  ).join("");

  const provinceRows = ((byProvince || []) as any[]).slice(0, 20).map((p: any, i: number) =>
    `<tr><td>${i + 1}</td><td>${p.province || "-"}</td><td style="text-align:right;font-weight:600">${Number(p.count).toLocaleString()}</td></tr>`
  ).join("");

  const officerRows = (topOfficers || []).map((o: any, i: number) =>
    `<tr><td>${i + 1}</td><td>${o.name || `User #${o.actionBy}`}</td><td>${o.role}</td><td style="text-align:right;font-weight:600">${Number(o.processedCount).toLocaleString()}</td></tr>`
  ).join("");

  return `<!DOCTYPE html><html><head><meta charset="UTF-8">
<title>${title}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;600;700&display=swap');
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Sarabun', sans-serif; padding: 40px; color: #1a1a1a; font-size: 12px; }
  h1 { font-size: 22px; color: #059669; margin-bottom: 4px; text-align: center; }
  h2 { font-size: 14px; color: #059669; margin: 24px 0 8px; border-bottom: 2px solid #059669; padding-bottom: 4px; }
  .subtitle { text-align: center; color: #666; font-size: 11px; margin-bottom: 20px; }
  .stats { display: flex; gap: 10px; margin-bottom: 20px; flex-wrap: wrap; }
  .stat { background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 12px 14px; flex: 1; min-width: 100px; text-align: center; }
  .stat-value { font-size: 20px; font-weight: 700; color: #059669; }
  .stat-label { font-size: 9px; color: #666; margin-top: 2px; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; }
  th { background: #059669; color: white; padding: 6px 10px; text-align: left; font-size: 11px; }
  td { padding: 5px 10px; border-bottom: 1px solid #e5e7eb; font-size: 11px; }
  tr:nth-child(even) { background: #f9fafb; }
  .two-col { display: flex; gap: 20px; }
  .two-col > div { flex: 1; }
  .footer { margin-top: 30px; text-align: center; color: #999; font-size: 10px; border-top: 1px solid #e5e7eb; padding-top: 10px; }
  @media print { body { padding: 20px; } .pagebreak { page-break-before: always; } }
</style></head><body>
<h1>${title}</h1>
<p class="subtitle">${isTh ? "วันที่ออกรายงาน" : "Report Date"}: ${date}</p>

<div class="stats">
  <div class="stat"><div class="stat-value">${kpis?.totalApplications || 0}</div><div class="stat-label">${isTh ? "คำขอทั้งหมด" : "Total Applications"}</div></div>
  <div class="stat"><div class="stat-value">${kpis?.pendingCount || 0}</div><div class="stat-label">${isTh ? "รอดำเนินการ" : "Pending"}</div></div>
  <div class="stat"><div class="stat-value">${kpis?.totalPermits || 0}</div><div class="stat-label">${isTh ? "ใบอนุญาต" : "Permits"}</div></div>
  <div class="stat"><div class="stat-value">${kpis?.approvalRate || 0}%</div><div class="stat-label">${isTh ? "อัตราอนุมัติ" : "Approval Rate"}</div></div>
  <div class="stat"><div class="stat-value">฿${(kpis?.totalRevenue || 0).toLocaleString()}</div><div class="stat-label">${isTh ? "รายรับรวม" : "Revenue"}</div></div>
  <div class="stat"><div class="stat-value">${sla?.complianceRate || 0}%</div><div class="stat-label">SLA</div></div>
</div>

<div class="two-col">
<div>
<h2>${isTh ? "สถานะคำขอ" : "Application Status"}</h2>
<table><tr><th>#</th><th>${isTh ? "สถานะ" : "Status"}</th><th style="text-align:right">${isTh ? "จำนวน" : "Count"}</th></tr>${statusRows}</table>
</div>
<div>
<h2>${isTh ? "จังหวัด (Top 20)" : "Top 20 Provinces"}</h2>
<table><tr><th>#</th><th>${isTh ? "จังหวัด" : "Province"}</th><th style="text-align:right">${isTh ? "จำนวน" : "Count"}</th></tr>${provinceRows}</table>
</div>
</div>

<h2>${isTh ? "เจ้าหน้าที่ดำเนินการ" : "Officer Performance"}</h2>
<table><tr><th>#</th><th>${isTh ? "ชื่อ" : "Name"}</th><th>${isTh ? "ตำแหน่ง" : "Role"}</th><th style="text-align:right">${isTh ? "จำนวน" : "Processed"}</th></tr>${officerRows}</table>

<div class="footer">${isTh ? "ระบบบริการอัจฉริยะ กรมป่าไม้ | Forest Smart Service Platform" : "Forest Smart Service Platform | Royal Forest Department"}</div>
</body></html>`;
}
