import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  BarChart3, FileText, TrendingUp, MapPin, Loader2, Download,
  FileSpreadsheet, Printer, Calendar, DollarSign, CheckCircle2, Clock,
  Award, PieChart as PieChartIcon, Activity,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend, AreaChart, Area,
} from "recharts";
import { useState, useMemo } from "react";
import { toast } from "sonner";

const COLORS = ["#059669", "#0d9488", "#0891b2", "#2563eb", "#7c3aed", "#c026d3", "#e11d48", "#ea580c", "#ca8a04", "#65a30d"];

const SERVICE_LABELS: Record<string, Record<string, string>> = {
  section_4_1_bangkok: { th: "ม.4(1) กรุงเทพฯ - ทำประโยชน์ในเขตป่า", en: "Sec.4(1) BKK - Forest Utilization" },
  section_4_1_regional: { th: "ม.4(1) ภูมิภาค - ทำประโยชน์ในเขตป่า", en: "Sec.4(1) Regional - Forest Utilization" },
  section_13_1: { th: "ม.13/1 - ใช้พื้นที่ป่าสงวน (ส่วนราชการ)", en: "Sec.13/1 - Gov. Forest Reserve Use" },
  section_16: { th: "ม.16 - ทำประโยชน์ในเขตป่าสงวน", en: "Sec.16 - Forest Reserve Utilization" },
  section_17: { th: "ม.17 - ศึกษาวิจัยในเขตป่าสงวน", en: "Sec.17 - Forest Reserve Research" },
  section_18: { th: "ม.18 - ใช้ประโยชน์ในเขตป่าสงวน", en: "Sec.18 - Forest Reserve Use" },
  section_20: { th: "ม.20 - ปลูกสร้างสวนป่า", en: "Sec.20 - Forest Plantation" },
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
  payment_pending: { th: "รอชำระเงิน", en: "Payment Pending" },
  payment_completed: { th: "ชำระเงินแล้ว", en: "Payment Done" },
  permit_issued: { th: "ออกใบอนุญาต", en: "Permit Issued" },
  rejected: { th: "ปฏิเสธ", en: "Rejected" },
  cancelled: { th: "ยกเลิก", en: "Cancelled" },
  expired: { th: "หมดอายุ", en: "Expired" },
};

const STATUS_COLORS: Record<string, string> = {
  draft: "#94a3b8",
  submitted: "#3b82f6",
  under_review: "#f59e0b",
  additional_docs_required: "#f97316",
  officer_approved: "#10b981",
  governor_review: "#8b5cf6",
  governor_approved: "#6d28d9",
  committee_review: "#a855f7",
  committee_approved: "#7c3aed",
  payment_pending: "#06b6d4",
  payment_completed: "#0891b2",
  permit_issued: "#059669",
  rejected: "#ef4444",
  cancelled: "#6b7280",
  expired: "#9ca3af",
};

function downloadFile(content: string, filename: string, mimeType: string) {
  const bom = "\uFEFF";
  const blob = new Blob([bom + content], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Reports() {
  const { language } = useI18n();
  const [activeTab, setActiveTab] = useState("overview");
  const [dateRange, setDateRange] = useState("all");

  // Fetch all report data
  const { data: summary, isLoading: summaryLoading } = trpc.reports.summary.useQuery();
  const { data: byProvince } = trpc.reports.byProvince.useQuery();
  const { data: byStatus } = trpc.reports.byStatus.useQuery();
  const { data: byMonth } = trpc.reports.byMonth.useQuery();
  const { data: byServiceAndProvince } = trpc.reports.byServiceAndProvince.useQuery();
  const { data: revenueByMonth } = trpc.reports.revenueByMonth.useQuery();
  const { data: byService } = trpc.dashboard.byServiceType.useQuery();

  const isLoading = summaryLoading;

  // Prepare chart data
  const provinceData = useMemo(() => {
    return (byProvince || []).slice(0, 15).map((p: any) => ({
      name: p.province || (language === "th" ? "ไม่ระบุ" : "N/A"),
      value: p.count,
    }));
  }, [byProvince, language]);

  const statusData = useMemo(() => {
    return (byStatus || []).map((s: any) => ({
      name: STATUS_LABELS[s.status]?.[language] || s.status,
      value: s.count,
      color: STATUS_COLORS[s.status] || "#94a3b8",
    }));
  }, [byStatus, language]);

  const monthlyData = useMemo(() => {
    return (byMonth || []).map((m: any) => ({
      month: m.month,
      label: formatMonthLabel(m.month, language),
      count: m.count,
    }));
  }, [byMonth, language]);

  const revenueData = useMemo(() => {
    return (revenueByMonth || []).map((m: any) => ({
      month: m.month,
      label: formatMonthLabel(m.month, language),
      total: Number(m.total),
      count: m.count,
    }));
  }, [revenueByMonth, language]);

  const serviceData = useMemo(() => {
    return (byService || []).map((s: any) => ({
      name: SERVICE_LABELS[s.serviceType]?.[language] || s.serviceType,
      fullName: SERVICE_LABELS[s.serviceType]?.[language] || s.serviceType,
      value: s.count,
    }));
  }, [byService, language]);

  const serviceProvinceData = useMemo(() => {
    const grouped: Record<string, Record<string, number>> = {};
    (byServiceAndProvince || []).forEach((item: any) => {
      const province = item.province || (language === "th" ? "ไม่ระบุ" : "N/A");
      if (!grouped[province]) grouped[province] = {};
      const svcLabel = SERVICE_LABELS[item.serviceType]?.[language] || item.serviceType;
      grouped[province][svcLabel] = (grouped[province][svcLabel] || 0) + item.count;
    });
    return Object.entries(grouped)
      .map(([province, services]) => ({ province, ...services }))
      .sort((a, b) => {
        const totalA = Object.values(services(a)).reduce((s, v) => s + v, 0);
        const totalB = Object.values(services(b)).reduce((s, v) => s + v, 0);
        return totalB - totalA;
      })
      .slice(0, 10);
  }, [byServiceAndProvince, language]);

  // Summary cards
  const summaryCards = [
    {
      icon: FileText,
      label: language === "th" ? "คำขอทั้งหมด" : "Total Applications",
      value: summary?.totalApplications || 0,
      color: "from-blue-500 to-blue-600",
    },
    {
      icon: Award,
      label: language === "th" ? "ใบอนุญาตออกแล้ว" : "Permits Issued",
      value: summary?.totalPermits || 0,
      color: "from-green-500 to-green-600",
    },
    {
      icon: DollarSign,
      label: language === "th" ? "รายได้รวม" : "Total Revenue",
      value: `฿${(summary?.totalRevenue || 0).toLocaleString()}`,
      color: "from-teal-500 to-teal-600",
    },
    {
      icon: CheckCircle2,
      label: language === "th" ? "อัตราอนุมัติ" : "Approval Rate",
      value: `${summary?.approvalRate || 0}%`,
      color: "from-purple-500 to-purple-600",
    },
    {
      icon: Clock,
      label: language === "th" ? "ระยะเวลาเฉลี่ย" : "Avg. Processing",
      value: `${summary?.avgProcessingDays || 0} ${language === "th" ? "วัน" : "days"}`,
      color: "from-amber-500 to-amber-600",
    },
  ];

  // Export handlers
  const handleExportCSV = (reportType: string) => {
    let headers: string[] = [];
    let rows: string[][] = [];

    if (reportType === "province") {
      headers = [language === "th" ? "จังหวัด" : "Province", language === "th" ? "จำนวนคำขอ" : "Applications"];
      rows = provinceData.map((p: any) => [p.name, p.value.toString()]);
    } else if (reportType === "status") {
      headers = [language === "th" ? "สถานะ" : "Status", language === "th" ? "จำนวน" : "Count"];
      rows = statusData.map((s: any) => [s.name, s.value.toString()]);
    } else if (reportType === "monthly") {
      headers = [language === "th" ? "เดือน" : "Month", language === "th" ? "จำนวนคำขอ" : "Applications"];
      rows = monthlyData.map((m: any) => [m.label, m.count.toString()]);
    } else if (reportType === "service") {
      headers = [language === "th" ? "ประเภทบริการ" : "Service Type", language === "th" ? "จำนวน" : "Count"];
      rows = serviceData.map((s: any) => [s.name, s.value.toString()]);
    } else if (reportType === "revenue") {
      headers = [language === "th" ? "เดือน" : "Month", language === "th" ? "รายได้ (บาท)" : "Revenue (THB)", language === "th" ? "จำนวนรายการ" : "Transactions"];
      rows = revenueData.map((r: any) => [r.label, r.total.toString(), r.count.toString()]);
    }

    const csv = [headers, ...rows].map(r => r.map(c => `"${c}"`).join(",")).join("\n");
    downloadFile(csv, `report_${reportType}_${new Date().toISOString().slice(0, 10)}.csv`, "text/csv");
    toast.success(language === "th" ? "ส่งออก CSV สำเร็จ" : "CSV exported");
  };

  const handleExportExcel = (reportType: string) => {
    let headers: string[] = [];
    let rows: string[][] = [];

    if (reportType === "province") {
      headers = [language === "th" ? "จังหวัด" : "Province", language === "th" ? "จำนวนคำขอ" : "Applications"];
      rows = provinceData.map((p: any) => [p.name, p.value.toString()]);
    } else if (reportType === "status") {
      headers = [language === "th" ? "สถานะ" : "Status", language === "th" ? "จำนวน" : "Count"];
      rows = statusData.map((s: any) => [s.name, s.value.toString()]);
    } else if (reportType === "monthly") {
      headers = [language === "th" ? "เดือน" : "Month", language === "th" ? "จำนวนคำขอ" : "Applications"];
      rows = monthlyData.map((m: any) => [m.label, m.count.toString()]);
    } else if (reportType === "service") {
      headers = [language === "th" ? "ประเภทบริการ" : "Service Type", language === "th" ? "จำนวน" : "Count"];
      rows = serviceData.map((s: any) => [s.name, s.value.toString()]);
    } else if (reportType === "revenue") {
      headers = [language === "th" ? "เดือน" : "Month", language === "th" ? "รายได้ (บาท)" : "Revenue (THB)", language === "th" ? "จำนวนรายการ" : "Transactions"];
      rows = revenueData.map((r: any) => [r.label, r.total.toString(), r.count.toString()]);
    }

    // Excel XML format
    const xmlRows = rows.map(row =>
      `<Row>${row.map(cell => `<Cell><Data ss:Type="${isNaN(Number(cell)) ? 'String' : 'Number'}">${cell}</Data></Cell>`).join("")}</Row>`
    ).join("\n");
    const headerRow = `<Row>${headers.map(h => `<Cell ss:StyleID="header"><Data ss:Type="String">${h}</Data></Cell>`).join("")}</Row>`;
    const xml = `<?xml version="1.0"?>\n<?mso-application progid="Excel.Sheet"?>\n<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">\n<Styles><Style ss:ID="header"><Font ss:Bold="1"/><Interior ss:Color="#059669" ss:Pattern="Solid"/><Font ss:Color="#FFFFFF"/></Style></Styles>\n<Worksheet ss:Name="Report"><Table>\n${headerRow}\n${xmlRows}\n</Table></Worksheet></Workbook>`;
    downloadFile(xml, `report_${reportType}_${new Date().toISOString().slice(0, 10)}.xls`, "application/vnd.ms-excel");
    toast.success(language === "th" ? "ส่งออก Excel สำเร็จ" : "Excel exported");
  };

  const handlePrint = () => {
    window.print();
  };

  const handleMonthlyPDF = () => {
    const isTh = language === "th";
    const title = isTh ? "รายงานสรุปประจำเดือน - ระบบบริการอัจฉริยะ กรมป่าไม้" : "Monthly Summary Report - Forest Smart Service";
    const date = new Date().toLocaleDateString(isTh ? "th-TH" : "en-US", { year: "numeric", month: "long", day: "numeric" });

    const statusRows = statusData.map((s: any, i: number) =>
      `<tr><td>${i + 1}</td><td><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${s.color};margin-right:6px;"></span>${s.name}</td><td style="text-align:right;font-weight:600">${Number(s.value).toLocaleString()}</td></tr>`
    ).join("");

    const provinceRows = provinceData.slice(0, 20).map((p: any, i: number) =>
      `<tr><td>${i + 1}</td><td>${p.name}</td><td style="text-align:right;font-weight:600">${Number(p.value).toLocaleString()}</td></tr>`
    ).join("");

    const monthlyRows = monthlyData.map((m: any) =>
      `<tr><td>${m.label}</td><td style="text-align:right;font-weight:600">${Number(m.count).toLocaleString()}</td></tr>`
    ).join("");

    const revenueRows = revenueData.map((r: any) =>
      `<tr><td>${r.label}</td><td style="text-align:right">฿${r.total.toLocaleString()}</td><td style="text-align:right">${r.count}</td></tr>`
    ).join("");

    const totalRevenue = revenueData.reduce((s: number, r: any) => s + r.total, 0);

    const serviceRows = serviceData.map((s: any, i: number) =>
      `<tr><td>${i + 1}</td><td>${s.name}</td><td style="text-align:right;font-weight:600">${Number(s.value).toLocaleString()}</td></tr>`
    ).join("");

    const html = `<!DOCTYPE html><html><head><meta charset="UTF-8">
<title>${title}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;600;700&display=swap');
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Sarabun', sans-serif; padding: 40px; color: #1a1a1a; font-size: 12px; }
  h1 { font-size: 22px; color: #059669; margin-bottom: 4px; text-align: center; }
  h2 { font-size: 14px; color: #059669; margin: 20px 0 8px; border-bottom: 2px solid #059669; padding-bottom: 4px; }
  .subtitle { text-align: center; color: #666; font-size: 11px; margin-bottom: 20px; }
  .stats { display: flex; gap: 10px; margin-bottom: 20px; flex-wrap: wrap; }
  .stat { background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 12px 14px; flex: 1; min-width: 100px; text-align: center; }
  .stat-value { font-size: 20px; font-weight: 700; color: #059669; }
  .stat-label { font-size: 9px; color: #666; margin-top: 2px; }
  table { width: 100%; border-collapse: collapse; margin-top: 6px; margin-bottom: 16px; }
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
  <div class="stat"><div class="stat-value">${summary?.totalApplications || 0}</div><div class="stat-label">${isTh ? "คำขอทั้งหมด" : "Total Applications"}</div></div>
  <div class="stat"><div class="stat-value">${summary?.totalPermits || 0}</div><div class="stat-label">${isTh ? "ใบอนุญาต" : "Permits"}</div></div>
  <div class="stat"><div class="stat-value">${summary?.approvalRate || 0}%</div><div class="stat-label">${isTh ? "อัตราอนุมัติ" : "Approval Rate"}</div></div>
  <div class="stat"><div class="stat-value">฿${(summary?.totalRevenue || 0).toLocaleString()}</div><div class="stat-label">${isTh ? "รายรับรวม" : "Revenue"}</div></div>
  <div class="stat"><div class="stat-value">${summary?.avgProcessingDays || 0} ${isTh ? "วัน" : "days"}</div><div class="stat-label">${isTh ? "เฉลี่ยดำเนินการ" : "Avg Processing"}</div></div>
</div>

<div class="two-col">
<div>
<h2>${isTh ? "สถานะคำขอ" : "Application Status"}</h2>
<table><tr><th>#</th><th>${isTh ? "สถานะ" : "Status"}</th><th style="text-align:right">${isTh ? "จำนวน" : "Count"}</th></tr>${statusRows}</table>
</div>
<div>
<h2>${isTh ? "ประเภทบริการ" : "Service Types"}</h2>
<table><tr><th>#</th><th>${isTh ? "ประเภท" : "Type"}</th><th style="text-align:right">${isTh ? "จำนวน" : "Count"}</th></tr>${serviceRows}</table>
</div>
</div>

<h2>${isTh ? "คำขอรายเดือน" : "Monthly Applications"}</h2>
<table><tr><th>${isTh ? "เดือน" : "Month"}</th><th style="text-align:right">${isTh ? "จำนวน" : "Count"}</th></tr>${monthlyRows}</table>

<div class="two-col">
<div>
<h2>${isTh ? "จังหวัด (Top 20)" : "Top 20 Provinces"}</h2>
<table><tr><th>#</th><th>${isTh ? "จังหวัด" : "Province"}</th><th style="text-align:right">${isTh ? "จำนวน" : "Count"}</th></tr>${provinceRows}</table>
</div>
<div>
<h2>${isTh ? "รายได้รายเดือน" : "Monthly Revenue"}</h2>
<table><tr><th>${isTh ? "เดือน" : "Month"}</th><th style="text-align:right">${isTh ? "รายได้" : "Revenue"}</th><th style="text-align:right">${isTh ? "รายการ" : "Txns"}</th></tr>${revenueRows}
<tr style="border-top:2px solid #059669;font-weight:700"><td>${isTh ? "รวม" : "Total"}</td><td style="text-align:right">฿${totalRevenue.toLocaleString()}</td><td></td></tr></table>
</div>
</div>

<div class="footer">${isTh ? "ระบบบริการอัจฉริยะ กรมป่าไม้ | Forest Smart Service Platform" : "Forest Smart Service Platform | Royal Forest Department"}<br/>${isTh ? "รายงานนี้สร้างโดยระบบอัตโนมัติ" : "This report was generated automatically"}</div>
</body></html>`;

    const w = window.open("", "_blank");
    if (w) { w.document.write(html); w.document.close(); setTimeout(() => w.print(), 500); }
    toast.success(isTh ? "เปิดรายงาน PDF สรุปรายเดือน" : "Monthly PDF report opened");
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-green-600" />
            {language === "th" ? "ศูนย์รายงาน" : "Reports Center"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {language === "th"
              ? "รายงานสรุปข้อมูลคำขอ ใบอนุญาต และรายได้ สำหรับผู้บริหาร"
              : "Comprehensive reports on applications, permits, and revenue for executives"}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={handleMonthlyPDF}>
            <Download className="h-4 w-4 mr-1" />
            {language === "th" ? "รายงาน PDF สรุป" : "PDF Summary"}
          </Button>
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="h-4 w-4 mr-1" />
            {language === "th" ? "พิมพ์" : "Print"}
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {summaryCards.map((card, i) => (
          <Card key={i} className="overflow-hidden">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center shadow-md`}>
                  <card.icon className="h-5 w-5 text-white" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground truncate">{card.label}</p>
                  <p className="text-lg font-bold text-foreground">{card.value}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:inline-grid">
          <TabsTrigger value="overview" className="text-xs sm:text-sm">
            <Activity className="h-4 w-4 mr-1 hidden sm:inline" />
            {language === "th" ? "ภาพรวม" : "Overview"}
          </TabsTrigger>
          <TabsTrigger value="service" className="text-xs sm:text-sm">
            <PieChartIcon className="h-4 w-4 mr-1 hidden sm:inline" />
            {language === "th" ? "ตามบริการ" : "By Service"}
          </TabsTrigger>
          <TabsTrigger value="province" className="text-xs sm:text-sm">
            <MapPin className="h-4 w-4 mr-1 hidden sm:inline" />
            {language === "th" ? "ตามจังหวัด" : "By Province"}
          </TabsTrigger>
          <TabsTrigger value="monthly" className="text-xs sm:text-sm">
            <Calendar className="h-4 w-4 mr-1 hidden sm:inline" />
            {language === "th" ? "รายเดือน" : "Monthly"}
          </TabsTrigger>
          <TabsTrigger value="revenue" className="text-xs sm:text-sm">
            <DollarSign className="h-4 w-4 mr-1 hidden sm:inline" />
            {language === "th" ? "รายได้" : "Revenue"}
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Status Distribution */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <PieChartIcon className="h-4 w-4 text-green-600" />
                    {language === "th" ? "สถานะคำขอ" : "Application Status"}
                  </span>
                  <ExportButtons reportType="status" language={language} onCSV={handleExportCSV} onExcel={handleExportExcel} />
                </CardTitle>
              </CardHeader>
              <CardContent>
                {statusData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie data={statusData} cx="50%" cy="50%" outerRadius={100} innerRadius={50} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                        {statusData.map((entry: any, index: number) => (
                          <Cell key={index} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value: number) => [value, language === "th" ? "จำนวน" : "Count"]} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <EmptyState language={language} />
                )}
              </CardContent>
            </Card>

            {/* Monthly Trend */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-green-600" />
                    {language === "th" ? "แนวโน้มรายเดือน" : "Monthly Trend"}
                  </span>
                  <ExportButtons reportType="monthly" language={language} onCSV={handleExportCSV} onExcel={handleExportExcel} />
                </CardTitle>
              </CardHeader>
              <CardContent>
                {monthlyData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={monthlyData}>
                      <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                      <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Area type="monotone" dataKey="count" stroke="#059669" fill="#059669" fillOpacity={0.15} strokeWidth={2}
                        name={language === "th" ? "คำขอ" : "Applications"} />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <EmptyState language={language} />
                )}
              </CardContent>
            </Card>
          </div>

          {/* Status Table */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">
                {language === "th" ? "สรุปตามสถานะ" : "Status Summary"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground">{language === "th" ? "สถานะ" : "Status"}</th>
                      <th className="text-right py-2 px-3 font-medium text-muted-foreground">{language === "th" ? "จำนวน" : "Count"}</th>
                      <th className="text-right py-2 px-3 font-medium text-muted-foreground">{language === "th" ? "สัดส่วน" : "Percentage"}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {statusData.map((s: any, i: number) => {
                      const total = statusData.reduce((sum: number, item: any) => sum + item.value, 0);
                      const pct = total > 0 ? ((s.value / total) * 100).toFixed(1) : "0";
                      return (
                        <tr key={i} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                          <td className="py-2 px-3">
                            <div className="flex items-center gap-2">
                              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: s.color }} />
                              {s.name}
                            </div>
                          </td>
                          <td className="text-right py-2 px-3 font-medium">{s.value}</td>
                          <td className="text-right py-2 px-3 text-muted-foreground">{pct}%</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Service Type Tab */}
        <TabsContent value="service" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <PieChartIcon className="h-4 w-4 text-green-600" />
                    {language === "th" ? "คำขอตามประเภทบริการ" : "Applications by Service Type"}
                  </span>
                  <ExportButtons reportType="service" language={language} onCSV={handleExportCSV} onExcel={handleExportExcel} />
                </CardTitle>
              </CardHeader>
              <CardContent>
                {serviceData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={350}>
                    <PieChart>
                      <Pie data={serviceData} cx="50%" cy="50%" outerRadius={120} innerRadius={60} dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                        {serviceData.map((_: any, index: number) => (
                          <Cell key={index} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <EmptyState language={language} />
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">
                  {language === "th" ? "รายละเอียดตามประเภทบริการ" : "Service Type Details"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {serviceData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={serviceData} layout="vertical" margin={{ left: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                      <XAxis type="number" tick={{ fontSize: 11 }} />
                      <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="value" fill="#059669" radius={[0, 4, 4, 0]}
                        name={language === "th" ? "จำนวนคำขอ" : "Applications"} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <EmptyState language={language} />
                )}
              </CardContent>
            </Card>
          </div>

          {/* Service Table */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">
                {language === "th" ? "ตารางสรุปตามประเภทบริการ" : "Service Type Summary Table"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground">#</th>
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground">{language === "th" ? "ประเภทบริการ" : "Service Type"}</th>
                      <th className="text-right py-2 px-3 font-medium text-muted-foreground">{language === "th" ? "จำนวน" : "Count"}</th>
                      <th className="text-right py-2 px-3 font-medium text-muted-foreground">{language === "th" ? "สัดส่วน" : "Share"}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {serviceData.map((s: any, i: number) => {
                      const total = serviceData.reduce((sum: number, item: any) => sum + item.value, 0);
                      return (
                        <tr key={i} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                          <td className="py-2 px-3">
                            <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs text-white font-medium" style={{ backgroundColor: COLORS[i % COLORS.length] }}>
                              {i + 1}
                            </div>
                          </td>
                          <td className="py-2 px-3 font-medium">{s.fullName}</td>
                          <td className="text-right py-2 px-3">{s.value}</td>
                          <td className="text-right py-2 px-3 text-muted-foreground">
                            {total > 0 ? ((s.value / total) * 100).toFixed(1) : "0"}%
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Province Tab */}
        <TabsContent value="province" className="space-y-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-green-600" />
                  {language === "th" ? "คำขอตามจังหวัด (Top 15)" : "Applications by Province (Top 15)"}
                </span>
                <ExportButtons reportType="province" language={language} onCSV={handleExportCSV} onExcel={handleExportExcel} />
              </CardTitle>
            </CardHeader>
            <CardContent>
              {provinceData.length > 0 ? (
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={provinceData} margin={{ bottom: 60 }}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} height={80} angle={-45} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="value" fill="#059669" radius={[4, 4, 0, 0]}
                      name={language === "th" ? "จำนวนคำขอ" : "Applications"} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <EmptyState language={language} />
              )}
            </CardContent>
          </Card>

          {/* Province Table */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">
                {language === "th" ? "ตารางสรุปตามจังหวัด" : "Province Summary Table"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground">#</th>
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground">{language === "th" ? "จังหวัด" : "Province"}</th>
                      <th className="text-right py-2 px-3 font-medium text-muted-foreground">{language === "th" ? "จำนวนคำขอ" : "Applications"}</th>
                      <th className="text-right py-2 px-3 font-medium text-muted-foreground">{language === "th" ? "สัดส่วน" : "Share"}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {provinceData.map((p: any, i: number) => {
                      const total = provinceData.reduce((sum: number, item: any) => sum + item.value, 0);
                      return (
                        <tr key={i} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                          <td className="py-2 px-3 text-muted-foreground">{i + 1}</td>
                          <td className="py-2 px-3 font-medium">{p.name}</td>
                          <td className="text-right py-2 px-3">{p.value}</td>
                          <td className="text-right py-2 px-3 text-muted-foreground">
                            {total > 0 ? ((p.value / total) * 100).toFixed(1) : "0"}%
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Monthly Tab */}
        <TabsContent value="monthly" className="space-y-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-green-600" />
                  {language === "th" ? "คำขอรายเดือน" : "Monthly Applications"}
                </span>
                <ExportButtons reportType="monthly" language={language} onCSV={handleExportCSV} onExcel={handleExportExcel} />
              </CardTitle>
            </CardHeader>
            <CardContent>
              {monthlyData.length > 0 ? (
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="count" stroke="#059669" strokeWidth={3} dot={{ r: 5, fill: "#059669" }}
                      name={language === "th" ? "คำขอ" : "Applications"} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <EmptyState language={language} />
              )}
            </CardContent>
          </Card>

          {/* Monthly Table */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">
                {language === "th" ? "ตารางสรุปรายเดือน" : "Monthly Summary Table"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground">{language === "th" ? "เดือน" : "Month"}</th>
                      <th className="text-right py-2 px-3 font-medium text-muted-foreground">{language === "th" ? "จำนวนคำขอ" : "Applications"}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {monthlyData.map((m: any, i: number) => (
                      <tr key={i} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                        <td className="py-2 px-3 font-medium">{m.label}</td>
                        <td className="text-right py-2 px-3">{m.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Revenue Tab */}
        <TabsContent value="revenue" className="space-y-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-green-600" />
                  {language === "th" ? "รายได้รายเดือน" : "Monthly Revenue"}
                </span>
                <ExportButtons reportType="revenue" language={language} onCSV={handleExportCSV} onExcel={handleExportExcel} />
              </CardTitle>
            </CardHeader>
            <CardContent>
              {revenueData.length > 0 ? (
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `฿${(v / 1000).toFixed(0)}k`} />
                    <Tooltip formatter={(value: number) => [`฿${value.toLocaleString()}`, language === "th" ? "รายได้" : "Revenue"]} />
                    <Bar dataKey="total" fill="#0d9488" radius={[4, 4, 0, 0]}
                      name={language === "th" ? "รายได้ (บาท)" : "Revenue (THB)"} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <EmptyState language={language} />
              )}
            </CardContent>
          </Card>

          {/* Revenue Table */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">
                {language === "th" ? "ตารางสรุปรายได้" : "Revenue Summary Table"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground">{language === "th" ? "เดือน" : "Month"}</th>
                      <th className="text-right py-2 px-3 font-medium text-muted-foreground">{language === "th" ? "รายได้ (บาท)" : "Revenue (THB)"}</th>
                      <th className="text-right py-2 px-3 font-medium text-muted-foreground">{language === "th" ? "จำนวนรายการ" : "Transactions"}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {revenueData.map((r: any, i: number) => (
                      <tr key={i} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                        <td className="py-2 px-3 font-medium">{r.label}</td>
                        <td className="text-right py-2 px-3">฿{r.total.toLocaleString()}</td>
                        <td className="text-right py-2 px-3 text-muted-foreground">{r.count}</td>
                      </tr>
                    ))}
                    {revenueData.length > 0 && (
                      <tr className="border-t-2 font-bold">
                        <td className="py-2 px-3">{language === "th" ? "รวม" : "Total"}</td>
                        <td className="text-right py-2 px-3">
                          ฿{revenueData.reduce((sum: number, r: any) => sum + r.total, 0).toLocaleString()}
                        </td>
                        <td className="text-right py-2 px-3 text-muted-foreground">
                          {revenueData.reduce((sum: number, r: any) => sum + r.count, 0)}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Helper components
function ExportButtons({ reportType, language, onCSV, onExcel }: {
  reportType: string; language: string;
  onCSV: (type: string) => void; onExcel: (type: string) => void;
}) {
  return (
    <div className="flex items-center gap-1">
      <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={() => onCSV(reportType)}>
        <Download className="h-3 w-3 mr-1" /> CSV
      </Button>
      <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={() => onExcel(reportType)}>
        <FileSpreadsheet className="h-3 w-3 mr-1" /> Excel
      </Button>
    </div>
  );
}

function EmptyState({ language }: { language: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
      <BarChart3 className="h-10 w-10 mb-3 opacity-40" />
      <p className="text-sm">{language === "th" ? "ยังไม่มีข้อมูล" : "No data available"}</p>
    </div>
  );
}

function formatMonthLabel(month: string, language: string): string {
  if (!month) return "";
  const [year, m] = month.split("-");
  const monthNames = language === "th"
    ? ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."]
    : ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthIndex = parseInt(m) - 1;
  if (language === "th") {
    return `${monthNames[monthIndex]} ${parseInt(year) + 543}`;
  }
  return `${monthNames[monthIndex]} ${year}`;
}

function services(item: any): Record<string, number> {
  const result: Record<string, number> = {};
  for (const [key, val] of Object.entries(item)) {
    if (key !== "province" && typeof val === "number") {
      result[key] = val;
    }
  }
  return result;
}
