import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Award, Download, Loader2, FileText, Calendar, Printer, Eye, ExternalLink, Shield, QrCode, Search, Filter, PenLine } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { useState, useRef, useMemo } from "react";
import { SortDateFilter, type SortOrder } from "@/components/SortDateFilter";
import { SavedFilters, type FilterPreset } from "@/components/SavedFilters";
import { ExportFilteredData } from "@/components/ExportFilteredData";
import { DigitalSignaturePad, SignatureVerificationBadge } from "@/components/DigitalSignaturePad";

const SERVICE_LABELS: Record<string, Record<string, string>> = {
  section_4_1_bangkok: { th: "ขออนุญาตทำประโยชน์ในเขตป่า - ม.4(1) กรุงเทพฯ", en: "Forest Area Utilization Permit - Sec.4(1) Bangkok" },
  section_4_1_regional: { th: "ขออนุญาตทำประโยชน์ในเขตป่า - ม.4(1) ภูมิภาค", en: "Forest Area Utilization Permit - Sec.4(1) Regional" },
  section_13_1: { th: "ขอใช้พื้นที่ป่าสงวนของส่วนราชการ - ม.13/1", en: "Government Agency Forest Reserve Use - Sec.13/1" },
  section_16: { th: "ขออนุญาตเข้าทำประโยชน์ในเขตป่าสงวน - ม.16", en: "Forest Reserve Utilization Permit - Sec.16" },
  section_17: { th: "ขออนุญาตศึกษาหรือวิจัยในเขตป่าสงวน - ม.17", en: "Forest Reserve Research Permit - Sec.17" },
  section_18: { th: "ขออนุญาตใช้ประโยชน์ในเขตป่าสงวน - ม.18", en: "Forest Reserve Use Permit - Sec.18" },
  section_20: { th: "ขออนุญาตปลูกสร้างสวนป่า - ม.20", en: "Forest Plantation Permit - Sec.20" },
};

export default function Permits() {
  const { t, language } = useI18n();
  const isTh = language === "th";
  const [search, setSearch] = useState("");
  const [serviceFilter, setServiceFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({});

  const { data: permits, isLoading } = trpc.permit.listFiltered.useQuery({
    serviceType: serviceFilter !== "all" ? serviceFilter : undefined,
    status: statusFilter !== "all" ? statusFilter : undefined,
    search: search || undefined,
  });
  const [previewPermit, setPreviewPermit] = useState<any>(null);
  const [signPermitDialog, setSignPermitDialog] = useState<any>(null);
  const [verifyDialog, setVerifyDialog] = useState<any>(null);

  const signMutation = trpc.permit.signPermit.useMutation({
    onSuccess: (data) => {
      toast.success(isTh
        ? `ลงนามสำเร็จ! รหัสยืนยัน: ${data.verificationCode}`
        : `Signed successfully! Verification: ${data.verificationCode}`);
      setSignPermitDialog(null);
      // Refetch permits
      utils.permit.listFiltered.invalidate();
    },
    onError: (err) => {
      toast.error(err.message || (isTh ? "ลงนามไม่สำเร็จ" : "Signing failed"));
    },
  });

  const utils = trpc.useUtils();

  // Filter by date range & sort
  const filteredPermits = useMemo(() => {
    if (!permits) return [];
    let result = [...permits];
    if (dateRange.from) {
      const from = new Date(dateRange.from);
      from.setHours(0, 0, 0, 0);
      result = result.filter((p: any) => {
        const d = new Date(p.issueDate || p.createdAt);
        return d >= from;
      });
    }
    if (dateRange.to) {
      const to = new Date(dateRange.to);
      to.setHours(23, 59, 59, 999);
      result = result.filter((p: any) => {
        const d = new Date(p.issueDate || p.createdAt);
        return d <= to;
      });
    }
    result.sort((a: any, b: any) => {
      const da = new Date(a.issueDate || a.createdAt).getTime();
      const db = new Date(b.issueDate || b.createdAt).getTime();
      return sortOrder === "newest" ? db - da : da - db;
    });
    return result;
  }, [permits, dateRange, sortOrder]);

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
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-sm">
            <Award className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{t("nav.permits")}</h1>
            <p className="text-sm text-gray-500">
              {isTh ? "ใบอนุญาตทั้งหมดในระบบ" : "All permits in the system"}
            </p>
          </div>
        </div>
      </div>

      {/* Sort & Date Filter + Saved Filters + Export */}
      <div className="mb-3 space-y-2">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <SortDateFilter
            sortOrder={sortOrder}
            onSortChange={setSortOrder}
            dateRange={dateRange}
            onDateRangeChange={setDateRange}
            language={language}
          />
          <ExportFilteredData
            data={filteredPermits}
            columns={[
              { key: "permitNumber", label: isTh ? "เลขใบอนุญาต" : "Permit No." },
              { key: "holderName", label: isTh ? "ชื่อผู้ถือ" : "Holder" },
              { key: "serviceType", label: isTh ? "ประเภท" : "Type" },
              { key: "issueDate", label: isTh ? "วันที่ออก" : "Issue Date" },
              { key: "expiryDate", label: isTh ? "วันหมดอายุ" : "Expiry Date" },
              { key: "status", label: isTh ? "สถานะ" : "Status" },
            ]}
            filename="permits"
            language={language}
            dateRange={dateRange}
            rowMapper={(p: any) => [
              p.permitNumber || "",
              p.holderName || p.applicantName || "",
              SERVICE_LABELS[p.serviceType]?.[language] || p.serviceType || "",
              p.issueDate ? new Date(p.issueDate).toLocaleDateString(isTh ? "th-TH" : "en-US") : "",
              p.expiryDate ? new Date(p.expiryDate).toLocaleDateString(isTh ? "th-TH" : "en-US") : "",
              p.status || "",
            ]}
          />
        </div>
        <SavedFilters
          storageKey="permits"
          currentFilters={{ service: serviceFilter, status: statusFilter, search }}
          currentDateRange={dateRange}
          currentSortOrder={sortOrder}
          onApplyPreset={(preset: FilterPreset) => {
            if (preset.filters.service) setServiceFilter(preset.filters.service);
            if (preset.filters.status) setStatusFilter(preset.filters.status);
            if (preset.filters.search !== undefined) setSearch(preset.filters.search);
            if (preset.sortOrder) setSortOrder(preset.sortOrder as SortOrder);
            if (preset.dateRange) {
              setDateRange({
                from: preset.dateRange.from ? new Date(preset.dateRange.from) : undefined,
                to: preset.dateRange.to ? new Date(preset.dateRange.to) : undefined,
              });
            } else {
              setDateRange({});
            }
          }}
          language={language}
        />
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input placeholder={isTh ? "ค้นหาเลขใบอนุญาต / ชื่อผู้ถือ" : "Search permit no. / holder name"} value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
        </div>
        <Select value={serviceFilter} onValueChange={setServiceFilter}>
          <SelectTrigger className="w-[200px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{isTh ? "ทุกประเภท" : "All Types"}</SelectItem>
            {Object.entries(SERVICE_LABELS).map(([key, label]) => (
              <SelectItem key={key} value={key}>{label[language].split(" - ")[1] || label[language]}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{isTh ? "ทุกสถานะ" : "All Status"}</SelectItem>
            <SelectItem value="active">{isTh ? "ใช้งานได้" : "Active"}</SelectItem>
            <SelectItem value="expired">{isTh ? "หมดอายุ" : "Expired"}</SelectItem>
            <SelectItem value="revoked">{isTh ? "ถูกเพิกถอน" : "Revoked"}</SelectItem>
            <SelectItem value="renewed">{isTh ? "ต่ออายุแล้ว" : "Renewed"}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {!filteredPermits?.length ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <Award className="h-12 w-12 text-gray-300 mb-4" />
            <h3 className="font-semibold text-gray-700">{t("common.noData")}</h3>
            <p className="text-sm text-gray-400">{language === "th" ? "ยังไม่มีใบอนุญาต" : "No permits yet"}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredPermits.map((p: any) => {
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
                        <p className="text-xs text-gray-500">
                          {SERVICE_LABELS[p.serviceType]?.[language] || p.serviceType}
                        </p>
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
                  {/* Digital Signature Badge */}
                  <div className="mt-3">
                    <SignatureVerificationBadge permit={p} language={language} />
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {!p.digitalSignatureHash && (
                      <Button size="sm" className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                        onClick={() => setSignPermitDialog(p)}>
                        <PenLine className="h-3.5 w-3.5 mr-1" /> {language === "th" ? "ลงนาม" : "Sign"}
                      </Button>
                    )}
                    <Button size="sm" variant="outline" className="flex-1 text-green-700 border-green-300"
                      onClick={() => setPreviewPermit(p)}>
                      <Eye className="h-3.5 w-3.5 mr-1" /> {language === "th" ? "ดูตัวอย่าง" : "Preview"}
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1"
                      onClick={() => handlePrintPermit(p)}>
                      <Printer className="h-3.5 w-3.5 mr-1" /> {language === "th" ? "พิมพ์" : "Print"}
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1 text-blue-700 border-blue-300"
                      onClick={() => handleDownloadReceipt(p)}>
                      <Download className="h-3.5 w-3.5 mr-1" /> {language === "th" ? "ใบเสร็จ" : "Receipt"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Permit Preview Dialog */}
      <Dialog open={!!previewPermit} onOpenChange={() => setPreviewPermit(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Award className="h-5 w-5 text-green-600" />
              {language === "th" ? "ตัวอย่างใบอนุญาต" : "Permit Preview"}
            </DialogTitle>
          </DialogHeader>
          {previewPermit && <PermitPreview permit={previewPermit} language={language} />}
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setPreviewPermit(null)}>
              {language === "th" ? "ปิด" : "Close"}
            </Button>
            <Button onClick={() => { handlePrintPermit(previewPermit); }} className="bg-green-600 hover:bg-green-700 text-white">
              <Printer className="h-4 w-4 mr-2" /> {language === "th" ? "พิมพ์ใบอนุญาต" : "Print Permit"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Digital Signature Dialog */}
      {signPermitDialog && (
        <DigitalSignaturePad
          open={!!signPermitDialog}
          onOpenChange={(open) => { if (!open) setSignPermitDialog(null); }}
          permitId={signPermitDialog.id}
          permitNumber={signPermitDialog.permitNumber}
          language={language}
          onSign={async (data) => {
            await signMutation.mutateAsync({
              permitId: data.permitId,
              signerName: data.signerName,
            });
            utils.permit.listFiltered.invalidate();
          }}
          isLoading={signMutation.isPending}
        />
      )}
    </div>
  );
}

function PermitPreview({ permit, language }: { permit: any; language: string }) {
  const isTh = language === "th";
  const issueDate = permit.issueDate ? new Date(permit.issueDate).toLocaleDateString(isTh ? "th-TH" : "en-US", { year: "numeric", month: "long", day: "numeric" }) : "-";
  const expiryDate = permit.expiryDate ? new Date(permit.expiryDate).toLocaleDateString(isTh ? "th-TH" : "en-US", { year: "numeric", month: "long", day: "numeric" }) : "-";
  const serviceLabel = SERVICE_LABELS[permit.serviceType]?.[language as string] || permit.serviceType;

  return (
    <div className="bg-white border-2 border-green-200 rounded-xl p-8 space-y-6 relative overflow-hidden">
      {/* Watermark */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03] select-none">
        <span className="text-[120px] font-bold text-green-800 rotate-[-30deg]">
          {isTh ? "กรมป่าไม้" : "RFD"}
        </span>
      </div>

      {/* Header */}
      <div className="text-center border-b-4 border-double border-green-600 pb-5 relative">
        <div className="flex items-center justify-center gap-3 mb-2">
          <img
            src="https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/NNwaEiSxPEOKskHi.PNG"
            alt="กรมป่าไม้"
            className="w-16 h-16 rounded-full object-contain shadow-lg"
          />
        </div>
        <p className="text-sm font-semibold text-green-700 tracking-wide">
          {isTh ? "กรมป่าไม้ กระทรวงทรัพยากรธรรมชาติและสิ่งแวดล้อม" : "Royal Forest Department, Ministry of Natural Resources and Environment"}
        </p>
        <h2 className="text-2xl font-bold text-green-800 mt-2 tracking-wider">
          {isTh ? "ใบอนุญาต" : "PERMIT"}
        </h2>
        <p className="text-xs text-gray-500 mt-1">
          {isTh ? "ตามพระราชบัญญัติป่าสงวนแห่งชาติ พ.ศ. 2507" : "Under the National Reserved Forest Act B.E. 2507"}
        </p>
      </div>

      {/* Permit Number */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
        <p className="text-xs text-green-600 font-medium uppercase tracking-wider mb-1">
          {isTh ? "เลขที่ใบอนุญาต" : "Permit Number"}
        </p>
        <p className="text-xl font-bold text-green-900 tracking-wide">{permit.permitNumber}</p>
      </div>

      {/* Details */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-green-700 border-b border-green-200 pb-2">
          {isTh ? "รายละเอียดใบอนุญาต" : "Permit Details"}
        </h3>
        <div className="grid grid-cols-2 gap-y-3 text-sm">
          <div>
            <p className="text-xs text-gray-500">{isTh ? "ประเภทบริการ" : "Service Type"}</p>
            <p className="font-medium text-gray-900">{serviceLabel}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">{isTh ? "สถานะ" : "Status"}</p>
            <p className="font-medium text-green-700">{isTh ? "ใช้งานได้" : "Active"}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">{isTh ? "วันที่ออกใบอนุญาต" : "Issue Date"}</p>
            <p className="font-medium text-gray-900">{issueDate}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">{isTh ? "วันหมดอายุ" : "Expiry Date"}</p>
            <p className="font-medium text-gray-900">{expiryDate}</p>
          </div>
        </div>
      </div>

      {/* Conditions */}
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-amber-800 mb-3">
          {isTh ? "เงื่อนไขการอนุญาต" : "Permit Conditions"}
        </h3>
        <ol className="list-decimal list-inside space-y-1.5 text-xs text-amber-900">
          <li>{isTh ? "ผู้ได้รับอนุญาตต้องปฏิบัติตามเงื่อนไขที่กำหนดอย่างเคร่งครัด" : "The permit holder must strictly comply with all conditions"}</li>
          <li>{isTh ? "ห้ามโอนสิทธิ์การอนุญาตให้ผู้อื่นโดยไม่ได้รับอนุญาตเป็นลายลักษณ์อักษร" : "Transfer of permit rights is prohibited without written authorization"}</li>
          <li>{isTh ? "ต้องรายงานผลการดำเนินงานตามกำหนดเวลาที่ระบุ" : "Progress reports must be submitted on schedule as specified"}</li>
          <li>{isTh ? "ต้องดำเนินการฟื้นฟูสภาพป่าหลังสิ้นสุดระยะเวลาอนุญาต" : "Forest rehabilitation must be conducted after the permit period ends"}</li>
          <li>{isTh ? "หากฝ่าฝืนเงื่อนไข อาจถูกเพิกถอนใบอนุญาตและดำเนินคดีตามกฎหมาย" : "Violation of conditions may result in permit revocation and legal action"}</li>
        </ol>
      </div>

      {/* Digital Signature Status */}
      {permit.digitalSignatureHash ? (
        <div className="bg-green-50 border-2 border-green-300 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <Shield className="h-5 w-5 text-green-600" />
            <h3 className="text-sm font-bold text-green-800">
              {isTh ? "ลงนามดิจิทัลแล้ว" : "Digitally Signed"}
            </h3>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <p className="text-green-600">{isTh ? "ผู้ลงนาม" : "Signed by"}</p>
              <p className="font-semibold text-green-900">{permit.signedBy || "-"}</p>
            </div>
            <div>
              <p className="text-green-600">{isTh ? "วันที่ลงนาม" : "Signed on"}</p>
              <p className="font-semibold text-green-900">
                {permit.signedAt ? new Date(permit.signedAt).toLocaleDateString(isTh ? "th-TH" : "en-US", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "-"}
              </p>
            </div>
            <div>
              <p className="text-green-600">{isTh ? "รหัสยืนยัน" : "Verification Code"}</p>
              <p className="font-mono font-bold text-green-900 tracking-wider">{permit.verificationCode || "-"}</p>
            </div>
            <div>
              <p className="text-green-600">{isTh ? "Hash ลายเซ็น" : "Signature Hash"}</p>
              <p className="font-mono text-[10px] text-green-700 break-all">{permit.digitalSignatureHash?.substring(0, 32)}...</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-center">
          <Shield className="h-6 w-6 text-amber-500 mx-auto mb-2" />
          <p className="text-sm font-medium text-amber-800">{isTh ? "ยังไม่ได้ลงนามดิจิทัล" : "Not Yet Digitally Signed"}</p>
          <p className="text-xs text-amber-600 mt-1">{isTh ? "ใบอนุญาตนี้ยังรอการลงนามอิเล็กทรอนิกส์" : "This permit is pending electronic signature"}</p>
        </div>
      )}

      {/* Signatures */}
      <div className="flex justify-between pt-8">
        <div className="text-center w-48">
          <div className="border-t border-gray-400 mt-16 pt-2">
            <p className="text-xs text-gray-600">{isTh ? "ผู้ได้รับอนุญาต" : "Permit Holder"}</p>
            <p className="text-[10px] text-gray-400 mt-1">{isTh ? "วันที่ .................." : "Date .................."}</p>
          </div>
        </div>
        <div className="text-center w-48">
          {permit.signedBy ? (
            <div className="mt-4">
              <p className="text-lg italic text-gray-800" style={{ fontFamily: "'Dancing Script', cursive, serif" }}>{permit.signedBy}</p>
              <div className="border-t border-gray-400 mt-2 pt-2">
                <p className="text-xs text-gray-600">{isTh ? "อธิบดีกรมป่าไม้" : "Director-General, RFD"}</p>
                <p className="text-[10px] text-green-600 mt-1">
                  {permit.signedAt ? new Date(permit.signedAt).toLocaleDateString(isTh ? "th-TH" : "en-US") : ""}
                </p>
              </div>
            </div>
          ) : (
            <div className="border-t border-gray-400 mt-16 pt-2">
              <p className="text-xs text-gray-600">{isTh ? "อธิบดีกรมป่าไม้" : "Director-General, RFD"}</p>
              <p className="text-[10px] text-gray-400 mt-1">{isTh ? "วันที่ .................." : "Date .................."}</p>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="text-center border-t border-gray-200 pt-3">
        <p className="text-[10px] text-gray-400">
          {isTh ? "เอกสารนี้ออกโดยระบบบริการอัจฉริยะ กรมป่าไม้" : "This document is issued by Forest Smart Service Platform"} | {new Date().toLocaleDateString(isTh ? "th-TH" : "en-US")}
        </p>
      </div>
    </div>
  );
}

function generatePermitHTML(permit: any, language: string): string {
  const isTh = language === "th";
  const issueDate = permit.issueDate ? new Date(permit.issueDate).toLocaleDateString(isTh ? "th-TH" : "en-US", { year: "numeric", month: "long", day: "numeric" }) : "-";
  const expiryDate = permit.expiryDate ? new Date(permit.expiryDate).toLocaleDateString(isTh ? "th-TH" : "en-US", { year: "numeric", month: "long", day: "numeric" }) : "-";
  const serviceLabel = SERVICE_LABELS[permit.serviceType]?.[language as string] || permit.serviceType;

  return `<!DOCTYPE html><html><head><meta charset="UTF-8">
<title>${isTh ? "ใบอนุญาต" : "Permit"} - ${permit.permitNumber}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;600;700&display=swap');
  @page { size: A4; margin: 25mm; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Sarabun', sans-serif; padding: 50px; color: #1a1a1a; max-width: 800px; margin: 0 auto; line-height: 1.6; }
  .border-frame { border: 3px solid #059669; padding: 40px; position: relative; }
  .border-frame::before { content: ''; position: absolute; top: 4px; left: 4px; right: 4px; bottom: 4px; border: 1px solid #059669; pointer-events: none; }
  .header { text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 3px double #059669; }
  .emblem { width: 80px; height: 80px; margin: 0 auto 12px; border-radius: 50%; object-fit: contain; box-shadow: 0 4px 12px rgba(5,150,105,0.3); }
  .org-name { font-size: 14px; color: #059669; font-weight: 600; letter-spacing: 2px; }
  .title { font-size: 28px; font-weight: 700; color: #059669; margin: 10px 0 4px; letter-spacing: 4px; }
  .subtitle { font-size: 12px; color: #666; }
  .permit-no-box { text-align: center; margin: 24px 0; background: linear-gradient(135deg, #f0fdf4, #dcfce7); padding: 16px; border-radius: 8px; border: 2px solid #86efac; }
  .permit-no-label { font-size: 11px; color: #059669; font-weight: 600; text-transform: uppercase; letter-spacing: 3px; }
  .permit-no { font-size: 22px; font-weight: 700; color: #065f46; margin-top: 4px; letter-spacing: 2px; }
  .section { margin: 24px 0; }
  .section-title { font-size: 13px; font-weight: 700; color: #059669; margin-bottom: 12px; padding-bottom: 6px; border-bottom: 2px solid #d1fae5; text-transform: uppercase; letter-spacing: 1px; }
  .detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .detail-item { }
  .detail-label { font-size: 10px; color: #6b7280; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 2px; }
  .detail-value { font-size: 13px; font-weight: 600; color: #111827; }
  .conditions { background: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 20px; margin: 24px 0; }
  .conditions h3 { font-size: 12px; color: #92400e; margin-bottom: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; }
  .conditions ol { padding-left: 20px; }
  .conditions li { font-size: 11px; color: #78350f; margin: 6px 0; line-height: 1.5; }
  .signatures { display: flex; justify-content: space-between; margin-top: 50px; padding-top: 20px; }
  .sig-block { text-align: center; width: 220px; }
  .sig-line { border-top: 1px solid #374151; margin-top: 80px; padding-top: 8px; }
  .sig-name { font-size: 12px; font-weight: 600; color: #374151; }
  .sig-date { font-size: 10px; color: #9ca3af; margin-top: 4px; }
  .footer { text-align: center; margin-top: 30px; padding-top: 12px; border-top: 1px solid #e5e7eb; font-size: 9px; color: #9ca3af; }
  .watermark { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-30deg); font-size: 100px; color: rgba(5,150,105,0.04); font-weight: 700; pointer-events: none; z-index: -1; white-space: nowrap; }
  @media print { body { padding: 0; } .border-frame { border-width: 2px; padding: 30px; } }
</style></head><body>
<div class="watermark">${isTh ? "กรมป่าไม้" : "ROYAL FOREST DEPT"}</div>
<div class="border-frame">
<div class="header">
  <img class="emblem" src="https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/NNwaEiSxPEOKskHi.PNG" alt="กรมป่าไม้" />
  <div class="org-name">${isTh ? "กรมป่าไม้ กระทรวงทรัพยากรธรรมชาติและสิ่งแวดล้อม" : "ROYAL FOREST DEPARTMENT"}</div>
  <div class="title">${isTh ? "ใบอนุญาต" : "PERMIT"}</div>
  <div class="subtitle">${isTh ? "ตามพระราชบัญญัติป่าสงวนแห่งชาติ พ.ศ. 2507" : "Under the National Reserved Forest Act B.E. 2507"}</div>
</div>

<div class="permit-no-box">
  <div class="permit-no-label">${isTh ? "เลขที่ใบอนุญาต" : "Permit Number"}</div>
  <div class="permit-no">${permit.permitNumber}</div>
</div>

<div class="section">
  <div class="section-title">${isTh ? "รายละเอียดใบอนุญาต" : "Permit Details"}</div>
  <div class="detail-grid">
    <div class="detail-item">
      <div class="detail-label">${isTh ? "ประเภทบริการ" : "Service Type"}</div>
      <div class="detail-value">${serviceLabel}</div>
    </div>
    <div class="detail-item">
      <div class="detail-label">${isTh ? "สถานะ" : "Status"}</div>
      <div class="detail-value" style="color:#059669">${isTh ? "ใช้งานได้" : "Active"}</div>
    </div>
    <div class="detail-item">
      <div class="detail-label">${isTh ? "วันที่ออกใบอนุญาต" : "Issue Date"}</div>
      <div class="detail-value">${issueDate}</div>
    </div>
    <div class="detail-item">
      <div class="detail-label">${isTh ? "วันหมดอายุ" : "Expiry Date"}</div>
      <div class="detail-value">${expiryDate}</div>
    </div>
  </div>
</div>

<div class="conditions">
  <h3>${isTh ? "เงื่อนไขการอนุญาต" : "Permit Conditions"}</h3>
  <ol>
    <li>${isTh ? "ผู้ได้รับอนุญาตต้องปฏิบัติตามเงื่อนไขที่กำหนดอย่างเคร่งครัด" : "The permit holder must strictly comply with all conditions"}</li>
    <li>${isTh ? "ห้ามโอนสิทธิ์การอนุญาตให้ผู้อื่นโดยไม่ได้รับอนุญาตเป็นลายลักษณ์อักษร" : "Transfer of permit rights is prohibited without written authorization"}</li>
    <li>${isTh ? "ต้องรายงานผลการดำเนินงานตามกำหนดเวลาที่ระบุ" : "Progress reports must be submitted on schedule as specified"}</li>
    <li>${isTh ? "ต้องดำเนินการฟื้นฟูสภาพป่าหลังสิ้นสุดระยะเวลาอนุญาต" : "Forest rehabilitation must be conducted after the permit period ends"}</li>
    <li>${isTh ? "หากฝ่าฝืนเงื่อนไข อาจถูกเพิกถอนใบอนุญาตและดำเนินคดีตามกฎหมาย" : "Violation of conditions may result in permit revocation and legal action"}</li>
  </ol>
</div>

<div class="signatures">
  <div class="sig-block">
    <div class="sig-line">
      <div class="sig-name">${isTh ? "ผู้ได้รับอนุญาต" : "Permit Holder"}</div>
      <div class="sig-date">${isTh ? "วันที่ .................." : "Date .................."}</div>
    </div>
  </div>
  <div class="sig-block">
    <div class="sig-line">
      <div class="sig-name">${isTh ? "อธิบดีกรมป่าไม้" : "Director-General, RFD"}</div>
      <div class="sig-date">${isTh ? "วันที่ .................." : "Date .................."}</div>
    </div>
  </div>
</div>

<div class="footer">${isTh ? "เอกสารนี้ออกโดยระบบบริการอัจฉริยะ กรมป่าไม้" : "This document is issued by Forest Smart Service Platform"} | ${isTh ? "พิมพ์เมื่อ" : "Printed on"} ${new Date().toLocaleDateString(isTh ? "th-TH" : "en-US")}</div>
</div>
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
  @page { size: A4; margin: 25mm; }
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
  <img src="https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/NNwaEiSxPEOKskHi.PNG" alt="กรมป่าไม้" style="width:60px;height:60px;border-radius:50%;object-fit:contain;margin:0 auto 8px;display:block;" />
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
