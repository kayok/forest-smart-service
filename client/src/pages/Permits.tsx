import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Award, Download, Loader2, FileText, Calendar, Printer } from "lucide-react";
import { toast } from "sonner";

export default function Permits() {
  const { t, language } = useI18n();
  const { data: permits, isLoading } = trpc.permit.myPermits.useQuery();

  const handlePrintPermit = (permit: any) => {
    const html = generatePermitHTML(permit, language);
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(html);
      printWindow.document.close();
      setTimeout(() => printWindow.print(), 500);
    }
    toast.success(language === "th" ? "เปิดหน้าพิมพ์ใบอนุญาต" : "Permit print view opened");
  };

  const handleDownloadReceipt = (permit: any) => {
    const html = generateReceiptHTML(permit, language);
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `receipt_${permit.permitNumber || "permit"}.html`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(language === "th" ? "ดาวน์โหลดใบเสร็จสำเร็จ" : "Receipt downloaded");
  };

  if (isLoading) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-green-600" /></div>;
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{t("nav.permits")}</h1>
        <p className="text-sm text-gray-500 mt-1">
          {language === "th" ? "ใบอนุญาตทั้งหมดของคุณ" : "All your permits"}
        </p>
      </div>

      {!permits?.length ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <Award className="h-12 w-12 text-gray-300 mb-4" />
            <h3 className="font-semibold text-gray-700">{t("common.noData")}</h3>
            <p className="text-sm text-gray-400">{language === "th" ? "ยังไม่มีใบอนุญาต" : "No permits yet"}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {permits.map((p: any) => {
            const isExpired = p.expiryDate && new Date(p.expiryDate) < new Date();
            return (
              <Card key={p.id} className={`overflow-hidden ${isExpired ? "border-red-200" : "border-green-200"}`}>
                <div className={`h-1.5 ${isExpired ? "bg-red-500" : "bg-gradient-to-r from-green-500 to-emerald-600"}`} />
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isExpired ? "bg-red-100" : "bg-green-100"}`}>
                        <Award className={`h-5 w-5 ${isExpired ? "text-red-600" : "text-green-600"}`} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-sm">{p.permitNumber}</h3>
                        <p className="text-xs text-gray-500">{t(`service.${p.serviceType}.short`)}</p>
                      </div>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${isExpired ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
                      {isExpired ? (language === "th" ? "หมดอายุ" : "Expired") : (language === "th" ? "ใช้งานได้" : "Active")}
                    </span>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-gray-500">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>{language === "th" ? "วันออก:" : "Issued:"} {p.issueDate ? new Date(p.issueDate).toLocaleDateString(language === "th" ? "th-TH" : "en-US") : "-"}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-500">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>{language === "th" ? "วันหมดอายุ:" : "Expires:"} {p.expiryDate ? new Date(p.expiryDate).toLocaleDateString(language === "th" ? "th-TH" : "en-US") : "-"}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Button size="sm" variant="outline" className="flex-1 border-green-300 text-green-700"
                      onClick={() => handleDownloadReceipt(p)}>
                      <Download className="h-3.5 w-3.5 mr-1" /> {language === "th" ? "ใบเสร็จ" : "Receipt"}
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1"
                      onClick={() => handlePrintPermit(p)}>
                      <Printer className="h-3.5 w-3.5 mr-1" /> {language === "th" ? "พิมพ์ใบอนุญาต" : "Print Permit"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function generatePermitHTML(permit: any, language: string): string {
  const isTh = language === "th";
  const issueDate = permit.issueDate ? new Date(permit.issueDate).toLocaleDateString(isTh ? "th-TH" : "en-US", { year: "numeric", month: "long", day: "numeric" }) : "-";
  const expiryDate = permit.expiryDate ? new Date(permit.expiryDate).toLocaleDateString(isTh ? "th-TH" : "en-US", { year: "numeric", month: "long", day: "numeric" }) : "-";

  return `<!DOCTYPE html><html><head><meta charset="UTF-8">
<title>${isTh ? "ใบอนุญาต" : "Permit"} - ${permit.permitNumber}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;600;700&display=swap');
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Sarabun', sans-serif; padding: 60px; color: #1a1a1a; max-width: 800px; margin: 0 auto; }
  .header { text-align: center; margin-bottom: 40px; border-bottom: 3px double #059669; padding-bottom: 20px; }
  .logo { font-size: 16px; color: #059669; font-weight: 600; margin-bottom: 4px; }
  .title { font-size: 24px; font-weight: 700; color: #059669; margin: 8px 0; }
  .subtitle { font-size: 14px; color: #666; }
  .permit-no { font-size: 18px; font-weight: 700; color: #1a1a1a; text-align: center; margin: 20px 0; background: #f0fdf4; padding: 12px; border-radius: 8px; border: 1px solid #bbf7d0; }
  .section { margin: 20px 0; }
  .section-title { font-size: 14px; font-weight: 600; color: #059669; margin-bottom: 8px; border-bottom: 1px solid #e5e7eb; padding-bottom: 4px; }
  .field { display: flex; margin: 6px 0; }
  .field-label { width: 200px; color: #666; font-size: 13px; }
  .field-value { flex: 1; font-weight: 500; font-size: 13px; }
  .conditions { background: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 16px; margin: 20px 0; }
  .conditions h3 { font-size: 13px; color: #92400e; margin-bottom: 8px; }
  .conditions li { font-size: 12px; color: #78350f; margin: 4px 0; }
  .signature { margin-top: 60px; display: flex; justify-content: space-between; }
  .sig-block { text-align: center; width: 200px; }
  .sig-line { border-top: 1px solid #333; margin-top: 60px; padding-top: 4px; font-size: 12px; }
  .footer { text-align: center; margin-top: 40px; font-size: 10px; color: #999; border-top: 1px solid #e5e7eb; padding-top: 10px; }
  .watermark { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-30deg); font-size: 80px; color: rgba(5, 150, 105, 0.05); font-weight: 700; pointer-events: none; z-index: -1; }
  @media print { body { padding: 40px; } .watermark { display: block; } }
</style></head><body>
<div class="watermark">${isTh ? "กรมป่าไม้" : "RFD"}</div>

<div class="header">
  <div class="logo">${isTh ? "กรมป่าไม้ กระทรวงทรัพยากรธรรมชาติและสิ่งแวดล้อม" : "Royal Forest Department, Ministry of Natural Resources and Environment"}</div>
  <div class="title">${isTh ? "ใบอนุญาต" : "PERMIT"}</div>
  <div class="subtitle">${isTh ? "ตามพระราชบัญญัติป่าสงวนแห่งชาติ พ.ศ. 2507" : "Under the National Reserved Forest Act B.E. 2507"}</div>
</div>

<div class="permit-no">${isTh ? "เลขที่ใบอนุญาต" : "Permit No."}: ${permit.permitNumber}</div>

<div class="section">
  <div class="section-title">${isTh ? "รายละเอียดใบอนุญาต" : "Permit Details"}</div>
  <div class="field"><span class="field-label">${isTh ? "ประเภทบริการ" : "Service Type"}</span><span class="field-value">${permit.serviceType}</span></div>
  <div class="field"><span class="field-label">${isTh ? "วันที่ออกใบอนุญาต" : "Issue Date"}</span><span class="field-value">${issueDate}</span></div>
  <div class="field"><span class="field-label">${isTh ? "วันหมดอายุ" : "Expiry Date"}</span><span class="field-value">${expiryDate}</span></div>
</div>

<div class="conditions">
  <h3>${isTh ? "เงื่อนไขการอนุญาต" : "Permit Conditions"}</h3>
  <ol>
    <li>${isTh ? "ผู้ได้รับอนุญาตต้องปฏิบัติตามเงื่อนไขที่กำหนดอย่างเคร่งครัด" : "The permit holder must strictly comply with all conditions"}</li>
    <li>${isTh ? "ห้ามโอนสิทธิ์การอนุญาตให้ผู้อื่นโดยไม่ได้รับอนุญาต" : "Transfer of permit rights is prohibited without authorization"}</li>
    <li>${isTh ? "ต้องรายงานผลการดำเนินงานตามกำหนดเวลา" : "Progress reports must be submitted on schedule"}</li>
    <li>${isTh ? "หากฝ่าฝืนเงื่อนไข อาจถูกเพิกถอนใบอนุญาต" : "Violation of conditions may result in permit revocation"}</li>
  </ol>
</div>

<div class="signature">
  <div class="sig-block">
    <div class="sig-line">${isTh ? "ผู้ได้รับอนุญาต" : "Permit Holder"}</div>
  </div>
  <div class="sig-block">
    <div class="sig-line">${isTh ? "อธิบดีกรมป่าไม้" : "Director-General, RFD"}</div>
  </div>
</div>

<div class="footer">${isTh ? "เอกสารนี้ออกโดยระบบบริการอัจฉริยะ กรมป่าไม้" : "This document is issued by Forest Smart Service Platform"} | ${new Date().toLocaleDateString(isTh ? "th-TH" : "en-US")}</div>
</body></html>`;
}

function generateReceiptHTML(permit: any, language: string): string {
  const isTh = language === "th";
  const date = new Date().toLocaleDateString(isTh ? "th-TH" : "en-US", { year: "numeric", month: "long", day: "numeric" });
  const receiptNo = `RCP-${Date.now().toString(36).toUpperCase()}`;

  return `<!DOCTYPE html><html><head><meta charset="UTF-8">
<title>${isTh ? "ใบเสร็จรับเงิน" : "Receipt"}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;600;700&display=swap');
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Sarabun', sans-serif; padding: 40px; max-width: 600px; margin: 0 auto; }
  .header { text-align: center; border-bottom: 2px solid #059669; padding-bottom: 16px; margin-bottom: 20px; }
  .title { font-size: 20px; font-weight: 700; color: #059669; }
  .receipt-no { font-size: 12px; color: #666; margin-top: 4px; }
  table { width: 100%; border-collapse: collapse; margin: 16px 0; }
  th { background: #f0fdf4; padding: 8px 12px; text-align: left; font-size: 12px; border: 1px solid #d1fae5; }
  td { padding: 8px 12px; font-size: 12px; border: 1px solid #e5e7eb; }
  .total { font-weight: 700; font-size: 14px; text-align: right; margin-top: 8px; color: #059669; }
  .footer { text-align: center; margin-top: 30px; font-size: 10px; color: #999; }
</style></head><body>
<div class="header">
  <div class="title">${isTh ? "ใบเสร็จรับเงิน" : "RECEIPT"}</div>
  <div style="font-size:12px;color:#666;">${isTh ? "กรมป่าไม้" : "Royal Forest Department"}</div>
  <div class="receipt-no">${isTh ? "เลขที่" : "No."}: ${receiptNo} | ${isTh ? "วันที่" : "Date"}: ${date}</div>
</div>
<table>
  <tr><th>${isTh ? "รายการ" : "Item"}</th><th style="text-align:right">${isTh ? "จำนวนเงิน (บาท)" : "Amount (THB)"}</th></tr>
  <tr><td>${isTh ? "ค่าธรรมเนียม" : "Fee"}</td><td style="text-align:right">-</td></tr>
  <tr><td>${isTh ? "ค่าภาคหลวง" : "Royalty"}</td><td style="text-align:right">-</td></tr>
  <tr><td>${isTh ? "ค่าตอบแทน" : "Compensation"}</td><td style="text-align:right">-</td></tr>
</table>
<div class="total">${isTh ? "รวมทั้งสิ้น" : "Total"}: -</div>
<p style="font-size:11px;color:#666;margin-top:16px;text-align:center">${isTh ? "ใบอนุญาตเลขที่" : "Permit No."}: ${permit.permitNumber}</p>
<div class="footer">${isTh ? "ระบบบริการอัจฉริยะ กรมป่าไม้" : "Forest Smart Service Platform"}</div>
</body></html>`;
}
