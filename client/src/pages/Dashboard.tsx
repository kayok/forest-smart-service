import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { FileText, CheckCircle2, Clock, Award, Banknote, Loader2, TrendingUp, Download, FileSpreadsheet, File } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from "recharts";
import { useState } from "react";
import { toast } from "sonner";

const COLORS = ["#059669", "#0d9488", "#0891b2", "#2563eb", "#7c3aed", "#c026d3", "#e11d48"];

export default function Dashboard() {
  const { t, language } = useI18n();
  const { data: stats, isLoading: statsLoading } = trpc.dashboard.stats.useQuery();
  const { data: byService } = trpc.dashboard.byServiceType.useQuery();
  const { data: trend } = trpc.dashboard.monthlyTrend.useQuery();
  const { data: exportData } = trpc.export.dashboardData.useQuery();
  const [exporting, setExporting] = useState(false);

  const statCards = [
    { icon: FileText, label: t("dashboard.totalApplications"), value: stats?.total || 0, color: "from-blue-500 to-blue-600" },
    { icon: Clock, label: t("dashboard.pendingReview"), value: stats?.pending || 0, color: "from-amber-500 to-amber-600" },
    { icon: CheckCircle2, label: t("dashboard.approved"), value: stats?.approved || 0, color: "from-green-500 to-green-600" },
    { icon: Award, label: t("dashboard.activePermits"), value: stats?.permits || 0, color: "from-purple-500 to-purple-600" },
    { icon: Banknote, label: t("dashboard.revenueCollected"), value: `฿${(stats?.revenue || 0).toLocaleString()}`, color: "from-teal-500 to-teal-600" },
  ];

  const pieData = byService?.map((s: any) => ({
    name: t(`service.${s.serviceType}.short`),
    value: s.count,
  })) || [];

  const trendData = trend?.map((t: any) => ({
    month: t.month,
    count: t.count,
  })) || [];

  const handleExportCSV = () => {
    if (!exportData) { toast.error("No data to export"); return; }
    setExporting(true);
    try {
      const headers = ["Application Number", "Service Type", "Applicant", "Status", "Province", "Submitted Date"];
      const rows = (exportData.applications || []).map((a: any) => [
        a.applicationNumber, a.serviceType, a.applicantName || "", a.status, a.locationProvince || "",
        a.submittedAt ? new Date(a.submittedAt).toLocaleDateString() : "",
      ]);
      const csv = [headers, ...rows].map(r => r.map((c: string) => `"${c}"`).join(",")).join("\n");
      downloadFile(csv, "forest_smart_service_report.csv", "text/csv");
      toast.success(language === "th" ? "ส่งออก CSV สำเร็จ" : "CSV exported successfully");
    } finally { setExporting(false); }
  };

  const handleExportExcel = () => {
    if (!exportData) { toast.error("No data to export"); return; }
    setExporting(true);
    try {
      // Generate XLSX-compatible XML (SpreadsheetML)
      const apps = exportData.applications || [];
      const xml = generateExcelXML(apps, language);
      downloadFile(xml, "forest_smart_service_report.xls", "application/vnd.ms-excel");
      toast.success(language === "th" ? "ส่งออก Excel สำเร็จ" : "Excel exported successfully");
    } finally { setExporting(false); }
  };

  const handleExportPDF = () => {
    if (!exportData) { toast.error("No data to export"); return; }
    setExporting(true);
    try {
      const html = generatePDFHTML(exportData, stats, language, t);
      const printWindow = window.open("", "_blank");
      if (printWindow) {
        printWindow.document.write(html);
        printWindow.document.close();
        setTimeout(() => printWindow.print(), 500);
      }
      toast.success(language === "th" ? "เปิดหน้าพิมพ์ PDF สำเร็จ" : "PDF print view opened");
    } finally { setExporting(false); }
  };

  if (statsLoading) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-green-600" /></div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t("dashboard.title")}</h1>
          <p className="text-sm text-gray-500 mt-1">
            {language === "th" ? "ภาพรวมการดำเนินงานของระบบ" : "System operations overview"}
          </p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="border-green-300 text-green-700" disabled={exporting}>
              {exporting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Download className="h-4 w-4 mr-2" />}
              {language === "th" ? "ส่งออกรายงาน" : "Export Report"}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={handleExportCSV}>
              <FileText className="h-4 w-4 mr-2" /> CSV
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleExportExcel}>
              <FileSpreadsheet className="h-4 w-4 mr-2" /> Excel (.xls)
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleExportPDF}>
              <File className="h-4 w-4 mr-2" /> PDF ({language === "th" ? "พิมพ์" : "Print"})
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        {statCards.map((card, i) => (
          <Card key={i} className="overflow-hidden">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center shadow-sm`}>
                  <card.icon className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">{card.label}</p>
                  <p className="text-xl font-bold text-gray-900">{card.value}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-green-600" />
              {t("dashboard.applicationTrend")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {trendData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke="#059669" strokeWidth={2} dot={{ fill: "#059669" }}
                    name={language === "th" ? "จำนวนคำขอ" : "Applications"} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[280px] flex items-center justify-center text-gray-400 text-sm">{t("common.noData")}</div>
            )}
          </CardContent>
        </Card>

        {/* By Service Type */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("dashboard.byServiceType")}</CardTitle>
          </CardHeader>
          <CardContent>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={3} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                    {pieData.map((_: any, i: number) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[280px] flex items-center justify-center text-gray-400 text-sm">{t("common.noData")}</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob(["\uFEFF" + content], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function generateExcelXML(apps: any[], language: string): string {
  const headers = language === "th"
    ? ["เลขที่คำขอ", "ประเภทบริการ", "ผู้ยื่นคำขอ", "สถานะ", "จังหวัด", "วันที่ยื่น"]
    : ["Application No.", "Service Type", "Applicant", "Status", "Province", "Submitted"];

  const rows = apps.map((a: any) => [
    a.applicationNumber, a.serviceType, a.applicantName || "-", a.status, a.locationProvince || "-",
    a.submittedAt ? new Date(a.submittedAt).toLocaleDateString(language === "th" ? "th-TH" : "en-US") : "-",
  ]);

  let xml = `<?xml version="1.0" encoding="UTF-8"?>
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
  return xml;
}

function escapeXml(str: string): string {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function generatePDFHTML(exportData: any, stats: any, language: string, t: (key: string) => string): string {
  const apps = exportData.applications || [];
  const title = language === "th" ? "รายงานภาพรวมระบบบริการอัจฉริยะ กรมป่าไม้" : "Forest Smart Service Platform Report";
  const date = new Date().toLocaleDateString(language === "th" ? "th-TH" : "en-US", { year: "numeric", month: "long", day: "numeric" });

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
<p class="date">${language === "th" ? "วันที่ออกรายงาน" : "Report Date"}: ${date}</p>

<div class="stats">
  <div class="stat"><div class="stat-value">${stats?.total || 0}</div><div class="stat-label">${t("dashboard.totalApplications")}</div></div>
  <div class="stat"><div class="stat-value">${stats?.pending || 0}</div><div class="stat-label">${t("dashboard.pendingReview")}</div></div>
  <div class="stat"><div class="stat-value">${stats?.approved || 0}</div><div class="stat-label">${t("dashboard.approved")}</div></div>
  <div class="stat"><div class="stat-value">${stats?.permits || 0}</div><div class="stat-label">${t("dashboard.activePermits")}</div></div>
  <div class="stat"><div class="stat-value">฿${(stats?.revenue || 0).toLocaleString()}</div><div class="stat-label">${t("dashboard.revenueCollected")}</div></div>
</div>

<h2>${language === "th" ? "รายการคำขอทั้งหมด" : "All Applications"}</h2>
<table>
<tr><th>#</th><th>${language === "th" ? "เลขที่คำขอ" : "App No."}</th><th>${language === "th" ? "ประเภท" : "Type"}</th><th>${language === "th" ? "ผู้ยื่น" : "Applicant"}</th><th>${language === "th" ? "สถานะ" : "Status"}</th><th>${language === "th" ? "จังหวัด" : "Province"}</th><th>${language === "th" ? "วันที่ยื่น" : "Submitted"}</th></tr>
${apps.map((a: any, i: number) => `<tr><td>${i + 1}</td><td>${a.applicationNumber}</td><td>${a.serviceType}</td><td>${a.applicantName || "-"}</td><td>${a.status}</td><td>${a.locationProvince || "-"}</td><td>${a.submittedAt ? new Date(a.submittedAt).toLocaleDateString(language === "th" ? "th-TH" : "en-US") : "-"}</td></tr>`).join("")}
</table>

<div class="footer">${language === "th" ? "ระบบบริการอัจฉริยะ กรมป่าไม้ | Forest Smart Service Platform" : "Forest Smart Service Platform | Royal Forest Department"}</div>
</body></html>`;
}
