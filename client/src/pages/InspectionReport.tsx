import { useState, useRef } from "react";
import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Loader2, Printer, Download, FileText, CheckCircle, XCircle, AlertTriangle, Clock,
} from "lucide-react";
import { toast } from "sonner";

const statusMap: Record<string, { th: string; en: string; color: string }> = {
  scheduled: { th: "นัดหมายแล้ว", en: "Scheduled", color: "blue" },
  in_progress: { th: "กำลังดำเนินการ", en: "In Progress", color: "amber" },
  completed: { th: "เสร็จสิ้น", en: "Completed", color: "green" },
  cancelled: { th: "ยกเลิก", en: "Cancelled", color: "red" },
};

const resultMap: Record<string, { th: string; en: string; icon: any; color: string }> = {
  passed: { th: "ผ่าน", en: "Passed", icon: CheckCircle, color: "text-green-600" },
  failed: { th: "ไม่ผ่าน", en: "Failed", icon: XCircle, color: "text-red-600" },
  conditional: { th: "มีเงื่อนไข", en: "Conditional", icon: AlertTriangle, color: "text-amber-600" },
  pending: { th: "รอผล", en: "Pending", icon: Clock, color: "text-gray-500" },
};

export default function InspectionReport() {
  const { language } = useI18n();
  const isTh = language === "th";
  const reportRef = useRef<HTMLDivElement>(null);

  const [filters, setFilters] = useState({
    status: "",
    province: "",
    result: "",
    startDate: "",
    endDate: "",
  });

  const queryInput = {
    status: filters.status || undefined,
    province: filters.province || undefined,
    result: filters.result || undefined,
    startDate: filters.startDate ? new Date(filters.startDate) : undefined,
    endDate: filters.endDate ? new Date(filters.endDate) : undefined,
  };

  const { data: report, isLoading, refetch } = trpc.inspection.generatePdfReport.useQuery(queryInput);

  const handlePrint = () => {
    const printContent = reportRef.current;
    if (!printContent) return;
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      toast.error(isTh ? "ไม่สามารถเปิดหน้าต่างพิมพ์ได้" : "Cannot open print window");
      return;
    }
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>${isTh ? "รายงานผลตรวจพื้นที่" : "Site Inspection Report"}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;600;700&display=swap');
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Sarabun', sans-serif; font-size: 12px; color: #1a1a1a; padding: 20mm; }
          .header { text-align: center; margin-bottom: 24px; border-bottom: 3px double #166534; padding-bottom: 16px; }
          .header h1 { font-size: 20px; font-weight: 700; color: #166534; }
          .header h2 { font-size: 14px; font-weight: 400; color: #555; margin-top: 4px; }
          .header .date { font-size: 11px; color: #888; margin-top: 8px; }
          .logo-img { width: 200px; height: 200px; border-radius: 50%; object-fit: contain; margin: 0 auto 10px; display: block; }
          .summary { display: flex; gap: 12px; margin-bottom: 20px; flex-wrap: wrap; }
          .summary-card { flex: 1; min-width: 120px; border: 1px solid #e5e7eb; border-radius: 8px; padding: 12px; text-align: center; }
          .summary-card .value { font-size: 24px; font-weight: 700; }
          .summary-card .label { font-size: 10px; color: #666; margin-top: 2px; }
          .green { color: #16a34a; } .red { color: #dc2626; } .amber { color: #d97706; } .blue { color: #2563eb; } .gray { color: #6b7280; }
          .section-title { font-size: 14px; font-weight: 700; color: #166534; margin: 20px 0 8px; border-left: 4px solid #166534; padding-left: 8px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 11px; }
          th { background: #f0fdf4; color: #166534; font-weight: 600; padding: 8px 6px; text-align: left; border-bottom: 2px solid #166534; }
          td { padding: 6px; border-bottom: 1px solid #e5e7eb; }
          tr:nth-child(even) { background: #fafafa; }
          .badge { display: inline-block; padding: 2px 8px; border-radius: 12px; font-size: 10px; font-weight: 600; }
          .badge-green { background: #dcfce7; color: #166534; }
          .badge-red { background: #fef2f2; color: #991b1b; }
          .badge-amber { background: #fffbeb; color: #92400e; }
          .badge-blue { background: #eff6ff; color: #1e40af; }
          .badge-gray { background: #f3f4f6; color: #374151; }
          .filters { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 12px; margin-bottom: 16px; font-size: 11px; }
          .filters span { margin-right: 16px; }
          .attachment-section { margin-top: 16px; page-break-before: auto; }
          .attachment-grid { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
          .attachment-item { width: 180px; border: 1px solid #e5e7eb; border-radius: 6px; overflow: hidden; }
          .attachment-item img { width: 100%; height: 120px; object-fit: cover; }
          .attachment-item .caption { padding: 4px 6px; font-size: 9px; color: #666; text-overflow: ellipsis; overflow: hidden; white-space: nowrap; }
          .footer { text-align: center; margin-top: 24px; padding-top: 12px; border-top: 1px solid #e5e7eb; font-size: 10px; color: #888; }
          @media print { body { padding: 10mm; } @page { size: A4 landscape; margin: 10mm; } }
        </style>
      </head>
      <body>
        ${printContent.innerHTML}
      </body>
      </html>
    `);
    printWindow.document.close();
    setTimeout(() => {
      printWindow.print();
    }, 500);
  };

  const getResultBadgeClass = (result: string) => {
    switch (result) {
      case "passed": return "badge-green";
      case "failed": return "badge-red";
      case "conditional": return "badge-amber";
      default: return "badge-gray";
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "completed": return "badge-green";
      case "scheduled": return "badge-blue";
      case "in_progress": return "badge-amber";
      case "cancelled": return "badge-red";
      default: return "badge-gray";
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <FileText className="h-6 w-6 text-green-600" />
            {isTh ? "รายงานผลตรวจพื้นที่" : "Site Inspection Report"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isTh ? "สร้างรายงาน PDF สรุปผลตรวจพื้นที่สำหรับผู้บริหาร" : "Generate PDF inspection summary report for executives"}
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={handlePrint} disabled={!report || isLoading} className="bg-green-600 hover:bg-green-700">
            <Printer className="h-4 w-4 mr-2" />
            {isTh ? "พิมพ์ / บันทึก PDF" : "Print / Save PDF"}
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground">{isTh ? "สถานะ" : "Status"}</label>
              <Select value={filters.status} onValueChange={v => setFilters(f => ({ ...f, status: v === "all" ? "" : v }))}>
                <SelectTrigger className="mt-1"><SelectValue placeholder={isTh ? "ทั้งหมด" : "All"} /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{isTh ? "ทั้งหมด" : "All"}</SelectItem>
                  {Object.entries(statusMap).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{isTh ? v.th : v.en}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">{isTh ? "ผลตรวจ" : "Result"}</label>
              <Select value={filters.result} onValueChange={v => setFilters(f => ({ ...f, result: v === "all" ? "" : v }))}>
                <SelectTrigger className="mt-1"><SelectValue placeholder={isTh ? "ทั้งหมด" : "All"} /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{isTh ? "ทั้งหมด" : "All"}</SelectItem>
                  {Object.entries(resultMap).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{isTh ? v.th : v.en}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">{isTh ? "จังหวัด" : "Province"}</label>
              <Input
                className="mt-1"
                placeholder={isTh ? "กรอกจังหวัด" : "Province"}
                value={filters.province}
                onChange={e => setFilters(f => ({ ...f, province: e.target.value }))}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">{isTh ? "ตั้งแต่" : "From"}</label>
              <Input type="date" className="mt-1" value={filters.startDate} onChange={e => setFilters(f => ({ ...f, startDate: e.target.value }))} />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">{isTh ? "ถึง" : "To"}</label>
              <Input type="date" className="mt-1" value={filters.endDate} onChange={e => setFilters(f => ({ ...f, endDate: e.target.value }))} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Report Preview */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-green-600" />
        </div>
      ) : report ? (
        <Card className="overflow-hidden">
          <CardContent className="p-0">
            <div ref={reportRef} className="p-8 bg-white text-gray-900" style={{ minHeight: "600px" }}>
              {/* Report Header */}
              <div className="header">
                <img className="logo-img" src="https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/NNwaEiSxPEOKskHi.PNG" alt="กรมป่าไม้" style={{ width: '200px', height: '200px', borderRadius: '50%', objectFit: 'contain', margin: '0 auto 10px', display: 'block' }} />
                <h1>{isTh ? "รายงานผลการตรวจพื้นที่" : "Site Inspection Report"}</h1>
                <h2>{isTh ? "กรมป่าไม้ กระทรวงทรัพยากรธรรมชาติและสิ่งแวดล้อม" : "Royal Forest Department, Ministry of Natural Resources and Environment"}</h2>
                <div className="date">{isTh ? `วันที่ออกรายงาน: ${report.reportDate}` : `Report Date: ${report.reportDate}`}</div>
              </div>

              {/* Filters Applied */}
              <div className="filters">
                <strong>{isTh ? "เงื่อนไขรายงาน:" : "Report Filters:"}</strong>
                <span>{isTh ? "สถานะ" : "Status"}: {report.filters.status}</span>
                <span>{isTh ? "จังหวัด" : "Province"}: {report.filters.province}</span>
                <span>{isTh ? "ผลตรวจ" : "Result"}: {report.filters.result}</span>
                <span>{isTh ? "ช่วงวันที่" : "Date Range"}: {report.filters.dateRange}</span>
              </div>

              {/* Summary */}
              <div className="summary">
                <div className="summary-card">
                  <div className="value blue">{report.totalInspections}</div>
                  <div className="label">{isTh ? "ตรวจทั้งหมด" : "Total Inspections"}</div>
                </div>
                <div className="summary-card">
                  <div className="value green">{report.passed}</div>
                  <div className="label">{isTh ? "ผ่าน" : "Passed"}</div>
                </div>
                <div className="summary-card">
                  <div className="value red">{report.failed}</div>
                  <div className="label">{isTh ? "ไม่ผ่าน" : "Failed"}</div>
                </div>
                <div className="summary-card">
                  <div className="value amber">{report.conditional}</div>
                  <div className="label">{isTh ? "มีเงื่อนไข" : "Conditional"}</div>
                </div>
                <div className="summary-card">
                  <div className="value gray">{report.pending}</div>
                  <div className="label">{isTh ? "รอผล" : "Pending"}</div>
                </div>
                <div className="summary-card">
                  <div className="value green">{report.passRate}%</div>
                  <div className="label">{isTh ? "อัตราผ่าน" : "Pass Rate"}</div>
                </div>
              </div>

              {/* By Province */}
              {Object.keys(report.byProvince).length > 0 && (
                <>
                  <div className="section-title">{isTh ? "สรุปตามจังหวัด" : "Summary by Province"}</div>
                  <table>
                    <thead>
                      <tr>
                        <th>{isTh ? "จังหวัด" : "Province"}</th>
                        <th>{isTh ? "ทั้งหมด" : "Total"}</th>
                        <th>{isTh ? "ผ่าน" : "Passed"}</th>
                        <th>{isTh ? "ไม่ผ่าน" : "Failed"}</th>
                        <th>{isTh ? "มีเงื่อนไข" : "Conditional"}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.entries(report.byProvince).map(([prov, stats]: [string, any]) => (
                        <tr key={prov}>
                          <td><strong>{prov}</strong></td>
                          <td>{stats.total}</td>
                          <td className="green">{stats.passed}</td>
                          <td className="red">{stats.failed}</td>
                          <td className="amber">{stats.conditional}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              )}

              {/* Inspection Details */}
              <div className="section-title">{isTh ? "รายละเอียดการตรวจพื้นที่" : "Inspection Details"}</div>
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>{isTh ? "เลขคำขอ" : "App No."}</th>
                    <th>{isTh ? "ผู้ตรวจ" : "Inspector"}</th>
                    <th>{isTh ? "ผู้ยื่นคำขอ" : "Applicant"}</th>
                    <th>{isTh ? "วันที่ตรวจ" : "Date"}</th>
                    <th>{isTh ? "สถานที่" : "Location"}</th>
                    <th>{isTh ? "จังหวัด" : "Province"}</th>
                    <th>{isTh ? "สถานะ" : "Status"}</th>
                    <th>{isTh ? "ผลตรวจ" : "Result"}</th>
                    <th>{isTh ? "หมายเหตุ" : "Notes"}</th>
                  </tr>
                </thead>
                <tbody>
                  {report.inspections.map((insp: any, idx: number) => (
                    <tr key={insp.id}>
                      <td>{idx + 1}</td>
                      <td>{insp.applicationNumber}</td>
                      <td>{insp.inspectorName}</td>
                      <td>{insp.applicantName}</td>
                      <td>{insp.scheduledDate}</td>
                      <td>{insp.location}</td>
                      <td>{insp.province}</td>
                      <td><span className={`badge ${getStatusBadgeClass(insp.status)}`}>{isTh ? (statusMap[insp.status]?.th || insp.status) : (statusMap[insp.status]?.en || insp.status)}</span></td>
                      <td><span className={`badge ${getResultBadgeClass(insp.result)}`}>{isTh ? (resultMap[insp.result]?.th || insp.result) : (resultMap[insp.result]?.en || insp.result)}</span></td>
                      <td style={{ maxWidth: "150px", overflow: "hidden", textOverflow: "ellipsis" }}>{insp.resultNotes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Attachment Summary */}
              {report.inspections.some((insp: any) => insp.attachments?.length > 0) && (
                <>
                  <div className="section-title">{isTh ? "ภาพถ่ายประกอบการตรวจ" : "Inspection Photo Attachments"}</div>
                  {report.inspections.filter((insp: any) => insp.attachments?.length > 0).map((insp: any) => (
                    <div key={insp.id} className="attachment-section">
                      <p style={{ fontSize: "11px", fontWeight: 600, marginBottom: "4px" }}>
                        {isTh ? `คำขอ ${insp.applicationNumber} - ${insp.location} (${insp.province})` : `App ${insp.applicationNumber} - ${insp.location} (${insp.province})`}
                      </p>
                      <div className="attachment-grid">
                        {insp.attachments.map((att: any, i: number) => (
                          <div key={i} className="attachment-item">
                            <img src={att.url} alt={att.name} />
                            <div className="caption">{att.name}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </>
              )}

              {/* Footer */}
              <div className="footer">
                <p>{isTh ? "รายงานนี้สร้างโดยระบบบริการอัจฉริยะ กรมป่าไม้" : "This report was generated by Forest Smart Service Platform"}</p>
                <p>{isTh ? `วันที่พิมพ์: ${new Date().toLocaleDateString("th-TH", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" })}` : `Printed: ${new Date().toLocaleString("en-US")}`}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
