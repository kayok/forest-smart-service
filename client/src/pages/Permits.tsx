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

// Official form numbers based on real Royal Forest Department forms
const FORM_NUMBERS: Record<string, string> = {
  section_4_1_bangkok: "ป.๘๔-๓",
  section_4_1_regional: "ป.๘๔-๔",
  section_13_1: "ป.ส.๑๗",
  section_16: "ป.ส.๒๓",
  section_17: "ป.ส.๒๔",
  section_18: "ป.ส.๒๓",
  section_20: "ป.ส.๒๓",
};

// Official legal references
const LEGAL_REFS: Record<string, { th: string; en: string }> = {
  section_4_1_bangkok: {
    th: "อาศัยอำนาจตามความในมาตรา ๕๔ แห่งพระราชบัญญัติป่าไม้ พุทธศักราช ๒๔๘๔",
    en: "By virtue of Section 54 of the Forest Act B.E. 2484 (1941)",
  },
  section_4_1_regional: {
    th: "อาศัยอำนาจตามความในมาตรา ๕๔ แห่งพระราชบัญญัติป่าไม้ พุทธศักราช ๒๔๘๔",
    en: "By virtue of Section 54 of the Forest Act B.E. 2484 (1941)",
  },
  section_13_1: {
    th: "อาศัยอำนาจตามความในมาตรา ๑๓/๑ แห่งพระราชบัญญัติป่าสงวนแห่งชาติ พ.ศ. ๒๕๐๗",
    en: "By virtue of Section 13/1 of the National Reserved Forest Act B.E. 2507 (1964)",
  },
  section_16: {
    th: "อาศัยอำนาจตามความในมาตรา ๑๖ แห่งพระราชบัญญัติป่าสงวนแห่งชาติ พ.ศ. ๒๕๐๗",
    en: "By virtue of Section 16 of the National Reserved Forest Act B.E. 2507 (1964)",
  },
  section_17: {
    th: "อาศัยอำนาจตามความในมาตรา ๑๗ แห่งพระราชบัญญัติป่าสงวนแห่งชาติ พ.ศ. ๒๕๐๗",
    en: "By virtue of Section 17 of the National Reserved Forest Act B.E. 2507 (1964)",
  },
  section_18: {
    th: "อาศัยอำนาจตามความในมาตรา ๑๘ แห่งพระราชบัญญัติป่าสงวนแห่งชาติ พ.ศ. ๒๕๐๗",
    en: "By virtue of Section 18 of the National Reserved Forest Act B.E. 2507 (1964)",
  },
  section_20: {
    th: "อาศัยอำนาจตามความในมาตรา ๒๐ แห่งพระราชบัญญัติป่าสงวนแห่งชาติ พ.ศ. ๒๕๐๗",
    en: "By virtue of Section 20 of the National Reserved Forest Act B.E. 2507 (1964)",
  },
};

// Official permit titles
const PERMIT_TITLES: Record<string, { th: string; en: string }> = {
  section_4_1_bangkok: {
    th: "ใบอนุญาตทำประโยชน์ในเขตป่า",
    en: "Forest Area Utilization Permit",
  },
  section_4_1_regional: {
    th: "ใบอนุญาตทำประโยชน์ในเขตป่า",
    en: "Forest Area Utilization Permit",
  },
  section_13_1: {
    th: "หนังสืออนุญาตให้ส่วนราชการใช้พื้นที่ป่าสงวนแห่งชาติ",
    en: "Government Agency National Forest Reserve Use Permit",
  },
  section_16: {
    th: "หนังสืออนุญาตให้เข้าทำประโยชน์หรืออยู่อาศัยภายในเขตป่าสงวนแห่งชาติ",
    en: "National Forest Reserve Utilization and Habitation Permit",
  },
  section_17: {
    th: "หนังสืออนุญาตให้เข้าไปศึกษาหรือวิจัยทางวิชาการภายในเขตป่าสงวนแห่งชาติ",
    en: "National Forest Reserve Academic Research Permit",
  },
  section_18: {
    th: "หนังสืออนุญาตให้ใช้ประโยชน์ภายในเขตป่าสงวนแห่งชาติ",
    en: "National Forest Reserve Use Permit",
  },
  section_20: {
    th: "หนังสืออนุญาตให้ปลูกสร้างสวนป่าภายในเขตป่าสงวนแห่งชาติ",
    en: "National Forest Reserve Plantation Permit",
  },
};

const GARUDA_URL = "https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/nbXxyHsbmkvthfTR.png";
const FOREST_LOGO_URL = "https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/NNwaEiSxPEOKskHi.PNG";

function toThaiDate(dateStr: string | number | null | undefined): string {
  if (!dateStr) return "....................";
  const d = new Date(dateStr);
  return d.toLocaleDateString("th-TH", { year: "numeric", month: "long", day: "numeric" });
}

function toEnDate(dateStr: string | number | null | undefined): string {
  if (!dateStr) return "....................";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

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

  const signMutation = trpc.permit.signPermit.useMutation({
    onSuccess: (data) => {
      toast.success(isTh
        ? `ลงนามสำเร็จ! รหัสยืนยัน: ${data.verificationCode}`
        : `Signed successfully! Verification: ${data.verificationCode}`);
      setSignPermitDialog(null);
      utils.permit.listFiltered.invalidate();
    },
    onError: (err) => {
      toast.error(err.message || (isTh ? "ลงนามไม่สำเร็จ" : "Signing failed"));
    },
  });

  const utils = trpc.useUtils();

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
    toast.success(isTh ? "เปิดหน้าพิมพ์ใบอนุญาต" : "Permit print view opened");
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
    toast.success(isTh ? "ดาวน์โหลดใบเสร็จสำเร็จ" : "Receipt downloaded");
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
            <p className="text-sm text-gray-400">{isTh ? "ยังไม่มีใบอนุญาต" : "No permits yet"}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredPermits.map((p: any) => {
            const isExpired = p.expiryDate && new Date(p.expiryDate) < new Date();
            const formNo = FORM_NUMBERS[p.serviceType] || "ป.ส.๒๓";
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
                        <p className="text-[10px] text-gray-400 mt-0.5">
                          {isTh ? `แบบ ${formNo}` : `Form ${formNo}`}
                        </p>
                      </div>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${isExpired ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
                      {isExpired ? (isTh ? "หมดอายุ" : "Expired") : (isTh ? "ใช้งานได้" : "Active")}
                    </span>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-gray-500">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>{isTh ? "วันออก:" : "Issued:"} {p.issueDate ? new Date(p.issueDate).toLocaleDateString(isTh ? "th-TH" : "en-US") : "-"}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-500">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>{isTh ? "วันหมดอายุ:" : "Expires:"} {p.expiryDate ? new Date(p.expiryDate).toLocaleDateString(isTh ? "th-TH" : "en-US") : "-"}</span>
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
                        <PenLine className="h-3.5 w-3.5 mr-1" /> {isTh ? "ลงนาม" : "Sign"}
                      </Button>
                    )}
                    <Button size="sm" variant="outline" className="flex-1 text-green-700 border-green-300"
                      onClick={() => setPreviewPermit(p)}>
                      <Eye className="h-3.5 w-3.5 mr-1" /> {isTh ? "ดูตัวอย่าง" : "Preview"}
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1"
                      onClick={() => handlePrintPermit(p)}>
                      <Printer className="h-3.5 w-3.5 mr-1" /> {isTh ? "พิมพ์" : "Print"}
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1 text-blue-700 border-blue-300"
                      onClick={() => handleDownloadReceipt(p)}>
                      <Download className="h-3.5 w-3.5 mr-1" /> {isTh ? "ใบเสร็จ" : "Receipt"}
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
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-white">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Award className="h-5 w-5 text-green-600" />
              {isTh ? "ตัวอย่างใบอนุญาต" : "Permit Preview"}
            </DialogTitle>
          </DialogHeader>
          {previewPermit && <OfficialPermitPreview permit={previewPermit} language={language} />}
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setPreviewPermit(null)}>
              {isTh ? "ปิด" : "Close"}
            </Button>
            <Button onClick={() => { handlePrintPermit(previewPermit); }} className="bg-green-600 hover:bg-green-700 text-white">
              <Printer className="h-4 w-4 mr-2" /> {isTh ? "พิมพ์ใบอนุญาต" : "Print Permit"}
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

/**
 * Official Government Permit Preview Component
 * Designed to match real Royal Forest Department document format
 */
function OfficialPermitPreview({ permit, language }: { permit: any; language: string }) {
  const isTh = language === "th";
  const formNo = FORM_NUMBERS[permit.serviceType] || "ป.ส.๒๓";
  const permitTitle = PERMIT_TITLES[permit.serviceType]?.[isTh ? "th" : "en"] || (isTh ? "ใบอนุญาต" : "Permit");
  const legalRef = LEGAL_REFS[permit.serviceType]?.[isTh ? "th" : "en"] || "";
  const issueDate = isTh ? toThaiDate(permit.issueDate) : toEnDate(permit.issueDate);
  const expiryDate = isTh ? toThaiDate(permit.expiryDate) : toEnDate(permit.expiryDate);
  const holderName = permit.holderName || permit.applicantName || "....................";

  return (
    <div className="bg-white text-black p-6 sm:p-8 relative" style={{ fontFamily: "'Sarabun', 'TH Sarabun New', serif", lineHeight: 1.8 }}>
      {/* Watermark */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03] select-none">
        <span className="text-[100px] font-bold text-gray-800 rotate-[-30deg] whitespace-nowrap">
          {isTh ? "กรมป่าไม้" : "ROYAL FOREST DEPT"}
        </span>
      </div>

      {/* Form Number - top right */}
      <div className="text-right text-sm text-gray-600 mb-2">
        {isTh ? `แบบ ${formNo}` : `Form ${formNo}`}
      </div>

      {/* Garuda Emblem */}
      <div className="text-center mb-4">
        <img
          src={GARUDA_URL}
          alt="ตราครุฑ"
          className="w-20 h-20 mx-auto object-contain"
          style={{ filter: "grayscale(100%)" }}
        />
      </div>

      {/* Document Title */}
      <div className="text-center mb-6">
        <h1 className="text-xl font-bold tracking-wide">{permitTitle}</h1>
        {permit.serviceType?.startsWith("section_4") ? (
          <p className="text-sm text-gray-600 mt-1">
            {isTh ? "ตามมาตรา ๕๔ แห่งพระราชบัญญัติป่าไม้ พุทธศักราช ๒๔๘๔" : "Under Section 54 of the Forest Act B.E. 2484"}
          </p>
        ) : (
          <p className="text-sm text-gray-600 mt-1">
            {isTh ? "ตามพระราชบัญญัติป่าสงวนแห่งชาติ พ.ศ. ๒๕๐๗" : "Under the National Reserved Forest Act B.E. 2507"}
          </p>
        )}
        <div className="mt-2 border-b border-gray-400 w-48 mx-auto" />
      </div>

      {/* Book/Volume and Office Info */}
      <div className="flex justify-between text-sm mb-4">
        <div>
          <span>{isTh ? "เล่มที่" : "Vol."}</span>
          <span className="border-b border-dotted border-gray-400 inline-block w-16 text-center mx-1">
            {permit.permitNumber?.split("-")[1] || "......"}
          </span>
        </div>
        <div>
          <span>{isTh ? "ที่ทำการ" : "Office"}</span>
          <span className="border-b border-dotted border-gray-400 inline-block w-40 text-center mx-1">
            {isTh ? "กรมป่าไม้" : "Royal Forest Department"}
          </span>
        </div>
      </div>
      <div className="flex justify-between text-sm mb-6">
        <div>
          <span>{isTh ? "ฉบับที่" : "No."}</span>
          <span className="border-b border-dotted border-gray-400 inline-block w-24 text-center mx-1 font-semibold">
            {permit.permitNumber}
          </span>
        </div>
        <div>
          <span>{isTh ? "วันที่" : "Date"}</span>
          <span className="border-b border-dotted border-gray-400 inline-block w-40 text-center mx-1">
            {issueDate}
          </span>
        </div>
      </div>

      {/* Legal Reference */}
      <p className="text-sm mb-4 indent-12 text-justify">
        {legalRef}
      </p>

      {/* Authorization Body */}
      <p className="text-sm mb-2 indent-12 text-justify">
        {isTh
          ? `อธิบดีกรมป่าไม้อนุญาตให้`
          : `The Director-General of the Royal Forest Department hereby grants permission to`}
        <span className="border-b border-dotted border-gray-400 inline-block w-48 text-center mx-1 font-semibold">
          {holderName}
        </span>
      </p>

      {/* Purpose */}
      <p className="text-sm mb-2 indent-12 text-justify">
        {isTh ? "กระทำการ" : "To carry out"}
        <span className="border-b border-dotted border-gray-400 inline-block min-w-[200px] text-center mx-1">
          {permit.purpose || (SERVICE_LABELS[permit.serviceType]?.[language] || "........................")}
        </span>
      </p>

      {/* Location */}
      <p className="text-sm mb-2 indent-12 text-justify">
        {isTh ? "ในท้องที่" : "In the area of"}
        {" "}
        {isTh ? "ตำบล/แขวง" : "Sub-district"}
        <span className="border-b border-dotted border-gray-400 inline-block w-28 text-center mx-1">
          {permit.locationSubdistrict || "...................."}
        </span>
        {isTh ? "อำเภอ/เขต" : "District"}
        <span className="border-b border-dotted border-gray-400 inline-block w-28 text-center mx-1">
          {permit.locationDistrict || "...................."}
        </span>
        {isTh ? "จังหวัด" : "Province"}
        <span className="border-b border-dotted border-gray-400 inline-block w-28 text-center mx-1">
          {permit.locationProvince || "...................."}
        </span>
      </p>

      {/* Area Size */}
      <p className="text-sm mb-2 indent-12 text-justify">
        {isTh ? "เนื้อที่" : "Area"}
        <span className="border-b border-dotted border-gray-400 inline-block w-20 text-center mx-1">
          {permit.areaSize || ".........."}
        </span>
        <span>{permit.areaSizeUnit || (isTh ? "ไร่" : "rai")}</span>
        {" "}
        {isTh ? "จนถึงวันที่" : "Until"}
        <span className="border-b border-dotted border-gray-400 inline-block w-40 text-center mx-1">
          {expiryDate}
        </span>
      </p>

      {/* Forest Area Name */}
      {permit.forestAreaName && (
        <p className="text-sm mb-2 indent-12 text-justify">
          {isTh ? "ในเขตป่าสงวนแห่งชาติ ป่า" : "In the National Forest Reserve"}
          <span className="border-b border-dotted border-gray-400 inline-block min-w-[200px] text-center mx-1 font-semibold">
            {permit.forestAreaName}
          </span>
        </p>
      )}

      {/* Boundary Table */}
      <p className="text-sm mb-3 indent-12">
        {isTh ? "ตามแผนที่แนบท้ายใบอนุญาต โดยมีอาณาเขตดังนี้" : "As per the map attached to this permit, with the following boundaries:"}
      </p>

      <table className="w-full border-collapse text-sm mb-6">
        <tbody>
          {[
            { th: "ทิศเหนือ", en: "North" },
            { th: "ทิศตะวันออก", en: "East" },
            { th: "ทิศใต้", en: "South" },
            { th: "ทิศตะวันตก", en: "West" },
          ].map((dir) => (
            <tr key={dir.en} className="border-b border-gray-300">
              <td className="py-2 pr-4 w-32 font-medium">{isTh ? dir.th : dir.en}</td>
              <td className="py-2 px-2">{isTh ? "จด" : "Borders"}</td>
              <td className="py-2 border-b border-dotted border-gray-400 w-40 text-center">
                {permit[`boundary${dir.en}`] || "...................."}
              </td>
              <td className="py-2 px-2">{isTh ? "วัดได้" : "Measured"}</td>
              <td className="py-2 border-b border-dotted border-gray-400 w-24 text-center">
                {permit[`boundary${dir.en}Distance`] || ".........."}
              </td>
              <td className="py-2 pl-1">{isTh ? "เมตร" : "m"}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Conditions */}
      <div className="mb-6">
        <p className="text-sm font-semibold mb-2">
          {isTh ? "เงื่อนไข" : "Conditions"}
        </p>
        <p className="text-sm indent-12 mb-2">
          {isTh
            ? "ผู้รับอนุญาตจะต้องปฏิบัติตามเงื่อนไขที่แนบท้ายหนังสืออนุญาตนี้"
            : "The permit holder must comply with the conditions attached to this permit."}
        </p>
        <ol className="list-decimal list-inside text-sm space-y-1 pl-4">
          <li>{isTh ? "ผู้ได้รับอนุญาตต้องปฏิบัติตามเงื่อนไขที่กำหนดอย่างเคร่งครัด" : "The permit holder must strictly comply with all prescribed conditions."}</li>
          <li>{isTh ? "ห้ามโอนสิทธิ์การอนุญาตให้ผู้อื่นโดยไม่ได้รับอนุญาตเป็นลายลักษณ์อักษร" : "Transfer of permit rights is prohibited without written authorization."}</li>
          <li>{isTh ? "ต้องรายงานผลการดำเนินงานตามกำหนดเวลาที่ระบุ" : "Progress reports must be submitted on schedule as specified."}</li>
          <li>{isTh ? "ต้องดำเนินการฟื้นฟูสภาพป่าหลังสิ้นสุดระยะเวลาอนุญาต" : "Forest rehabilitation must be conducted after the permit period ends."}</li>
          <li>{isTh ? "หากฝ่าฝืนเงื่อนไข อาจถูกเพิกถอนใบอนุญาตและดำเนินคดีตามกฎหมาย" : "Violation of conditions may result in permit revocation and legal action."}</li>
        </ol>
      </div>

      {/* Digital Signature Status */}
      {permit.digitalSignatureHash && (
        <div className="border border-gray-300 rounded p-4 mb-6 text-sm">
          <div className="flex items-center gap-2 mb-2">
            <Shield className="h-4 w-4 text-green-700" />
            <span className="font-semibold">{isTh ? "ลงนามดิจิทัลแล้ว" : "Digitally Signed"}</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-gray-500">{isTh ? "ผู้ลงนาม:" : "Signed by:"}</span>{" "}
              <span className="font-medium">{permit.signedBy || "-"}</span>
            </div>
            <div>
              <span className="text-gray-500">{isTh ? "วันที่ลงนาม:" : "Signed on:"}</span>{" "}
              <span className="font-medium">
                {permit.signedAt ? new Date(permit.signedAt).toLocaleDateString(isTh ? "th-TH" : "en-US", { year: "numeric", month: "long", day: "numeric" }) : "-"}
              </span>
            </div>
            <div>
              <span className="text-gray-500">{isTh ? "รหัสยืนยัน:" : "Verification:"}</span>{" "}
              <span className="font-mono font-semibold tracking-wider">{permit.verificationCode || "-"}</span>
            </div>
            <div>
              <span className="text-gray-500">{isTh ? "Hash:" : "Hash:"}</span>{" "}
              <span className="font-mono text-[10px]">{permit.digitalSignatureHash?.substring(0, 24)}...</span>
            </div>
          </div>
        </div>
      )}

      {/* Signature Blocks */}
      <div className="flex justify-between mt-12 pt-4">
        <div className="text-center w-52">
          <div className="mt-16">
            <div className="border-b border-gray-400 mb-1" />
            <p className="text-sm">{isTh ? "ผู้ได้รับอนุญาต" : "Permit Holder"}</p>
            <p className="text-xs text-gray-500 mt-1">
              {isTh ? "วันที่ ...................." : "Date ...................."}
            </p>
          </div>
        </div>
        <div className="text-center w-52">
          {permit.signedBy ? (
            <div className="mt-8">
              <p className="text-sm">{isTh ? "(ลงชื่อ)" : "(Signed)"}</p>
              <p className="text-lg italic font-medium mt-2" style={{ fontFamily: "'Sarabun', serif" }}>
                {permit.signedBy}
              </p>
              <div className="border-b border-gray-400 mb-1 mt-2" />
              <p className="text-sm">{isTh ? "ผู้อนุญาต" : "Authorizer"}</p>
              <p className="text-xs text-gray-600">{isTh ? "อธิบดีกรมป่าไม้" : "Director-General, RFD"}</p>
              <p className="text-xs text-gray-500 mt-1">
                {permit.signedAt ? (isTh ? toThaiDate(permit.signedAt) : toEnDate(permit.signedAt)) : ""}
              </p>
            </div>
          ) : (
            <div className="mt-8">
              <p className="text-sm mb-8">{isTh ? "(ลงชื่อ)" : "(Signed)"}</p>
              <div className="border-b border-gray-400 mb-1" />
              <p className="text-sm">{isTh ? "ผู้อนุญาต" : "Authorizer"}</p>
              <p className="text-xs text-gray-600">{isTh ? "อธิบดีกรมป่าไม้" : "Director-General, RFD"}</p>
              <p className="text-xs text-gray-500 mt-1">
                {isTh ? "วันที่ ...................." : "Date ...................."}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Official Seal placeholder */}
      <div className="text-center mt-8 opacity-30">
        <div className="inline-block border-2 border-dashed border-gray-400 rounded-full w-20 h-20 flex items-center justify-center">
          <span className="text-[8px] text-gray-500 text-center leading-tight">
            {isTh ? "ตราประทับ\nกรมป่าไม้" : "Official\nSeal"}
          </span>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center mt-6 pt-3 border-t border-gray-200 text-[10px] text-gray-400">
        {isTh ? "เอกสารนี้ออกโดยระบบบริการอัจฉริยะ กรมป่าไม้" : "This document is issued by Forest Smart Service Platform"} | {new Date().toLocaleDateString(isTh ? "th-TH" : "en-US")}
      </div>
    </div>
  );
}

function generatePermitHTML(permit: any, language: string): string {
  const isTh = language === "th";
  const formNo = FORM_NUMBERS[permit.serviceType] || "ป.ส.๒๓";
  const permitTitle = PERMIT_TITLES[permit.serviceType]?.[isTh ? "th" : "en"] || (isTh ? "ใบอนุญาต" : "Permit");
  const legalRef = LEGAL_REFS[permit.serviceType]?.[isTh ? "th" : "en"] || "";
  const issueDate = isTh ? toThaiDate(permit.issueDate) : toEnDate(permit.issueDate);
  const expiryDate = isTh ? toThaiDate(permit.expiryDate) : toEnDate(permit.expiryDate);
  const holderName = permit.holderName || permit.applicantName || "....................";
  const serviceLabel = SERVICE_LABELS[permit.serviceType]?.[language] || permit.serviceType;

  const boundaryRows = ["North", "East", "South", "West"].map(dir => {
    const thDir: Record<string, string> = { North: "ทิศเหนือ", East: "ทิศตะวันออก", South: "ทิศใต้", West: "ทิศตะวันตก" };
    return `<tr>
      <td style="padding:8px 12px;border-bottom:1px solid #d1d5db;font-weight:500;width:120px">${isTh ? thDir[dir] : dir}</td>
      <td style="padding:8px 4px;border-bottom:1px solid #d1d5db">${isTh ? "จด" : "Borders"}</td>
      <td style="padding:8px 4px;border-bottom:1px dotted #9ca3af;text-align:center;width:160px">${permit[`boundary${dir}`] || "...................."}</td>
      <td style="padding:8px 4px;border-bottom:1px solid #d1d5db">${isTh ? "วัดได้" : "Measured"}</td>
      <td style="padding:8px 4px;border-bottom:1px dotted #9ca3af;text-align:center;width:80px">${permit[`boundary${dir}Distance`] || ".........."}</td>
      <td style="padding:8px 4px;border-bottom:1px solid #d1d5db">${isTh ? "เมตร" : "m"}</td>
    </tr>`;
  }).join("");

  const digitalSigSection = permit.digitalSignatureHash ? `
    <div style="border:1px solid #d1d5db;border-radius:4px;padding:16px;margin:24px 0;font-size:12px">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
        <span style="font-weight:600">🛡️ ${isTh ? "ลงนามดิจิทัลแล้ว" : "Digitally Signed"}</span>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:11px">
        <div><span style="color:#6b7280">${isTh ? "ผู้ลงนาม:" : "Signed by:"}</span> <strong>${permit.signedBy || "-"}</strong></div>
        <div><span style="color:#6b7280">${isTh ? "วันที่ลงนาม:" : "Signed on:"}</span> <strong>${permit.signedAt ? new Date(permit.signedAt).toLocaleDateString(isTh ? "th-TH" : "en-US") : "-"}</strong></div>
        <div><span style="color:#6b7280">${isTh ? "รหัสยืนยัน:" : "Verification:"}</span> <strong style="font-family:monospace;letter-spacing:2px">${permit.verificationCode || "-"}</strong></div>
        <div><span style="color:#6b7280">Hash:</span> <span style="font-family:monospace;font-size:9px">${permit.digitalSignatureHash?.substring(0, 24)}...</span></div>
      </div>
    </div>` : "";

  return `<!DOCTYPE html><html><head><meta charset="UTF-8">
<title>${permitTitle} - ${permit.permitNumber}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;600;700&display=swap');
  @page { size: A4; margin: 25mm; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Sarabun', 'TH Sarabun New', serif; padding: 50px; color: #1a1a1a; max-width: 800px; margin: 0 auto; line-height: 1.8; font-size: 14px; }
  .watermark { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-30deg); font-size: 100px; color: rgba(0,0,0,0.03); font-weight: 700; pointer-events: none; z-index: -1; white-space: nowrap; }
  .form-no { text-align: right; font-size: 13px; color: #4b5563; margin-bottom: 8px; }
  .garuda { display: block; width: 80px; height: 80px; margin: 0 auto 12px; object-fit: contain; filter: grayscale(100%); }
  .doc-title { text-align: center; font-size: 20px; font-weight: 700; margin-bottom: 4px; }
  .doc-subtitle { text-align: center; font-size: 13px; color: #4b5563; margin-bottom: 8px; }
  .separator { width: 200px; border-bottom: 1px solid #374151; margin: 8px auto 20px; }
  .info-row { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 13px; }
  .dotted { border-bottom: 1px dotted #9ca3af; display: inline-block; text-align: center; min-width: 80px; }
  .body-text { text-indent: 3em; text-align: justify; margin-bottom: 8px; font-size: 14px; }
  .boundary-table { width: 100%; border-collapse: collapse; margin: 16px 0; }
  .conditions { margin: 20px 0; }
  .conditions ol { padding-left: 24px; }
  .conditions li { margin: 4px 0; font-size: 13px; }
  .sig-area { display: flex; justify-content: space-between; margin-top: 60px; }
  .sig-block { text-align: center; width: 220px; }
  .sig-line { border-top: 1px solid #374151; margin-top: 60px; padding-top: 4px; }
  .seal-placeholder { text-align: center; margin-top: 30px; opacity: 0.3; }
  .seal-circle { display: inline-block; width: 80px; height: 80px; border: 2px dashed #9ca3af; border-radius: 50%; line-height: 80px; font-size: 9px; color: #6b7280; }
  .footer { text-align: center; margin-top: 24px; padding-top: 8px; border-top: 1px solid #e5e7eb; font-size: 9px; color: #9ca3af; }
  @media print { body { padding: 0; } .watermark { display: none; } }
</style></head><body>
<div class="watermark">${isTh ? "กรมป่าไม้" : "ROYAL FOREST DEPT"}</div>

<div class="form-no">${isTh ? "แบบ" : "Form"} ${formNo}</div>

<img class="garuda" src="${GARUDA_URL}" alt="ตราครุฑ" />

<div class="doc-title">${permitTitle}</div>
<div class="doc-subtitle">${permit.serviceType?.startsWith("section_4")
    ? (isTh ? "ตามมาตรา ๕๔ แห่งพระราชบัญญัติป่าไม้ พุทธศักราช ๒๔๘๔" : "Under Section 54 of the Forest Act B.E. 2484")
    : (isTh ? "ตามพระราชบัญญัติป่าสงวนแห่งชาติ พ.ศ. ๒๕๐๗" : "Under the National Reserved Forest Act B.E. 2507")}</div>
<div class="separator"></div>

<div class="info-row">
  <div>${isTh ? "เล่มที่" : "Vol."} <span class="dotted" style="width:60px">${permit.permitNumber?.split("-")[1] || "......"}</span></div>
  <div>${isTh ? "ที่ทำการ" : "Office"} <span class="dotted" style="width:160px">${isTh ? "กรมป่าไม้" : "Royal Forest Department"}</span></div>
</div>
<div class="info-row">
  <div>${isTh ? "ฉบับที่" : "No."} <span class="dotted" style="width:100px;font-weight:600">${permit.permitNumber}</span></div>
  <div>${isTh ? "วันที่" : "Date"} <span class="dotted" style="width:160px">${issueDate}</span></div>
</div>

<p class="body-text" style="margin-top:16px">${legalRef}</p>

<p class="body-text">${isTh ? "อธิบดีกรมป่าไม้อนุญาตให้" : "The Director-General of the Royal Forest Department hereby grants permission to"} <span class="dotted" style="width:200px;font-weight:600">${holderName}</span></p>

<p class="body-text">${isTh ? "กระทำการ" : "To carry out"} <span class="dotted" style="min-width:200px">${permit.purpose || serviceLabel || "........................"}</span></p>

<p class="body-text">${isTh ? "ในท้องที่" : "In the area of"} ${isTh ? "ตำบล/แขวง" : "Sub-district"} <span class="dotted" style="width:100px">${permit.locationSubdistrict || "...................."}</span> ${isTh ? "อำเภอ/เขต" : "District"} <span class="dotted" style="width:100px">${permit.locationDistrict || "...................."}</span> ${isTh ? "จังหวัด" : "Province"} <span class="dotted" style="width:100px">${permit.locationProvince || "...................."}</span></p>

<p class="body-text">${isTh ? "เนื้อที่" : "Area"} <span class="dotted" style="width:80px">${permit.areaSize || ".........."}</span> ${permit.areaSizeUnit || (isTh ? "ไร่" : "rai")} ${isTh ? "จนถึงวันที่" : "Until"} <span class="dotted" style="width:160px">${expiryDate}</span></p>

${permit.forestAreaName ? `<p class="body-text">${isTh ? "ในเขตป่าสงวนแห่งชาติ ป่า" : "In the National Forest Reserve"} <span class="dotted" style="min-width:200px;font-weight:600">${permit.forestAreaName}</span></p>` : ""}

<p class="body-text">${isTh ? "ตามแผนที่แนบท้ายใบอนุญาต โดยมีอาณาเขตดังนี้" : "As per the map attached to this permit, with the following boundaries:"}</p>

<table class="boundary-table">${boundaryRows}</table>

<div class="conditions">
  <p style="font-weight:600;margin-bottom:8px">${isTh ? "เงื่อนไข" : "Conditions"}</p>
  <p class="body-text">${isTh ? "ผู้รับอนุญาตจะต้องปฏิบัติตามเงื่อนไขที่แนบท้ายหนังสืออนุญาตนี้" : "The permit holder must comply with the conditions attached to this permit."}</p>
  <ol>
    <li>${isTh ? "ผู้ได้รับอนุญาตต้องปฏิบัติตามเงื่อนไขที่กำหนดอย่างเคร่งครัด" : "The permit holder must strictly comply with all prescribed conditions."}</li>
    <li>${isTh ? "ห้ามโอนสิทธิ์การอนุญาตให้ผู้อื่นโดยไม่ได้รับอนุญาตเป็นลายลักษณ์อักษร" : "Transfer of permit rights is prohibited without written authorization."}</li>
    <li>${isTh ? "ต้องรายงานผลการดำเนินงานตามกำหนดเวลาที่ระบุ" : "Progress reports must be submitted on schedule as specified."}</li>
    <li>${isTh ? "ต้องดำเนินการฟื้นฟูสภาพป่าหลังสิ้นสุดระยะเวลาอนุญาต" : "Forest rehabilitation must be conducted after the permit period ends."}</li>
    <li>${isTh ? "หากฝ่าฝืนเงื่อนไข อาจถูกเพิกถอนใบอนุญาตและดำเนินคดีตามกฎหมาย" : "Violation of conditions may result in permit revocation and legal action."}</li>
  </ol>
</div>

${digitalSigSection}

<div class="sig-area">
  <div class="sig-block">
    <div class="sig-line">
      <div style="font-size:13px">${isTh ? "ผู้ได้รับอนุญาต" : "Permit Holder"}</div>
      <div style="font-size:11px;color:#9ca3af;margin-top:4px">${isTh ? "วันที่ ...................." : "Date ...................."}</div>
    </div>
  </div>
  <div class="sig-block">
    ${permit.signedBy ? `
      <div style="margin-top:20px">
        <div style="font-size:13px">${isTh ? "(ลงชื่อ)" : "(Signed)"}</div>
        <div style="font-size:18px;font-style:italic;margin:12px 0">${permit.signedBy}</div>
        <div style="border-top:1px solid #374151;padding-top:4px">
          <div style="font-size:13px">${isTh ? "ผู้อนุญาต" : "Authorizer"}</div>
          <div style="font-size:11px;color:#4b5563">${isTh ? "อธิบดีกรมป่าไม้" : "Director-General, RFD"}</div>
        </div>
      </div>
    ` : `
      <div style="margin-top:20px">
        <div style="font-size:13px;margin-bottom:40px">${isTh ? "(ลงชื่อ)" : "(Signed)"}</div>
        <div style="border-top:1px solid #374151;padding-top:4px">
          <div style="font-size:13px">${isTh ? "ผู้อนุญาต" : "Authorizer"}</div>
          <div style="font-size:11px;color:#4b5563">${isTh ? "อธิบดีกรมป่าไม้" : "Director-General, RFD"}</div>
          <div style="font-size:10px;color:#9ca3af;margin-top:4px">${isTh ? "วันที่ ...................." : "Date ...................."}</div>
        </div>
      </div>
    `}
  </div>
</div>

<div class="seal-placeholder">
  <div class="seal-circle">${isTh ? "ตราประทับ" : "Official Seal"}</div>
</div>

<div class="footer">${isTh ? "เอกสารนี้ออกโดยระบบบริการอัจฉริยะ กรมป่าไม้" : "This document is issued by Forest Smart Service Platform"} | ${isTh ? "พิมพ์เมื่อ" : "Printed on"} ${new Date().toLocaleDateString(isTh ? "th-TH" : "en-US")}</div>

</body></html>`;
}

function generateReceiptHTML(permit: any, language: string): string {
  const isTh = language === "th";
  const date = new Date().toLocaleDateString(isTh ? "th-TH" : "en-US", { year: "numeric", month: "long", day: "numeric" });
  const receiptNo = `RCP-${Date.now().toString(36).toUpperCase()}`;
  const holderName = permit.holderName || permit.applicantName || "....................";

  return `<!DOCTYPE html><html><head><meta charset="UTF-8">
<title>${isTh ? "ใบเสร็จรับเงิน" : "Receipt"}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;600;700&display=swap');
  @page { size: A4; margin: 25mm; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Sarabun', 'TH Sarabun New', serif; padding: 40px; max-width: 600px; margin: 0 auto; color: #1a1a1a; line-height: 1.6; }
  .garuda { display: block; width: 60px; height: 60px; margin: 0 auto 8px; object-fit: contain; filter: grayscale(100%); }
  .header { text-align: center; border-bottom: 2px solid #374151; padding-bottom: 16px; margin-bottom: 20px; }
  .title { font-size: 18px; font-weight: 700; }
  .org { font-size: 13px; color: #4b5563; }
  .receipt-no { font-size: 11px; color: #6b7280; margin-top: 4px; }
  .info-section { margin: 16px 0; font-size: 13px; }
  .info-row { display: flex; justify-content: space-between; margin-bottom: 4px; }
  table { width: 100%; border-collapse: collapse; margin: 16px 0; }
  th { background: #f3f4f6; padding: 8px 12px; text-align: left; font-size: 12px; border: 1px solid #d1d5db; font-weight: 600; }
  td { padding: 8px 12px; font-size: 12px; border: 1px solid #d1d5db; }
  .total { font-weight: 700; font-size: 14px; text-align: right; margin-top: 8px; }
  .sig-area { display: flex; justify-content: space-between; margin-top: 40px; }
  .sig-block { text-align: center; width: 180px; }
  .sig-line { border-top: 1px solid #374151; margin-top: 50px; padding-top: 4px; font-size: 11px; }
  .footer { text-align: center; margin-top: 30px; font-size: 9px; color: #9ca3af; border-top: 1px solid #e5e7eb; padding-top: 8px; }
</style></head><body>

<div class="header">
  <img class="garuda" src="${GARUDA_URL}" alt="ตราครุฑ" />
  <div class="title">${isTh ? "ใบเสร็จรับเงิน" : "RECEIPT"}</div>
  <div class="org">${isTh ? "กรมป่าไม้ กระทรวงทรัพยากรธรรมชาติและสิ่งแวดล้อม" : "Royal Forest Department, Ministry of Natural Resources and Environment"}</div>
  <div class="receipt-no">${isTh ? "เลขที่" : "No."}: ${receiptNo} | ${isTh ? "วันที่" : "Date"}: ${date}</div>
</div>

<div class="info-section">
  <div class="info-row">
    <span>${isTh ? "ได้รับเงินจาก:" : "Received from:"}</span>
    <span style="font-weight:600">${holderName}</span>
  </div>
  <div class="info-row">
    <span>${isTh ? "ใบอนุญาตเลขที่:" : "Permit No.:"}</span>
    <span style="font-weight:600">${permit.permitNumber}</span>
  </div>
  <div class="info-row">
    <span>${isTh ? "ประเภท:" : "Type:"}</span>
    <span>${SERVICE_LABELS[permit.serviceType]?.[language] || permit.serviceType}</span>
  </div>
</div>

<table>
  <thead>
    <tr>
      <th style="width:60px">${isTh ? "ลำดับ" : "No."}</th>
      <th>${isTh ? "รายการ" : "Description"}</th>
      <th style="text-align:right;width:120px">${isTh ? "จำนวนเงิน (บาท)" : "Amount (THB)"}</th>
    </tr>
  </thead>
  <tbody>
    <tr><td style="text-align:center">1</td><td>${isTh ? "ค่าธรรมเนียมใบอนุญาต" : "Permit Fee"}</td><td style="text-align:right">-</td></tr>
    <tr><td style="text-align:center">2</td><td>${isTh ? "ค่าภาคหลวง" : "Royalty"}</td><td style="text-align:right">-</td></tr>
    <tr><td style="text-align:center">3</td><td>${isTh ? "ค่าบำรุงป่า" : "Forest Maintenance Fee"}</td><td style="text-align:right">-</td></tr>
    <tr><td style="text-align:center">4</td><td>${isTh ? "ค่าตอบแทน" : "Compensation"}</td><td style="text-align:right">-</td></tr>
  </tbody>
</table>
<div class="total">${isTh ? "รวมทั้งสิ้น" : "Total"}: -</div>

<div class="sig-area">
  <div class="sig-block">
    <div class="sig-line">${isTh ? "ผู้ชำระเงิน" : "Payer"}</div>
  </div>
  <div class="sig-block">
    <div class="sig-line">${isTh ? "ผู้รับเงิน" : "Receiver"}</div>
  </div>
</div>

<div class="footer">${isTh ? "ระบบบริการอัจฉริยะ กรมป่าไม้" : "Forest Smart Service Platform"}</div>
</body></html>`;
}
