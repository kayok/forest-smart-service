import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Loader2, TrendingUp, TrendingDown, Clock, CheckCircle, BarChart3,
  PieChart as PieChartIcon, Activity, MapPin, Download, Calendar,
  Timer, Target, ArrowUpRight, ArrowDownRight, Minus, FileText,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, PieChart, Pie, Cell,
  LineChart, Line, AreaChart, Area, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, ComposedChart,
} from "recharts";
import { useState, useMemo } from "react";

const COLORS = ["#059669", "#0d9488", "#0284c7", "#7c3aed", "#db2777", "#ea580c", "#ca8a04", "#65a30d", "#64748b", "#dc2626"];
const SERVICE_LABELS: Record<string, Record<string, string>> = {
  section_4_1_bangkok: { th: "ม.4(1) กทม.", en: "Sec.4(1) BKK" },
  section_4_1_regional: { th: "ม.4(1) ภูมิภาค", en: "Sec.4(1) Reg." },
  section_13_1: { th: "ม.13/1", en: "Sec.13/1" },
  section_16: { th: "ม.16", en: "Sec.16" },
  section_17: { th: "ม.17", en: "Sec.17" },
  section_18: { th: "ม.18", en: "Sec.18" },
  section_20: { th: "ม.20", en: "Sec.20" },
};
const STATUS_LABELS: Record<string, Record<string, string>> = {
  draft: { th: "แบบร่าง", en: "Draft" },
  submitted: { th: "ยื่นแล้ว", en: "Submitted" },
  under_review: { th: "กำลังพิจารณา", en: "Under Review" },
  additional_docs_required: { th: "ขอเอกสารเพิ่ม", en: "Docs Required" },
  officer_approved: { th: "เจ้าหน้าที่อนุมัติ", en: "Officer Approved" },
  governor_review: { th: "รอผู้ว่าฯ", en: "Gov. Review" },
  governor_approved: { th: "ผู้ว่าฯ อนุมัติ", en: "Gov. Approved" },
  committee_review: { th: "รอกรรมการ", en: "Com. Review" },
  committee_approved: { th: "กรรมการอนุมัติ", en: "Com. Approved" },
  pending_payment: { th: "รอชำระเงิน", en: "Pending Payment" },
  payment_completed: { th: "ชำระแล้ว", en: "Paid" },
  permit_issued: { th: "ออกใบอนุญาต", en: "Permit Issued" },
  rejected: { th: "ปฏิเสธ", en: "Rejected" },
  pending_documents: { th: "รอเอกสาร", en: "Pending Docs" },
};

export default function AnalyticsDashboard() {
  const { t, language } = useI18n();
  const isTh = language === "th";
  const [activeTab, setActiveTab] = useState("overview");

  // Fetch all analytics data
  const { data: processingTime, isLoading: ptLoading } = trpc.analytics.processingTime.useQuery();
  const { data: weeklyTrend, isLoading: wtLoading } = trpc.analytics.weeklyTrend.useQuery();
  const { data: hourlyDist, isLoading: hdLoading } = trpc.analytics.hourlyDistribution.useQuery();
  const { data: approvalRate, isLoading: arLoading } = trpc.analytics.approvalRateByMonth.useQuery();
  const { data: statusTransition, isLoading: stLoading } = trpc.analytics.statusTransition.useQuery();
  const { data: topProvinces, isLoading: tpLoading } = trpc.analytics.topProvinces.useQuery();
  const { data: kpis } = trpc.executive.kpis.useQuery();
  const { data: monthlyTrend } = trpc.dashboard.monthlyTrend.useQuery();
  const { data: byService } = trpc.dashboard.byServiceType.useQuery();
  const { data: revenueByMonth } = trpc.reports.revenueByMonth.useQuery({ startDate: undefined, endDate: undefined });

  const isLoading = ptLoading || wtLoading || hdLoading || arLoading || stLoading || tpLoading;

  // Transform data for charts
  const processingTimeData = useMemo(() => {
    if (!processingTime) return [];
    return processingTime.map((item: any) => ({
      name: SERVICE_LABELS[item.serviceType]?.[language] || item.serviceType,
      avgDays: Number(item.avgDays) || 0,
      minDays: Number(item.minDays) || 0,
      maxDays: Number(item.maxDays) || 0,
      count: Number(item.count) || 0,
    }));
  }, [processingTime, language]);

  const weeklyTrendData = useMemo(() => {
    if (!weeklyTrend) return [];
    return weeklyTrend.map((item: any) => ({
      week: item.weekStart ? new Date(item.weekStart).toLocaleDateString(isTh ? "th-TH" : "en-US", { month: "short", day: "numeric" }) : item.week,
      count: Number(item.count) || 0,
    }));
  }, [weeklyTrend, isTh]);

  const hourlyData = useMemo(() => {
    if (!hourlyDist) return [];
    const full = Array.from({ length: 24 }, (_, i) => {
      const found = hourlyDist.find((h: any) => Number(h.hour) === i);
      return { hour: `${i.toString().padStart(2, "0")}:00`, count: found ? Number(found.count) : 0 };
    });
    return full;
  }, [hourlyDist]);

  const approvalRateData = useMemo(() => {
    if (!approvalRate) return [];
    return approvalRate.map((item: any) => ({
      month: item.month,
      approvalRate: Number(item.approvalRate) || 0,
      approved: Number(item.approved) || 0,
      rejected: Number(item.rejected) || 0,
      total: Number(item.total) || 0,
    }));
  }, [approvalRate]);

  const statusData = useMemo(() => {
    if (!statusTransition) return [];
    return statusTransition.map((item: any) => ({
      status: STATUS_LABELS[item.status]?.[language] || item.status,
      count: Number(item.count) || 0,
      avgDays: Number(item.avgDaysInStatus) || 0,
    }));
  }, [statusTransition, language]);

  const provinceData = useMemo(() => {
    if (!topProvinces) return [];
    return topProvinces.map((item: any) => ({
      province: item.province || (isTh ? "ไม่ระบุ" : "Unknown"),
      total: Number(item.total) || 0,
      approved: Number(item.approved) || 0,
      rejected: Number(item.rejected) || 0,
      pending: Number(item.pending) || 0,
    }));
  }, [topProvinces, isTh]);

  const monthlyData = useMemo(() => {
    if (!monthlyTrend) return [];
    return (monthlyTrend as any[]).map((item: any) => ({
      month: item.month,
      count: Number(item.count) || 0,
    }));
  }, [monthlyTrend]);

  const serviceData = useMemo(() => {
    if (!byService) return [];
    return (byService as any[]).map((item: any) => ({
      name: SERVICE_LABELS[item.serviceType]?.[language] || item.serviceType,
      value: Number(item.count) || 0,
    }));
  }, [byService, language]);

  const revenueData = useMemo(() => {
    if (!revenueByMonth) return [];
    return (revenueByMonth as any[]).map((item: any) => ({
      month: item.month,
      revenue: Number(item.total) || 0,
      count: Number(item.count) || 0,
    }));
  }, [revenueByMonth]);

  // KPI cards
  const kpiCards = useMemo(() => {
    if (!kpis) return [];
    const k = kpis as any;
    const monthChange = k.lastMonthApps > 0
      ? Math.round(((k.thisMonthApps - k.lastMonthApps) / k.lastMonthApps) * 100)
      : 0;
    const revChange = k.lastMonthRevenue > 0
      ? Math.round(((k.thisMonthRevenue - k.lastMonthRevenue) / k.lastMonthRevenue) * 100)
      : 0;
    return [
      {
        title: isTh ? "คำขอทั้งหมด" : "Total Applications",
        value: k.totalApplications?.toLocaleString() || "0",
        change: monthChange,
        icon: FileText,
        color: "text-blue-600",
        bg: "bg-blue-50 dark:bg-blue-950/30",
      },
      {
        title: isTh ? "อัตราอนุมัติ" : "Approval Rate",
        value: `${k.approvalRate || 0}%`,
        change: null,
        icon: Target,
        color: "text-emerald-600",
        bg: "bg-emerald-50 dark:bg-emerald-950/30",
      },
      {
        title: isTh ? "ใบอนุญาตออกแล้ว" : "Permits Issued",
        value: k.totalPermits?.toLocaleString() || "0",
        change: null,
        icon: CheckCircle,
        color: "text-teal-600",
        bg: "bg-teal-50 dark:bg-teal-950/30",
      },
      {
        title: isTh ? "รายได้รวม" : "Total Revenue",
        value: `฿${(k.totalRevenue || 0).toLocaleString()}`,
        change: revChange,
        icon: TrendingUp,
        color: "text-violet-600",
        bg: "bg-violet-50 dark:bg-violet-950/30",
      },
      {
        title: isTh ? "คำขอรอดำเนินการ" : "Pending Applications",
        value: k.pendingCount?.toLocaleString() || "0",
        change: null,
        icon: Clock,
        color: "text-amber-600",
        bg: "bg-amber-50 dark:bg-amber-950/30",
      },
      {
        title: isTh ? "คำขอเดือนนี้" : "This Month",
        value: k.thisMonthApps?.toLocaleString() || "0",
        change: monthChange,
        icon: Calendar,
        color: "text-pink-600",
        bg: "bg-pink-50 dark:bg-pink-950/30",
      },
    ];
  }, [kpis, isTh]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="bg-popover text-popover-foreground border rounded-lg p-3 shadow-lg text-sm">
        <p className="font-medium mb-1">{label}</p>
        {payload.map((entry: any, i: number) => (
          <p key={i} style={{ color: entry.color }} className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: entry.color }} />
            {entry.name}: <span className="font-semibold">{typeof entry.value === "number" ? entry.value.toLocaleString() : entry.value}</span>
          </p>
        ))}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-3 text-muted-foreground">{isTh ? "กำลังโหลดข้อมูลวิเคราะห์..." : "Loading analytics..."}</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Activity className="h-6 w-6 text-primary" />
            {isTh ? "แดชบอร์ดวิเคราะห์" : "Analytics Dashboard"}
          </h1>
          <p className="text-muted-foreground mt-1">
            {isTh ? "สถิติเชิงลึกและการวิเคราะห์ข้อมูลคำขออนุญาต" : "In-depth statistics and application analytics"}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => window.print()}>
          <Download className="h-4 w-4 mr-2" />
          {isTh ? "ส่งออก" : "Export"}
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {kpiCards.map((kpi, i) => (
          <Card key={i} className="relative overflow-hidden">
            <CardContent className="p-4">
              <div className={`absolute top-3 right-3 p-2 rounded-lg ${kpi.bg}`}>
                <kpi.icon className={`h-4 w-4 ${kpi.color}`} />
              </div>
              <p className="text-xs text-muted-foreground mb-1">{kpi.title}</p>
              <p className="text-xl font-bold">{kpi.value}</p>
              {kpi.change !== null && (
                <div className={`flex items-center gap-1 mt-1 text-xs ${kpi.change > 0 ? "text-emerald-600" : kpi.change < 0 ? "text-red-600" : "text-muted-foreground"}`}>
                  {kpi.change > 0 ? <ArrowUpRight className="h-3 w-3" /> : kpi.change < 0 ? <ArrowDownRight className="h-3 w-3" /> : <Minus className="h-3 w-3" />}
                  {Math.abs(kpi.change)}% {isTh ? "จากเดือนก่อน" : "vs last month"}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">
            <BarChart3 className="h-4 w-4 mr-1" />
            {isTh ? "ภาพรวม" : "Overview"}
          </TabsTrigger>
          <TabsTrigger value="performance">
            <Timer className="h-4 w-4 mr-1" />
            {isTh ? "ประสิทธิภาพ" : "Performance"}
          </TabsTrigger>
          <TabsTrigger value="geographic">
            <MapPin className="h-4 w-4 mr-1" />
            {isTh ? "ภูมิศาสตร์" : "Geographic"}
          </TabsTrigger>
          <TabsTrigger value="trends">
            <TrendingUp className="h-4 w-4 mr-1" />
            {isTh ? "แนวโน้ม" : "Trends"}
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Monthly Applications Trend */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-primary" />
                  {isTh ? "จำนวนคำขอรายเดือน" : "Monthly Applications"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={monthlyData}>
                    <defs>
                      <linearGradient id="colorApps" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#059669" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="count" stroke="#059669" fill="url(#colorApps)" name={isTh ? "จำนวนคำขอ" : "Applications"} strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Service Type Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <PieChartIcon className="h-4 w-4 text-primary" />
                  {isTh ? "สัดส่วนตามประเภทบริการ" : "Distribution by Service Type"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie data={serviceData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={3} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                      {serviceData.map((_: any, i: number) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Revenue by Month */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  {isTh ? "รายได้รายเดือน" : "Monthly Revenue"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <ComposedChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis yAxisId="left" tick={{ fontSize: 11 }} tickFormatter={(v) => `฿${(v / 1000).toFixed(0)}k`} />
                    <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Bar yAxisId="left" dataKey="revenue" fill="#7c3aed" name={isTh ? "รายได้ (฿)" : "Revenue (฿)"} radius={[4, 4, 0, 0]} />
                    <Line yAxisId="right" type="monotone" dataKey="count" stroke="#059669" name={isTh ? "จำนวนรายการ" : "Transactions"} strokeWidth={2} dot={{ r: 3 }} />
                  </ComposedChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Approval Rate by Month */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Target className="h-4 w-4 text-primary" />
                  {isTh ? "อัตราอนุมัติรายเดือน" : "Monthly Approval Rate"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <ComposedChart data={approvalRateData}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
                    <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Bar yAxisId="left" dataKey="approved" stackId="a" fill="#059669" name={isTh ? "อนุมัติ" : "Approved"} radius={[0, 0, 0, 0]} />
                    <Bar yAxisId="left" dataKey="rejected" stackId="a" fill="#dc2626" name={isTh ? "ปฏิเสธ" : "Rejected"} radius={[4, 4, 0, 0]} />
                    <Line yAxisId="right" type="monotone" dataKey="approvalRate" stroke="#0284c7" name={isTh ? "อัตราอนุมัติ (%)" : "Approval Rate (%)"} strokeWidth={2} dot={{ r: 3 }} />
                  </ComposedChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Performance Tab */}
        <TabsContent value="performance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Processing Time by Service */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Timer className="h-4 w-4 text-primary" />
                  {isTh ? "เวลาดำเนินการเฉลี่ยตามประเภท" : "Avg. Processing Time by Service"}
                </CardTitle>
                <CardDescription>
                  {isTh ? "จำนวนวันเฉลี่ยตั้งแต่ยื่นจนเสร็จสิ้น" : "Average days from submission to completion"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={processingTimeData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis type="number" tick={{ fontSize: 11 }} />
                    <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 10 }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Bar dataKey="avgDays" fill="#0284c7" name={isTh ? "เฉลี่ย (วัน)" : "Avg (days)"} radius={[0, 4, 4, 0]} />
                    <Bar dataKey="minDays" fill="#059669" name={isTh ? "ต่ำสุด (วัน)" : "Min (days)"} radius={[0, 4, 4, 0]} />
                    <Bar dataKey="maxDays" fill="#dc2626" name={isTh ? "สูงสุด (วัน)" : "Max (days)"} radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Status Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Activity className="h-4 w-4 text-primary" />
                  {isTh ? "การกระจายตามสถานะ" : "Status Distribution"}
                </CardTitle>
                <CardDescription>
                  {isTh ? "จำนวนคำขอในแต่ละสถานะ พร้อมเวลาเฉลี่ย" : "Applications per status with average time"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <ComposedChart data={statusData}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="status" tick={{ fontSize: 9 }} angle={-30} textAnchor="end" height={60} />
                    <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
                    <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Bar yAxisId="left" dataKey="count" fill="#0d9488" name={isTh ? "จำนวน" : "Count"} radius={[4, 4, 0, 0]} />
                    <Line yAxisId="right" type="monotone" dataKey="avgDays" stroke="#ea580c" name={isTh ? "เวลาเฉลี่ย (วัน)" : "Avg Days"} strokeWidth={2} dot={{ r: 3 }} />
                  </ComposedChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Processing Time Summary Cards */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-base">{isTh ? "สรุปเวลาดำเนินการ" : "Processing Time Summary"}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {processingTimeData.slice(0, 4).map((item: any, i: number) => (
                    <div key={i} className="p-4 rounded-lg border bg-muted/30">
                      <p className="text-xs text-muted-foreground mb-1">{item.name}</p>
                      <p className="text-2xl font-bold text-primary">{item.avgDays}</p>
                      <p className="text-xs text-muted-foreground">{isTh ? "วันเฉลี่ย" : "avg. days"}</p>
                      <div className="flex items-center gap-2 mt-2 text-xs">
                        <Badge variant="outline" className="text-emerald-600">{isTh ? "ต่ำสุด" : "Min"}: {item.minDays}</Badge>
                        <Badge variant="outline" className="text-red-600">{isTh ? "สูงสุด" : "Max"}: {item.maxDays}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{item.count} {isTh ? "คำขอ" : "apps"}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Geographic Tab */}
        <TabsContent value="geographic" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Provinces Bar Chart */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-primary" />
                  {isTh ? "จังหวัดที่มีคำขอมากที่สุด" : "Top Provinces by Applications"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={provinceData}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="province" tick={{ fontSize: 10 }} angle={-30} textAnchor="end" height={80} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Bar dataKey="approved" stackId="a" fill="#059669" name={isTh ? "อนุมัติ" : "Approved"} />
                    <Bar dataKey="pending" stackId="a" fill="#ca8a04" name={isTh ? "รอดำเนินการ" : "Pending"} />
                    <Bar dataKey="rejected" stackId="a" fill="#dc2626" name={isTh ? "ปฏิเสธ" : "Rejected"} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Province Detail Table */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-base">{isTh ? "รายละเอียดรายจังหวัด" : "Province Details"}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-2 font-medium">{isTh ? "จังหวัด" : "Province"}</th>
                        <th className="text-right p-2 font-medium">{isTh ? "ทั้งหมด" : "Total"}</th>
                        <th className="text-right p-2 font-medium">{isTh ? "อนุมัติ" : "Approved"}</th>
                        <th className="text-right p-2 font-medium">{isTh ? "รอดำเนินการ" : "Pending"}</th>
                        <th className="text-right p-2 font-medium">{isTh ? "ปฏิเสธ" : "Rejected"}</th>
                        <th className="text-right p-2 font-medium">{isTh ? "อัตราอนุมัติ" : "Approval Rate"}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {provinceData.map((p: any, i: number) => {
                        const rate = p.total > 0 ? Math.round((p.approved / p.total) * 100) : 0;
                        return (
                          <tr key={i} className="border-b hover:bg-muted/50">
                            <td className="p-2 font-medium">{p.province}</td>
                            <td className="text-right p-2">{p.total}</td>
                            <td className="text-right p-2 text-emerald-600">{p.approved}</td>
                            <td className="text-right p-2 text-amber-600">{p.pending}</td>
                            <td className="text-right p-2 text-red-600">{p.rejected}</td>
                            <td className="text-right p-2">
                              <Badge variant={rate >= 70 ? "default" : rate >= 40 ? "secondary" : "destructive"}>
                                {rate}%
                              </Badge>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Trends Tab */}
        <TabsContent value="trends" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Weekly Trend */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-primary" />
                  {isTh ? "แนวโน้มรายสัปดาห์ (12 สัปดาห์)" : "Weekly Trend (12 Weeks)"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={weeklyTrendData}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="week" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Line type="monotone" dataKey="count" stroke="#7c3aed" name={isTh ? "คำขอ" : "Applications"} strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Hourly Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Clock className="h-4 w-4 text-primary" />
                  {isTh ? "การกระจายตามชั่วโมง" : "Hourly Distribution"}
                </CardTitle>
                <CardDescription>
                  {isTh ? "ช่วงเวลาที่มีการยื่นคำขอมากที่สุด" : "Peak hours for application submissions"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={hourlyData}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="hour" tick={{ fontSize: 9 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="count" name={isTh ? "จำนวนคำขอ" : "Applications"} radius={[4, 4, 0, 0]}>
                      {hourlyData.map((entry: any, i: number) => (
                        <Cell key={i} fill={entry.count > 0 ? (i >= 8 && i <= 16 ? "#059669" : "#64748b") : "#e2e8f0"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Service Radar Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Activity className="h-4 w-4 text-primary" />
                  {isTh ? "เรดาร์ประเภทบริการ" : "Service Type Radar"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <RadarChart data={serviceData}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="name" tick={{ fontSize: 10 }} />
                    <PolarRadiusAxis tick={{ fontSize: 10 }} />
                    <Radar name={isTh ? "จำนวน" : "Count"} dataKey="value" stroke="#059669" fill="#059669" fillOpacity={0.3} />
                  </RadarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Approval Rate Trend */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Target className="h-4 w-4 text-primary" />
                  {isTh ? "แนวโน้มอัตราอนุมัติ" : "Approval Rate Trend"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={approvalRateData}>
                    <defs>
                      <linearGradient id="colorRate" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0284c7" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#0284c7" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="approvalRate" stroke="#0284c7" fill="url(#colorRate)" name={isTh ? "อัตราอนุมัติ (%)" : "Approval Rate (%)"} strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
