import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  FileText, CheckCircle2, Clock, Award, Banknote, Loader2, TrendingUp, TrendingDown,
  Download, FileSpreadsheet, File, BarChart3, PieChart as PieChartIcon, MapPin,
  LayoutGrid, Users, CalendarDays, Filter, X, RefreshCw, Printer,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend, AreaChart, Area,
} from "recharts";
import { useState, useMemo, useCallback } from "react";
import { toast } from "sonner";
import { useRealtimeUpdates } from "@/hooks/useRealtimeUpdates";
import { useAuth } from "@/_core/hooks/useAuth";

const COLORS = ["#059669", "#0d9488", "#0891b2", "#2563eb", "#7c3aed", "#c026d3", "#e11d48", "#ea580c", "#ca8a04", "#65a30d"];

const STATUS_COLORS: Record<string, string> = {
  draft: "#94a3b8", submitted: "#3b82f6", under_review: "#f59e0b",
  additional_docs_required: "#eab308", officer_approved: "#10b981",
  governor_review: "#8b5cf6", governor_approved: "#6366f1",
  committee_review: "#ec4899", committee_approved: "#14b8a6",
  payment_pending: "#f97316", payment_completed: "#22c55e",
  permit_issued: "#059669", rejected: "#ef4444", cancelled: "#6b7280", expired: "#9ca3af",
};

const SERVICE_TYPES = [
  "section_4_1_bangkok", "section_4_1_regional", "section_13_1",
  "section_16", "section_17", "section_18", "section_20",
];

const THAI_PROVINCES = [
  "กรุงเทพมหานคร", "เชียงใหม่", "เชียงราย", "ลำปาง", "ลำพูน", "แม่ฮ่องสอน", "น่าน", "พะเยา", "แพร่",
  "อุตรดิตถ์", "ตาก", "สุโขทัย", "พิษณุโลก", "พิจิตร", "เพชรบูรณ์", "กำแพงเพชร", "นครสวรรค์", "อุทัยธานี",
  "ชัยนาท", "ลพบุรี", "สิงห์บุรี", "อ่างทอง", "สระบุรี", "นครนายก", "ปทุมธานี", "นนทบุรี", "สมุทรปราการ",
  "ฉะเชิงเทรา", "ปราจีนบุรี", "สระแก้ว", "นครราชสีมา", "บุรีรัมย์", "สุรินทร์", "ศรีสะเกษ", "อุบลราชธานี",
  "ยโสธร", "ชัยภูมิ", "อำนาจเจริญ", "หนองบัวลำภู", "ขอนแก่น", "อุดรธานี", "เลย", "หนองคาย", "มหาสารคาม",
  "ร้อยเอ็ด", "กาฬสินธุ์", "สกลนคร", "นครพนม", "มุกดาหาร", "กาญจนบุรี", "ราชบุรี", "สุพรรณบุรี",
  "นครปฐม", "สมุทรสาคร", "สมุทรสงคราม", "เพชรบุรี", "ประจวบคีรีขันธ์", "ชุมพร", "ระนอง", "สุราษฎร์ธานี",
  "พังงา", "กระบี่", "ภูเก็ต", "นครศรีธรรมราช", "ตรัง", "พัทลุง", "สงขลา", "สตูล", "ปัตตานี", "ยะลา",
  "นราธิวาส", "จันทบุรี", "ตราด", "ระยอง", "ชลบุรี", "บึงกาฬ",
];

export default function Dashboard() {
  const { t, language } = useI18n();
  const isTh = language === "th";

  // ─── Filters ───
  const [activeTab, setActiveTab] = useState("overview");
  const [filterProvince, setFilterProvince] = useState("all");
  const [filterServiceType, setFilterServiceType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterDateRange, setFilterDateRange] = useState("all");
  const [exporting, setExporting] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const activeFilterCount = [filterProvince, filterServiceType, filterStatus, filterDateRange]
    .filter(f => f !== "all").length;

  const clearFilters = useCallback(() => {
    setFilterProvince("all");
    setFilterServiceType("all");
    setFilterStatus("all");
    setFilterDateRange("all");
  }, []);

  const utils = trpc.useUtils();
  const { user } = useAuth();

  // ─── Real-time SSE Updates ───
  const { isConnected, eventCount } = useRealtimeUpdates({
    enabled: true,
    userId: user?.id,
    onEvent: useCallback((event: { type: string }) => {
      if (["application_status_changed", "new_application", "payment_received", "permit_issued", "dashboard_refresh"].includes(event.type)) {
        utils.dashboard.stats.invalidate();
        utils.dashboard.byServiceType.invalidate();
        utils.dashboard.byStatus.invalidate();
        utils.dashboard.byProvince.invalidate();
        utils.executive.kpis.invalidate();
      }
    }, [utils]),
    showToasts: true,
  });

  // ─── Data Queries (with auto-refresh fallback) ───
  const { data: stats, isLoading: statsLoading } = trpc.dashboard.stats.useQuery(undefined, { refetchInterval: 60000 });
  const { data: byService } = trpc.dashboard.byServiceType.useQuery(undefined, { refetchInterval: 60000 });
  const { data: trend } = trpc.dashboard.monthlyTrend.useQuery(undefined, { refetchInterval: 120000 });
  const { data: byStatus } = trpc.dashboard.byStatus.useQuery(undefined, { refetchInterval: 60000 });
  const { data: byProvince } = trpc.dashboard.byProvince.useQuery(undefined, { refetchInterval: 120000 });
  const { data: serviceByProvince } = trpc.dashboard.serviceByProvince.useQuery(undefined, { refetchInterval: 120000 });
  const { data: exportData } = trpc.export.dashboardData.useQuery();
  const { data: kpis } = trpc.executive.kpis.useQuery(undefined, { refetchInterval: 60000 });
  const { data: topOfficers } = trpc.executive.topOfficers.useQuery(undefined, { refetchInterval: 120000 });
  const { data: yearlyData } = trpc.executive.yearlyComparison.useQuery(undefined, { refetchInterval: 120000 });
  const { data: sla } = trpc.executive.slaCompliance.useQuery(undefined, { refetchInterval: 60000 });

  // ─── Derived Data ───
  const appChange = kpis && kpis.lastMonthApps > 0
    ? Math.round(((kpis.thisMonthApps - kpis.lastMonthApps) / kpis.lastMonthApps) * 100) : 0;
  const revChange = kpis && kpis.lastMonthRevenue > 0
    ? Math.round(((kpis.thisMonthRevenue - kpis.lastMonthRevenue) / kpis.lastMonthRevenue) * 100) : 0;

  // Filter export data
  const filteredApps = useMemo(() => {
    if (!exportData?.applications) return [];
    let apps = exportData.applications as any[];
    if (filterProvince !== "all") apps = apps.filter(a => a.locationProvince === filterProvince);
    if (filterServiceType !== "all") apps = apps.filter(a => a.serviceType === filterServiceType);
    if (filterStatus !== "all") apps = apps.filter(a => a.status === filterStatus);
    if (filterDateRange !== "all") {
      const now = new Date();
      const cutoff = new Date();
      if (filterDateRange === "7d") cutoff.setDate(now.getDate() - 7);
      else if (filterDateRange === "30d") cutoff.setDate(now.getDate() - 30);
      else if (filterDateRange === "90d") cutoff.setDate(now.getDate() - 90);
      else if (filterDateRange === "1y") cutoff.setFullYear(now.getFullYear() - 1);
      apps = apps.filter(a => a.submittedAt && new Date(a.submittedAt) >= cutoff);
    }
    return apps;
  }, [exportData, filterProvince, filterServiceType, filterStatus, filterDateRange]);

  // Pie data for service type
  const pieServiceData = useMemo(() => {
    if (filterProvince !== "all" || filterStatus !== "all" || filterDateRange !== "all") {
      const counts: Record<string, number> = {};
      filteredApps.forEach(a => { counts[a.serviceType] = (counts[a.serviceType] || 0) + 1; });
      return Object.entries(counts).map(([st, count]) => ({
        name: t(`service.${st}.short`), fullName: t(`service.${st}`), value: count, serviceType: st,
      }));
    }
    return byService?.map((s: any) => ({
      name: t(`service.${s.serviceType}.short`), fullName: t(`service.${s.serviceType}`),
      value: s.count, serviceType: s.serviceType,
    })) || [];
  }, [byService, filteredApps, filterProvince, filterStatus, filterDateRange, language]);

  // Pie data for status
  const pieStatusData = useMemo(() => {
    if (filterProvince !== "all" || filterServiceType !== "all" || filterDateRange !== "all") {
      const counts: Record<string, number> = {};
      filteredApps.forEach(a => { counts[a.status] = (counts[a.status] || 0) + 1; });
      return Object.entries(counts).map(([status, count]) => ({
        name: t(`status.${status}`), value: count, status,
      }));
    }
    return byStatus?.map((s: any) => ({
      name: t(`status.${s.status}`), value: s.count, status: s.status,
    })) || [];
  }, [byStatus, filteredApps, filterProvince, filterServiceType, filterDateRange, language]);

  // Trend data
  const trendData = useMemo(() => trend?.map((t: any) => ({
    month: t.month, count: Number(t.count),
  })).reverse() || [], [trend]);

  // Province data
  const provinceData = useMemo(() => {
    if (filterServiceType !== "all" || filterStatus !== "all" || filterDateRange !== "all") {
      const counts: Record<string, number> = {};
      filteredApps.forEach(a => {
        const prov = a.locationProvince || (isTh ? "ไม่ระบุ" : "Unspecified");
        counts[prov] = (counts[prov] || 0) + 1;
      });
      return Object.entries(counts).map(([province, count]) => ({ province, count }))
        .sort((a, b) => b.count - a.count);
    }
    return byProvince?.map((p: any) => ({
      province: p.province || (isTh ? "ไม่ระบุ" : "Unspecified"), count: Number(p.count),
    })) || [];
  }, [byProvince, filteredApps, filterServiceType, filterStatus, filterDateRange, language]);

  // Cross-tab data
  const crossTabData = useMemo(() => {
    if (!serviceByProvince) return { rows: [], serviceTypes: [] as string[] };
    const map: Record<string, Record<string, number>> = {};
    const serviceTypes = new Set<string>();
    (serviceByProvince as any[]).forEach((r: any) => {
      const prov = r.province || (isTh ? "ไม่ระบุ" : "Unspecified");
      if (!map[prov]) map[prov] = {};
      serviceTypes.add(r.serviceType);
      map[prov][r.serviceType] = (map[prov][r.serviceType] || 0) + Number(r.count);
    });
    const stArr = Array.from(serviceTypes);
    const rows = Object.entries(map).map(([province, services]) => {
      const total = Object.values(services).reduce((a, b) => a + b, 0);
      return { province, total, ...services };
    }).sort((a, b) => b.total - a.total);
    return { rows, serviceTypes: stArr };
  }, [serviceByProvince, language]);

  // Yearly chart data
  const monthNames = isTh
    ? ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."]
    : ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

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
  }, [yearlyData, language]);

  const years = useMemo(() =>
    yearlyData ? Array.from(new Set(yearlyData.map(d => d.year))).sort() : [], [yearlyData]);

  // SLA data
  const slaPieData = useMemo(() => sla ? [
    { name: isTh ? "ตรงเวลา" : "On Time", value: sla.onTime },
    { name: isTh ? "เกินกำหนด" : "Overdue", value: sla.overdue },
  ] : [], [sla, language]);

  // ─── Export Handlers ───
  const handleExportCSV = useCallback(() => {
    if (!filteredApps.length) { toast.error(isTh ? "ไม่มีข้อมูลให้ส่งออก" : "No data to export"); return; }
    setExporting(true);
    try {
      const headers = isTh
        ? ["เลขที่คำขอ", "ประเภทบริการ", "ผู้ยื่นคำขอ", "สถานะ", "จังหวัด", "วันที่ยื่น"]
        : ["Application No.", "Service Type", "Applicant", "Status", "Province", "Submitted"];
      const rows = filteredApps.map((a: any) => [
        a.applicationNumber, t(`service.${a.serviceType}.short`), a.applicantName || "",
        t(`status.${a.status}`), a.locationProvince || "",
        a.submittedAt ? new Date(a.submittedAt).toLocaleDateString(isTh ? "th-TH" : "en-US") : "",
      ]);
      const csv = [headers, ...rows].map(r => r.map((c: string) => `"${c}"`).join(",")).join("\n");
      downloadFile(csv, `forest_report_${new Date().toISOString().slice(0, 10)}.csv`, "text/csv");
      toast.success(isTh ? "ส่งออก CSV สำเร็จ" : "CSV exported");
    } finally { setExporting(false); }
  }, [filteredApps, language]);

  const handleExportExcel = useCallback(() => {
    if (!filteredApps.length) { toast.error(isTh ? "ไม่มีข้อมูลให้ส่งออก" : "No data to export"); return; }
    setExporting(true);
    try {
      const xml = generateExcelXML(filteredApps, language, t);
      downloadFile(xml, `forest_report_${new Date().toISOString().slice(0, 10)}.xls`, "application/vnd.ms-excel");
      toast.success(isTh ? "ส่งออก Excel สำเร็จ" : "Excel exported");
    } finally { setExporting(false); }
  }, [filteredApps, language]);

  const handleExportPDF = useCallback(() => {
    setExporting(true);
    try {
      const html = generatePDFHTML(filteredApps, stats, kpis, sla, language, t,
        { province: filterProvince, serviceType: filterServiceType, status: filterStatus, dateRange: filterDateRange });
      const w = window.open("", "_blank");
      if (w) { w.document.write(html); w.document.close(); setTimeout(() => w.print(), 500); }
      toast.success(isTh ? "เปิดหน้าพิมพ์ PDF" : "PDF print opened");
    } finally { setExporting(false); }
  }, [filteredApps, stats, kpis, sla, language, filterProvince, filterServiceType, filterStatus, filterDateRange]);

  if (statsLoading) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-green-600" /></div>;
  }

  // ─── KPI Cards ───
  const kpiCards = [
    { icon: FileText, label: isTh ? "คำขอทั้งหมด" : "Total Applications", value: kpis?.totalApplications || stats?.total || 0, color: "from-blue-500 to-blue-600", change: appChange, sub: isTh ? `เดือนนี้ ${kpis?.thisMonthApps || 0}` : `This month ${kpis?.thisMonthApps || 0}` },
    { icon: Clock, label: isTh ? "รอดำเนินการ" : "Pending", value: kpis?.pendingCount || stats?.pending || 0, color: "from-amber-500 to-amber-600", sub: isTh ? `เฉลี่ย ${kpis?.avgProcessingDays || 0} วัน` : `Avg ${kpis?.avgProcessingDays || 0} days` },
    { icon: CheckCircle2, label: isTh ? "อนุมัติแล้ว" : "Approved", value: stats?.approved || 0, color: "from-green-500 to-green-600" },
    { icon: Award, label: isTh ? "ใบอนุญาตออก" : "Permits Issued", value: kpis?.totalPermits || stats?.permits || 0, color: "from-purple-500 to-purple-600", sub: isTh ? `อัตราอนุมัติ ${kpis?.approvalRate || 0}%` : `Approval ${kpis?.approvalRate || 0}%` },
    { icon: Banknote, label: isTh ? "รายรับรวม" : "Total Revenue", value: kpis?.totalRevenue || stats?.revenue || 0, color: "from-teal-500 to-teal-600", isCurrency: true, change: revChange, sub: isTh ? `เดือนนี้ ฿${(kpis?.thisMonthRevenue || 0).toLocaleString()}` : `This month ฿${(kpis?.thisMonthRevenue || 0).toLocaleString()}` },
  ];

  return (
    <div className="space-y-6">
      {/* ─── Header ─── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {isTh ? "แดชบอร์ดภาพรวม" : "Dashboard Overview"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1 flex items-center gap-2">
            {isTh ? "ภาพรวมผลการดำเนินงานระบบบริการอัจฉริยะ กรมป่าไม้" : "Forest Smart Service Performance Overview"}
            {isConnected && (
              <span className="inline-flex items-center gap-1 text-xs text-green-600 bg-green-50 dark:bg-green-950 px-2 py-0.5 rounded-full">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
                </span>
                {isTh ? "อัปเดตสด" : "Live"}
              </span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Filter Toggle */}
          <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)}
            className={activeFilterCount > 0 ? "border-green-500 text-green-700 bg-green-50" : ""}>
            <Filter className="h-4 w-4 mr-1.5" />
            {isTh ? "ตัวกรอง" : "Filters"}
            {activeFilterCount > 0 && (
              <Badge className="ml-1.5 h-5 w-5 p-0 flex items-center justify-center bg-green-600 text-white text-[10px]">
                {activeFilterCount}
              </Badge>
            )}
          </Button>
          {/* Export */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" disabled={exporting}>
                {exporting ? <Loader2 className="h-4 w-4 animate-spin mr-1.5" /> : <Download className="h-4 w-4 mr-1.5" />}
                {isTh ? "ส่งออกรายงาน" : "Export Report"}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleExportCSV}>
                <FileText className="h-4 w-4 mr-2" /> CSV ({filteredApps.length} {isTh ? "รายการ" : "records"})
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleExportExcel}>
                <FileSpreadsheet className="h-4 w-4 mr-2" /> Excel ({filteredApps.length} {isTh ? "รายการ" : "records"})
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleExportPDF}>
                <Printer className="h-4 w-4 mr-2" /> {isTh ? "พิมพ์ PDF (รายงานฉบับเต็ม)" : "Print PDF (Full Report)"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* ─── Filter Bar ─── */}
      {showFilters && (
        <Card className="border-green-200 bg-green-50/30 dark:bg-green-950/10">
          <CardContent className="p-4">
            <div className="flex flex-wrap items-end gap-3">
              {/* Province */}
              <div className="flex-1 min-w-[180px]">
                <label className="text-xs font-medium text-muted-foreground mb-1 block">{isTh ? "จังหวัด" : "Province"}</label>
                <Select value={filterProvince} onValueChange={setFilterProvince}>
                  <SelectTrigger className="h-9 bg-background"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{isTh ? "ทุกจังหวัด" : "All Provinces"}</SelectItem>
                    {THAI_PROVINCES.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              {/* Service Type */}
              <div className="flex-1 min-w-[180px]">
                <label className="text-xs font-medium text-muted-foreground mb-1 block">{isTh ? "ประเภทคำขอ" : "Service Type"}</label>
                <Select value={filterServiceType} onValueChange={setFilterServiceType}>
                  <SelectTrigger className="h-9 bg-background"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{isTh ? "ทุกประเภท" : "All Types"}</SelectItem>
                    {SERVICE_TYPES.map(st => <SelectItem key={st} value={st}>{t(`service.${st}.short`)}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              {/* Status */}
              <div className="flex-1 min-w-[180px]">
                <label className="text-xs font-medium text-muted-foreground mb-1 block">{isTh ? "สถานะ" : "Status"}</label>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="h-9 bg-background"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{isTh ? "ทุกสถานะ" : "All Statuses"}</SelectItem>
                    {Object.keys(STATUS_COLORS).map(s => <SelectItem key={s} value={s}>{t(`status.${s}`)}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              {/* Date Range */}
              <div className="flex-1 min-w-[150px]">
                <label className="text-xs font-medium text-muted-foreground mb-1 block">{isTh ? "ช่วงเวลา" : "Date Range"}</label>
                <Select value={filterDateRange} onValueChange={setFilterDateRange}>
                  <SelectTrigger className="h-9 bg-background"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{isTh ? "ทั้งหมด" : "All Time"}</SelectItem>
                    <SelectItem value="7d">{isTh ? "7 วันล่าสุด" : "Last 7 Days"}</SelectItem>
                    <SelectItem value="30d">{isTh ? "30 วันล่าสุด" : "Last 30 Days"}</SelectItem>
                    <SelectItem value="90d">{isTh ? "90 วันล่าสุด" : "Last 90 Days"}</SelectItem>
                    <SelectItem value="1y">{isTh ? "1 ปีล่าสุด" : "Last Year"}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {/* Clear */}
              {activeFilterCount > 0 && (
                <Button variant="ghost" size="sm" onClick={clearFilters} className="text-red-600 hover:text-red-700 hover:bg-red-50">
                  <X className="h-4 w-4 mr-1" /> {isTh ? "ล้างตัวกรอง" : "Clear"}
                </Button>
              )}
            </div>
            {activeFilterCount > 0 && (
              <p className="text-xs text-muted-foreground mt-2">
                {isTh ? `แสดงผล ${filteredApps.length} รายการจากทั้งหมด ${exportData?.applications?.length || 0} รายการ` :
                  `Showing ${filteredApps.length} of ${exportData?.applications?.length || 0} records`}
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* ─── KPI Cards ─── */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {kpiCards.map((card, i) => (
          <Card key={i} className="overflow-hidden">
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="space-y-1 min-w-0">
                  <p className="text-xs font-medium text-muted-foreground truncate">{card.label}</p>
                  <p className="text-xl font-bold tracking-tight">
                    {card.isCurrency ? `฿${Number(card.value).toLocaleString()}` : Number(card.value).toLocaleString()}
                  </p>
                </div>
                <div className={`p-2 rounded-lg bg-gradient-to-br ${card.color} shadow-sm shrink-0`}>
                  <card.icon className="h-4 w-4 text-white" />
                </div>
              </div>
              {(card.change !== undefined || card.sub) && (
                <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                  {card.change !== undefined && card.change !== 0 && (
                    <span className={`flex items-center text-[10px] font-medium ${card.change > 0 ? "text-green-600" : "text-red-600"}`}>
                      {card.change > 0 ? <TrendingUp className="h-3 w-3 mr-0.5" /> : <TrendingDown className="h-3 w-3 mr-0.5" />}
                      {card.change > 0 ? "+" : ""}{card.change}%
                    </span>
                  )}
                  {card.sub && <span className="text-[10px] text-muted-foreground">{card.sub}</span>}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* ─── Tabs ─── */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:inline-grid">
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
          <TabsTrigger value="performance" className="gap-1.5">
            <Users className="h-4 w-4" />
            <span className="hidden sm:inline">{isTh ? "ประสิทธิภาพ" : "Performance"}</span>
          </TabsTrigger>
        </TabsList>

        {/* ═══ Overview Tab ═══ */}
        <TabsContent value="overview" className="space-y-6 mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Monthly Trend */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-green-600" />
                  {isTh ? "แนวโน้มคำขอรายเดือน" : "Monthly Application Trend"}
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
                      <Area type="monotone" dataKey="count" stroke="#059669" strokeWidth={2} fill="url(#colorCount)" />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : <NoData isTh={isTh} />}
              </CardContent>
            </Card>

            {/* Service Distribution */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <PieChartIcon className="h-4 w-4 text-green-600" />
                  {isTh ? "สัดส่วนตามประเภทคำขอ" : "Service Type Distribution"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {pieServiceData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie data={pieServiceData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={2} dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                        {pieServiceData.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip formatter={(v: any, _: any, props: any) => [v, props.payload.fullName || props.payload.name]} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : <NoData isTh={isTh} />}
              </CardContent>
            </Card>
          </div>

          {/* Year-over-Year + SLA */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-green-600" />
                  {isTh ? "เปรียบเทียบรายเดือน (ปีต่อปี)" : "Monthly Comparison (YoY)"}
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
                ) : <NoData isTh={isTh} />}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  {isTh ? "การปฏิบัติตาม SLA" : "SLA Compliance"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-6">
                  <div className="w-1/2">
                    {slaPieData.length > 0 ? (
                      <ResponsiveContainer width="100%" height={200}>
                        <PieChart>
                          <Pie data={slaPieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={5} dataKey="value">
                            <Cell fill="#059669" /><Cell fill="#dc2626" />
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : <NoData isTh={isTh} height={200} />}
                  </div>
                  <div className="w-1/2 space-y-4">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-green-600">{sla?.complianceRate || 0}%</div>
                      <div className="text-xs text-muted-foreground">{isTh ? "อัตราปฏิบัติตาม SLA" : "SLA Compliance Rate"}</div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-green-600" />{isTh ? "ตรงเวลา" : "On Time"}</span>
                        <span className="font-medium">{sla?.onTime || 0}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-red-600" />{isTh ? "เกินกำหนด" : "Overdue"}</span>
                        <span className="font-medium">{sla?.overdue || 0}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ═══ By Service Type Tab ═══ */}
        <TabsContent value="service" className="space-y-6 mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-base">{isTh ? "สัดส่วนตามประเภทคำขอ" : "Service Type Distribution"}</CardTitle></CardHeader>
              <CardContent>
                {pieServiceData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={320}>
                    <PieChart>
                      <Pie data={pieServiceData} cx="50%" cy="50%" innerRadius={70} outerRadius={120} paddingAngle={2} dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                        {pieServiceData.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip formatter={(v: any, _: any, props: any) => [v, props.payload.fullName || props.payload.name]} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : <NoData isTh={isTh} />}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-base">{isTh ? "จำนวนตามประเภทคำขอ" : "Applications by Service Type"}</CardTitle></CardHeader>
              <CardContent>
                {pieServiceData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={320}>
                    <BarChart data={pieServiceData} layout="vertical" margin={{ left: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis type="number" tick={{ fontSize: 11 }} />
                      <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 10 }} />
                      <Tooltip formatter={(v: any, _: any, props: any) => [v, props.payload.fullName || props.payload.name]} />
                      <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={22}>
                        {pieServiceData.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : <NoData isTh={isTh} />}
              </CardContent>
            </Card>
          </div>
          {/* Detail Table */}
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-base">{isTh ? "รายละเอียดตามประเภทคำขอ" : "Service Type Details"}</CardTitle></CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>#</TableHead>
                    <TableHead>{isTh ? "ประเภทคำขอ" : "Service Type"}</TableHead>
                    <TableHead className="text-right">{isTh ? "จำนวน" : "Count"}</TableHead>
                    <TableHead className="text-right">{isTh ? "สัดส่วน" : "Share"}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pieServiceData.length === 0 ? (
                    <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">{t("common.noData")}</TableCell></TableRow>
                  ) : pieServiceData.sort((a, b) => b.value - a.value).map((s, i) => {
                    const total = pieServiceData.reduce((acc, x) => acc + x.value, 0);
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
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ═══ By Status Tab ═══ */}
        <TabsContent value="status" className="space-y-6 mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-base">{isTh ? "สัดส่วนตามสถานะ" : "Status Distribution"}</CardTitle></CardHeader>
              <CardContent>
                {pieStatusData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={320}>
                    <PieChart>
                      <Pie data={pieStatusData} cx="50%" cy="50%" innerRadius={70} outerRadius={120} paddingAngle={2} dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                        {pieStatusData.map((s: any, i: number) => <Cell key={i} fill={STATUS_COLORS[s.status] || COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : <NoData isTh={isTh} />}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-base">{isTh ? "จำนวนตามสถานะ" : "Applications by Status"}</CardTitle></CardHeader>
              <CardContent>
                {pieStatusData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={320}>
                    <BarChart data={pieStatusData.sort((a, b) => b.value - a.value)} layout="vertical" margin={{ left: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis type="number" tick={{ fontSize: 11 }} />
                      <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={20}>
                        {pieStatusData.sort((a, b) => b.value - a.value).map((s: any, i: number) => (
                          <Cell key={i} fill={STATUS_COLORS[s.status] || "#6b7280"} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : <NoData isTh={isTh} />}
              </CardContent>
            </Card>
          </div>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-base">{isTh ? "รายละเอียดตามสถานะ" : "Status Details"}</CardTitle></CardHeader>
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
                  ) : pieStatusData.sort((a, b) => b.value - a.value).map((s, i) => {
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
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ═══ By Province Tab ═══ */}
        <TabsContent value="province" className="space-y-6 mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-base">{isTh ? "จำนวนคำขอตามจังหวัด" : "Applications by Province"}</CardTitle></CardHeader>
              <CardContent>
                {provinceData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={Math.max(350, Math.min(provinceData.length * 30, 600))}>
                    <BarChart data={provinceData.slice(0, 20)} layout="vertical" margin={{ left: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis type="number" tick={{ fontSize: 11 }} />
                      <YAxis dataKey="province" type="category" width={110} tick={{ fontSize: 10 }} />
                      <Tooltip formatter={(v: any) => [v, isTh ? "จำนวน" : "Count"]} />
                      <Bar dataKey="count" fill="#059669" radius={[0, 4, 4, 0]} barSize={20} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : <NoData isTh={isTh} />}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-base">{isTh ? "สัดส่วนตามจังหวัด (Top 10)" : "Province Distribution (Top 10)"}</CardTitle></CardHeader>
              <CardContent>
                {provinceData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={350}>
                    <PieChart>
                      <Pie data={provinceData.slice(0, 10)} cx="50%" cy="50%" innerRadius={70} outerRadius={120} paddingAngle={2} dataKey="count"
                        label={({ province, percent }) => `${province} ${(percent * 100).toFixed(0)}%`}>
                        {provinceData.slice(0, 10).map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : <NoData isTh={isTh} />}
              </CardContent>
            </Card>
          </div>

          {/* Cross-tab */}
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-base">{isTh ? "ตารางสรุป จังหวัด × ประเภทคำขอ" : "Province × Service Type Summary"}</CardTitle></CardHeader>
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
                    ) : crossTabData.rows.map((row: any, i: number) => (
                      <TableRow key={i}>
                        <TableCell className="sticky left-0 bg-background z-10 font-medium">
                          <div className="flex items-center gap-1.5"><MapPin className="h-3 w-3 text-muted-foreground" />{row.province}</div>
                        </TableCell>
                        {crossTabData.serviceTypes.map(st => (
                          <TableCell key={st} className="text-center tabular-nums">{row[st] || <span className="text-muted-foreground">—</span>}</TableCell>
                        ))}
                        <TableCell className="text-right font-bold tabular-nums">{row.total}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* Province Detail */}
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-base">{isTh ? "รายละเอียดตามจังหวัด" : "Province Details"}</CardTitle></CardHeader>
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
                  ) : provinceData.map((p, i) => {
                    const total = provinceData.reduce((acc, x) => acc + x.count, 0);
                    return (
                      <TableRow key={i}>
                        <TableCell>{i + 1}</TableCell>
                        <TableCell className="font-medium"><div className="flex items-center gap-1.5"><MapPin className="h-3 w-3 text-green-600" />{p.province}</div></TableCell>
                        <TableCell className="text-right font-semibold tabular-nums">{p.count}</TableCell>
                        <TableCell className="text-right text-muted-foreground">{total > 0 ? ((p.count / total) * 100).toFixed(1) : 0}%</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ═══ Performance Tab ═══ */}
        <TabsContent value="performance" className="space-y-6 mt-4">
          {/* Top Officers */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Users className="h-4 w-4 text-green-600" />
                {isTh ? "เจ้าหน้าที่ที่ดำเนินการมากที่สุด" : "Top Officers by Processed Applications"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {topOfficers && topOfficers.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>#</TableHead>
                      <TableHead>{isTh ? "ชื่อ" : "Name"}</TableHead>
                      <TableHead>{isTh ? "ตำแหน่ง" : "Role"}</TableHead>
                      <TableHead className="text-right">{isTh ? "จำนวนดำเนินการ" : "Processed"}</TableHead>
                      <TableHead>{isTh ? "สัดส่วน" : "Share"}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {topOfficers.map((officer: any, i: number) => {
                      const totalProcessed = topOfficers.reduce((sum: number, o: any) => sum + Number(o.processedCount), 0);
                      const share = totalProcessed > 0 ? Math.round((Number(officer.processedCount) / totalProcessed) * 100) : 0;
                      return (
                        <TableRow key={officer.actionBy}>
                          <TableCell className="font-medium">{i + 1}</TableCell>
                          <TableCell>{officer.name || `User #${officer.actionBy}`}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">{officer.role}</Badge>
                          </TableCell>
                          <TableCell className="text-right font-semibold tabular-nums">{Number(officer.processedCount).toLocaleString()}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                                <div className="h-full bg-green-600 rounded-full transition-all" style={{ width: `${share}%` }} />
                              </div>
                              <span className="text-xs text-muted-foreground w-8">{share}%</span>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              ) : <NoData isTh={isTh} />}
            </CardContent>
          </Card>

          {/* Status Distribution + SLA side by side */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-base">{isTh ? "สถานะคำขอทั้งหมด" : "Overall Status Distribution"}</CardTitle></CardHeader>
              <CardContent>
                {pieStatusData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie data={pieStatusData} cx="50%" cy="50%" outerRadius={100} dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                        {pieStatusData.map((s: any, i: number) => <Cell key={i} fill={STATUS_COLORS[s.status] || COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : <NoData isTh={isTh} />}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-base">{isTh ? "SLA Compliance" : "SLA Compliance"}</CardTitle></CardHeader>
              <CardContent>
                <div className="flex items-center gap-6">
                  <div className="w-1/2">
                    {slaPieData.length > 0 ? (
                      <ResponsiveContainer width="100%" height={200}>
                        <PieChart>
                          <Pie data={slaPieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={5} dataKey="value">
                            <Cell fill="#059669" /><Cell fill="#dc2626" />
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : <NoData isTh={isTh} height={200} />}
                  </div>
                  <div className="w-1/2 space-y-4">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-green-600">{sla?.complianceRate || 0}%</div>
                      <div className="text-xs text-muted-foreground">{isTh ? "อัตราปฏิบัติตาม SLA" : "SLA Compliance Rate"}</div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-green-600" />{isTh ? "ตรงเวลา" : "On Time"}</span>
                        <span className="font-medium">{sla?.onTime || 0}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-red-600" />{isTh ? "เกินกำหนด" : "Overdue"}</span>
                        <span className="font-medium">{sla?.overdue || 0}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ─── Helper Components ───
function NoData({ isTh, height = 280 }: { isTh: boolean; height?: number }) {
  return (
    <div className={`flex items-center justify-center text-muted-foreground text-sm`} style={{ height }}>
      {isTh ? "ยังไม่มีข้อมูล" : "No data available"}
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

function generateExcelXML(apps: any[], language: string, t: (key: string) => string): string {
  const isTh = language === "th";
  const headers = isTh
    ? ["เลขที่คำขอ", "ประเภทบริการ", "ผู้ยื่นคำขอ", "สถานะ", "จังหวัด", "วันที่ยื่น"]
    : ["Application No.", "Service Type", "Applicant", "Status", "Province", "Submitted"];
  const rows = apps.map((a: any) => [
    a.applicationNumber, t(`service.${a.serviceType}.short`), a.applicantName || "-",
    t(`status.${a.status}`), a.locationProvince || "-",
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

function generatePDFHTML(
  apps: any[], stats: any, kpis: any, sla: any, language: string, t: (key: string) => string,
  filters: { province: string; serviceType: string; status: string; dateRange: string }
): string {
  const isTh = language === "th";
  const title = isTh ? "รายงานภาพรวมระบบบริการอัจฉริยะ กรมป่าไม้" : "Forest Smart Service Platform Report";
  const date = new Date().toLocaleDateString(isTh ? "th-TH" : "en-US", { year: "numeric", month: "long", day: "numeric" });

  const filterDesc: string[] = [];
  if (filters.province !== "all") filterDesc.push(`${isTh ? "จังหวัด" : "Province"}: ${filters.province}`);
  if (filters.serviceType !== "all") filterDesc.push(`${isTh ? "ประเภท" : "Type"}: ${t(`service.${filters.serviceType}.short`)}`);
  if (filters.status !== "all") filterDesc.push(`${isTh ? "สถานะ" : "Status"}: ${t(`status.${filters.status}`)}`);
  if (filters.dateRange !== "all") filterDesc.push(`${isTh ? "ช่วงเวลา" : "Period"}: ${filters.dateRange}`);

  return `<!DOCTYPE html><html><head><meta charset="UTF-8">
<title>${title}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;600;700&display=swap');
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Sarabun', sans-serif; padding: 40px; color: #1a1a1a; font-size: 12px; }
  h1 { font-size: 20px; color: #059669; margin-bottom: 4px; }
  h2 { font-size: 14px; color: #059669; margin: 24px 0 8px; border-bottom: 2px solid #059669; padding-bottom: 4px; }
  .date { color: #666; font-size: 11px; margin-bottom: 4px; }
  .filters { color: #059669; font-size: 11px; margin-bottom: 20px; font-weight: 600; }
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
${filterDesc.length > 0 ? `<p class="filters">${isTh ? "ตัวกรอง" : "Filters"}: ${filterDesc.join(" | ")}</p>` : ""}
<div class="stats">
  <div class="stat"><div class="stat-value">${kpis?.totalApplications || stats?.total || 0}</div><div class="stat-label">${isTh ? "คำขอทั้งหมด" : "Total Applications"}</div></div>
  <div class="stat"><div class="stat-value">${kpis?.pendingCount || stats?.pending || 0}</div><div class="stat-label">${isTh ? "รอดำเนินการ" : "Pending"}</div></div>
  <div class="stat"><div class="stat-value">${stats?.approved || 0}</div><div class="stat-label">${isTh ? "อนุมัติแล้ว" : "Approved"}</div></div>
  <div class="stat"><div class="stat-value">${kpis?.totalPermits || stats?.permits || 0}</div><div class="stat-label">${isTh ? "ใบอนุญาต" : "Permits"}</div></div>
  <div class="stat"><div class="stat-value">฿${(kpis?.totalRevenue || stats?.revenue || 0).toLocaleString()}</div><div class="stat-label">${isTh ? "รายรับรวม" : "Revenue"}</div></div>
  <div class="stat"><div class="stat-value">${sla?.complianceRate || 0}%</div><div class="stat-label">SLA</div></div>
</div>
<h2>${isTh ? `รายการคำขอ (${apps.length} รายการ)` : `Applications (${apps.length} records)`}</h2>
<table>
<tr><th>#</th><th>${isTh ? "เลขที่คำขอ" : "App No."}</th><th>${isTh ? "ประเภท" : "Type"}</th><th>${isTh ? "ผู้ยื่น" : "Applicant"}</th><th>${isTh ? "สถานะ" : "Status"}</th><th>${isTh ? "จังหวัด" : "Province"}</th><th>${isTh ? "วันที่ยื่น" : "Submitted"}</th></tr>
${apps.map((a: any, i: number) => `<tr><td>${i + 1}</td><td>${a.applicationNumber}</td><td>${t(`service.${a.serviceType}.short`)}</td><td>${a.applicantName || "-"}</td><td>${t(`status.${a.status}`)}</td><td>${a.locationProvince || "-"}</td><td>${a.submittedAt ? new Date(a.submittedAt).toLocaleDateString(isTh ? "th-TH" : "en-US") : "-"}</td></tr>`).join("")}
</table>
<div class="footer">${isTh ? "ระบบบริการอัจฉริยะ กรมป่าไม้ | Forest Smart Service Platform" : "Forest Smart Service Platform | Royal Forest Department"}</div>
</body></html>`;
}
