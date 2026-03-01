import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Award, Download, Loader2, FileText, Calendar, Printer, Eye, ExternalLink, Shield, QrCode, Search, Filter, PenLine, CheckSquare, Package, ZoomIn, ZoomOut, Maximize2, Minimize2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { useState, useRef, useMemo, useCallback } from "react";
import { SortDateFilter, type SortOrder } from "@/components/SortDateFilter";
import { SavedFilters, type FilterPreset } from "@/components/SavedFilters";
import { ExportFilteredData } from "@/components/ExportFilteredData";
import { DigitalSignaturePad, SignatureVerificationBadge } from "@/components/DigitalSignaturePad";
import { PermitQRCode, generateQRCodeDataUrl } from "@/components/PermitQRCode";

const SERVICE_LABELS: Record<string, Record<string, string>> = {
  section_4_1_bangkok: { th: "ขออนุญาตทำประโยชน์ในเขตป่า - ม.4(1) กรุงเทพฯ", en: "Forest Area Utilization Permit - Sec.4(1) Bangkok" },
  section_4_1_regional: { th: "ขออนุญาตทำประโยชน์ในเขตป่า - ม.4(1) ภูมิภาค", en: "Forest Area Utilization Permit - Sec.4(1) Regional" },
  section_13_1: { th: "ขอใช้พื้นที่ป่าสงวนของส่วนราชการ - ม.13/1", en: "Government Agency Forest Reserve Use - Sec.13/1" },
  section_16: { th: "ขออนุญาตเข้าทำประโยชน์ในเขตป่าสงวน - ม.16", en: "Forest Reserve Utilization Permit - Sec.16" },
  section_17: { th: "ขออนุญาตศึกษาหรือวิจัยในเขตป่าสงวน - ม.17", en: "Forest Reserve Research Permit - Sec.17" },
  section_18: { th: "ขออนุญาตใช้ประโยชน์ในเขตป่าสงวน - ม.18", en: "Forest Reserve Use Permit - Sec.18" },
  section_20: { th: "ขออนุญาตปลูกสร้างสวนป่า - ม.20", en: "Forest Plantation Permit - Sec.20" },
};

const FORM_NUMBERS: Record<string, string> = {
  section_4_1_bangkok: "ป.๘๔-๓",
  section_4_1_regional: "ป.๘๔-๔",
  section_13_1: "ป.ส.๑๗",
  section_16: "ป.ส.๒๓",
  section_17: "ป.ส.๒๔",
  section_18: "ป.ส.๒๓",
  section_20: "ป.ส.๒๓",
};

const LEGAL_REFS: Record<string, { th: string; en: string }> = {
  section_4_1_bangkok: { th: "อาศัยอำนาจตามความในมาตรา ๕๔ แห่งพระราชบัญญัติป่าไม้ พุทธศักราช ๒๔๘๔", en: "By virtue of Section 54 of the Forest Act B.E. 2484 (1941)" },
  section_4_1_regional: { th: "อาศัยอำนาจตามความในมาตรา ๕๔ แห่งพระราชบัญญัติป่าไม้ พุทธศักราช ๒๔๘๔", en: "By virtue of Section 54 of the Forest Act B.E. 2484 (1941)" },
  section_13_1: { th: "อาศัยอำนาจตามความในมาตรา ๑๓/๑ แห่งพระราชบัญญัติป่าสงวนแห่งชาติ พ.ศ. ๒๕๐๗", en: "By virtue of Section 13/1 of the National Reserved Forest Act B.E. 2507 (1964)" },
  section_16: { th: "อาศัยอำนาจตามความในมาตรา ๑๖ แห่งพระราชบัญญัติป่าสงวนแห่งชาติ พ.ศ. ๒๕๐๗", en: "By virtue of Section 16 of the National Reserved Forest Act B.E. 2507 (1964)" },
  section_17: { th: "อาศัยอำนาจตามความในมาตรา ๑๗ แห่งพระราชบัญญัติป่าสงวนแห่งชาติ พ.ศ. ๒๕๐๗", en: "By virtue of Section 17 of the National Reserved Forest Act B.E. 2507 (1964)" },
  section_18: { th: "อาศัยอำนาจตามความในมาตรา ๑๘ แห่งพระราชบัญญัติป่าสงวนแห่งชาติ พ.ศ. ๒๕๐๗", en: "By virtue of Section 18 of the National Reserved Forest Act B.E. 2507 (1964)" },
  section_20: { th: "อาศัยอำนาจตามความในมาตรา ๒๐ แห่งพระราชบัญญัติป่าสงวนแห่งชาติ พ.ศ. ๒๕๐๗", en: "By virtue of Section 20 of the National Reserved Forest Act B.E. 2507 (1964)" },
};

const PERMIT_TITLES: Record<string, { th: string; en: string }> = {
  section_4_1_bangkok: { th: "ใบอนุญาตทำประโยชน์ในเขตป่า", en: "Forest Area Utilization Permit" },
  section_4_1_regional: { th: "ใบอนุญาตทำประโยชน์ในเขตป่า", en: "Forest Area Utilization Permit" },
  section_13_1: { th: "หนังสืออนุญาตให้ส่วนราชการใช้พื้นที่ป่าสงวนแห่งชาติ", en: "Government Agency National Forest Reserve Use Permit" },
  section_16: { th: "หนังสืออนุญาตให้เข้าทำประโยชน์หรืออยู่อาศัยภายในเขตป่าสงวนแห่งชาติ", en: "National Forest Reserve Utilization and Habitation Permit" },
  section_17: { th: "หนังสืออนุญาตให้เข้าไปศึกษาหรือวิจัยทางวิชาการภายในเขตป่าสงวนแห่งชาติ", en: "National Forest Reserve Academic Research Permit" },
  section_18: { th: "หนังสืออนุญาตให้ใช้ประโยชน์ภายในเขตป่าสงวนแห่งชาติ", en: "National Forest Reserve Use Permit" },
  section_20: { th: "หนังสืออนุญาตให้ปลูกสร้างสวนป่าภายในเขตป่าสงวนแห่งชาติ", en: "National Forest Reserve Plantation Permit" },
};

const GARUDA_URL = "https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/nbXxyHsbmkvthfTR.png";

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
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkExporting, setBulkExporting] = useState(false);

  const { data: permits, isLoading } = trpc.permit.listFiltered.useQuery({
    serviceType: serviceFilter !== "all" ? serviceFilter : undefined,
    status: statusFilter !== "all" ? statusFilter : undefined,
    search: search || undefined,
  });
  const [previewPermit, setPreviewPermit] = useState<any>(null);
  const [signPermitDialog, setSignPermitDialog] = useState<any>(null);
  const [previewZoom, setPreviewZoom] = useState(100);
  const [previewFullPage, setPreviewFullPage] = useState(false);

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

  // Bulk selection
  const toggleSelect = useCallback((id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }, []);

  const toggleSelectAll = useCallback(() => {
    if (selectedIds.size === filteredPermits.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredPermits.map((p: any) => p.id)));
    }
  }, [selectedIds.size, filteredPermits]);

  // Bulk export as ZIP of HTML files
  const handleBulkExport = useCallback(async () => {
    const selected = filteredPermits.filter((p: any) => selectedIds.has(p.id));
    if (!selected.length) {
      toast.error(isTh ? "กรุณาเลือกใบอนุญาตอย่างน้อย 1 ใบ" : "Please select at least 1 permit");
      return;
    }
    setBulkExporting(true);
    try {
      // Generate individual HTML files and bundle them
      const files: { name: string; content: string }[] = [];
      for (const p of selected) {
        const html = generatePermitHTML(p, language);
        files.push({ name: `permit_${p.permitNumber || p.id}.html`, content: html });
        const receipt = generateReceiptHTML(p, language);
        files.push({ name: `receipt_${p.permitNumber || p.id}.html`, content: receipt });
      }

      // If only 1 permit, download directly
      if (selected.length === 1) {
        const blob = new Blob([files[0].content], { type: "text/html;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = files[0].name;
        a.click();
        URL.revokeObjectURL(url);
        toast.success(isTh ? "ดาวน์โหลดใบอนุญาตสำเร็จ" : "Permit downloaded");
      } else {
        // Use JSZip-like approach with Blob for multiple files
        // Create a combined HTML with all permits
        const combinedHtml = `<!DOCTYPE html><html><head><meta charset="UTF-8">
<title>${isTh ? "ใบอนุญาตทั้งหมด" : "All Permits"} (${selected.length})</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;600;700&display=swap');
  @page { size: A4; margin: 20mm; }
  body { font-family: 'Sarabun', serif; margin: 0; padding: 0; }
  .page-break { page-break-after: always; break-after: page; }
  .permit-wrapper { padding: 30px; max-width: 800px; margin: 0 auto; }
  @media print { .permit-wrapper { padding: 0; } }
</style></head><body>
${selected.map((p: any, i: number) => {
  const permitHtml = generatePermitBodyHTML(p, language);
  return `<div class="permit-wrapper ${i < selected.length - 1 ? 'page-break' : ''}">${permitHtml}</div>`;
}).join('\n')}
</body></html>`;

        const blob = new Blob([combinedHtml], { type: "text/html;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `permits_bulk_${selected.length}_${Date.now()}.html`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success(isTh
          ? `ส่งออกใบอนุญาต ${selected.length} ใบสำเร็จ`
          : `Exported ${selected.length} permits successfully`);
      }
      setSelectedIds(new Set());
    } catch (err) {
      toast.error(isTh ? "เกิดข้อผิดพลาดในการส่งออก" : "Export failed");
    } finally {
      setBulkExporting(false);
    }
  }, [filteredPermits, selectedIds, isTh, language]);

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
          <div className="flex items-center gap-2">
            {selectedIds.size > 0 && (
              <Button
                size="sm"
                onClick={handleBulkExport}
                disabled={bulkExporting}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                {bulkExporting ? <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" /> : <Package className="h-3.5 w-3.5 mr-1" />}
                {isTh ? `ส่งออก (${selectedIds.size})` : `Export (${selectedIds.size})`}
              </Button>
            )}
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

      {/* Bulk select bar */}
      {filteredPermits.length > 0 && (
        <div className="flex items-center gap-3 mb-4 p-2 bg-gray-50 rounded-lg border">
          <Checkbox
            checked={selectedIds.size === filteredPermits.length && filteredPermits.length > 0}
            onCheckedChange={toggleSelectAll}
          />
          <span className="text-sm text-gray-600">
            {selectedIds.size > 0
              ? (isTh ? `เลือกแล้ว ${selectedIds.size} จาก ${filteredPermits.length} ใบ` : `${selectedIds.size} of ${filteredPermits.length} selected`)
              : (isTh ? "เลือกทั้งหมด" : "Select all")}
          </span>
          {selectedIds.size > 0 && (
            <Button size="sm" variant="ghost" className="text-xs text-gray-500" onClick={() => setSelectedIds(new Set())}>
              {isTh ? "ยกเลิกทั้งหมด" : "Clear"}
            </Button>
          )}
        </div>
      )}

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
            const isSelected = selectedIds.has(p.id);
            return (
              <Card key={p.id} className={`overflow-hidden transition-all ${isSelected ? "ring-2 ring-blue-500 border-blue-300" : isExpired ? "border-red-200" : "border-green-200"}`}>
                <div className={`h-1.5 ${isExpired ? "bg-red-500" : "bg-gradient-to-r from-green-500 to-emerald-600"}`} />
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() => toggleSelect(p.id)}
                        className="mt-0.5"
                      />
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
                      <Calendar className="h-3.5 w-3.5 shrink-0" />
                      <span>{isTh ? "วันออก:" : "Issued:"} {p.issueDate ? new Date(p.issueDate).toLocaleDateString(isTh ? "th-TH" : "en-US") : "-"}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-500">
                      <Calendar className="h-3.5 w-3.5 shrink-0" />
                      <span>{isTh ? "วันหมดอายุ:" : "Expires:"} {p.expiryDate ? new Date(p.expiryDate).toLocaleDateString(isTh ? "th-TH" : "en-US") : "-"}</span>
                    </div>
                  </div>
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
                      onClick={() => { setPreviewPermit(p); setPreviewZoom(100); setPreviewFullPage(false); }}>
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

      {/* Permit Preview Dialog — with Zoom & Full Page */}
      <Dialog open={!!previewPermit} onOpenChange={() => { setPreviewPermit(null); setPreviewFullPage(false); }}>
        <DialogContent className={`bg-white ${previewFullPage ? "!fixed !inset-0 !max-w-none !w-screen !h-screen !max-h-screen !rounded-none !m-0 !p-0 !translate-x-0 !translate-y-0 !top-0 !left-0 !gap-0 z-[100]" : "max-w-[95vw] w-[95vw] xl:max-w-[1200px] max-h-[95vh]"} overflow-hidden flex flex-col`}>
          {/* Header with title + controls */}
          <div className={`flex items-center justify-between gap-3 shrink-0 border-b ${previewFullPage ? "px-6 py-3 bg-gray-50" : "px-6 pt-5 pb-3"}`}>
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-green-600" />
              <span className="font-semibold text-base">{isTh ? "ตัวอย่างใบอนุญาต" : "Permit Preview"}</span>
            </div>
            <div className="flex items-center gap-2">
              {/* Zoom Controls */}
              <div className="flex items-center gap-1 bg-gray-100 rounded-lg px-1 py-0.5">
                <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => setPreviewZoom(z => Math.max(30, z - 10))}>
                  <ZoomOut className="h-3.5 w-3.5" />
                </Button>
                <button className="text-xs font-medium w-12 text-center hover:bg-white rounded px-1 py-0.5 transition-colors" onClick={() => setPreviewZoom(100)}>
                  {previewZoom}%
                </button>
                <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => setPreviewZoom(z => Math.min(250, z + 10))}>
                  <ZoomIn className="h-3.5 w-3.5" />
                </Button>
              </div>
              {/* Preset zoom buttons */}
              <div className="hidden sm:flex items-center gap-1">
                {[50, 75, 100, 125, 150].map(z => (
                  <button key={z} className={`text-[10px] px-1.5 py-0.5 rounded ${previewZoom === z ? "bg-green-100 text-green-700 font-semibold" : "text-muted-foreground hover:bg-gray-100"} transition-colors`} onClick={() => setPreviewZoom(z)}>{z}%</button>
                ))}
              </div>
              {/* Full Page Toggle */}
              <Button size="sm" variant="outline" className="h-8 px-3" onClick={() => setPreviewFullPage(f => !f)}>
                {previewFullPage ? <Minimize2 className="h-3.5 w-3.5 mr-1" /> : <Maximize2 className="h-3.5 w-3.5 mr-1" />}
                <span className="text-xs">{previewFullPage ? (isTh ? "ย่อกลับ" : "Exit") : (isTh ? "เต็มหน้า" : "Full Page")}</span>
              </Button>
            </div>
          </div>
          {/* Scrollable Preview Area */}
          <div className={`flex-1 overflow-auto ${previewFullPage ? "p-6" : "px-6 py-4"} bg-gray-100`}>
            <div className="flex justify-center" style={{ minHeight: "100%" }}>
              <div style={{ transform: `scale(${previewZoom / 100})`, transformOrigin: "top center", transition: "transform 0.2s ease" }}>
                {previewPermit && <OfficialPermitPreview permit={previewPermit} language={language} />}
              </div>
            </div>
          </div>
          {/* Footer Actions */}
          <div className={`flex justify-end gap-2 shrink-0 border-t ${previewFullPage ? "px-6 py-3 bg-white" : "px-6 py-4"}`}>
            <Button variant="outline" onClick={() => { setPreviewPermit(null); setPreviewFullPage(false); }}>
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
              signatureImageDataUrl: data.signatureImage,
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
 * Redesigned: reduced borders, aligned signatures, no word-break issues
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
    <div
      className="bg-white text-black relative shadow-lg"
      style={{
        fontFamily: "'Sarabun', 'TH Sarabun New', serif",
        lineHeight: 1.8,
        width: "210mm",
        minHeight: "297mm",
        padding: "18mm 16mm",
        border: "0.5px solid rgba(22,101,52,0.4)",
        wordBreak: "keep-all",
        overflowWrap: "anywhere",
        whiteSpace: "normal",
      }}
    >
      {/* Thin inner border */}
      <div className="absolute pointer-events-none" style={{ top: "2px", left: "2px", right: "2px", bottom: "2px", border: "0.5px solid rgba(22,101,52,0.15)" }} />

      {/* Security Cross-Hatch Pattern */}
      <div className="absolute inset-0 pointer-events-none" style={{ opacity: 0.012, backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 40px, #166534 40px, #166534 41px), repeating-linear-gradient(-45deg, transparent, transparent 40px, #166534 40px, #166534 41px)' }} />

      {/* Watermark */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none" style={{ opacity: 0.025 }}>
        <span className="text-[90px] font-bold text-gray-800" style={{ transform: "rotate(-30deg)", whiteSpace: "nowrap" }}>
          {isTh ? "กรมป่าไม้" : "ROYAL FOREST DEPT"}
        </span>
      </div>
      {/* Copy Watermark — "สำเนา" visible on screen and print */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none" style={{ opacity: 0.06, zIndex: 50 }}>
        <span className="text-[100px] font-black text-red-600" style={{ transform: "rotate(-35deg)", whiteSpace: "nowrap", letterSpacing: "12px" }}>
          {isTh ? "สำเนา" : "COPY"}
        </span>
      </div>

      {/* Holographic Security Strip */}
      <div className="absolute top-2 right-2 bottom-2 w-5 pointer-events-none overflow-hidden rounded-sm" style={{ opacity: 0.6 }}>
        <div className="w-full h-full" style={{ background: 'linear-gradient(180deg, rgba(22,101,52,0.08) 0%, rgba(234,179,8,0.12) 25%, rgba(22,101,52,0.08) 50%, rgba(59,130,246,0.1) 75%, rgba(22,101,52,0.08) 100%)', animation: 'holographic 3s ease-in-out infinite' }} />
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[5px] text-green-900/20 font-mono tracking-[2px]" style={{ writingMode: "vertical-rl" }}>RFD-SECURE</span>
        </div>
      </div>

      {/* Serial Number */}
      <div className="absolute text-gray-400 font-mono" style={{ top: "6px", left: "8px", fontSize: "7px", letterSpacing: "0.5px" }}>
        {permit.permitNumber} | {permit.verificationCode || 'N/A'}
      </div>

      <style>{`@keyframes holographic { 0%, 100% { opacity: 0.5; } 50% { opacity: 1; } }`}</style>

      {/* Form Number */}
      <div style={{ textAlign: "right", fontSize: "13px", color: "#4b5563", marginBottom: "8px" }}>
        {isTh ? `แบบ ${formNo}` : `Form ${formNo}`}
      </div>

      {/* Garuda Emblem */}
      <div style={{ textAlign: "center", marginBottom: "12px" }}>
        <img src={GARUDA_URL} alt="ตราครุฑ" style={{ width: "72px", height: "72px", margin: "0 auto", objectFit: "contain", filter: "grayscale(100%)", display: "block" }} />
      </div>

      {/* Document Title */}
      <div style={{ textAlign: "center", marginBottom: "16px" }}>
        <h1 style={{ fontSize: "18px", fontWeight: 700, letterSpacing: "0.5px", margin: 0, lineHeight: 1.4 }}>{permitTitle}</h1>
        <p style={{ fontSize: "12px", color: "#4b5563", marginTop: "4px" }}>
          {permit.serviceType?.startsWith("section_4")
            ? (isTh ? "ตามมาตรา ๕๔ แห่งพระราชบัญญัติป่าไม้ พุทธศักราช ๒๔๘๔" : "Under Section 54 of the Forest Act B.E. 2484")
            : (isTh ? "ตามพระราชบัญญัติป่าสงวนแห่งชาติ พ.ศ. ๒๕๐๗" : "Under the National Reserved Forest Act B.E. 2507")}
        </p>
        <div style={{ width: "180px", borderBottom: "1px solid #374151", margin: "8px auto 0" }} />
      </div>

      {/* Book/Volume and Office Info */}
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", marginBottom: "6px" }}>
        <div style={{ whiteSpace: "nowrap" }}>
          {isTh ? "เล่มที่" : "Vol."}
          <span style={{ backgroundImage: "radial-gradient(circle, #9ca3af 0.5px, transparent 0.5px)", backgroundSize: "4px 4px", backgroundPosition: "0 bottom", backgroundRepeat: "repeat-x", paddingBottom: "2px", display: "inline-block", width: "50px", textAlign: "center", margin: "0 4px", verticalAlign: "baseline" }}>
            {permit.permitNumber?.split("-")[1] || "\u00A0"}
          </span>
        </div>
        <div style={{ whiteSpace: "nowrap" }}>
          {isTh ? "ที่ทำการ" : "Office"}
          <span style={{ backgroundImage: "radial-gradient(circle, #9ca3af 0.5px, transparent 0.5px)", backgroundSize: "4px 4px", backgroundPosition: "0 bottom", backgroundRepeat: "repeat-x", paddingBottom: "2px", display: "inline-block", width: "140px", textAlign: "center", margin: "0 4px", verticalAlign: "baseline" }}>
            {isTh ? "กรมป่าไม้" : "Royal Forest Department"}
          </span>
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", marginBottom: "16px" }}>
        <div style={{ whiteSpace: "nowrap" }}>
          {isTh ? "ฉบับที่" : "No."}
          <span style={{ backgroundImage: "radial-gradient(circle, #9ca3af 0.5px, transparent 0.5px)", backgroundSize: "4px 4px", backgroundPosition: "0 bottom", backgroundRepeat: "repeat-x", paddingBottom: "2px", display: "inline-block", width: "90px", textAlign: "center", margin: "0 4px", fontWeight: 600, verticalAlign: "baseline" }}>
            {permit.permitNumber}
          </span>
        </div>
        <div style={{ whiteSpace: "nowrap" }}>
          {isTh ? "วันที่" : "Date"}
          <span style={{ backgroundImage: "radial-gradient(circle, #9ca3af 0.5px, transparent 0.5px)", backgroundSize: "4px 4px", backgroundPosition: "0 bottom", backgroundRepeat: "repeat-x", paddingBottom: "2px", display: "inline-block", width: "140px", textAlign: "center", margin: "0 4px", verticalAlign: "baseline" }}>
            {issueDate}
          </span>
        </div>
      </div>

      {/* Legal Reference */}
      <p style={{ fontSize: "13px", marginBottom: "10px", textIndent: "3em", textAlign: "justify" }}>
        {legalRef}
      </p>

      {/* Authorization Body */}
      <p style={{ fontSize: "13px", marginBottom: "6px", textIndent: "3em", textAlign: "justify" }}>
        {isTh ? "อธิบดีกรมป่าไม้อนุญาตให้" : "The Director-General of the Royal Forest Department hereby grants permission to"}
        <span style={{ backgroundImage: "radial-gradient(circle, #9ca3af 0.5px, transparent 0.5px)", backgroundSize: "4px 4px", backgroundPosition: "0 bottom", backgroundRepeat: "repeat-x", paddingBottom: "2px", display: "inline-block", minWidth: "180px", textAlign: "center", margin: "0 4px", fontWeight: 600, verticalAlign: "baseline" }}>
          {holderName}
        </span>
      </p>

      {/* Purpose */}
      <p style={{ fontSize: "13px", marginBottom: "6px", textIndent: "3em", textAlign: "justify" }}>
        {isTh ? "กระทำการ" : "To carry out"}
        <span style={{ backgroundImage: "radial-gradient(circle, #9ca3af 0.5px, transparent 0.5px)", backgroundSize: "4px 4px", backgroundPosition: "0 bottom", backgroundRepeat: "repeat-x", paddingBottom: "2px", display: "inline-block", minWidth: "180px", textAlign: "center", margin: "0 4px", verticalAlign: "baseline" }}>
          {permit.purpose || (SERVICE_LABELS[permit.serviceType]?.[language] || "\u00A0")}
        </span>
      </p>

      {/* Location — single line with nowrap for labels */}
      <p style={{ fontSize: "13px", marginBottom: "6px", textIndent: "3em", textAlign: "justify" }}>
        <span style={{ whiteSpace: "nowrap" }}>{isTh ? "ในท้องที่" : "In the area of"}{" "}{isTh ? "ตำบล/แขวง" : "Sub-district"}</span>
        <span style={{ backgroundImage: "radial-gradient(circle, #9ca3af 0.5px, transparent 0.5px)", backgroundSize: "4px 4px", backgroundPosition: "0 bottom", backgroundRepeat: "repeat-x", paddingBottom: "2px", display: "inline-block", width: "100px", textAlign: "center", margin: "0 3px", verticalAlign: "baseline" }}>
          {permit.locationSubdistrict || "\u00A0"}
        </span>
        <span style={{ whiteSpace: "nowrap" }}>{isTh ? "อำเภอ/เขต" : "District"}</span>
        <span style={{ backgroundImage: "radial-gradient(circle, #9ca3af 0.5px, transparent 0.5px)", backgroundSize: "4px 4px", backgroundPosition: "0 bottom", backgroundRepeat: "repeat-x", paddingBottom: "2px", display: "inline-block", width: "100px", textAlign: "center", margin: "0 3px", verticalAlign: "baseline" }}>
          {permit.locationDistrict || "\u00A0"}
        </span>
        <span style={{ whiteSpace: "nowrap" }}>{isTh ? "จังหวัด" : "Province"}</span>
        <span style={{ backgroundImage: "radial-gradient(circle, #9ca3af 0.5px, transparent 0.5px)", backgroundSize: "4px 4px", backgroundPosition: "0 bottom", backgroundRepeat: "repeat-x", paddingBottom: "2px", display: "inline-block", width: "100px", textAlign: "center", margin: "0 3px", verticalAlign: "baseline" }}>
          {permit.locationProvince || "\u00A0"}
        </span>
      </p>

      {/* Area Size */}
      <p style={{ fontSize: "13px", marginBottom: "6px", textIndent: "3em", textAlign: "justify" }}>
        <span style={{ whiteSpace: "nowrap" }}>{isTh ? "เนื้อที่" : "Area"}</span>
        <span style={{ backgroundImage: "radial-gradient(circle, #9ca3af 0.5px, transparent 0.5px)", backgroundSize: "4px 4px", backgroundPosition: "0 bottom", backgroundRepeat: "repeat-x", paddingBottom: "2px", display: "inline-block", width: "60px", textAlign: "center", margin: "0 3px", verticalAlign: "baseline" }}>
          {permit.areaSize || "\u00A0"}
        </span>
        <span>{permit.areaSizeUnit || (isTh ? "ไร่" : "rai")}</span>
        {" "}
        <span style={{ whiteSpace: "nowrap" }}>{isTh ? "จนถึงวันที่" : "Until"}</span>
        <span style={{ backgroundImage: "radial-gradient(circle, #9ca3af 0.5px, transparent 0.5px)", backgroundSize: "4px 4px", backgroundPosition: "0 bottom", backgroundRepeat: "repeat-x", paddingBottom: "2px", display: "inline-block", width: "130px", textAlign: "center", margin: "0 3px", verticalAlign: "baseline" }}>
          {expiryDate}
        </span>
      </p>

      {/* Forest Area Name */}
      {permit.forestAreaName && (
        <p style={{ fontSize: "13px", marginBottom: "6px", textIndent: "3em", textAlign: "justify" }}>
          {isTh ? "ในเขตป่าสงวนแห่งชาติ ป่า" : "In the National Forest Reserve"}
          <span style={{ backgroundImage: "radial-gradient(circle, #9ca3af 0.5px, transparent 0.5px)", backgroundSize: "4px 4px", backgroundPosition: "0 bottom", backgroundRepeat: "repeat-x", paddingBottom: "2px", display: "inline-block", minWidth: "180px", textAlign: "center", margin: "0 4px", fontWeight: 600, verticalAlign: "baseline" }}>
            {permit.forestAreaName}
          </span>
        </p>
      )}

      {/* Boundary Table */}
      <p style={{ fontSize: "13px", marginBottom: "8px", textIndent: "3em" }}>
        {isTh ? "ตามแผนที่แนบท้ายใบอนุญาต โดยมีอาณาเขตดังนี้" : "As per the map attached to this permit, with the following boundaries:"}
      </p>

      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px", marginBottom: "16px" }}>
        <tbody>
          {[
            { th: "ทิศเหนือ", en: "North" },
            { th: "ทิศตะวันออก", en: "East" },
            { th: "ทิศใต้", en: "South" },
            { th: "ทิศตะวันตก", en: "West" },
          ].map((dir) => (
            <tr key={dir.en} style={{ borderBottom: "1px solid #d1d5db" }}>
              <td style={{ padding: "6px 8px", width: "100px", fontWeight: 500, whiteSpace: "nowrap" }}>{isTh ? dir.th : dir.en}</td>
              <td style={{ padding: "6px 4px", whiteSpace: "nowrap" }}>{isTh ? "จด" : "Borders"}</td>
              <td style={{ padding: "6px 4px", backgroundImage: "radial-gradient(circle, #9ca3af 0.5px, transparent 0.5px)", backgroundSize: "4px 4px", backgroundPosition: "0 bottom", backgroundRepeat: "repeat-x", width: "130px", textAlign: "center" }}>
                {permit[`boundary${dir.en}`] || "\u00A0"}
              </td>
              <td style={{ padding: "6px 4px", whiteSpace: "nowrap" }}>{isTh ? "วัดได้" : "Measured"}</td>
              <td style={{ padding: "6px 4px", backgroundImage: "radial-gradient(circle, #9ca3af 0.5px, transparent 0.5px)", backgroundSize: "4px 4px", backgroundPosition: "0 bottom", backgroundRepeat: "repeat-x", width: "70px", textAlign: "center" }}>
                {permit[`boundary${dir.en}Distance`] || "\u00A0"}
              </td>
              <td style={{ padding: "6px 2px", whiteSpace: "nowrap" }}>{isTh ? "เมตร" : "m"}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Conditions */}
      <div style={{ marginBottom: "16px" }}>
        <p style={{ fontSize: "13px", fontWeight: 600, marginBottom: "6px" }}>
          {isTh ? "เงื่อนไข" : "Conditions"}
        </p>
        <p style={{ fontSize: "12px", textIndent: "3em", marginBottom: "6px" }}>
          {isTh ? "ผู้รับอนุญาตจะต้องปฏิบัติตามเงื่อนไขที่แนบท้ายหนังสืออนุญาตนี้" : "The permit holder must comply with the conditions attached to this permit."}
        </p>
        <ol style={{ listStyleType: "decimal", paddingLeft: "24px", fontSize: "12px" }}>
          <li style={{ marginBottom: "3px" }}>{isTh ? "ผู้ได้รับอนุญาตต้องปฏิบัติตามเงื่อนไขที่กำหนดอย่างเคร่งครัด" : "The permit holder must strictly comply with all prescribed conditions."}</li>
          <li style={{ marginBottom: "3px" }}>{isTh ? "ห้ามโอนสิทธิ์การอนุญาตให้ผู้อื่นโดยไม่ได้รับอนุญาตเป็นลายลักษณ์อักษร" : "Transfer of permit rights is prohibited without written authorization."}</li>
          <li style={{ marginBottom: "3px" }}>{isTh ? "ต้องรายงานผลการดำเนินงานตามกำหนดเวลาที่ระบุ" : "Progress reports must be submitted on schedule as specified."}</li>
          <li style={{ marginBottom: "3px" }}>{isTh ? "ต้องดำเนินการฟื้นฟูสภาพป่าหลังสิ้นสุดระยะเวลาอนุญาต" : "Forest rehabilitation must be conducted after the permit period ends."}</li>
          <li style={{ marginBottom: "3px" }}>{isTh ? "หากฝ่าฝืนเงื่อนไข อาจถูกเพิกถอนใบอนุญาตและดำเนินคดีตามกฎหมาย" : "Violation of conditions may result in permit revocation and legal action."}</li>
        </ol>
      </div>

      {/* Digital Signature Status with QR Code */}
      {permit.digitalSignatureHash && (
        <div style={{ border: "1px solid #bbf7d0", borderRadius: "6px", padding: "14px", marginBottom: "16px", fontSize: "12px", background: "linear-gradient(135deg, #f0fdf4 0%, #ffffff 100%)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "8px" }}>
                <Shield className="h-4 w-4 text-green-700" />
                <span style={{ fontWeight: 600, color: "#166534" }}>{isTh ? "ลงนามดิจิทัลแล้ว" : "Digitally Signed"}</span>
                <span style={{ fontSize: "9px", background: "#166534", color: "white", padding: "1px 6px", borderRadius: "10px" }}>
                  {isTh ? "ตรวจสอบได้" : "Verifiable"}
                </span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px", fontSize: "11px" }}>
                <div>
                  <span style={{ color: "#6b7280" }}>{isTh ? "ผู้ลงนาม:" : "Signed by:"}</span>{" "}
                  <span style={{ fontWeight: 500 }}>{permit.signedBy || "-"}</span>
                </div>
                <div>
                  <span style={{ color: "#6b7280" }}>{isTh ? "วันที่ลงนาม:" : "Signed on:"}</span>{" "}
                  <span style={{ fontWeight: 500 }}>
                    {permit.signedAt ? new Date(permit.signedAt).toLocaleDateString(isTh ? "th-TH" : "en-US", { year: "numeric", month: "long", day: "numeric" }) : "-"}
                  </span>
                </div>
                <div>
                  <span style={{ color: "#6b7280" }}>{isTh ? "รหัสยืนยัน:" : "Verification:"}</span>{" "}
                  <span style={{ fontFamily: "monospace", fontWeight: 600, letterSpacing: "1px", color: "#166534" }}>{permit.verificationCode || "-"}</span>
                </div>
                <div>
                  <span style={{ color: "#6b7280" }}>Hash:</span>{" "}
                  <span style={{ fontFamily: "monospace", fontSize: "9px" }}>{permit.digitalSignatureHash?.substring(0, 24)}...</span>
                </div>
              </div>
              <div style={{ marginTop: "6px", fontSize: "9px", color: "#6b7280" }}>
                {isTh ? "ตรวจสอบลายเซ็นดิจิทัลโดยสแกน QR Code หรือเข้าเว็บไซต์ระบบบริการอัจฉริยะ กรมป่าไม้" : "Verify digital signature by scanning QR Code or visiting Forest Smart Service website"}
              </div>
            </div>
            {/* QR Code */}
            {permit.verificationCode && (
              <div style={{ marginLeft: "12px", flexShrink: 0 }}>
                <PermitQRCode verificationCode={permit.verificationCode} size={90} />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Signature Blocks — ALIGNED at same level using CSS Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "40px", marginTop: "40px", paddingTop: "16px", alignItems: "end" }}>
        {/* Left: Permit Holder */}
        <div style={{ textAlign: "center" }}>
          <p style={{ fontSize: "12px", margin: "0 0 4px 0" }}>{isTh ? "(ลงชื่อ)" : "(Signed)"}</p>
          <div style={{ height: "40px" }} />
          <div style={{ borderBottom: "1px solid #374151", marginBottom: "4px", width: "200px", margin: "0 auto 4px" }} />
          <p style={{ fontSize: "13px", margin: 0, whiteSpace: "nowrap" }}>{isTh ? "ผู้ได้รับอนุญาต" : "Permit Holder"}</p>
          <p style={{ fontSize: "11px", color: "#9ca3af", marginTop: "2px", whiteSpace: "nowrap" }}>
            {isTh ? "วันที่ ...................." : "Date ...................."}
          </p>
        </div>
        {/* Right: Authorizer */}
        <div style={{ textAlign: "center" }}>
          {permit.signedBy ? (
            <>
              <p style={{ fontSize: "12px", margin: "0 0 4px 0" }}>{isTh ? "(ลงชื่อ)" : "(Signed)"}</p>
              <p style={{ fontSize: "16px", fontStyle: "italic", fontWeight: 500, margin: "8px 0", fontFamily: "'Sarabun', serif", whiteSpace: "nowrap" }}>
                {permit.signedBy}
              </p>
              <div style={{ borderBottom: "1px solid #374151", marginBottom: "4px", width: "200px", margin: "0 auto 4px" }} />
              <p style={{ fontSize: "13px", margin: 0, whiteSpace: "nowrap" }}>{isTh ? "ผู้อนุญาต" : "Authorizer"}</p>
              <p style={{ fontSize: "11px", color: "#4b5563", margin: 0, whiteSpace: "nowrap" }}>{isTh ? "อธิบดีกรมป่าไม้" : "Director-General, RFD"}</p>
              <p style={{ fontSize: "10px", color: "#9ca3af", marginTop: "2px" }}>
                {permit.signedAt ? (isTh ? toThaiDate(permit.signedAt) : toEnDate(permit.signedAt)) : ""}
              </p>
            </>
          ) : (
            <>
              <p style={{ fontSize: "12px", margin: "0 0 4px 0" }}>{isTh ? "(ลงชื่อ)" : "(Signed)"}</p>
              <div style={{ height: "40px" }} />
              <div style={{ borderBottom: "1px solid #374151", marginBottom: "4px", width: "200px", margin: "0 auto 4px" }} />
              <p style={{ fontSize: "13px", margin: 0, whiteSpace: "nowrap" }}>{isTh ? "ผู้อนุญาต" : "Authorizer"}</p>
              <p style={{ fontSize: "11px", color: "#4b5563", margin: 0, whiteSpace: "nowrap" }}>{isTh ? "อธิบดีกรมป่าไม้" : "Director-General, RFD"}</p>
              <p style={{ fontSize: "10px", color: "#9ca3af", marginTop: "2px" }}>
                {isTh ? "วันที่ ...................." : "Date ...................."}
              </p>
            </>
          )}
        </div>
      </div>

      {/* Official Seal */}
      <div style={{ textAlign: "center", marginTop: "24px", opacity: 0.3 }}>
        <div style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "70px", height: "70px", border: "2px dashed #9ca3af", borderRadius: "50%" }}>
          <span style={{ fontSize: "8px", color: "#6b7280", textAlign: "center", lineHeight: 1.2 }}>
            {isTh ? "ตราประทับ\nกรมป่าไม้" : "Official\nSeal"}
          </span>
        </div>
      </div>

      {/* Footer */}
      <div style={{ textAlign: "center", marginTop: "16px", paddingTop: "8px", borderTop: "1px solid #e5e7eb", fontSize: "9px", color: "#9ca3af" }}>
        {isTh ? "เอกสารนี้ออกโดยระบบบริการอัจฉริยะ กรมป่าไม้" : "This document is issued by Forest Smart Service Platform"} | {new Date().toLocaleDateString(isTh ? "th-TH" : "en-US")}
      </div>
    </div>
  );
}

/**
 * Generate permit body HTML (for bulk export — no outer html/head/body wrapper)
 */
function generatePermitBodyHTML(permit: any, language: string): string {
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
      <td style="padding:6px 8px;border-bottom:1px solid #d1d5db;font-weight:500;width:100px;white-space:nowrap">${isTh ? thDir[dir] : dir}</td>
      <td style="padding:6px 4px;border-bottom:1px solid #d1d5db;white-space:nowrap">${isTh ? "จด" : "Borders"}</td>
      <td style="padding:6px 4px;background-image:radial-gradient(circle,#9ca3af 0.5px,transparent 0.5px);background-size:4px 4px;background-position:0 bottom;background-repeat:repeat-x;padding-bottom:2px;text-align:center;width:130px">${permit[`boundary${dir}`] || "&nbsp;"}</td>
      <td style="padding:6px 4px;border-bottom:1px solid #d1d5db;white-space:nowrap">${isTh ? "วัดได้" : "Measured"}</td>
      <td style="padding:6px 4px;background-image:radial-gradient(circle,#9ca3af 0.5px,transparent 0.5px);background-size:4px 4px;background-position:0 bottom;background-repeat:repeat-x;padding-bottom:2px;text-align:center;width:70px">${permit[`boundary${dir}Distance`] || "&nbsp;"}</td>
      <td style="padding:6px 2px;border-bottom:1px solid #d1d5db;white-space:nowrap">${isTh ? "เมตร" : "m"}</td>
    </tr>`;
  }).join("");

  return `
<div style="border:0.5px solid rgba(22,101,52,0.4);padding:36px;position:relative;word-break:keep-all;overflow-wrap:anywhere">
  <div style="position:absolute;top:2px;left:2px;right:2px;bottom:2px;border:0.5px solid rgba(22,101,52,0.15);pointer-events:none"></div>
  <div style="text-align:right;font-size:13px;color:#4b5563;margin-bottom:8px">${isTh ? "แบบ" : "Form"} ${formNo}</div>
  <div style="text-align:center;margin-bottom:12px"><img src="${GARUDA_URL}" alt="ตราครุฑ" style="width:72px;height:72px;object-fit:contain;filter:grayscale(100%)" /></div>
  <div style="text-align:center;margin-bottom:16px">
    <div style="font-size:18px;font-weight:700;letter-spacing:0.5px">${permitTitle}</div>
    <div style="font-size:12px;color:#4b5563;margin-top:4px">${permit.serviceType?.startsWith("section_4")
      ? (isTh ? "ตามมาตรา ๕๔ แห่งพระราชบัญญัติป่าไม้ พุทธศักราช ๒๔๘๔" : "Under Section 54 of the Forest Act B.E. 2484")
      : (isTh ? "ตามพระราชบัญญัติป่าสงวนแห่งชาติ พ.ศ. ๒๕๐๗" : "Under the National Reserved Forest Act B.E. 2507")}</div>
    <div style="width:180px;border-bottom:1px solid #374151;margin:8px auto 0"></div>
  </div>
  <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px">
    <div>${isTh ? "เล่มที่" : "Vol."} <span style="background-image:radial-gradient(circle,#9ca3af 0.5px,transparent 0.5px);background-size:4px 4px;background-position:0 bottom;background-repeat:repeat-x;padding-bottom:2px;display:inline-block;width:50px;text-align:center;vertical-align:baseline">${permit.permitNumber?.split("-")[1] || "&nbsp;"}</span></div>
    <div>${isTh ? "ที่ทำการ" : "Office"} <span style="background-image:radial-gradient(circle,#9ca3af 0.5px,transparent 0.5px);background-size:4px 4px;background-position:0 bottom;background-repeat:repeat-x;padding-bottom:2px;display:inline-block;width:140px;text-align:center;vertical-align:baseline">${isTh ? "กรมป่าไม้" : "Royal Forest Department"}</span></div>
  </div>
  <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:16px">
    <div>${isTh ? "ฉบับที่" : "No."} <span style="background-image:radial-gradient(circle,#9ca3af 0.5px,transparent 0.5px);background-size:4px 4px;background-position:0 bottom;background-repeat:repeat-x;padding-bottom:2px;display:inline-block;width:90px;text-align:center;font-weight:600;vertical-align:baseline">${permit.permitNumber}</span></div>
    <div>${isTh ? "วันที่" : "Date"} <span style="background-image:radial-gradient(circle,#9ca3af 0.5px,transparent 0.5px);background-size:4px 4px;background-position:0 bottom;background-repeat:repeat-x;padding-bottom:2px;display:inline-block;width:140px;text-align:center;vertical-align:baseline">${issueDate}</span></div>
  </div>
  <p style="font-size:13px;margin-bottom:10px;text-indent:3em;text-align:justify">${legalRef}</p>
  <p style="font-size:13px;margin-bottom:6px;text-indent:3em;text-align:justify">${isTh ? "อธิบดีกรมป่าไม้อนุญาตให้" : "The Director-General hereby grants permission to"} <span style="background-image:radial-gradient(circle,#9ca3af 0.5px,transparent 0.5px);background-size:4px 4px;background-position:0 bottom;background-repeat:repeat-x;padding-bottom:2px;display:inline-block;min-width:180px;text-align:center;font-weight:600;vertical-align:baseline">${holderName}</span></p>
  <p style="font-size:13px;margin-bottom:6px;text-indent:3em;text-align:justify">${isTh ? "กระทำการ" : "To carry out"} <span style="background-image:radial-gradient(circle,#9ca3af 0.5px,transparent 0.5px);background-size:4px 4px;background-position:0 bottom;background-repeat:repeat-x;padding-bottom:2px;display:inline-block;min-width:180px;text-align:center;vertical-align:baseline">${permit.purpose || serviceLabel || "&nbsp;"}</span></p>
  <p style="font-size:13px;margin-bottom:8px;text-indent:3em">${isTh ? "ตามแผนที่แนบท้ายใบอนุญาต โดยมีอาณาเขตดังนี้" : "As per the map attached, with the following boundaries:"}</p>
  <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:16px">${boundaryRows}</table>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-top:40px;align-items:end">
    <div style="text-align:center"><div style="font-size:12px">(${isTh ? "ลงชื่อ" : "Signed"})</div><div style="height:40px"></div><div style="border-bottom:1px solid #374151;margin-bottom:4px;width:200px;margin:0 auto 4px"></div><div style="font-size:13px;white-space:nowrap">${isTh ? "ผู้ได้รับอนุญาต" : "Permit Holder"}</div></div>
    <div style="text-align:center"><div style="font-size:12px">(${isTh ? "ลงชื่อ" : "Signed"})</div><div style="height:40px"></div><div style="border-bottom:1px solid #374151;margin-bottom:4px;width:200px;margin:0 auto 4px"></div><div style="font-size:13px;white-space:nowrap">${isTh ? "ผู้อนุญาต" : "Authorizer"}</div><div style="font-size:11px;color:#4b5563;white-space:nowrap">${isTh ? "อธิบดีกรมป่าไม้" : "Director-General, RFD"}</div></div>
  </div>
  <div style="text-align:center;margin-top:16px;padding-top:8px;border-top:1px solid #e5e7eb;font-size:9px;color:#9ca3af">${permit.permitNumber} | ${isTh ? "ระบบบริการอัจฉริยะ กรมป่าไม้" : "Forest Smart Service"}</div>
</div>`;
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
      <td style="padding:6px 8px;border-bottom:1px solid #d1d5db;font-weight:500;width:100px;white-space:nowrap">${isTh ? thDir[dir] : dir}</td>
      <td style="padding:6px 4px;border-bottom:1px solid #d1d5db;white-space:nowrap">${isTh ? "จด" : "Borders"}</td>
      <td style="padding:6px 4px;background-image:radial-gradient(circle,#9ca3af 0.5px,transparent 0.5px);background-size:4px 4px;background-position:0 bottom;background-repeat:repeat-x;padding-bottom:2px;text-align:center;width:130px">${permit[`boundary${dir}`] || "&nbsp;"}</td>
      <td style="padding:6px 4px;border-bottom:1px solid #d1d5db;white-space:nowrap">${isTh ? "วัดได้" : "Measured"}</td>
      <td style="padding:6px 4px;background-image:radial-gradient(circle,#9ca3af 0.5px,transparent 0.5px);background-size:4px 4px;background-position:0 bottom;background-repeat:repeat-x;padding-bottom:2px;text-align:center;width:70px">${permit[`boundary${dir}Distance`] || "&nbsp;"}</td>
      <td style="padding:6px 2px;border-bottom:1px solid #d1d5db;white-space:nowrap">${isTh ? "เมตร" : "m"}</td>
    </tr>`;
  }).join("");

  // QR Code placeholder for HTML export — will be replaced with actual QR data URL
  const verifyUrl = permit.verificationCode ? `${typeof window !== 'undefined' ? window.location.origin : ''}/verify-document/${permit.verificationCode}` : '';
  const qrCodeHtml = permit.verificationCode ? `
    <div style="text-align:center;flex-shrink:0;margin-left:12px">
      <div id="qr-placeholder" data-verify-url="${verifyUrl}" data-code="${permit.verificationCode}" style="width:100px;height:100px;border:1px dashed #bbf7d0;display:flex;align-items:center;justify-content:center;border-radius:4px">
        <span style="font-size:8px;color:#6b7280;text-align:center">สแกนเพื่อตรวจสอบ</span>
      </div>
      <div style="font-size:8px;color:#6b7280;margin-top:4px">${isTh ? 'สแกนเพื่อตรวจสอบ' : 'Scan to verify'}</div>
    </div>` : '';
  const digitalSigSection = permit.digitalSignatureHash ? `
    <div style="border:1px solid #bbf7d0;border-radius:6px;padding:14px;margin:16px 0;font-size:12px;background:linear-gradient(135deg,#f0fdf4 0%,#ffffff 100%)">
      <div style="display:flex;justify-content:space-between;align-items:flex-start">
        <div style="flex:1">
          <div style="display:flex;align-items:center;gap:6px;margin-bottom:8px">
            <span style="font-weight:600;color:#166534">🛡️ ${isTh ? "ลงนามดิจิทัลแล้ว" : "Digitally Signed"}</span>
            <span style="font-size:9px;background:#166534;color:white;padding:1px 6px;border-radius:10px">${isTh ? 'ตรวจสอบได้' : 'Verifiable'}</span>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:11px">
            <div><span style="color:#6b7280">${isTh ? "ผู้ลงนาม:" : "Signed by:"}</span> <strong>${permit.signedBy || "-"}</strong></div>
            <div><span style="color:#6b7280">${isTh ? "วันที่ลงนาม:" : "Signed on:"}</span> <strong>${permit.signedAt ? new Date(permit.signedAt).toLocaleDateString(isTh ? "th-TH" : "en-US") : "-"}</strong></div>
            <div><span style="color:#6b7280">${isTh ? "รหัสยืนยัน:" : "Verification:"}</span> <strong style="font-family:monospace;letter-spacing:1px;color:#166534">${permit.verificationCode || "-"}</strong></div>
            <div><span style="color:#6b7280">Hash:</span> <span style="font-family:monospace;font-size:9px">${permit.digitalSignatureHash?.substring(0, 24)}...</span></div>
          </div>
          <div style="margin-top:6px;font-size:9px;color:#6b7280">${isTh ? 'ตรวจสอบลายเซ็นดิจิทัลโดยสแกน QR Code หรือเข้าเว็บไซต์ระบบบริการอัจฉริยะ กรมป่าไม้' : 'Verify digital signature by scanning QR Code or visiting Forest Smart Service website'}</div>
        </div>
        ${qrCodeHtml}
      </div>
    </div>` : "";

  return `<!DOCTYPE html><html><head><meta charset="UTF-8">
<title>${permitTitle} - ${permit.permitNumber}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;600;700&display=swap');
  @page { size: A4; margin: 20mm; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Sarabun', 'TH Sarabun New', serif; padding: 40px; color: #1a1a1a; max-width: 800px; margin: 0 auto; line-height: 1.8; font-size: 14px; word-break: keep-all; overflow-wrap: break-word; }
  .watermark { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-30deg); font-size: 90px; color: rgba(0,0,0,0.025); font-weight: 700; pointer-events: none; z-index: -1; white-space: nowrap; }
  .copy-watermark { position: fixed; top: 30%; left: 50%; transform: translate(-50%, -50%) rotate(-35deg); font-size: 120px; color: rgba(220,38,38,0.07); font-weight: 900; pointer-events: none; z-index: 9999; white-space: nowrap; letter-spacing: 16px; display: none; }
  .security-pattern { position: fixed; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; z-index: -2; opacity: 0.012; background-image: repeating-linear-gradient(45deg, transparent, transparent 40px, #166534 40px, #166534 41px), repeating-linear-gradient(-45deg, transparent, transparent 40px, #166534 40px, #166534 41px); }
  .doc-border { border: 0.5px solid rgba(22,101,52,0.4); padding: 36px; position: relative; }
  .doc-border::before { content: ''; position: absolute; top: 2px; left: 2px; right: 2px; bottom: 2px; border: 0.5px solid rgba(22,101,52,0.15); pointer-events: none; }
  .serial-strip { position: absolute; top: 6px; right: 8px; font-size: 7px; color: #9ca3af; font-family: monospace; letter-spacing: 0.5px; writing-mode: vertical-rl; }
  @media print { .copy-watermark { display: block !important; } }
  .form-no { text-align: right; font-size: 13px; color: #4b5563; margin-bottom: 8px; }
  .garuda { display: block; width: 72px; height: 72px; margin: 0 auto 12px; object-fit: contain; filter: grayscale(100%); }
  .doc-title { text-align: center; font-size: 18px; font-weight: 700; letter-spacing: 0.5px; margin-bottom: 4px; }
  .doc-subtitle { text-align: center; font-size: 12px; color: #4b5563; margin-bottom: 8px; }
  .separator { width: 180px; border-bottom: 1px solid #374151; margin: 8px auto 16px; }
  .info-row { display: flex; justify-content: space-between; margin-bottom: 6px; font-size: 13px; }
  .dotted { background-image: radial-gradient(circle, #9ca3af 0.5px, transparent 0.5px); background-size: 4px 4px; background-position: 0 bottom; background-repeat: repeat-x; padding-bottom: 2px; display: inline-block; text-align: center; vertical-align: baseline; }
  .body-text { text-indent: 3em; text-align: justify; margin-bottom: 6px; font-size: 13px; }
  .boundary-table { width: 100%; border-collapse: collapse; margin: 12px 0; }
  .conditions { margin: 16px 0; }
  .conditions ol { padding-left: 24px; }
  .conditions li { margin: 3px 0; font-size: 12px; }
  .sig-area { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-top: 40px; align-items: end; }
  .sig-block { text-align: center; }
  .sig-line { border-top: 1px solid #374151; margin-top: 60px; padding-top: 4px; }
  .seal-placeholder { text-align: center; margin-top: 24px; opacity: 0.3; }
  .seal-circle { display: inline-flex; align-items: center; justify-content: center; width: 70px; height: 70px; border: 2px dashed #9ca3af; border-radius: 50%; font-size: 8px; color: #6b7280; text-align: center; line-height: 1.2; }
  .footer { text-align: center; margin-top: 16px; padding-top: 8px; border-top: 1px solid #e5e7eb; font-size: 9px; color: #9ca3af; }
  @media print { body { padding: 0; } }
</style></head><body>
<div class="security-pattern"></div>
<div class="watermark">${isTh ? "กรมป่าไม้" : "ROYAL FOREST DEPT"}</div>
<div class="copy-watermark">${isTh ? "สำเนา" : "COPY"}</div>

<div class="doc-border">
<div class="serial-strip">${permit.permitNumber} | ${permit.verificationCode || ''}</div>
<div class="form-no">${isTh ? "แบบ" : "Form"} ${formNo}</div>

<img class="garuda" src="${GARUDA_URL}" alt="ตราครุฑ" />

<div class="doc-title">${permitTitle}</div>
<div class="doc-subtitle">${permit.serviceType?.startsWith("section_4")
    ? (isTh ? "ตามมาตรา ๕๔ แห่งพระราชบัญญัติป่าไม้ พุทธศักราช ๒๔๘๔" : "Under Section 54 of the Forest Act B.E. 2484")
    : (isTh ? "ตามพระราชบัญญัติป่าสงวนแห่งชาติ พ.ศ. ๒๕๐๗" : "Under the National Reserved Forest Act B.E. 2507")}</div>
<div class="separator"></div>

<div class="info-row">
  <div style="white-space:nowrap">${isTh ? "เล่มที่" : "Vol."} <span class="dotted" style="width:50px">${permit.permitNumber?.split("-")[1] || "......"}</span></div>
  <div style="white-space:nowrap">${isTh ? "ที่ทำการ" : "Office"} <span class="dotted" style="width:140px">${isTh ? "กรมป่าไม้" : "Royal Forest Department"}</span></div>
</div>
<div class="info-row">
  <div style="white-space:nowrap">${isTh ? "ฉบับที่" : "No."} <span class="dotted" style="width:90px;font-weight:600">${permit.permitNumber}</span></div>
  <div style="white-space:nowrap">${isTh ? "วันที่" : "Date"} <span class="dotted" style="width:140px">${issueDate}</span></div>
</div>

<p class="body-text" style="margin-top:12px">${legalRef}</p>

<p class="body-text">${isTh ? "อธิบดีกรมป่าไม้อนุญาตให้" : "The Director-General hereby grants permission to"} <span class="dotted" style="min-width:180px;font-weight:600">${holderName}</span></p>

<p class="body-text">${isTh ? "กระทำการ" : "To carry out"} <span class="dotted" style="min-width:180px">${permit.purpose || serviceLabel || "........................"}</span></p>

<p class="body-text"><span style="white-space:nowrap">${isTh ? "ในท้องที่ ตำบล/แขวง" : "In Sub-district"}</span> <span class="dotted" style="width:100px">${permit.locationSubdistrict || "...................."}</span> <span style="white-space:nowrap">${isTh ? "อำเภอ/เขต" : "District"}</span> <span class="dotted" style="width:100px">${permit.locationDistrict || "...................."}</span> <span style="white-space:nowrap">${isTh ? "จังหวัด" : "Province"}</span> <span class="dotted" style="width:100px">${permit.locationProvince || "...................."}</span></p>

<p class="body-text"><span style="white-space:nowrap">${isTh ? "เนื้อที่" : "Area"}</span> <span class="dotted" style="width:60px">${permit.areaSize || ".........."}</span> ${permit.areaSizeUnit || (isTh ? "ไร่" : "rai")} <span style="white-space:nowrap">${isTh ? "จนถึงวันที่" : "Until"}</span> <span class="dotted" style="width:130px">${expiryDate}</span></p>

${permit.forestAreaName ? `<p class="body-text">${isTh ? "ในเขตป่าสงวนแห่งชาติ ป่า" : "In the National Forest Reserve"} <span class="dotted" style="min-width:180px;font-weight:600">${permit.forestAreaName}</span></p>` : ""}

<p class="body-text">${isTh ? "ตามแผนที่แนบท้ายใบอนุญาต โดยมีอาณาเขตดังนี้" : "As per the map attached, with the following boundaries:"}</p>

<table class="boundary-table">${boundaryRows}</table>

<div class="conditions">
  <p style="font-weight:600;margin-bottom:6px;font-size:13px">${isTh ? "เงื่อนไข" : "Conditions"}</p>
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
    <div style="font-size:12px">(${isTh ? "ลงชื่อ" : "Signed"})</div>
    <div style="height:40px"></div>
    <div style="border-top:1px solid #374151;padding-top:4px;width:200px;margin:0 auto">
      <div style="font-size:13px;white-space:nowrap">${isTh ? "ผู้ได้รับอนุญาต" : "Permit Holder"}</div>
      <div style="font-size:10px;color:#9ca3af;margin-top:2px">${isTh ? "วันที่ ...................." : "Date ...................."}</div>
    </div>
  </div>
  <div class="sig-block">
    ${permit.signedBy ? `
      <div>
        <div style="font-size:12px">(${isTh ? "ลงชื่อ" : "Signed"})</div>
        <div style="font-size:16px;font-style:italic;margin:8px 0;white-space:nowrap">${permit.signedBy}</div>
        <div style="border-top:1px solid #374151;padding-top:4px;width:200px;margin:0 auto">
          <div style="font-size:13px;white-space:nowrap">${isTh ? "ผู้อนุญาต" : "Authorizer"}</div>
          <div style="font-size:11px;color:#4b5563;white-space:nowrap">${isTh ? "อธิบดีกรมป่าไม้" : "Director-General, RFD"}</div>
          <div style="font-size:10px;color:#9ca3af;margin-top:2px">${permit.signedAt ? (isTh ? toThaiDate(permit.signedAt) : toEnDate(permit.signedAt)) : ""}</div>
        </div>
      </div>
    ` : `
      <div>
        <div style="font-size:12px">(${isTh ? "ลงชื่อ" : "Signed"})</div>
        <div style="height:40px"></div>
        <div style="border-top:1px solid #374151;padding-top:4px;width:200px;margin:0 auto">
          <div style="font-size:13px;white-space:nowrap">${isTh ? "ผู้อนุญาต" : "Authorizer"}</div>
          <div style="font-size:11px;color:#4b5563;white-space:nowrap">${isTh ? "อธิบดีกรมป่าไม้" : "Director-General, RFD"}</div>
          <div style="font-size:10px;color:#9ca3af;margin-top:2px">${isTh ? "วันที่ ...................." : "Date ...................."}</div>
        </div>
      </div>
    `}
  </div>
</div>

<div class="seal-placeholder">
  <div class="seal-circle">${isTh ? "ตราประทับ" : "Official Seal"}</div>
</div>

<div class="footer">${isTh ? "เอกสารนี้ออกโดยระบบบริการอัจฉริยะ กรมป่าไม้" : "This document is issued by Forest Smart Service Platform"} | ${isTh ? "พิมพ์เมื่อ" : "Printed on"} ${new Date().toLocaleDateString(isTh ? "th-TH" : "en-US")}</div>
</div>

<script>
(function(){
  var el = document.getElementById('qr-placeholder');
  if (!el) return;
  var url = el.getAttribute('data-verify-url');
  if (!url) return;
  var canvas = document.createElement('canvas');
  canvas.width = 200; canvas.height = 200;
  var ctx = canvas.getContext('2d');
  // Simple QR-like visual with verification URL text
  ctx.fillStyle = '#f0fdf4';
  ctx.fillRect(0, 0, 200, 200);
  ctx.fillStyle = '#166534';
  ctx.strokeStyle = '#166534';
  ctx.lineWidth = 2;
  ctx.strokeRect(4, 4, 192, 192);
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('SCAN TO VERIFY', 100, 90);
  ctx.font = '9px monospace';
  var code = el.getAttribute('data-code') || '';
  ctx.fillText(code, 100, 110);
  ctx.font = '7px monospace';
  ctx.fillStyle = '#6b7280';
  ctx.fillText('forest-smart-service', 100, 135);
  var img = new Image();
  img.src = canvas.toDataURL();
  img.style.width = '100px';
  img.style.height = '100px';
  el.innerHTML = '';
  el.style.border = 'none';
  el.appendChild(img);
})();
</script>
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
  .sig-area { display: flex; justify-content: space-between; margin-top: 40px; align-items: flex-end; }
  .sig-block { text-align: center; width: 180px; }
  .sig-line { border-top: 1px solid #374151; padding-top: 4px; font-size: 11px; }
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
    <div style="height:50px"></div>
    <div class="sig-line">${isTh ? "ผู้ชำระเงิน" : "Payer"}</div>
  </div>
  <div class="sig-block">
    <div style="height:50px"></div>
    <div class="sig-line">${isTh ? "ผู้รับเงิน" : "Receiver"}</div>
  </div>
</div>

<div class="footer">${isTh ? "ระบบบริการอัจฉริยะ กรมป่าไม้" : "Forest Smart Service Platform"}</div>
</body></html>`;
}
