import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckCircle, XCircle, Shield, Search, TreePine, Loader2, FileText, Calendar, User, Award } from "lucide-react";
import { useState } from "react";
import { useRoute } from "wouter";

export default function VerifyPermit() {
  const { language } = useI18n();
  const isTh = language === "th";
  const [, params] = useRoute("/verify/:code");
  const codeFromUrl = params?.code || "";
  const [inputCode, setInputCode] = useState(codeFromUrl);
  const [searchCode, setSearchCode] = useState(codeFromUrl);

  const { data: result, isLoading, error } = trpc.permit.verify.useQuery(
    { code: searchCode },
    { enabled: searchCode.length > 0 }
  );

  const handleSearch = () => {
    if (inputCode.trim()) {
      setSearchCode(inputCode.trim());
    }
  };

  const SERVICE_LABELS: Record<string, Record<string, string>> = {
    section_4_1_bangkok: { th: "ขออนุญาตทำประโยชน์ในเขตป่า - ม.4(1) กรุงเทพฯ", en: "Forest Area Utilization Permit - Sec.4(1) Bangkok" },
    section_4_1_regional: { th: "ขออนุญาตทำประโยชน์ในเขตป่า - ม.4(1) ภูมิภาค", en: "Forest Area Utilization Permit - Sec.4(1) Regional" },
    section_13_1: { th: "ขอใช้พื้นที่ป่าสงวนของส่วนราชการ - ม.13/1", en: "Government Agency Forest Reserve Use - Sec.13/1" },
    section_16: { th: "ขออนุญาตเข้าทำประโยชน์ในเขตป่าสงวน - ม.16", en: "Forest Reserve Utilization Permit - Sec.16" },
    section_17: { th: "ขออนุญาตศึกษาหรือวิจัยในเขตป่าสงวน - ม.17", en: "Forest Reserve Research Permit - Sec.17" },
    section_18: { th: "ขออนุญาตใช้ประโยชน์ในเขตป่าสงวน - ม.18", en: "Forest Reserve Use Permit - Sec.18" },
    section_20: { th: "ขออนุญาตปลูกสร้างสวนป่า - ม.20", en: "Forest Plantation Permit - Sec.20" },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-700 to-emerald-800 text-white py-8">
        <div className="container max-w-3xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <img
              src="https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/NNwaEiSxPEOKskHi.PNG"
              alt="กรมป่าไม้"
              className="w-14 h-14 rounded-full object-contain shadow-lg bg-white/20 p-1"
            />
          </div>
          <h1 className="text-2xl font-bold mb-2">
            {isTh ? "ตรวจสอบใบอนุญาต" : "Verify Permit"}
          </h1>
          <p className="text-green-100 text-sm">
            {isTh ? "ระบบตรวจสอบลายเซ็นดิจิทัลใบอนุญาต กรมป่าไม้" : "Royal Forest Department Digital Signature Verification System"}
          </p>
        </div>
      </div>

      <div className="container max-w-3xl mx-auto px-4 py-8 space-y-6">
        {/* Search Box */}
        <Card>
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <Input
                  placeholder={isTh ? "กรอกรหัสตรวจสอบ (เช่น RFD-XXXX-XXXX-XXXX)" : "Enter verification code (e.g., RFD-XXXX-XXXX-XXXX)"}
                  value={inputCode}
                  onChange={(e) => setInputCode(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  className="h-11"
                />
              </div>
              <Button onClick={handleSearch} className="bg-green-600 hover:bg-green-700 text-white h-11 px-6">
                <Search className="h-4 w-4 mr-2" />
                {isTh ? "ตรวจสอบ" : "Verify"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Loading */}
        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-green-600" />
          </div>
        )}

        {/* Results */}
        {result && !isLoading && (
          <Card className={`border-2 ${result.valid ? "border-green-500" : "border-red-500"}`}>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-3">
                {result.valid ? (
                  <>
                    <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                      <CheckCircle className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <div className="text-green-700 dark:text-green-400">
                        {isTh ? "ใบอนุญาตถูกต้อง" : "Permit Verified"}
                      </div>
                      <div className="text-sm font-normal text-muted-foreground">
                        {isTh ? "ลายเซ็นดิจิทัลถูกต้องและยืนยันแล้ว" : "Digital signature verified and confirmed"}
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                      <XCircle className="h-6 w-6 text-red-600" />
                    </div>
                    <div>
                      <div className="text-red-700 dark:text-red-400">
                        {isTh ? "ไม่พบใบอนุญาต" : "Permit Not Found"}
                      </div>
                      <div className="text-sm font-normal text-muted-foreground">
                        {isTh ? "ไม่พบใบอนุญาตที่ตรงกับรหัสนี้" : "No permit found matching this verification code"}
                      </div>
                    </div>
                  </>
                )}
              </CardTitle>
            </CardHeader>
            {result.valid && result.permit && (
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <InfoRow
                    icon={Award}
                    label={isTh ? "เลขที่ใบอนุญาต" : "Permit Number"}
                    value={result.permit.permitNumber}
                  />
                  <InfoRow
                    icon={User}
                    label={isTh ? "ผู้ถือใบอนุญาต" : "Permit Holder"}
                    value={result.permit.holderName}
                  />
                  <InfoRow
                    icon={FileText}
                    label={isTh ? "ประเภทบริการ" : "Service Type"}
                    value={SERVICE_LABELS[result.permit.serviceType]?.[language] || result.permit.serviceType}
                  />
                  <InfoRow
                    icon={Calendar}
                    label={isTh ? "วันที่ออก" : "Issued Date"}
                    value={new Date(result.permit.issuedDate).toLocaleDateString(isTh ? "th-TH" : "en-US", { year: "numeric", month: "long", day: "numeric" })}
                  />
                  {result.permit.expiryDate && (
                    <InfoRow
                      icon={Calendar}
                      label={isTh ? "วันหมดอายุ" : "Expiry Date"}
                      value={new Date(result.permit.expiryDate).toLocaleDateString(isTh ? "th-TH" : "en-US", { year: "numeric", month: "long", day: "numeric" })}
                    />
                  )}
                  <InfoRow
                    icon={Shield}
                    label={isTh ? "สถานะ" : "Status"}
                    value={
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        result.permit.status === "active"
                          ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                          : result.permit.status === "expired"
                          ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                          : "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400"
                      }`}>
                        {result.permit.status === "active" ? (isTh ? "มีผลบังคับใช้" : "Active")
                          : result.permit.status === "expired" ? (isTh ? "หมดอายุ" : "Expired")
                          : result.permit.status}
                      </span>
                    }
                  />
                </div>

                {result.permit.signedBy && (
                  <div className="mt-4 pt-4 border-t">
                    <div className="flex items-center gap-2 mb-2">
                      <Shield className="h-4 w-4 text-green-600" />
                      <span className="text-sm font-semibold">{isTh ? "ข้อมูลลายเซ็นดิจิทัล" : "Digital Signature Information"}</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                      <div>
                        <span className="text-muted-foreground">{isTh ? "ลงนามโดย:" : "Signed by:"}</span>
                        <span className="ml-2 font-medium">{result.permit.signedBy}</span>
                      </div>
                      {result.permit.signedAt && (
                        <div>
                          <span className="text-muted-foreground">{isTh ? "วันที่ลงนาม:" : "Signed at:"}</span>
                          <span className="ml-2 font-medium">
                            {new Date(result.permit.signedAt).toLocaleString(isTh ? "th-TH" : "en-US")}
                          </span>
                        </div>
                      )}
                      <div className="sm:col-span-2">
                        <span className="text-muted-foreground">{isTh ? "รหัสตรวจสอบ:" : "Verification Code:"}</span>
                        <span className="ml-2 font-mono text-xs bg-muted px-2 py-0.5 rounded">{result.permit.verificationCode}</span>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            )}
          </Card>
        )}

        {/* No search yet */}
        {!searchCode && !isLoading && (
          <Card>
            <CardContent className="py-12 text-center">
              <Shield className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground">
                {isTh ? "กรอกรหัสตรวจสอบเพื่อยืนยันความถูกต้องของใบอนุญาต" : "Enter a verification code to verify permit authenticity"}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
      <div>
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className="text-sm font-medium">{value}</div>
      </div>
    </div>
  );
}
