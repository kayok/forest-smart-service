import { useAuth } from "@/_core/hooks/useAuth";
import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLocation } from "wouter";
import {
  Award, QrCode, Download, Shield, Calendar, MapPin, User, FileText,
  CheckCircle2, Clock, ArrowLeft, Smartphone, Share2, Printer, ExternalLink, CreditCard,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { SubNavTabs } from "@/components/SubNavTabs";

const GARUDA_URL = "https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/nbXxyHsbmkvthfTR.png";

const SERVICE_LABELS: Record<string, Record<string, string>> = {
  section_4_1_bangkok: { th: "ม.4(1) กรุงเทพฯ", en: "Sec.4(1) Bangkok" },
  section_4_1_regional: { th: "ม.4(1) ภูมิภาค", en: "Sec.4(1) Regional" },
  section_13_1: { th: "ม.13/1 ส่วนราชการ", en: "Sec.13/1 Gov Agency" },
  section_16: { th: "ม.16 เข้าทำประโยชน์", en: "Sec.16 Utilization" },
  section_17: { th: "ม.17 ศึกษาวิจัย", en: "Sec.17 Research" },
  section_18: { th: "ม.18 ใช้ประโยชน์", en: "Sec.18 Use" },
  section_20: { th: "ม.20 สวนป่า", en: "Sec.20 Plantation" },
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

const PERMIT_TITLES: Record<string, Record<string, string>> = {
  section_4_1_bangkok: { th: "ใบอนุญาตทำประโยชน์ในเขตป่า", en: "Forest Area Utilization Permit" },
  section_4_1_regional: { th: "ใบอนุญาตทำประโยชน์ในเขตป่า", en: "Forest Area Utilization Permit" },
  section_13_1: { th: "หนังสืออนุญาตให้ส่วนราชการใช้พื้นที่ป่าสงวนแห่งชาติ", en: "Government Agency Forest Reserve Use Permit" },
  section_16: { th: "หนังสืออนุญาตให้เข้าทำประโยชน์ในเขตป่าสงวนแห่งชาติ", en: "Forest Reserve Utilization Permit" },
  section_17: { th: "หนังสืออนุญาตให้เข้าไปศึกษาหรือวิจัยทางวิชาการ", en: "Forest Reserve Research Permit" },
  section_18: { th: "หนังสืออนุญาตให้ใช้ประโยชน์ในเขตป่าสงวนแห่งชาติ", en: "Forest Reserve Use Permit" },
  section_20: { th: "หนังสืออนุญาตให้ปลูกสร้างสวนป่า", en: "Forest Plantation Permit" },
};

function toThaiDate(dateStr: string | number | null | undefined): string {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  return d.toLocaleDateString("th-TH", { year: "numeric", month: "long", day: "numeric" });
}

function toEnDate(dateStr: string | number | null | undefined): string {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

export default function DigitalLicense() {
  const { user } = useAuth();
  const { language } = useI18n();
  const [, setLocation] = useLocation();
  const isEn = language === "en";
  const isTh = !isEn;

  const { data: permits, isLoading } = trpc.permit.myPermits.useQuery();

  const [selectedPermit, setSelectedPermit] = useState<any>(null);

  if (isLoading) {
    return (
      <div className="max-w-lg mx-auto py-12 space-y-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-24 bg-muted animate-pulse rounded-xl" />
        ))}
      </div>
    );
  }

  if (selectedPermit) {
    const formNo = FORM_NUMBERS[selectedPermit.serviceType] || "ป.ส.๒๓";
    const permitTitle = PERMIT_TITLES[selectedPermit.serviceType]?.[isTh ? "th" : "en"] || (isTh ? "ใบอนุญาต" : "Permit");
    const isExpired = selectedPermit.expiresAt && new Date(selectedPermit.expiresAt) < new Date();

    return (
      <div className="max-w-md mx-auto space-y-4">
        <Button variant="ghost" size="sm" onClick={() => setSelectedPermit(null)} className="mb-2">
          <ArrowLeft className="h-4 w-4 mr-2" /> {isEn ? "Back" : "กลับ"}
        </Button>

        {/* Official Digital License Card - Government Style with Holographic Security */}
        <style>{`
          @keyframes holoShift { 0%, 100% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } }
          @keyframes holoStrip { 0% { transform: translateY(-100%); } 100% { transform: translateY(100%); } }
          .holo-card { position: relative; }
          .holo-card::after { content: ''; position: absolute; top: 0; right: 0; width: 24px; height: 100%; background: linear-gradient(180deg, rgba(22,101,52,0.05) 0%, rgba(234,179,8,0.1) 20%, rgba(59,130,246,0.08) 40%, rgba(168,85,247,0.08) 60%, rgba(22,101,52,0.05) 80%, rgba(234,179,8,0.1) 100%); background-size: 100% 200%; animation: holoShift 4s ease-in-out infinite; pointer-events: none; z-index: 10; }
          .holo-overlay { position: absolute; inset: 0; pointer-events: none; z-index: 5; opacity: 0.02; background-image: repeating-linear-gradient(45deg, transparent, transparent 20px, #166534 20px, #166534 21px); }
          .anti-screenshot { position: absolute; inset: 0; pointer-events: none; z-index: 20; mix-blend-mode: difference; opacity: 0; }
          .anti-screenshot::before { content: 'DIGITAL LICENSE - RFD SECURE'; position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-30deg); font-size: 28px; font-weight: 900; color: rgba(255,255,255,0.015); white-space: nowrap; letter-spacing: 8px; }
          @media print { .anti-screenshot { opacity: 1 !important; } .anti-screenshot::before { color: rgba(220,38,38,0.08) !important; content: 'สำเนา - COPY'; } }
          .shimmer-band { position: absolute; top: 0; left: -100%; width: 50%; height: 100%; background: linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent); animation: shimmerSlide 3s ease-in-out infinite; pointer-events: none; z-index: 15; }
          @keyframes shimmerSlide { 0% { left: -100%; } 50% { left: 100%; } 100% { left: 100%; } }
        `}</style>
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border-2 border-green-800 holo-card">
          {/* Security Overlay Pattern */}
          <div className="holo-overlay" />
          {/* Anti-Screenshot Overlay */}
          <div className="anti-screenshot" />
          {/* Shimmer Band */}
          <div className="shimmer-band" />
          {/* Top band - green with Garuda */}
          <div className="bg-gradient-to-r from-green-700 to-emerald-800 px-6 py-4 text-white relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
            {/* Holographic shimmer line */}
            <div className="absolute bottom-0 left-0 right-0 h-[2px]" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), rgba(234,179,8,0.3), rgba(59,130,246,0.3), transparent)', backgroundSize: '200% 100%', animation: 'holoShift 3s ease-in-out infinite' }} />
            <div className="relative flex items-center gap-3">
              <img src={GARUDA_URL} alt="ตราครุฑ" className="w-12 h-12 object-contain brightness-200" />
              <div>
                <p className="text-[10px] font-medium opacity-80 tracking-wider uppercase">
                  {isTh ? "กรมป่าไม้" : "ROYAL FOREST DEPARTMENT"}
                </p>
                <p className="text-xs opacity-60">
                  {isTh ? "กระทรวงทรัพยากรธรรมชาติและสิ่งแวดล้อม" : "Ministry of Natural Resources and Environment"}
                </p>
              </div>
            </div>
          </div>

          {/* Document body */}
          <div className="px-6 py-5">
            {/* Status badge */}
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-[10px] text-gray-500 uppercase tracking-wider">
                  {isTh ? `แบบ ${formNo}` : `Form ${formNo}`}
                </p>
                <h2 className="text-sm font-bold text-gray-900 mt-0.5">{permitTitle}</h2>
              </div>
              <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold ${
                isExpired ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"
              }`}>
                <CheckCircle2 className="h-3 w-3" />
                {isExpired ? (isTh ? "หมดอายุ" : "EXPIRED") : (isTh ? "ใช้งานได้" : "ACTIVE")}
              </div>
            </div>

            {/* Permit Number - prominent */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 mb-4 text-center">
              <p className="text-[10px] text-gray-500 mb-0.5">{isTh ? "เลขที่ใบอนุญาต" : "Permit Number"}</p>
              <p className="text-xl font-bold text-gray-900 tracking-wide font-mono">{selectedPermit.permitNumber}</p>
            </div>

            {/* Details grid */}
            <div className="grid grid-cols-2 gap-3 text-sm mb-4">
              <div>
                <p className="text-[10px] text-gray-400 uppercase">{isTh ? "ผู้ได้รับอนุญาต" : "PERMIT HOLDER"}</p>
                <p className="font-medium text-gray-900 text-sm">{selectedPermit.applicantName || user?.name || "-"}</p>
              </div>
              <div>
                <p className="text-[10px] text-gray-400 uppercase">{isTh ? "ประเภท" : "TYPE"}</p>
                <p className="font-medium text-gray-900 text-sm">
                  {SERVICE_LABELS[selectedPermit.serviceType]?.[language] || selectedPermit.serviceType}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-gray-400 uppercase">{isTh ? "วันที่ออก" : "ISSUED"}</p>
                <p className="font-medium text-gray-900 text-sm">
                  {isTh ? toThaiDate(selectedPermit.issuedAt || selectedPermit.issueDate) : toEnDate(selectedPermit.issuedAt || selectedPermit.issueDate)}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-gray-400 uppercase">{isTh ? "วันหมดอายุ" : "EXPIRES"}</p>
                <p className={`font-medium text-sm ${isExpired ? "text-red-600" : "text-gray-900"}`}>
                  {selectedPermit.expiresAt || selectedPermit.expiryDate
                    ? (isTh ? toThaiDate(selectedPermit.expiresAt || selectedPermit.expiryDate) : toEnDate(selectedPermit.expiresAt || selectedPermit.expiryDate))
                    : (isTh ? "ไม่ระบุ" : "N/A")}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-gray-400 uppercase">{isTh ? "จังหวัด" : "PROVINCE"}</p>
                <p className="font-medium text-gray-900 text-sm">{selectedPermit.locationProvince || "-"}</p>
              </div>
              <div>
                <p className="text-[10px] text-gray-400 uppercase">{isTh ? "เนื้อที่" : "AREA"}</p>
                <p className="font-medium text-gray-900 text-sm">
                  {selectedPermit.areaSize ? `${selectedPermit.areaSize} ${selectedPermit.areaSizeUnit || (isTh ? "ไร่" : "rai")}` : "-"}
                </p>
              </div>
            </div>

            {/* Digital Signature */}
            {selectedPermit.digitalSignatureHash && (
              <div className="border border-green-200 bg-green-50 rounded-lg p-3 mb-4">
                <div className="flex items-center gap-2 mb-1">
                  <Shield className="h-3.5 w-3.5 text-green-700" />
                  <span className="text-xs font-semibold text-green-800">{isTh ? "ลงนามดิจิทัลแล้ว" : "Digitally Signed"}</span>
                </div>
                {selectedPermit.signatureImageUrl && (
                  <div className="bg-white rounded-md p-2 mb-2 border border-green-100">
                    <img src={selectedPermit.signatureImageUrl} alt="Signature" className="max-h-16 mx-auto" />
                  </div>
                )}
                <div className="text-[10px] text-green-700 space-y-0.5">
                  <p>{isTh ? "ผู้ลงนาม:" : "By:"} {selectedPermit.signedBy || "-"}</p>
                  <p>{isTh ? "รหัสยืนยัน:" : "Code:"} <span className="font-mono font-semibold">{selectedPermit.verificationCode || "-"}</span></p>
                </div>
              </div>
            )}

            {/* QR Code */}
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-center">
              <QrCode className="h-28 w-28 mx-auto text-gray-800" />
              <p className="text-[10px] text-gray-500 mt-2">
                {isTh ? "สแกนเพื่อตรวจสอบความถูกต้อง" : "Scan to verify authenticity"}
              </p>
              {selectedPermit.verificationCode && (
                <p className="text-[9px] text-gray-400 mt-1 font-mono">{selectedPermit.verificationCode}</p>
              )}
            </div>
          </div>

          {/* Bottom band */}
          <div className="bg-gray-50 border-t border-gray-200 px-6 py-2 text-center">
            <p className="text-[9px] text-gray-400">
              {isTh ? "ระบบบริการอัจฉริยะ กรมป่าไม้ | เอกสารอิเล็กทรอนิกส์" : "Forest Smart Service | Electronic Document"}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="outline"
            className="h-12"
            onClick={() => {
              if (navigator.share) {
                navigator.share({
                  title: selectedPermit.permitNumber,
                  text: `${isTh ? "ใบอนุญาตดิจิทัล" : "Digital Permit"}: ${selectedPermit.permitNumber}`,
                  url: `${window.location.origin}/verify/${selectedPermit.verificationCode || selectedPermit.permitNumber}`,
                });
              } else {
                navigator.clipboard.writeText(`${window.location.origin}/verify/${selectedPermit.verificationCode || selectedPermit.permitNumber}`);
                toast.success(isTh ? "คัดลอกลิงก์แล้ว" : "Link copied");
              }
            }}
          >
            <Share2 className="h-4 w-4 mr-2" /> {isEn ? "Share" : "แชร์"}
          </Button>
          <Button
            variant="outline"
            className="h-12"
            onClick={() => {
              setLocation(`/verify/${selectedPermit.verificationCode || selectedPermit.permitNumber}`);
            }}
          >
            <ExternalLink className="h-4 w-4 mr-2" /> {isEn ? "Verify" : "ตรวจสอบ"}
          </Button>
        </div>

        {/* Conditions Summary */}
        <Card className="bg-card border-border">
          <CardContent className="p-5">
            <h3 className="font-semibold text-foreground text-sm mb-3 flex items-center gap-2">
              <FileText className="h-4 w-4 text-green-600" />
              {isTh ? "เงื่อนไขสำคัญ" : "Key Conditions"}
            </h3>
            <ol className="list-decimal list-inside text-xs text-gray-600 space-y-1.5">
              <li>{isTh ? "ต้องปฏิบัติตามเงื่อนไขที่กำหนดอย่างเคร่งครัด" : "Must strictly comply with all conditions"}</li>
              <li>{isTh ? "ห้ามโอนสิทธิ์โดยไม่ได้รับอนุญาตเป็นลายลักษณ์อักษร" : "No transfer without written authorization"}</li>
              <li>{isTh ? "ต้องรายงานผลตามกำหนดเวลา" : "Must submit reports on schedule"}</li>
              <li>{isTh ? "ต้องฟื้นฟูสภาพป่าหลังสิ้นสุดระยะเวลา" : "Must rehabilitate forest after permit period"}</li>
            </ol>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <SubNavTabs tabs={[
        { labelKey: "nav.payments", path: "/payments", icon: CreditCard },
        { labelKey: "nav.digitalLicense", path: "/digital-license", icon: Award },
      ]} />
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
          <Smartphone className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {isEn ? "Digital Licenses" : "ใบอนุญาตดิจิทัล"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isEn ? "View and share your official digital permits" : "ดูและแชร์ใบอนุญาตดิจิทัลของคุณ"}
          </p>
        </div>
      </div>

      {(!permits || permits.length === 0) ? (
        <div className="text-center py-12">
          <Award className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
          <h3 className="font-semibold text-foreground mb-1">{isEn ? "No Permits Yet" : "ยังไม่มีใบอนุญาต"}</h3>
          <p className="text-sm text-muted-foreground mb-4">
            {isEn ? "Your approved permits will appear here" : "ใบอนุญาตที่ได้รับอนุมัติจะแสดงที่นี่"}
          </p>
          <Button variant="outline" onClick={() => setLocation("/applications")}>
            {isEn ? "View Applications" : "ดูคำขอของฉัน"}
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {permits.map((permit: any) => {
            const isExpired = permit.expiresAt && new Date(permit.expiresAt) < new Date();
            const formNo = FORM_NUMBERS[permit.serviceType] || "ป.ส.๒๓";
            return (
              <Card
                key={permit.id}
                className={`cursor-pointer hover:shadow-md transition-all overflow-hidden ${isExpired ? "border-red-200" : "hover:border-green-300"}`}
                onClick={() => setSelectedPermit(permit)}
              >
                <div className={`h-1 ${isExpired ? "bg-red-500" : "bg-gradient-to-r from-green-600 to-emerald-700"}`} />
                <CardContent className="p-4 flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${isExpired ? "bg-red-100" : "bg-gradient-to-br from-green-500 to-emerald-600"}`}>
                    <Award className={`h-6 w-6 ${isExpired ? "text-red-600" : "text-white"}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-foreground text-sm truncate">{permit.permitNumber}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {SERVICE_LABELS[permit.serviceType]?.[language] || permit.serviceType}
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      {isTh ? `แบบ ${formNo}` : `Form ${formNo}`} | {isEn ? "Issued: " : "ออกเมื่อ: "}
                      {isTh ? toThaiDate(permit.issuedAt || permit.issueDate) : toEnDate(permit.issuedAt || permit.issueDate)}
                    </p>
                  </div>
                  <div className={`flex items-center gap-1 px-2 py-1 rounded-full ${isExpired ? "bg-red-100" : "bg-green-100"}`}>
                    <CheckCircle2 className={`h-3 w-3 ${isExpired ? "text-red-600" : "text-green-600"}`} />
                    <span className={`text-[10px] font-medium ${isExpired ? "text-red-700" : "text-green-700"}`}>
                      {isExpired ? (isTh ? "หมดอายุ" : "Expired") : (isTh ? "ใช้งานได้" : "Active")}
                    </span>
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
