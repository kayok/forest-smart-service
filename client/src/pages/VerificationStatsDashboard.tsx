import { useCallback } from "react";
import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  CheckCircle2, XCircle, Clock, BarChart3, TrendingUp,
  FileCheck, AlertTriangle, Loader2, PieChart, Activity,
  Download, FileSpreadsheet, FileText
} from "lucide-react";
import { toast } from "sonner";
import { useLocation } from "wouter";

const CATEGORY_LABELS: Record<string, { th: string; en: string; icon: string }> = {
  identity_docs: { th: "เอกสารแสดงตน", en: "Identity Documents", icon: "👤" },
  service_docs: { th: "เอกสารประกอบคำขอ", en: "Service Documents", icon: "📋" },
  env_docs: { th: "เอกสารด้านสิ่งแวดล้อม", en: "Environmental Documents", icon: "🌿" },
  legal_checks: { th: "การตรวจสอบทางกฎหมาย", en: "Legal Checks", icon: "⚖️" },
};

export default function VerificationStatsDashboard() {
  const { language } = useI18n();
  const isTh = language === "th";
  const [, navigate] = useLocation();
  const { data: stats, isLoading } = trpc.verificationStats.summary.useQuery();

  // ─── Export CSV ───
  const exportCSV = useCallback(() => {
    if (!stats) return;
    const BOM = "\uFEFF";
    const lines: string[] = [];

    // Summary section
    lines.push(isTh ? "สรุปสถิติการตรวจสอบเอกสาร" : "Document Verification Statistics Summary");
    lines.push("");
    lines.push(`${isTh ? "ทั้งหมด" : "Total"},${stats.total}`);
    lines.push(`${isTh ? "ตรวจผ่าน" : "Passed"},${stats.passed}`);
    lines.push(`${isTh ? "ไม่ผ่าน" : "Failed"},${stats.failed}`);
    lines.push(`${isTh ? "รอตรวจ" : "Pending"},${stats.pending}`);
    lines.push(`${isTh ? "อัตราผ่าน (%)" : "Pass Rate (%)"},${stats.passRate}`);
    lines.push(`${isTh ? "เวลาเฉลี่ยในการตรวจสอบ (ชม.)" : "Avg Review Time (hrs)"},${stats.avgReviewTimeHours}`);
    lines.push("");

    // Category breakdown
    lines.push(isTh ? "สถิติตามหมวดหมู่" : "Statistics by Category");
    lines.push(`${isTh ? "หมวดหมู่" : "Category"},${isTh ? "ทั้งหมด" : "Total"},${isTh ? "ผ่าน" : "Passed"},${isTh ? "ไม่ผ่าน" : "Failed"},${isTh ? "รอตรวจ" : "Pending"},${isTh ? "อัตราผ่าน (%)" : "Pass Rate (%)"}`);
    stats.categoryStats.forEach((cat) => {
      const label = CATEGORY_LABELS[cat.category] || { th: cat.category, en: cat.category };
      const passRate = cat.total > 0 ? Math.round((cat.passed / cat.total) * 100) : 0;
      lines.push(`"${isTh ? label.th : label.en}",${cat.total},${cat.passed},${cat.failed},${cat.pending},${passRate}`);
    });
    lines.push("");

    // Monthly trend
    lines.push(isTh ? "แนวโน้มรายเดือน" : "Monthly Trend");
    lines.push(`${isTh ? "เดือน" : "Month"},${isTh ? "ทั้งหมด" : "Total"},${isTh ? "ผ่าน" : "Passed"},${isTh ? "ไม่ผ่าน" : "Failed"},${isTh ? "รอตรวจ" : "Pending"},${isTh ? "อัตราผ่าน (%)" : "Pass Rate (%)"}`);
    stats.monthlyStats.forEach((month) => {
      const passRate = month.total > 0 ? Math.round((month.passed / month.total) * 100) : 0;
      const monthLabel = new Date(month.month + "-01").toLocaleString(isTh ? "th-TH" : "en-US", {
        year: "numeric", month: "long"
      });
      lines.push(`"${monthLabel}",${month.total},${month.passed},${month.failed},${month.pending},${passRate}`);
    });

    const csv = BOM + lines.join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `verification-stats-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(isTh ? "ดาวน์โหลด CSV สำเร็จ" : "CSV downloaded successfully");
  }, [stats, isTh]);

  // ─── Export Excel (SpreadsheetML XML) ───
  const exportExcel = useCallback(() => {
    if (!stats) return;

    const escXml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
<Styles>
  <Style ss:ID="header"><Font ss:Bold="1" ss:Size="11"/><Interior ss:Color="#E8F5E9" ss:Pattern="Solid"/></Style>
  <Style ss:ID="title"><Font ss:Bold="1" ss:Size="14" ss:Color="#1B5E20"/></Style>
  <Style ss:ID="subtitle"><Font ss:Bold="1" ss:Size="11"/><Interior ss:Color="#F5F5F5" ss:Pattern="Solid"/></Style>
  <Style ss:ID="num"><NumberFormat ss:Format="#,##0"/></Style>
  <Style ss:ID="pct"><NumberFormat ss:Format="#,##0.0&quot;%&quot;"/></Style>
  <Style ss:ID="green"><Font ss:Color="#2E7D32"/></Style>
  <Style ss:ID="red"><Font ss:Color="#C62828"/></Style>
</Styles>
<Worksheet ss:Name="${isTh ? "สถิติการตรวจเอกสาร" : "Verification Stats"}">
<Table>
  <Column ss:Width="200"/>
  <Column ss:Width="80"/>
  <Column ss:Width="80"/>
  <Column ss:Width="80"/>
  <Column ss:Width="80"/>
  <Column ss:Width="100"/>
  <Row><Cell ss:StyleID="title"><Data ss:Type="String">${escXml(isTh ? "สถิติการตรวจสอบเอกสาร - กรมป่าไม้" : "Document Verification Statistics - Royal Forest Department")}</Data></Cell></Row>
  <Row><Cell><Data ss:Type="String">${escXml(isTh ? "วันที่ออกรายงาน: " : "Report Date: ")}${new Date().toLocaleDateString(isTh ? "th-TH" : "en-US", { year: "numeric", month: "long", day: "numeric" })}</Data></Cell></Row>
  <Row/>
  <Row>
    <Cell ss:StyleID="subtitle"><Data ss:Type="String">${escXml(isTh ? "สรุปภาพรวม" : "Summary Overview")}</Data></Cell>
  </Row>
  <Row><Cell><Data ss:Type="String">${escXml(isTh ? "ทั้งหมด" : "Total")}</Data></Cell><Cell ss:StyleID="num"><Data ss:Type="Number">${stats.total}</Data></Cell></Row>
  <Row><Cell><Data ss:Type="String">${escXml(isTh ? "ตรวจผ่าน" : "Passed")}</Data></Cell><Cell ss:StyleID="num"><Data ss:Type="Number">${stats.passed}</Data></Cell></Row>
  <Row><Cell><Data ss:Type="String">${escXml(isTh ? "ไม่ผ่าน" : "Failed")}</Data></Cell><Cell ss:StyleID="num"><Data ss:Type="Number">${stats.failed}</Data></Cell></Row>
  <Row><Cell><Data ss:Type="String">${escXml(isTh ? "รอตรวจ" : "Pending")}</Data></Cell><Cell ss:StyleID="num"><Data ss:Type="Number">${stats.pending}</Data></Cell></Row>
  <Row><Cell><Data ss:Type="String">${escXml(isTh ? "อัตราผ่าน" : "Pass Rate")}</Data></Cell><Cell ss:StyleID="pct"><Data ss:Type="Number">${stats.passRate}</Data></Cell></Row>
  <Row><Cell><Data ss:Type="String">${escXml(isTh ? "เวลาเฉลี่ยในการตรวจสอบ (ชม.)" : "Avg Review Time (hrs)")}</Data></Cell><Cell><Data ss:Type="Number">${stats.avgReviewTimeHours}</Data></Cell></Row>
  <Row/>
  <Row>
    <Cell ss:StyleID="subtitle"><Data ss:Type="String">${escXml(isTh ? "สถิติตามหมวดหมู่" : "Statistics by Category")}</Data></Cell>
  </Row>
  <Row>
    <Cell ss:StyleID="header"><Data ss:Type="String">${escXml(isTh ? "หมวดหมู่" : "Category")}</Data></Cell>
    <Cell ss:StyleID="header"><Data ss:Type="String">${escXml(isTh ? "ทั้งหมด" : "Total")}</Data></Cell>
    <Cell ss:StyleID="header"><Data ss:Type="String">${escXml(isTh ? "ผ่าน" : "Passed")}</Data></Cell>
    <Cell ss:StyleID="header"><Data ss:Type="String">${escXml(isTh ? "ไม่ผ่าน" : "Failed")}</Data></Cell>
    <Cell ss:StyleID="header"><Data ss:Type="String">${escXml(isTh ? "รอตรวจ" : "Pending")}</Data></Cell>
    <Cell ss:StyleID="header"><Data ss:Type="String">${escXml(isTh ? "อัตราผ่าน (%)" : "Pass Rate (%)")}</Data></Cell>
  </Row>`;

    stats.categoryStats.forEach((cat) => {
      const label = CATEGORY_LABELS[cat.category] || { th: cat.category, en: cat.category };
      const passRate = cat.total > 0 ? Math.round((cat.passed / cat.total) * 100) : 0;
      xml += `
  <Row>
    <Cell><Data ss:Type="String">${escXml(isTh ? label.th : label.en)}</Data></Cell>
    <Cell ss:StyleID="num"><Data ss:Type="Number">${cat.total}</Data></Cell>
    <Cell ss:StyleID="green"><Data ss:Type="Number">${cat.passed}</Data></Cell>
    <Cell ss:StyleID="red"><Data ss:Type="Number">${cat.failed}</Data></Cell>
    <Cell><Data ss:Type="Number">${cat.pending}</Data></Cell>
    <Cell ss:StyleID="pct"><Data ss:Type="Number">${passRate}</Data></Cell>
  </Row>`;
    });

    xml += `
  <Row/>
  <Row>
    <Cell ss:StyleID="subtitle"><Data ss:Type="String">${escXml(isTh ? "แนวโน้มรายเดือน" : "Monthly Trend")}</Data></Cell>
  </Row>
  <Row>
    <Cell ss:StyleID="header"><Data ss:Type="String">${escXml(isTh ? "เดือน" : "Month")}</Data></Cell>
    <Cell ss:StyleID="header"><Data ss:Type="String">${escXml(isTh ? "ทั้งหมด" : "Total")}</Data></Cell>
    <Cell ss:StyleID="header"><Data ss:Type="String">${escXml(isTh ? "ผ่าน" : "Passed")}</Data></Cell>
    <Cell ss:StyleID="header"><Data ss:Type="String">${escXml(isTh ? "ไม่ผ่าน" : "Failed")}</Data></Cell>
    <Cell ss:StyleID="header"><Data ss:Type="String">${escXml(isTh ? "รอตรวจ" : "Pending")}</Data></Cell>
    <Cell ss:StyleID="header"><Data ss:Type="String">${escXml(isTh ? "อัตราผ่าน (%)" : "Pass Rate (%)")}</Data></Cell>
  </Row>`;

    stats.monthlyStats.forEach((month) => {
      const passRate = month.total > 0 ? Math.round((month.passed / month.total) * 100) : 0;
      const monthLabel = new Date(month.month + "-01").toLocaleString(isTh ? "th-TH" : "en-US", {
        year: "numeric", month: "long"
      });
      xml += `
  <Row>
    <Cell><Data ss:Type="String">${escXml(monthLabel)}</Data></Cell>
    <Cell ss:StyleID="num"><Data ss:Type="Number">${month.total}</Data></Cell>
    <Cell ss:StyleID="green"><Data ss:Type="Number">${month.passed}</Data></Cell>
    <Cell ss:StyleID="red"><Data ss:Type="Number">${month.failed}</Data></Cell>
    <Cell><Data ss:Type="Number">${month.pending}</Data></Cell>
    <Cell ss:StyleID="pct"><Data ss:Type="Number">${passRate}</Data></Cell>
  </Row>`;
    });

    xml += `
</Table>
</Worksheet>
</Workbook>`;

    const blob = new Blob([xml], { type: "application/vnd.ms-excel" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `verification-stats-${new Date().toISOString().slice(0, 10)}.xls`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(isTh ? "ดาวน์โหลด Excel สำเร็จ" : "Excel downloaded successfully");
  }, [stats, isTh]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
        <span className="ml-3 text-gray-500">{isTh ? "กำลังโหลดสถิติ..." : "Loading statistics..."}</span>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-20 text-gray-400">
        <BarChart3 className="h-12 w-12 mx-auto mb-3 opacity-30" />
        <p>{isTh ? "ไม่มีข้อมูลสถิติ" : "No statistics available"}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with export buttons */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-green-100 rounded-lg">
            <BarChart3 className="h-6 w-6 text-green-700" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800">
              {isTh ? "สถิติการตรวจสอบเอกสาร" : "Document Verification Statistics"}
            </h2>
            <p className="text-sm text-gray-500">
              {isTh ? "สรุปผลการตรวจสอบเอกสารทั้งหมดในระบบ" : "Summary of all document verification results"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            className="h-8 text-xs border-indigo-300 text-indigo-700 hover:bg-indigo-50"
            onClick={() => navigate("/officer/legal-check-stats")}
          >
            <BarChart3 className="h-3.5 w-3.5 mr-1.5" />
            {isTh ? "สถิติตามกฎหมาย" : "Legal Stats"}
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="h-8 text-xs border-green-300 text-green-700 hover:bg-green-50"
            onClick={exportCSV}
          >
            <FileText className="h-3.5 w-3.5 mr-1.5" />
            CSV
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="h-8 text-xs border-blue-300 text-blue-700 hover:bg-blue-50"
            onClick={exportExcel}
          >
            <FileSpreadsheet className="h-3.5 w-3.5 mr-1.5" />
            Excel
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-0 shadow-sm bg-gradient-to-br from-blue-50 to-blue-100/50">
          <CardContent className="pt-4 pb-3 px-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] text-blue-600 font-medium uppercase tracking-wide">
                  {isTh ? "ทั้งหมด" : "Total"}
                </p>
                <p className="text-2xl font-bold text-blue-800 mt-1">{stats.total}</p>
              </div>
              <div className="p-2 bg-blue-200/50 rounded-lg">
                <FileCheck className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-gradient-to-br from-green-50 to-green-100/50">
          <CardContent className="pt-4 pb-3 px-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] text-green-600 font-medium uppercase tracking-wide">
                  {isTh ? "ตรวจผ่าน" : "Passed"}
                </p>
                <p className="text-2xl font-bold text-green-800 mt-1">{stats.passed}</p>
              </div>
              <div className="p-2 bg-green-200/50 rounded-lg">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              </div>
            </div>
            <div className="mt-2">
              <div className="h-1.5 bg-green-200 rounded-full overflow-hidden">
                <div className="h-full bg-green-500 rounded-full transition-all" style={{ width: `${stats.passRate}%` }} />
              </div>
              <p className="text-[10px] text-green-600 mt-1">{stats.passRate}% {isTh ? "ผ่าน" : "pass rate"}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-gradient-to-br from-red-50 to-red-100/50">
          <CardContent className="pt-4 pb-3 px-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] text-red-600 font-medium uppercase tracking-wide">
                  {isTh ? "ไม่ผ่าน" : "Failed"}
                </p>
                <p className="text-2xl font-bold text-red-800 mt-1">{stats.failed}</p>
              </div>
              <div className="p-2 bg-red-200/50 rounded-lg">
                <XCircle className="h-5 w-5 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-gradient-to-br from-amber-50 to-amber-100/50">
          <CardContent className="pt-4 pb-3 px-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] text-amber-600 font-medium uppercase tracking-wide">
                  {isTh ? "รอตรวจ" : "Pending"}
                </p>
                <p className="text-2xl font-bold text-amber-800 mt-1">{stats.pending}</p>
              </div>
              <div className="p-2 bg-amber-200/50 rounded-lg">
                <Clock className="h-5 w-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Average Review Time */}
      <Card className="border-0 shadow-sm">
        <CardContent className="pt-4 pb-3 px-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Activity className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700">
                {isTh ? "เวลาเฉลี่ยในการตรวจสอบ" : "Average Review Time"}
              </p>
              <p className="text-lg font-bold text-purple-700">
                {stats.avgReviewTimeHours > 24
                  ? `${Math.round(stats.avgReviewTimeHours / 24 * 10) / 10} ${isTh ? "วัน" : "days"}`
                  : `${stats.avgReviewTimeHours} ${isTh ? "ชั่วโมง" : "hours"}`
                }
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Category Breakdown */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <PieChart className="h-5 w-5 text-indigo-600" />
            {isTh ? "สถิติตามหมวดหมู่เอกสาร" : "Statistics by Document Category"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {stats.categoryStats.map((cat) => {
              const label = CATEGORY_LABELS[cat.category] || { th: cat.category, en: cat.category, icon: "📄" };
              const passRate = cat.total > 0 ? Math.round((cat.passed / cat.total) * 100) : 0;
              return (
                <div key={cat.category} className="border rounded-lg p-3 hover:bg-gray-50/50 transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{label.icon}</span>
                      <span className="text-sm font-medium text-gray-700">
                        {isTh ? label.th : label.en}
                      </span>
                      <Badge variant="outline" className="text-[10px]">{cat.total} {isTh ? "รายการ" : "items"}</Badge>
                    </div>
                    <span className="text-sm font-bold text-gray-700">{passRate}%</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden flex">
                    {cat.passed > 0 && (
                      <div
                        className="h-full bg-green-500 transition-all"
                        style={{ width: `${(cat.passed / cat.total) * 100}%` }}
                        title={`${isTh ? "ผ่าน" : "Passed"}: ${cat.passed}`}
                      />
                    )}
                    {cat.failed > 0 && (
                      <div
                        className="h-full bg-red-500 transition-all"
                        style={{ width: `${(cat.failed / cat.total) * 100}%` }}
                        title={`${isTh ? "ไม่ผ่าน" : "Failed"}: ${cat.failed}`}
                      />
                    )}
                    {cat.pending > 0 && (
                      <div
                        className="h-full bg-amber-400 transition-all"
                        style={{ width: `${(cat.pending / cat.total) * 100}%` }}
                        title={`${isTh ? "รอตรวจ" : "Pending"}: ${cat.pending}`}
                      />
                    )}
                  </div>
                  <div className="flex gap-4 mt-1.5 text-[10px]">
                    <span className="text-green-600 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
                      {isTh ? "ผ่าน" : "Passed"}: {cat.passed}
                    </span>
                    <span className="text-red-600 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />
                      {isTh ? "ไม่ผ่าน" : "Failed"}: {cat.failed}
                    </span>
                    <span className="text-amber-600 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
                      {isTh ? "รอตรวจ" : "Pending"}: {cat.pending}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Monthly Trend */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-teal-600" />
            {isTh ? "แนวโน้มรายเดือน" : "Monthly Trend"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {stats.monthlyStats.length === 0 ? (
            <p className="text-center text-gray-400 py-4 text-sm">{isTh ? "ยังไม่มีข้อมูล" : "No data available"}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 px-3 text-xs font-semibold text-gray-500">{isTh ? "เดือน" : "Month"}</th>
                    <th className="text-center py-2 px-3 text-xs font-semibold text-gray-500">{isTh ? "ทั้งหมด" : "Total"}</th>
                    <th className="text-center py-2 px-3 text-xs font-semibold text-green-600">{isTh ? "ผ่าน" : "Passed"}</th>
                    <th className="text-center py-2 px-3 text-xs font-semibold text-red-600">{isTh ? "ไม่ผ่าน" : "Failed"}</th>
                    <th className="text-center py-2 px-3 text-xs font-semibold text-amber-600">{isTh ? "รอตรวจ" : "Pending"}</th>
                    <th className="text-center py-2 px-3 text-xs font-semibold text-gray-500">{isTh ? "อัตราผ่าน" : "Pass Rate"}</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.monthlyStats.map((month) => {
                    const monthPassRate = month.total > 0 ? Math.round((month.passed / month.total) * 100) : 0;
                    const monthLabel = new Date(month.month + "-01").toLocaleString(isTh ? "th-TH" : "en-US", {
                      year: "numeric", month: "long"
                    });
                    return (
                      <tr key={month.month} className="border-b hover:bg-gray-50/50 transition-colors">
                        <td className="py-2 px-3 text-sm font-medium text-gray-700">{monthLabel}</td>
                        <td className="py-2 px-3 text-center text-sm">{month.total}</td>
                        <td className="py-2 px-3 text-center">
                          <span className="text-sm font-medium text-green-700">{month.passed}</span>
                        </td>
                        <td className="py-2 px-3 text-center">
                          <span className="text-sm font-medium text-red-700">{month.failed}</span>
                        </td>
                        <td className="py-2 px-3 text-center">
                          <span className="text-sm font-medium text-amber-700">{month.pending}</span>
                        </td>
                        <td className="py-2 px-3 text-center">
                          <Badge
                            className={`text-[10px] ${
                              monthPassRate >= 80
                                ? "bg-green-100 text-green-700"
                                : monthPassRate >= 50
                                ? "bg-amber-100 text-amber-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {monthPassRate}%
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
