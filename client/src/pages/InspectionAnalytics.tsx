import { useState, useMemo, useRef, useCallback } from "react";
import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, AreaChart, Area, ComposedChart,
} from "recharts";
import {
  TrendingUp, CheckCircle, XCircle, Clock, CalendarDays, Users, MapPin,
  BarChart3, PieChart as PieChartIcon, Activity, Target, Timer, ArrowUpRight, ArrowDownRight,
  Download, Map as MapIcon,
} from "lucide-react";
import { MapView } from "@/components/Map";

const STATUS_COLORS: Record<string, string> = {
  scheduled: "#3b82f6",
  confirmed: "#6366f1",
  in_progress: "#f59e0b",
  completed: "#10b981",
  cancelled: "#ef4444",
  rescheduled: "#8b5cf6",
};

const RESULT_COLORS: Record<string, string> = {
  passed: "#10b981",
  failed: "#ef4444",
  conditional: "#f59e0b",
  pending: "#94a3b8",
};

const STATUS_LABELS: Record<string, string> = {
  scheduled: "นัดหมาย",
  confirmed: "ยืนยัน",
  in_progress: "กำลังดำเนินการ",
  completed: "เสร็จสิ้น",
  cancelled: "ยกเลิก",
  rescheduled: "เลื่อนนัด",
};

const RESULT_LABELS: Record<string, string> = {
  passed: "ผ่าน",
  failed: "ไม่ผ่าน",
  conditional: "มีเงื่อนไข",
  pending: "รอผล",
};

const WEEKDAY_LABELS = ["อา.", "จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส."];

type TimeRange = "all" | "3m" | "6m" | "1y" | "ytd";

function getDateRange(range: TimeRange): { startDate?: Date; endDate?: Date } {
  const now = new Date();
  switch (range) {
    case "3m": {
      const d = new Date(); d.setMonth(d.getMonth() - 3);
      return { startDate: d, endDate: now };
    }
    case "6m": {
      const d = new Date(); d.setMonth(d.getMonth() - 6);
      return { startDate: d, endDate: now };
    }
    case "1y": {
      const d = new Date(); d.setFullYear(d.getFullYear() - 1);
      return { startDate: d, endDate: now };
    }
    case "ytd": {
      const d = new Date(now.getFullYear(), 0, 1);
      return { startDate: d, endDate: now };
    }
    default:
      return {};
  }
}

function KPICard({ title, value, subtitle, icon: Icon, color, trend }: {
  title: string; value: string | number; subtitle?: string;
  icon: React.ComponentType<{ className?: string }>; color: string;
  trend?: { value: number; label: string };
}) {
  return (
    <Card className="relative overflow-hidden">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{title}</p>
            <p className="text-2xl font-bold mt-1">{value}</p>
            {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
            {trend && (
              <div className={`flex items-center gap-1 mt-1.5 text-xs font-medium ${trend.value >= 0 ? "text-green-600" : "text-red-500"}`}>
                {trend.value >= 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                <span>{Math.abs(trend.value)}% {trend.label}</span>
              </div>
            )}
          </div>
          <div className={`p-2.5 rounded-xl ${color}`}>
            <Icon className="h-5 w-5 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ChartSkeleton() {
  return (
    <Card>
      <CardHeader><Skeleton className="h-5 w-40" /></CardHeader>
      <CardContent><Skeleton className="h-64 w-full rounded-lg" /></CardContent>
    </Card>
  );
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-popover text-popover-foreground border rounded-lg shadow-lg p-3 text-sm">
      <p className="font-medium mb-1">{label}</p>
      {payload.map((entry: any, i: number) => (
        <div key={i} className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
          <span className="text-muted-foreground">{entry.name}:</span>
          <span className="font-medium">{entry.value}</span>
        </div>
      ))}
    </div>
  );
};

export default function InspectionAnalytics() {
  const { language } = useI18n();
  const [timeRange, setTimeRange] = useState<TimeRange>("1y");

  const dateRange = useMemo(() => getDateRange(timeRange), [timeRange]);

  const { data, isLoading } = trpc.inspectionAnalytics.overview.useQuery(
    dateRange.startDate || dateRange.endDate
      ? { startDate: dateRange.startDate, endDate: dateRange.endDate }
      : undefined
  );

  const monthlyData = useMemo(() => {
    if (!data?.monthlyTrend) return [];
    return data.monthlyTrend.map(m => ({
      ...m,
      monthLabel: m.month.split("-").reverse().join("/"),
      passRate: m.completed > 0 ? Math.round((m.passed / m.completed) * 100) : 0,
    }));
  }, [data?.monthlyTrend]);

  const statusData = useMemo(() => {
    if (!data?.statusDistribution) return [];
    return data.statusDistribution.map(s => ({
      name: STATUS_LABELS[s.status] || s.status,
      value: s.count,
      color: STATUS_COLORS[s.status] || "#94a3b8",
    }));
  }, [data?.statusDistribution]);

  const resultData = useMemo(() => {
    if (!data?.resultDistribution) return [];
    return data.resultDistribution.map(r => ({
      name: RESULT_LABELS[r.result] || r.result,
      value: r.count,
      color: RESULT_COLORS[r.result] || "#94a3b8",
    }));
  }, [data?.resultDistribution]);

  const weekdayData = useMemo(() => {
    if (!data?.weekdayDistribution) return [];
    const allDays = Array.from({ length: 7 }, (_, i) => ({
      day: WEEKDAY_LABELS[i],
      count: 0,
      fullMark: 50,
    }));
    for (const w of data.weekdayDistribution) {
      const idx = w.weekday - 1; // DAYOFWEEK: 1=Sun
      if (idx >= 0 && idx < 7) allDays[idx].count = w.count;
    }
    return allDays;
  }, [data?.weekdayDistribution]);

  const workloadData = useMemo(() => {
    if (!data?.inspectorWorkload) return [];
    return data.inspectorWorkload.slice(0, 10).map(w => ({
      name: w.inspectorName.length > 15 ? w.inspectorName.slice(0, 15) + "…" : w.inspectorName,
      fullName: w.inspectorName,
      total: w.total,
      completed: w.completed,
      passed: w.passed,
      failed: w.failed,
      pending: w.pending,
      passRate: w.completed > 0 ? Math.round((w.passed / w.completed) * 100) : 0,
    }));
  }, [data?.inspectorWorkload]);

  const provinceData = useMemo(() => {
    if (!data?.provinceDistribution) return [];
    return data.provinceDistribution.slice(0, 10).map(p => ({
      name: p.province.length > 12 ? p.province.slice(0, 12) + "…" : p.province,
      fullName: p.province,
      total: p.total,
      passed: p.passed,
      failed: p.failed,
      passRate: p.completed > 0 ? Math.round((p.passed / p.completed) * 100) : 0,
    }));
  }, [data?.provinceDistribution]);

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-9 w-40" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Card key={i}><CardContent className="p-5"><Skeleton className="h-16 w-full" /></CardContent></Card>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {Array.from({ length: 4 }).map((_, i) => <ChartSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  const s = data?.summary || { total: 0, completed: 0, scheduled: 0, inProgress: 0, cancelled: 0, passRate: 0, avgPerMonth: 0, avgCompletionDays: 0 };

  const handleExportCSV = useCallback(() => {
    if (!data) return;
    const rows: string[][] = [];
    // Summary
    rows.push(["=== สรุปภาพรวม ==="]);
    rows.push(["รายการทั้งหมด", String(s.total)]);
    rows.push(["เสร็จสิ้น", String(s.completed)]);
    rows.push(["อัตราผ่าน (%)", String(s.passRate)]);
    rows.push(["เฉลี่ยต่อเดือน", String(s.avgPerMonth)]);
    rows.push(["เวลาเฉลี่ย (วัน)", String(s.avgCompletionDays)]);
    rows.push([]);
    // Monthly trend
    rows.push(["=== แนวโน้มรายเดือน ==="]);
    rows.push(["เดือน", "ทั้งหมด", "เสร็จสิ้น", "ผ่าน", "ไม่ผ่าน", "มีเงื่อนไข", "ยกเลิก"]);
    for (const m of data.monthlyTrend) {
      rows.push([m.month, String(m.total), String(m.completed), String(m.passed), String(m.failed), String(m.conditional), String(m.cancelled)]);
    }
    rows.push([]);
    // Province
    rows.push(["=== การกระจายตามจังหวัด ==="]);
    rows.push(["จังหวัด", "ทั้งหมด", "เสร็จสิ้น", "ผ่าน", "ไม่ผ่าน"]);
    for (const p of data.provinceDistribution) {
      rows.push([p.province, String(p.total), String(p.completed), String(p.passed), String(p.failed)]);
    }
    rows.push([]);
    // Inspector workload
    rows.push(["=== ภาระงานเจ้าหน้าที่ ==="]);
    rows.push(["ชื่อเจ้าหน้าที่", "ทั้งหมด", "เสร็จสิ้น", "ผ่าน", "ไม่ผ่าน", "รอดำเนินการ"]);
    for (const w of data.inspectorWorkload) {
      rows.push([w.inspectorName, String(w.total), String(w.completed), String(w.passed), String(w.failed), String(w.pending)]);
    }
    // Build CSV with BOM for Thai encoding
    const csvContent = "\uFEFF" + rows.map(r => r.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `inspection-analytics-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [data, s]);

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-green-600" />
            {language === "th" ? "วิเคราะห์การตรวจพื้นที่" : "Inspection Analytics"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {language === "th" ? "ภาพรวมสถิติและแนวโน้มการตรวจสอบพื้นที่" : "Overview of inspection statistics and trends"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleExportCSV} disabled={!data} className="gap-1.5">
            <Download className="h-4 w-4" />
            {language === "th" ? "ส่งออก CSV" : "Export CSV"}
          </Button>
          <Select value={timeRange} onValueChange={(v) => setTimeRange(v as TimeRange)}>
            <SelectTrigger className="w-[160px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{language === "th" ? "ทั้งหมด" : "All Time"}</SelectItem>
              <SelectItem value="3m">{language === "th" ? "3 เดือนล่าสุด" : "Last 3 Months"}</SelectItem>
              <SelectItem value="6m">{language === "th" ? "6 เดือนล่าสุด" : "Last 6 Months"}</SelectItem>
              <SelectItem value="1y">{language === "th" ? "1 ปีล่าสุด" : "Last Year"}</SelectItem>
              <SelectItem value="ytd">{language === "th" ? "ปีนี้" : "Year to Date"}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-4">
        <KPICard
          title={language === "th" ? "ทั้งหมด" : "Total"}
          value={s.total.toLocaleString()}
          subtitle={language === "th" ? "รายการตรวจ" : "inspections"}
          icon={CalendarDays}
          color="bg-blue-500"
        />
        <KPICard
          title={language === "th" ? "เสร็จสิ้น" : "Completed"}
          value={s.completed.toLocaleString()}
          subtitle={`${s.total > 0 ? Math.round((s.completed / s.total) * 100) : 0}% ของทั้งหมด`}
          icon={CheckCircle}
          color="bg-green-500"
        />
        <KPICard
          title={language === "th" ? "อัตราผ่าน" : "Pass Rate"}
          value={`${s.passRate}%`}
          subtitle={language === "th" ? "จากที่ตรวจเสร็จ" : "of completed"}
          icon={Target}
          color="bg-emerald-500"
        />
        <KPICard
          title={language === "th" ? "เฉลี่ย/เดือน" : "Avg/Month"}
          value={s.avgPerMonth}
          subtitle={language === "th" ? "รายการต่อเดือน" : "inspections/month"}
          icon={TrendingUp}
          color="bg-purple-500"
        />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-4">
        <KPICard
          title={language === "th" ? "รอดำเนินการ" : "Scheduled"}
          value={s.scheduled.toLocaleString()}
          icon={Clock}
          color="bg-indigo-500"
        />
        <KPICard
          title={language === "th" ? "กำลังดำเนินการ" : "In Progress"}
          value={s.inProgress.toLocaleString()}
          icon={Activity}
          color="bg-amber-500"
        />
        <KPICard
          title={language === "th" ? "ยกเลิก" : "Cancelled"}
          value={s.cancelled.toLocaleString()}
          icon={XCircle}
          color="bg-red-500"
        />
        <KPICard
          title={language === "th" ? "เวลาเฉลี่ย" : "Avg Duration"}
          value={`${s.avgCompletionDays}`}
          subtitle={language === "th" ? "วัน (สร้าง→เสร็จ)" : "days (create→complete)"}
          icon={Timer}
          color="bg-teal-500"
        />
      </div>

      {/* Charts Row 1: Monthly Trend + Status Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Trend - takes 2 cols */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-blue-500" />
              {language === "th" ? "แนวโน้มรายเดือน" : "Monthly Trend"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {monthlyData.length > 0 ? (
              <ResponsiveContainer width="100%" height={320}>
                <ComposedChart data={monthlyData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="monthLabel" tick={{ fontSize: 11 }} />
                  <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} domain={[0, 100]} unit="%" />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar yAxisId="left" dataKey="total" name={language === "th" ? "ทั้งหมด" : "Total"} fill="#3b82f6" radius={[4, 4, 0, 0]} opacity={0.8} />
                  <Bar yAxisId="left" dataKey="completed" name={language === "th" ? "เสร็จสิ้น" : "Completed"} fill="#10b981" radius={[4, 4, 0, 0]} opacity={0.8} />
                  <Bar yAxisId="left" dataKey="cancelled" name={language === "th" ? "ยกเลิก" : "Cancelled"} fill="#ef4444" radius={[4, 4, 0, 0]} opacity={0.8} />
                  <Line yAxisId="right" type="monotone" dataKey="passRate" name={language === "th" ? "อัตราผ่าน %" : "Pass Rate %"} stroke="#8b5cf6" strokeWidth={2} dot={{ r: 3 }} />
                </ComposedChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-muted-foreground text-sm">
                {language === "th" ? "ยังไม่มีข้อมูล" : "No data available"}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Status Distribution Pie */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <PieChartIcon className="h-4 w-4 text-indigo-500" />
              {language === "th" ? "สถานะ" : "Status Distribution"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {statusData.length > 0 ? (
              <ResponsiveContainer width="100%" height={320}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="45%"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={{ strokeWidth: 1 }}
                  >
                    {statusData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-muted-foreground text-sm">
                {language === "th" ? "ยังไม่มีข้อมูล" : "No data available"}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2: Result Distribution + Weekday Radar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Result Distribution */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Target className="h-4 w-4 text-green-500" />
              {language === "th" ? "ผลการตรวจ" : "Inspection Results"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {resultData.length > 0 ? (
              <div className="flex flex-col items-center">
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={resultData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={95}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {resultData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-wrap justify-center gap-4 mt-2">
                  {resultData.map((entry, i) => (
                    <div key={i} className="flex items-center gap-1.5 text-sm">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
                      <span>{entry.name}</span>
                      <span className="font-semibold">({entry.value})</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-muted-foreground text-sm">
                {language === "th" ? "ยังไม่มีข้อมูล" : "No data available"}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Weekday Radar */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-purple-500" />
              {language === "th" ? "การกระจายตามวัน" : "Weekday Distribution"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {weekdayData.some(d => d.count > 0) ? (
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={weekdayData}>
                  <PolarGrid strokeDasharray="3 3" />
                  <PolarAngleAxis dataKey="day" tick={{ fontSize: 12 }} />
                  <PolarRadiusAxis tick={{ fontSize: 10 }} />
                  <Radar
                    name={language === "th" ? "จำนวนตรวจ" : "Inspections"}
                    dataKey="count"
                    stroke="#8b5cf6"
                    fill="#8b5cf6"
                    fillOpacity={0.3}
                  />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-muted-foreground text-sm">
                {language === "th" ? "ยังไม่มีข้อมูล" : "No data available"}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 3: Inspector Workload */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Users className="h-4 w-4 text-amber-500" />
            {language === "th" ? "ภาระงานเจ้าหน้าที่ (Top 10)" : "Inspector Workload (Top 10)"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {workloadData.length > 0 ? (
            <ResponsiveContainer width="100%" height={Math.max(300, workloadData.length * 45)}>
              <BarChart data={workloadData} layout="vertical" margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 11 }} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const d = payload[0].payload;
                    return (
                      <div className="bg-popover text-popover-foreground border rounded-lg shadow-lg p-3 text-sm">
                        <p className="font-medium mb-1">{d.fullName}</p>
                        <div className="space-y-0.5">
                          <p>ทั้งหมด: <b>{d.total}</b></p>
                          <p>เสร็จสิ้น: <b>{d.completed}</b></p>
                          <p>ผ่าน: <b className="text-green-600">{d.passed}</b></p>
                          <p>ไม่ผ่าน: <b className="text-red-500">{d.failed}</b></p>
                          <p>รอดำเนินการ: <b className="text-blue-500">{d.pending}</b></p>
                          <p>อัตราผ่าน: <b className="text-purple-600">{d.passRate}%</b></p>
                        </div>
                      </div>
                    );
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="completed" name={language === "th" ? "เสร็จสิ้น" : "Completed"} stackId="a" fill="#10b981" radius={[0, 0, 0, 0]} />
                <Bar dataKey="pending" name={language === "th" ? "รอดำเนินการ" : "Pending"} stackId="a" fill="#3b82f6" radius={[0, 0, 0, 0]} />
                <Bar dataKey="failed" name={language === "th" ? "ไม่ผ่าน" : "Failed"} stackId="a" fill="#ef4444" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-muted-foreground text-sm">
              {language === "th" ? "ยังไม่มีข้อมูล" : "No data available"}
            </div>
          )}
        </CardContent>
      </Card>

      {/* GPS Heatmap */}
      {data?.gpsLocations && data.gpsLocations.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <MapIcon className="h-4 w-4 text-green-600" />
              {language === "th" ? "แผนที่จุดตรวจสอบ" : "Inspection Locations Map"}
              <span className="text-xs font-normal text-muted-foreground ml-2">
                ({data.gpsLocations.length} {language === "th" ? "จุด" : "locations"})
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[400px] rounded-lg overflow-hidden border">
              <MapView
                initialCenter={{
                  lat: data.gpsLocations[0]?.lat || 13.7563,
                  lng: data.gpsLocations[0]?.lng || 100.5018,
                }}
                initialZoom={6}
                onMapReady={(map) => {
                  const bounds = new google.maps.LatLngBounds();
                  const RESULT_PIN_COLORS: Record<string, string> = {
                    passed: "#10b981",
                    failed: "#ef4444",
                    conditional: "#f59e0b",
                    pending: "#3b82f6",
                  };
                  for (const loc of data.gpsLocations) {
                    const pos = { lat: loc.lat, lng: loc.lng };
                    bounds.extend(pos);
                    const pinColor = RESULT_PIN_COLORS[loc.result || "pending"] || "#3b82f6";
                    const pinEl = document.createElement("div");
                    pinEl.style.cssText = `width:14px;height:14px;border-radius:50%;background:${pinColor};border:2px solid white;box-shadow:0 1px 3px rgba(0,0,0,0.3);cursor:pointer;`;
                    const marker = new google.maps.marker.AdvancedMarkerElement({
                      map,
                      position: pos,
                      content: pinEl,
                      title: `${loc.applicationNumber} - ${loc.inspectorName}`,
                    });
                    const infoWindow = new google.maps.InfoWindow({
                      content: `<div style="font-size:13px;padding:4px;"><b>${loc.applicationNumber}</b><br/>${loc.inspectorName}<br/><span style="color:${pinColor};font-weight:600;">${RESULT_LABELS[loc.result || "pending"] || loc.result}</span></div>`,
                    });
                    marker.addListener("click", () => infoWindow.open({ anchor: marker, map }));
                  }
                  if (data.gpsLocations.length > 1) {
                    map.fitBounds(bounds, 40);
                  }
                }}
              />
            </div>
            <div className="flex flex-wrap gap-4 mt-3 justify-center">
              {Object.entries(RESULT_COLORS).map(([key, color]) => (
                <div key={key} className="flex items-center gap-1.5 text-xs">
                  <div className="w-3 h-3 rounded-full border border-white shadow-sm" style={{ backgroundColor: color }} />
                  <span>{RESULT_LABELS[key] || key}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Charts Row 4: Province Distribution */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <MapPin className="h-4 w-4 text-teal-500" />
            {language === "th" ? "การกระจายตามจังหวัด (Top 10)" : "Province Distribution (Top 10)"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {provinceData.length > 0 ? (
            <ResponsiveContainer width="100%" height={350}>
              <ComposedChart data={provinceData} margin={{ top: 5, right: 30, left: 10, bottom: 60 }}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} height={60} angle={-35} />
                <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} domain={[0, 100]} unit="%" />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const d = payload[0].payload;
                    return (
                      <div className="bg-popover text-popover-foreground border rounded-lg shadow-lg p-3 text-sm">
                        <p className="font-medium mb-1">{d.fullName}</p>
                        <p>ทั้งหมด: <b>{d.total}</b></p>
                        <p>ผ่าน: <b className="text-green-600">{d.passed}</b></p>
                        <p>ไม่ผ่าน: <b className="text-red-500">{d.failed}</b></p>
                        <p>อัตราผ่าน: <b className="text-purple-600">{d.passRate}%</b></p>
                      </div>
                    );
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar yAxisId="left" dataKey="total" name={language === "th" ? "ทั้งหมด" : "Total"} fill="#3b82f6" radius={[4, 4, 0, 0]} opacity={0.7} />
                <Bar yAxisId="left" dataKey="passed" name={language === "th" ? "ผ่าน" : "Passed"} fill="#10b981" radius={[4, 4, 0, 0]} opacity={0.7} />
                <Bar yAxisId="left" dataKey="failed" name={language === "th" ? "ไม่ผ่าน" : "Failed"} fill="#ef4444" radius={[4, 4, 0, 0]} opacity={0.7} />
                <Line yAxisId="right" type="monotone" dataKey="passRate" name={language === "th" ? "อัตราผ่าน %" : "Pass Rate %"} stroke="#8b5cf6" strokeWidth={2} dot={{ r: 3 }} />
              </ComposedChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-muted-foreground text-sm">
              {language === "th" ? "ยังไม่มีข้อมูล" : "No data available"}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
