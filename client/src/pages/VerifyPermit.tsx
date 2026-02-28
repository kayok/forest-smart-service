import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckCircle, XCircle, Shield, Search, Loader2, FileText, Calendar, User, Award, MapPin, Ruler } from "lucide-react";
import { useState } from "react";
import { useRoute } from "wouter";

const GARUDA_URL = "https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/nbXxyHsbmkvthfTR.png";

const FORM_NUMBERS: Record<string, string> = {
  section_4_1_bangkok: "ป.๘๔-๓",
  section_4_1_regional: "ป.๘๔-๔",
  section_13_1: "ป.ส.๑๗",
  section_16: "ป.ส.๒๓",
  section_17: "ป.ส.๒๔",
  section_18: "ป.ส.๒๓",
  section_20: "ป.ส.๒๓",
};

const PERMIT_TITLES: Record<string, Record<string, string>> = {
  section_4_1_bangkok: { th: "ใบอนุญาตทำประโยชน์ในเขตป่า", en: "Forest Area Utilization Permit" },
  section_4_1_regional: { th: "ใบอนุญาตทำประโยชน์ในเขตป่า", en: "Forest Area Utilization Permit" },
  section_13_1: { th: "หนังสืออนุญาตให้ส่วนราชการใช้พื้นที่ป่าสงวนแห่งชาติ", en: "Government Agency Forest Reserve Use Permit" },
  section_16: { th: "หนังสืออนุญาตให้เข้าทำประโยชน์ในเขตป่าสงวนแห่งชาติ", en: "Forest Reserve Utilization Permit" },
  section_17: { th: "หนังสืออนุญาตให้เข้าไปศึกษาหรือวิจัยทางวิชาการ", en: "Forest Reserve Research Permit" },
  section_18: { th: "หนังสืออนุญาตให้ใช้ประโยชน์ในเขตป่าสงวนแห่งชาติ", en: "Forest Reserve Use Permit" },
  section_20: { th: "หนังสืออนุญาตให้ปลูกสร้างสวนป่า", en: "Forest Plantation Permit" },
};

const SERVICE_LABELS: Record<string, Record<string, string>> = {
  section_4_1_bangkok: { th: "ม.4(1) กรุงเทพฯ", en: "Sec.4(1) Bangkok" },
  section_4_1_regional: { th: "ม.4(1) ภูมิภาค", en: "Sec.4(1) Regional" },
  section_13_1: { th: "ม.13/1 ส่วนราชการ", en: "Sec.13/1 Gov Agency" },
  section_16: { th: "ม.16 เข้าทำประโยชน์", en: "Sec.16 Utilization" },
  section_17: { th: "ม.17 ศึกษาวิจัย", en: "Sec.17 Research" },
  section_18: { th: "ม.18 ใช้ประโยชน์", en: "Sec.18 Use" },
  section_20: { th: "ม.20 สวนป่า", en: "Sec.20 Plantation" },
};

function toThaiDate(dateStr: string | number | Date | null | undefined): string {
  if (!dateStr) return "-";
  const d = dateStr instanceof Date ? dateStr : new Date(dateStr);
  return d.toLocaleDateString("th-TH", { year: "numeric", month: "long", day: "numeric" });
}

function toEnDate(dateStr: string | number | Date | null | undefined): string {
  if (!dateStr) return "-";
  const d = dateStr instanceof Date ? dateStr : new Date(dateStr);
  return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

export default function VerifyPermit() {
  const { language } = useI18n();
  const isTh = language === "th";
  const isEn = !isTh;
  const [, params] = useRoute("/verify/:code");
  const codeFromUrl = params?.code || "";
  const [inputCode, setInputCode] = useState(codeFromUrl);
  const [searchCode, setSearchCode] = useState(codeFromUrl);

  const { data: result, isLoading } = trpc.permit.verify.useQuery(
    { code: searchCode },
    { enabled: searchCode.length > 0 }
  );

  const handleSearch = () => {
    if (inputCode.trim()) {
      setSearchCode(inputCode.trim());
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      {/* Header - Official Government Style */}
      <div className="bg-gradient-to-r from-green-800 to-emerald-900 text-white py-8 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }} />
        <div className="container max-w-3xl mx-auto px-4 text-center relative">
          <img src={GARUDA_URL} alt="ตราครุฑ" className="w-16 h-16 mx-auto mb-3 object-contain brightness-200" />
          <h1 className="text-2xl font-bold mb-1">
            {isTh ? "ระบบตรวจสอบใบอนุญาต" : "Permit Verification System"}
          </h1>
          <p className="text-green-200 text-sm mb-1">
            {isTh ? "กรมป่าไม้ กระทรวงทรัพยากรธรรมชาติและสิ่งแวดล้อม" : "Royal Forest Department, Ministry of Natural Resources and Environment"}
          </p>
          <p className="text-green-300/60 text-xs">
            {isTh ? "ตรวจสอบลายเซ็นดิจิทัลและความถูกต้องของใบอนุญาต" : "Verify digital signatures and permit authenticity"}
          </p>
        </div>
      </div>

      <div className="container max-w-3xl mx-auto px-4 py-8 space-y-6">
        {/* Search Box */}
        <Card className="shadow-lg border-green-200/50">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-3">
              <Shield className="h-5 w-5 text-green-700" />
              <h2 className="font-semibold text-sm text-foreground">
                {isTh ? "กรอกรหัสตรวจสอบ" : "Enter Verification Code"}
              </h2>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <Input
                  placeholder={isTh ? "รหัสตรวจสอบ (เช่น RFD-XXXX-XXXX-XXXX) หรือเลขที่ใบอนุญาต" : "Verification code (e.g., RFD-XXXX-XXXX-XXXX) or permit number"}
                  value={inputCode}
                  onChange={(e) => setInputCode(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  className="h-11 font-mono"
                />
              </div>
              <Button onClick={handleSearch} className="bg-green-700 hover:bg-green-800 text-white h-11 px-6">
                <Search className="h-4 w-4 mr-2" />
                {isTh ? "ตรวจสอบ" : "Verify"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Loading */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-green-600 mb-3" />
            <p className="text-sm text-muted-foreground">{isTh ? "กำลังตรวจสอบ..." : "Verifying..."}</p>
          </div>
        )}

        {/* Results - Valid */}
        {result && !isLoading && result.valid && result.permit && (
          <div className="space-y-4">
            {/* Verification Badge */}
            <Card className="border-2 border-green-500 shadow-lg">
              <CardHeader className="pb-3 bg-green-50 dark:bg-green-950/20">
                <CardTitle className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                    <CheckCircle className="h-7 w-7 text-green-600" />
                  </div>
                  <div>
                    <div className="text-green-700 dark:text-green-400 text-lg">
                      {isTh ? "ใบอนุญาตถูกต้อง" : "Permit Verified"}
                    </div>
                    <div className="text-sm font-normal text-muted-foreground">
                      {isTh ? "ลายเซ็นดิจิทัลถูกต้องและยืนยันแล้ว" : "Digital signature verified and confirmed"}
                    </div>
                  </div>
                </CardTitle>
              </CardHeader>
            </Card>

            {/* Official Document Preview */}
            <div className="bg-white rounded-xl shadow-xl overflow-hidden border border-gray-200">
              {/* Document Header */}
              <div className="text-center py-6 px-8 border-b border-gray-200">
                <img src={GARUDA_URL} alt="ตราครุฑ" className="w-20 h-20 mx-auto mb-2 object-contain" />
                <p className="text-green-800 text-sm font-semibold">
                  {isTh ? "กรมป่าไม้" : "Royal Forest Department"}
                </p>
                <p className="text-gray-500 text-xs mb-3">
                  {isTh ? "กระทรวงทรัพยากรธรรมชาติและสิ่งแวดล้อม" : "Ministry of Natural Resources and Environment"}
                </p>
                <div className="inline-block border-b-2 border-t-2 border-green-700 py-1 px-6">
                  <h2 className="text-xl font-bold text-gray-900">
                    {PERMIT_TITLES[result.permit.serviceType]?.[language] || (isTh ? "ใบอนุญาต" : "Permit")}
                  </h2>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  {isTh ? `แบบ ${FORM_NUMBERS[result.permit.serviceType] || "ป.ส.๒๓"}` : `Form ${FORM_NUMBERS[result.permit.serviceType] || "ป.ส.๒๓"}`}
                </p>
              </div>

              {/* Permit Number */}
              <div className="bg-green-50 border-b border-green-200 py-3 px-8 text-center">
                <p className="text-xs text-green-700 mb-0.5">{isTh ? "เลขที่ใบอนุญาต" : "Permit Number"}</p>
                <p className="text-2xl font-bold text-gray-900 tracking-wider font-mono">{result.permit.permitNumber}</p>
              </div>

              {/* Document Body */}
              <div className="px-8 py-6 space-y-5">
                {/* Main Info Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <InfoRow
                    icon={User}
                    label={isTh ? "ผู้ได้รับอนุญาต" : "Permit Holder"}
                    value={result.permit.holderName}
                  />
                  <InfoRow
                    icon={FileText}
                    label={isTh ? "ประเภทบริการ" : "Service Type"}
                    value={SERVICE_LABELS[result.permit.serviceType]?.[language] || result.permit.serviceType}
                  />
                  <InfoRow
                    icon={Calendar}
                    label={isTh ? "วันที่ออกใบอนุญาต" : "Issue Date"}
                    value={isTh ? toThaiDate(result.permit.issuedDate) : toEnDate(result.permit.issuedDate)}
                  />
                  {result.permit.expiryDate && (
                    <InfoRow
                      icon={Calendar}
                      label={isTh ? "วันหมดอายุ" : "Expiry Date"}
                      value={
                        <span className={new Date(result.permit.expiryDate) < new Date() ? "text-red-600 font-semibold" : ""}>
                          {isTh ? toThaiDate(result.permit.expiryDate) : toEnDate(result.permit.expiryDate)}
                          {new Date(result.permit.expiryDate) < new Date() && (
                            <span className="ml-2 text-xs bg-red-100 text-red-700 px-1.5 py-0.5 rounded">
                              {isTh ? "หมดอายุ" : "Expired"}
                            </span>
                          )}
                        </span>
                      }
                    />
                  )}
                  {(result.permit as any).locationProvince && (
                    <InfoRow
                      icon={MapPin}
                      label={isTh ? "จังหวัด" : "Province"}
                      value={(result.permit as any).locationProvince}
                    />
                  )}
                  {(result.permit as any).areaSize && (
                    <InfoRow
                      icon={Ruler}
                      label={isTh ? "เนื้อที่" : "Area"}
                      value={`${(result.permit as any).areaSize} ${(result.permit as any).areaSizeUnit || (isTh ? "ไร่" : "rai")}`}
                    />
                  )}
                </div>

                {/* Status */}
                <div className="border-t border-gray-200 pt-4">
                  <div className="flex items-center gap-3">
                    <Award className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-500">{isTh ? "สถานะ" : "Status"}</p>
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                        result.permit.status === "active"
                          ? "bg-green-100 text-green-800"
                          : result.permit.status === "expired"
                          ? "bg-red-100 text-red-800"
                          : "bg-gray-100 text-gray-800"
                      }`}>
                        {result.permit.status === "active" ? (isTh ? "มีผลบังคับใช้" : "Active")
                          : result.permit.status === "expired" ? (isTh ? "หมดอายุ" : "Expired")
                          : result.permit.status}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Digital Signature Info */}
                {result.permit.signedBy && (
                  <div className="border border-green-200 bg-green-50 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Shield className="h-4 w-4 text-green-700" />
                      <span className="text-sm font-semibold text-green-800">
                        {isTh ? "ข้อมูลลายเซ็นดิจิทัล" : "Digital Signature Information"}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                      <div>
                        <span className="text-green-700 text-xs">{isTh ? "ลงนามโดย:" : "Signed by:"}</span>
                        <p className="font-medium text-gray-900">{result.permit.signedBy}</p>
                      </div>
                      {result.permit.signedAt && (
                        <div>
                          <span className="text-green-700 text-xs">{isTh ? "วันที่ลงนาม:" : "Signed at:"}</span>
                          <p className="font-medium text-gray-900">
                            {isTh ? toThaiDate(result.permit.signedAt) : toEnDate(result.permit.signedAt)}
                          </p>
                        </div>
                      )}
                      <div className="sm:col-span-2">
                        <span className="text-green-700 text-xs">{isTh ? "รหัสตรวจสอบ:" : "Verification Code:"}</span>
                        <p className="font-mono text-sm font-bold bg-white px-3 py-1 rounded border border-green-200 mt-1 inline-block">
                          {result.permit.verificationCode}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="bg-gray-50 border-t border-gray-200 px-8 py-3 text-center">
                <p className="text-[10px] text-gray-400">
                  {isTh
                    ? "เอกสารนี้ออกโดยระบบบริการอัจฉริยะ กรมป่าไม้ | ตรวจสอบความถูกต้องได้ที่ระบบตรวจสอบใบอนุญาตออนไลน์"
                    : "This document is issued by Forest Smart Service | Verify authenticity at the online permit verification system"}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Results - Invalid */}
        {result && !isLoading && !result.valid && (
          <Card className="border-2 border-red-500 shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                  <XCircle className="h-7 w-7 text-red-600" />
                </div>
                <div>
                  <div className="text-red-700 dark:text-red-400 text-lg">
                    {isTh ? "ไม่พบใบอนุญาต" : "Permit Not Found"}
                  </div>
                  <div className="text-sm font-normal text-muted-foreground">
                    {isTh ? "ไม่พบใบอนุญาตที่ตรงกับรหัสนี้ กรุณาตรวจสอบรหัสอีกครั้ง" : "No permit found matching this code. Please check and try again."}
                  </div>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-red-50 dark:bg-red-950/20 rounded-lg p-4 text-sm text-red-700 dark:text-red-400">
                <p className="font-semibold mb-1">{isTh ? "สาเหตุที่เป็นไปได้:" : "Possible reasons:"}</p>
                <ul className="list-disc list-inside space-y-1 text-xs">
                  <li>{isTh ? "รหัสตรวจสอบไม่ถูกต้อง" : "Incorrect verification code"}</li>
                  <li>{isTh ? "ใบอนุญาตถูกเพิกถอนแล้ว" : "Permit has been revoked"}</li>
                  <li>{isTh ? "เอกสารไม่ได้ออกจากระบบกรมป่าไม้" : "Document was not issued by the Royal Forest Department system"}</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        )}

        {/* No search yet */}
        {!searchCode && !isLoading && (
          <Card>
            <CardContent className="py-12 text-center">
              <img src={GARUDA_URL} alt="ตราครุฑ" className="w-16 h-16 mx-auto mb-4 opacity-20" />
              <p className="text-muted-foreground text-sm">
                {isTh ? "กรอกรหัสตรวจสอบหรือเลขที่ใบอนุญาตเพื่อยืนยันความถูกต้อง" : "Enter a verification code or permit number to verify authenticity"}
              </p>
              <p className="text-xs text-muted-foreground/60 mt-2">
                {isTh ? "รหัสตรวจสอบอยู่บนใบอนุญาตหรือ QR Code ที่แนบมา" : "The verification code is on the permit document or attached QR code"}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Info Note */}
        <div className="text-center text-xs text-muted-foreground/60 pb-4">
          <p>{isTh ? "ระบบตรวจสอบใบอนุญาตออนไลน์ กรมป่าไม้" : "Online Permit Verification System - Royal Forest Department"}</p>
          <p>{isTh ? "กระทรวงทรัพยากรธรรมชาติและสิ่งแวดล้อม" : "Ministry of Natural Resources and Environment"}</p>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="h-4 w-4 text-gray-400 mt-0.5 shrink-0" />
      <div>
        <div className="text-[10px] text-gray-500 uppercase tracking-wider">{label}</div>
        <div className="text-sm font-medium text-gray-900">{value}</div>
      </div>
    </div>
  );
}
