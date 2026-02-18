import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import {
  FileText, CheckCircle2, Clock, Award, Banknote, Loader2, TrendingUp, Download,
  FileSpreadsheet, File, BarChart3, PieChart as PieChartIcon, MapPin, LayoutGrid,
  ArrowUpRight, ArrowDownRight, Minus,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend, AreaChart, Area,
} from "recharts";
import { useState, useMemo } from "react";
import { toast } from "sonner";

const COLORS = ["#059669", "#0d9488", "#0891b2", "#2563eb", "#7c3aed", "#c026d3", "#e11d48", "#ea580c", "#ca8a04", "#65a30d"];

const STATUS_COLORS: Record<string, string> = {
  submitted: "#3b82f6",
  under_review: "#f59e0b",
  officer_approved: "#10b981",
  governor_review: "#8b5cf6",
  governor_approved: "#6366f1",
  committee_review: "#ec4899",
  committee_approved: "#14b8a6",
  payment_pending: "#f97316",
  payment_completed: "#22c55e",
  permit_issued: "#059669",
  rejected: "#ef4444",
  cancelled: "#6b7280",
  additional_docs_required: "#eab308",
  expired: "#9ca3af",
};

export default function Dashboard() {
  const { t, language } = useI18n();
  const isTh = language === "th";
  const [activeTab, setActiveTab] = useState("overview");
  const [exporting, setExporting] = useState(false);

  // Data queries
  const { data: stats, isLoading: statsLoading } = trpc.dashboard.stats.useQuery();
  const { data: byService } = trpc.dashboard.byServiceType.useQuery();
  const { data: trend } = trpc.dashboard.monthlyTrend.useQuery();
  const { data: byStatus } = trpc.dashboard.byStatus.useQuery();
  const { data: byProvince } = trpc.dashboard.byProvince.useQuery();
  const { data: serviceByProvince } = trpc.dashboard.serviceByProvince.useQuery();
  const { data: exportData } = trpc.export.dashboardData.useQuery();

  // Stat cards
  const statCards = [
    { icon: FileText, label: t("dashboard.totalApplications"), value: stats?.total || 0, color: "from-blue-500 to-blue-600" },
    { icon: Clock, label: t("dashboard.pendingReview"), value: stats?.pending || 0, color: "from-amber-500 to-amber-600" },
    { icon: CheckCircle2, label: t("dashboard.approved"), value: stats?.approved || 0, color: "from-green-500 to-green-600" },
    { icon: Award, label: t("dashboard.activePermits"), value: stats?.permits || 0, color: "from-purple-500 to-purple-600" },
    { icon: Banknote, label: t("dashboard.revenueCollected"), value: `฿${(stats?.revenue || 0).toLocaleString()}`, color: "from-teal-500 to-teal-600" },
  ];

  // Pie data for service type
  const pieServiceData = useMemo(() => byService?.map((s: any) => ({
    name: t(`service.${s.serviceType}.short`),
    fullName: t(`service.${s.serviceType}`),
    value: s.count,
    serviceType: s.serviceType,
  })) || [], [byService, language]);

  // Pie data for status
  const pieStatusData = useMemo(() => byStatus?.map((s: any) => ({
    name: t(`status.${s.status}`),
    value: s.count,
    status: s.status,
  })) || [], [byStatus, language]);

  // Trend data
  const trendData = useMemo(() => trend?.map((t: any) => ({
    month: t.month,
    count: Number(t.count),
  })).reverse() || [], [trend]);

  // Province data
  const provinceData = useMemo(() => byProvince?.map((p: any) => ({
    province: p.province || (isTh ? "ไม่ระบุ" : "Unspecified"),
    count: Number(p.count),
  })) || [], [byProvince, language]);

  // Service by province cross-tab
  const crossTabData = useMemo(() => {
    if (!serviceByProvince) return { rows: [], serviceTypes: [] as string[] };
    const map: Record<string, Record<string, number>> = {};
    const serviceTypes = new Set<string>();
    const statusMap: Record<string, Record<string, number>> = {};
    (serviceByProvince as any[]).forEach((r: any) => {
      const prov = r.province || (isTh ? "ไม่ระบุ" : "Unspecified");
      if (!map[prov]) map[prov] = {};
      if (!statusMap[prov]) statusMap[prov] = {};
      serviceTypes.add(r.serviceType);
      map[prov][r.serviceType] = (map[prov][r.serviceType] || 0) + Number(r.count);
      statusMap[prov][r.status] = (statusMap[prov][r.status] || 0) + Number(r.count);
    });
    const stArr = Array.from(serviceTypes);
    const rows = Object.entries(map).map(([province, services]) => {
      const total = Object.values(services).reduce((a, b) => a + b, 0);
      return { province, total, ...services };
    }).sort((a, b) => b.total - a.total);
    return { rows, serviceTypes: stArr };
  }, [serviceByProvince, language]);

  // Export handlers
  const handleExportCSV = () => {
    if (!exportData) { toast.error("No data to export"); return; }
    setExporting(true);
    try {
      const headers = isTh
        ? ["เลขที่คำขอ", "ประเภทบริการ", "ผู้ยื่นคำขอ", "สถานะ", "จังหวัด", "วันที่ยื่น"]
        : ["Application No.", "Service Type", "Applicant", "Status", "Province", "Submitted"];
      const rows = (exportData.applications || []).map((a: any) => [
        a.applicationNumber, a.serviceType, a.applicantName || "", a.status, a.locationProvince || "",
        a.submittedAt ? new Date(a.submittedAt).toLocaleDateString(isTh ? "th-TH" : "en-US") : "",
      ]);
      const csv = [headers, ...rows].map(r => r.map((c: string) => `"${c}"`).join(",")).join("\n");
      downloadFile(csv, "forest_report.csv", "text/csv");
      toast.success(isTh ? "ส่งออก CSV สำเร็จ" : "CSV exported");
    } finally { setExporting(false); }
  };

  const handleExportExcel = () => {
    if (!exportData) { toast.error("No data to export"); return; }
    setExporting(true);
    try {
      const xml = generateExcelXML(exportData.applications || [], language);
      downloadFile(xml, "forest_report.xls", "application/vnd.ms-excel");
      toast.success(isTh ? "ส่งออก Excel สำเร็จ" : "Excel exported");
    } finally { setExporting(false); }
  };

  const handleExportPDF = () => {
    if (!exportData) { toast.error("No data to export"); return; }
    setExporting(true);
    try {
      const html = generatePDFHTML(exportData, stats, language, t);
      const w = window.open("", "_blank");
      if (w) { w.document.write(html); w.document.close(); setTimeout(() => w.print(), 500); }
      toast.success(isTh ? "เปิดหน้าพิมพ์ PDF" : "PDF print opened");
    } finally { setExporting(false); }
  };

  if (statsLoading) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-green-600" /></div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t("dashboard.title")}</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isTh ? "ภาพรวมการดำเนินงานของระบบ" : "System operations overview"}
          </p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="border-green-300 text-green-700" disabled={exporting}>
              {exporting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Download className="h-4 w-4 mr-2" />}
              {isTh ? "ส่งออก" : "Export"}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={handleExportCSV}><FileText className="h-4 w-4 mr-2" /> CSV</DropdownMenuItem>
            <DropdownMenuItem onClick={handleExportExcel}><FileSpreadsheet className="h-4 w-4 mr-2" /> Excel</DropdownMenuItem>
            <DropdownMenuItem onClick={handleExportPDF}><File className="h-4 w-4 mr-2" /> PDF</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {statCards.map((card, i) => (
          <Card key={i} className="overflow-hidden">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center shadow-sm`}>
                  <card.icon className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{card.label}</p>
                  <p className="text-xl font-bold text-foreground">{card.value}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid">
          <TabsTrigger value="overview" className="gap-1.5">
            <LayoutGrid className="h-4 w-4" />
            <span className="hidden sm:inline">{isTh ? "ภาพรวม" : "Overview"}</span>
          </TabsTrigger>
          <TabsTrigger value="service" className="gap-1.5">
            <PieChartIcon className="h-4 w-4" />
            <span className="hidden sm:inline">{isTh ? "ประเภทคำขอ" : "By Type"}</span>
          </TabsTrigger>
          <TabsTrigger value="status" className="gap-1.5">
            <BarChart3 className="h-4 w-4" />
            <span className="hidden sm:inline">{isTh ? "ตามสถานะ" : "By Status"}</span>
          </TabsTrigger>
          <TabsTrigger value="province" className="gap-1.5">
            <MapPin className="h-4 w-4" />
            <span className="hidden sm:inline">{isTh ? "ตามจังหวัด" : "By Province"}</span>
          </TabsTrigger>
        </TabsList>

        {/* ─── Overview Tab ─── */}
        <TabsContent value="overview" className="space-y-6 mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Monthly Trend */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-green-600" />
                  {t("dashboard.applicationTrend")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {trendData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={280}>
                    <AreaChart data={trendData}>
                      <defs>
                        <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#059669" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip formatter={(v: any) => [v, isTh ? "จำนวน" : "Count"]} />
                      <Area type="monotone" dataKey="count" stroke="#059669" strokeWidth={2} fill="url(#colorCount)"
                        name={isTh ? "จำนวนคำขอ" : "Applications"} />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[280px] flex items-center justify-center text-muted-foreground text-sm">{t("common.noData")}</div>
                )}
              </CardContent>
            </Card>

            {/* Service Type Pie */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{t("dashboard.byServiceType")}</CardTitle>
              </CardHeader>
              <CardContent>
                {pieServiceData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie data={pieServiceData} cx="50%" cy="50%" innerRadius={55} outerRadius={95} paddingAngle={3} dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                        {pieServiceData.map((_: any, i: number) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[280px] flex items-center justify-center text-muted-foreground text-sm">{t("common.noData")}</div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Quick Status + Province Summary */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{isTh ? "สรุปตามสถานะ" : "Status Summary"}</CardTitle>
              </CardHeader>
              <CardContent>
                {pieStatusData.length > 0 ? (
                  <div className="space-y-2">
                    {pieStatusData.sort((a, b) => b.value - a.value).map((s, i) => {
                      const total = pieStatusData.reduce((acc, x) => acc + x.value, 0);
                      const pct = total > 0 ? ((s.value / total) * 100).toFixed(1) : "0";
                      return (
                        <div key={i} className="flex items-center gap-3">
                          <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: STATUS_COLORS[s.status] || "#6b7280" }} />
                          <span className="text-sm flex-1 truncate">{s.name}</span>
                          <span className="text-sm font-semibold tabular-nums">{s.value}</span>
                          <span className="text-xs text-muted-foreground w-12 text-right">{pct}%</span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-10 text-center text-muted-foreground text-sm">{t("common.noData")}</div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{isTh ? "สรุปตามจังหวัด (Top 10)" : "Province Summary (Top 10)"}</CardTitle>
              </CardHeader>
              <CardContent>
                {provinceData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={provinceData.slice(0, 10)} layout="vertical" margin={{ left: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis type="number" tick={{ fontSize: 11 }} />
                      <YAxis dataKey="province" type="category" width={100} tick={{ fontSize: 10 }} />
                      <Tooltip formatter={(v: any) => [v, isTh ? "จำนวน" : "Count"]} />
                      <Bar dataKey="count" fill="#059669" radius={[0, 4, 4, 0]} barSize={20} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[280px] flex items-center justify-center text-muted-foreground text-sm">{t("common.noData")}</div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ─── By Service Type Tab ─── */}
        <TabsContent value="service" className="space-y-6 mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Pie Chart */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{isTh ? "สัดส่วนตามประเภทคำขอ" : "Distribution by Service Type"}</CardTitle>
              </CardHeader>
              <CardContent>
                {pieServiceData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={350}>
                    <PieChart>
                      <Pie data={pieServiceData} cx="50%" cy="50%" innerRadius={70} outerRadius={120} paddingAngle={3} dataKey="value">
                        {pieServiceData.map((_: any, i: number) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v: any, _: any, props: any) => [v, props.payload.name]} />
                      <Legend formatter={(value: any, entry: any) => <span className="text-xs">{entry.payload?.name}</span>} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[350px] flex items-center justify-center text-muted-foreground text-sm">{t("common.noData")}</div>
                )}
              </CardContent>
            </Card>

            {/* Bar Chart */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{isTh ? "จำนวนตามประเภทคำขอ" : "Count by Service Type"}</CardTitle>
              </CardHeader>
              <CardContent>
                {pieServiceData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={pieServiceData} layout="vertical" margin={{ left: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis type="number" tick={{ fontSize: 11 }} />
                      <YAxis dataKey="name" type="category" width={140} tick={{ fontSize: 10 }} />
                      <Tooltip formatter={(v: any) => [v, isTh ? "จำนวน" : "Count"]} />
                      <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={24}>
                        {pieServiceData.map((_: any, i: number) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[350px] flex items-center justify-center text-muted-foreground text-sm">{t("common.noData")}</div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Service Type Table */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">{isTh ? "ตารางสรุปตามประเภทคำขอ" : "Service Type Summary Table"}</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>#</TableHead>
                    <TableHead>{isTh ? "ประเภทบริการ" : "Service Type"}</TableHead>
                    <TableHead className="text-right">{isTh ? "จำนวน" : "Count"}</TableHead>
                    <TableHead className="text-right">{isTh ? "สัดส่วน" : "Share"}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pieServiceData.length === 0 ? (
                    <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">{t("common.noData")}</TableCell></TableRow>
                  ) : (
                    pieServiceData.sort((a: any, b: any) => b.value - a.value).map((s: any, i: number) => {
                      const total = pieServiceData.reduce((acc: number, x: any) => acc + x.value, 0);
                      return (
                        <TableRow key={i}>
                          <TableCell>{i + 1}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                              {s.fullName || s.name}
                            </div>
                          </TableCell>
                          <TableCell className="text-right font-semibold tabular-nums">{s.value}</TableCell>
                          <TableCell className="text-right text-muted-foreground">{total > 0 ? ((s.value / total) * 100).toFixed(1) : 0}%</TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─── By Status Tab ─── */}
        <TabsContent value="status" className="space-y-6 mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Status Pie */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{isTh ? "สัดส่วนตามสถานะ" : "Distribution by Status"}</CardTitle>
              </CardHeader>
              <CardContent>
                {pieStatusData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={350}>
                    <PieChart>
                      <Pie data={pieStatusData} cx="50%" cy="50%" innerRadius={70} outerRadius={120} paddingAngle={2} dataKey="value">
                        {pieStatusData.map((s: any, i: number) => (
                          <Cell key={i} fill={STATUS_COLORS[s.status] || COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend formatter={(value: any, entry: any) => <span className="text-xs">{entry.payload?.name}</span>} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[350px] flex items-center justify-center text-muted-foreground text-sm">{t("common.noData")}</div>
                )}
              </CardContent>
            </Card>

            {/* Status Bar */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{isTh ? "จำนวนตามสถานะ" : "Count by Status"}</CardTitle>
              </CardHeader>
              <CardContent>
                {pieStatusData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={pieStatusData.sort((a, b) => b.value - a.value)} layout="vertical" margin={{ left: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis type="number" tick={{ fontSize: 11 }} />
                      <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 10 }} />
                      <Tooltip formatter={(v: any) => [v, isTh ? "จำนวน" : "Count"]} />
                      <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={20}>
                        {pieStatusData.map((s: any, i: number) => (
                          <Cell key={i} fill={STATUS_COLORS[s.status] || COLORS[i % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[350px] flex items-center justify-center text-muted-foreground text-sm">{t("common.noData")}</div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Status Table */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">{isTh ? "ตารางสรุปตามสถานะ" : "Status Summary Table"}</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>#</TableHead>
                    <TableHead>{isTh ? "สถานะ" : "Status"}</TableHead>
                    <TableHead className="text-right">{isTh ? "จำนวน" : "Count"}</TableHead>
                    <TableHead className="text-right">{isTh ? "สัดส่วน" : "Share"}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pieStatusData.length === 0 ? (
                    <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">{t("common.noData")}</TableCell></TableRow>
                  ) : (
                    pieStatusData.sort((a, b) => b.value - a.value).map((s, i) => {
                      const total = pieStatusData.reduce((acc, x) => acc + x.value, 0);
                      return (
                        <TableRow key={i}>
                          <TableCell>{i + 1}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: STATUS_COLORS[s.status] || "#6b7280" }} />
                              <Badge variant="outline" className="text-xs">{s.name}</Badge>
                            </div>
                          </TableCell>
                          <TableCell className="text-right font-semibold tabular-nums">{s.value}</TableCell>
                          <TableCell className="text-right text-muted-foreground">{total > 0 ? ((s.value / total) * 100).toFixed(1) : 0}%</TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─── By Province Tab ─── */}
        <TabsContent value="province" className="space-y-6 mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Province Bar */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{isTh ? "จำนวนคำขอตามจังหวัด" : "Applications by Province"}</CardTitle>
              </CardHeader>
              <CardContent>
                {provinceData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={Math.max(350, provinceData.length * 30)}>
                    <BarChart data={provinceData} layout="vertical" margin={{ left: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis type="number" tick={{ fontSize: 11 }} />
                      <YAxis dataKey="province" type="category" width={110} tick={{ fontSize: 10 }} />
                      <Tooltip formatter={(v: any) => [v, isTh ? "จำนวน" : "Count"]} />
                      <Bar dataKey="count" fill="#059669" radius={[0, 4, 4, 0]} barSize={20} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[350px] flex items-center justify-center text-muted-foreground text-sm">{t("common.noData")}</div>
                )}
              </CardContent>
            </Card>

            {/* Province Pie */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{isTh ? "สัดส่วนตามจังหวัด" : "Province Distribution"}</CardTitle>
              </CardHeader>
              <CardContent>
                {provinceData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={350}>
                    <PieChart>
                      <Pie data={provinceData.slice(0, 10)} cx="50%" cy="50%" innerRadius={70} outerRadius={120} paddingAngle={2} dataKey="count"
                        label={({ province, percent }) => `${province} ${(percent * 100).toFixed(0)}%`}>
                        {provinceData.slice(0, 10).map((_: any, i: number) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[350px] flex items-center justify-center text-muted-foreground text-sm">{t("common.noData")}</div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Cross-tab: Province x Service Type */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">{isTh ? "ตารางสรุป จังหวัด × ประเภทคำขอ" : "Province × Service Type Summary"}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="sticky left-0 bg-background z-10">{isTh ? "จังหวัด" : "Province"}</TableHead>
                      {crossTabData.serviceTypes.map(st => (
                        <TableHead key={st} className="text-center text-xs whitespace-nowrap">{t(`service.${st}.short`)}</TableHead>
                      ))}
                      <TableHead className="text-right font-bold">{isTh ? "รวม" : "Total"}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {crossTabData.rows.length === 0 ? (
                      <TableRow><TableCell colSpan={crossTabData.serviceTypes.length + 2} className="text-center py-8 text-muted-foreground">{t("common.noData")}</TableCell></TableRow>
                    ) : (
                      crossTabData.rows.map((row: any, i: number) => (
                        <TableRow key={i}>
                          <TableCell className="sticky left-0 bg-background z-10 font-medium flex items-center gap-1.5">
                            <MapPin className="h-3 w-3 text-muted-foreground" />
                            {row.province}
                          </TableCell>
                          {crossTabData.serviceTypes.map(st => (
                            <TableCell key={st} className="text-center tabular-nums">
                              {row[st] || <span className="text-muted-foreground">—</span>}
                            </TableCell>
                          ))}
                          <TableCell className="text-right font-bold tabular-nums">{row.total}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* Province Detail Table */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">{isTh ? "รายละเอียดตามจังหวัด" : "Province Details"}</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>#</TableHead>
                    <TableHead>{isTh ? "จังหวัด" : "Province"}</TableHead>
                    <TableHead className="text-right">{isTh ? "จำนวนคำขอ" : "Applications"}</TableHead>
                    <TableHead className="text-right">{isTh ? "สัดส่วน" : "Share"}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {provinceData.length === 0 ? (
                    <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">{t("common.noData")}</TableCell></TableRow>
                  ) : (
                    provinceData.map((p, i) => {
                      const total = provinceData.reduce((acc, x) => acc + x.count, 0);
                      return (
                        <TableRow key={i}>
                          <TableCell>{i + 1}</TableCell>
                          <TableCell className="font-medium flex items-center gap-1.5">
                            <MapPin className="h-3 w-3 text-green-600" />
                            {p.province}
                          </TableCell>
                          <TableCell className="text-right font-semibold tabular-nums">{p.count}</TableCell>
                          <TableCell className="text-right text-muted-foreground">{total > 0 ? ((p.count / total) * 100).toFixed(1) : 0}%</TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ─── Export Helpers ───

function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob(["\uFEFF" + content], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function escapeXml(str: string): string {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function generateExcelXML(apps: any[], language: string): string {
  const isTh = language === "th";
  const headers = isTh
    ? ["เลขที่คำขอ", "ประเภทบริการ", "ผู้ยื่นคำขอ", "สถานะ", "จังหวัด", "วันที่ยื่น"]
    : ["Application No.", "Service Type", "Applicant", "Status", "Province", "Submitted"];
  const rows = apps.map((a: any) => [
    a.applicationNumber, a.serviceType, a.applicantName || "-", a.status, a.locationProvince || "-",
    a.submittedAt ? new Date(a.submittedAt).toLocaleDateString(isTh ? "th-TH" : "en-US") : "-",
  ]);
  return `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
<Styles>
<Style ss:ID="header"><Font ss:Bold="1" ss:Size="11"/><Interior ss:Color="#059669" ss:Pattern="Solid"/><Font ss:Color="#FFFFFF" ss:Bold="1"/></Style>
<Style ss:ID="data"><Font ss:Size="10"/></Style>
</Styles>
<Worksheet ss:Name="Applications">
<Table>
<Row ss:StyleID="header">${headers.map(h => `<Cell><Data ss:Type="String">${escapeXml(h)}</Data></Cell>`).join("")}</Row>
${rows.map(r => `<Row ss:StyleID="data">${r.map((c: string) => `<Cell><Data ss:Type="String">${escapeXml(c)}</Data></Cell>`).join("")}</Row>`).join("\n")}
</Table>
</Worksheet>
</Workbook>`;
}

function generatePDFHTML(exportData: any, stats: any, language: string, t: (key: string) => string): string {
  const isTh = language === "th";
  const apps = exportData.applications || [];
  const title = isTh ? "รายงานภาพรวมระบบบริการอัจฉริยะ กรมป่าไม้" : "Forest Smart Service Platform Report";
  const date = new Date().toLocaleDateString(isTh ? "th-TH" : "en-US", { year: "numeric", month: "long", day: "numeric" });
  return `<!DOCTYPE html><html><head><meta charset="UTF-8">
<title>${title}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;600;700&display=swap');
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Sarabun', sans-serif; padding: 40px; color: #1a1a1a; font-size: 12px; }
  h1 { font-size: 20px; color: #059669; margin-bottom: 4px; }
  h2 { font-size: 14px; color: #059669; margin: 24px 0 8px; border-bottom: 2px solid #059669; padding-bottom: 4px; }
  .date { color: #666; font-size: 11px; margin-bottom: 20px; }
  .stats { display: flex; gap: 12px; margin-bottom: 20px; flex-wrap: wrap; }
  .stat { background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 12px 16px; flex: 1; min-width: 120px; }
  .stat-value { font-size: 22px; font-weight: 700; color: #059669; }
  .stat-label { font-size: 10px; color: #666; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; }
  th { background: #059669; color: white; padding: 8px 10px; text-align: left; font-size: 11px; }
  td { padding: 6px 10px; border-bottom: 1px solid #e5e7eb; font-size: 11px; }
  tr:nth-child(even) { background: #f9fafb; }
  .footer { margin-top: 30px; text-align: center; color: #999; font-size: 10px; border-top: 1px solid #e5e7eb; padding-top: 10px; }
  @media print { body { padding: 20px; } }
</style></head><body>
<h1>${title}</h1>
<p class="date">${isTh ? "วันที่ออกรายงาน" : "Report Date"}: ${date}</p>
<div class="stats">
  <div class="stat"><div class="stat-value">${stats?.total || 0}</div><div class="stat-label">${t("dashboard.totalApplications")}</div></div>
  <div class="stat"><div class="stat-value">${stats?.pending || 0}</div><div class="stat-label">${t("dashboard.pendingReview")}</div></div>
  <div class="stat"><div class="stat-value">${stats?.approved || 0}</div><div class="stat-label">${t("dashboard.approved")}</div></div>
  <div class="stat"><div class="stat-value">${stats?.permits || 0}</div><div class="stat-label">${t("dashboard.activePermits")}</div></div>
  <div class="stat"><div class="stat-value">฿${(stats?.revenue || 0).toLocaleString()}</div><div class="stat-label">${t("dashboard.revenueCollected")}</div></div>
</div>
<h2>${isTh ? "รายการคำขอทั้งหมด" : "All Applications"}</h2>
<table>
<tr><th>#</th><th>${isTh ? "เลขที่คำขอ" : "App No."}</th><th>${isTh ? "ประเภท" : "Type"}</th><th>${isTh ? "ผู้ยื่น" : "Applicant"}</th><th>${isTh ? "สถานะ" : "Status"}</th><th>${isTh ? "จังหวัด" : "Province"}</th><th>${isTh ? "วันที่ยื่น" : "Submitted"}</th></tr>
${apps.map((a: any, i: number) => `<tr><td>${i + 1}</td><td>${a.applicationNumber}</td><td>${a.serviceType}</td><td>${a.applicantName || "-"}</td><td>${a.status}</td><td>${a.locationProvince || "-"}</td><td>${a.submittedAt ? new Date(a.submittedAt).toLocaleDateString(isTh ? "th-TH" : "en-US") : "-"}</td></tr>`).join("")}
</table>
<div class="footer">${isTh ? "ระบบบริการอัจฉริยะ กรมป่าไม้ | Forest Smart Service Platform" : "Forest Smart Service Platform | Royal Forest Department"}</div>
</body></html>`;
}
