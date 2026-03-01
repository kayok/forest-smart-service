import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { useParams } from "wouter";
import { useState, useRef, useEffect, useCallback } from "react";
import {
  Shield, CheckCircle2, XCircle, AlertTriangle, Loader2, Search,
  FileText, User, Calendar, Hash, QrCode, Camera, CameraOff,
  Award, ShieldCheck, Lock, ExternalLink, Copy, Check, Fingerprint,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// ─── Compliance Level Badges ───
const COMPLIANCE_LEVELS: Record<string, { th: string; en: string; icon: React.ReactNode; color: string; desc: { th: string; en: string } }> = {
  type1_section9: {
    th: "Type 1 (มาตรา 9)", en: "Type 1 (Section 9)",
    icon: <Lock className="h-3.5 w-3.5" />,
    color: "bg-gray-100 text-gray-800 border-gray-300",
    desc: { th: "ลายเซ็นอิเล็กทรอนิกส์ทั่วไป", en: "General electronic signature" },
  },
  type2_section26: {
    th: "Type 2 (มาตรา 26)", en: "Type 2 (Section 26)",
    icon: <ShieldCheck className="h-3.5 w-3.5" />,
    color: "bg-blue-100 text-blue-800 border-blue-300",
    desc: { th: "ลายเซ็นดิจิทัลที่น่าเชื่อถือ", en: "Reliable digital signature" },
  },
  type3_section26_28: {
    th: "Type 3 (มาตรา 26+28)", en: "Type 3 (Section 26+28)",
    icon: <Award className="h-3.5 w-3.5" />,
    color: "bg-emerald-100 text-emerald-800 border-emerald-300",
    desc: { th: "ลายเซ็นดิจิทัลจาก CA ที่ได้รับอนุญาต", en: "Digital signature from licensed CA" },
  },
};

// ─── QR Code Scanner Component ───
function QrScanner({ onScan, isTh }: { onScan: (code: string) => void; isTh: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanIntervalRef = useRef<number | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current);
      scanIntervalRef.current = null;
    }
    setCameraActive(false);
  }, []);

  const startCamera = useCallback(async () => {
    try {
      setCameraError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: { ideal: 640 }, height: { ideal: 480 } },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);

      // Simple scan loop using canvas - look for DS- pattern in URL
      scanIntervalRef.current = window.setInterval(() => {
        if (!videoRef.current || !canvasRef.current) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        canvas.width = videoRef.current.videoWidth;
        canvas.height = videoRef.current.videoHeight;
        ctx.drawImage(videoRef.current, 0, 0);
        // Note: Real QR decoding would use a library like jsQR
        // For now, the camera view serves as a visual aid
      }, 500);
    } catch (err: any) {
      setCameraError(
        err.name === "NotAllowedError"
          ? (isTh ? "ไม่ได้รับอนุญาตเข้าถึงกล้อง" : "Camera access denied")
          : (isTh ? "ไม่สามารถเปิดกล้องได้" : "Could not access camera")
      );
    }
  }, [isTh]);

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  return (
    <div className="space-y-3">
      <div className="relative bg-black rounded-lg overflow-hidden aspect-[4/3]">
        {cameraActive ? (
          <>
            <video ref={videoRef} className="w-full h-full object-cover" playsInline muted />
            <canvas ref={canvasRef} className="hidden" />
            {/* Scan overlay */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-48 h-48 border-2 border-white/60 rounded-2xl relative">
                <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-green-400 rounded-tl-lg" />
                <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-green-400 rounded-tr-lg" />
                <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-green-400 rounded-bl-lg" />
                <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-green-400 rounded-br-lg" />
                {/* Scanning line animation */}
                <div className="absolute left-2 right-2 h-0.5 bg-green-400/80 animate-pulse top-1/2" />
              </div>
            </div>
            <p className="absolute bottom-3 left-0 right-0 text-center text-white/80 text-xs">
              {isTh ? "วาง QR Code ในกรอบ" : "Place QR Code in the frame"}
            </p>
          </>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-white/60 py-12">
            <QrCode className="h-16 w-16 mb-3" />
            <p className="text-sm">{isTh ? "สแกน QR Code จากเอกสาร" : "Scan QR Code from document"}</p>
          </div>
        )}
      </div>

      {cameraError && (
        <p className="text-sm text-red-500 text-center">{cameraError}</p>
      )}

      <div className="flex gap-2">
        {!cameraActive ? (
          <Button onClick={startCamera} className="flex-1 bg-green-700 hover:bg-green-800 gap-2">
            <Camera className="h-4 w-4" /> {isTh ? "เปิดกล้อง" : "Open Camera"}
          </Button>
        ) : (
          <Button onClick={stopCamera} variant="outline" className="flex-1 gap-2">
            <CameraOff className="h-4 w-4" /> {isTh ? "ปิดกล้อง" : "Close Camera"}
          </Button>
        )}
      </div>

      <p className="text-xs text-muted-foreground text-center">
        {isTh
          ? "หรือกรอกรหัสยืนยันด้านบนแทนการสแกน"
          : "Or enter the verification code above instead of scanning"}
      </p>
    </div>
  );
}

// ─── Verification Certificate Badge ───
function VerificationCertificate({ result, isTh }: { result: any; isTh: boolean }) {
  const [copied, setCopied] = useState(false);
  const compliance = result.signature?.complianceLevel
    ? COMPLIANCE_LEVELS[result.signature.complianceLevel]
    : COMPLIANCE_LEVELS.type2_section26;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(result.signature?.verificationCode || "");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="border-2 border-green-200 rounded-xl overflow-hidden bg-gradient-to-b from-white to-green-50/30">
      {/* Certificate Header */}
      <div className="bg-gradient-to-r from-green-800 via-green-700 to-emerald-800 text-white px-6 py-4 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-2 left-4 w-24 h-24 border border-white/30 rounded-full" />
          <div className="absolute bottom-2 right-4 w-16 h-16 border border-white/30 rounded-full" />
        </div>
        <div className="relative">
          <div className="flex items-center justify-center gap-2 mb-1">
            <Shield className="h-5 w-5" />
            <span className="text-xs tracking-widest uppercase opacity-80">
              {isTh ? "ใบรับรองการตรวจสอบดิจิทัล" : "Digital Verification Certificate"}
            </span>
          </div>
          <h2 className="text-lg font-bold">
            {isTh ? "กรมป่าไม้ — ระบบบริการอัจฉริยะ" : "Royal Forest Department — Smart Service"}
          </h2>
        </div>
      </div>

      {/* Certificate Body */}
      <div className="p-6 space-y-5">
        {/* Status + Compliance */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle2 className="h-7 w-7 text-green-600" />
            </div>
            <div>
              <p className="font-bold text-green-800">
                {isTh ? "เอกสารถูกต้องและผ่านการยืนยัน" : "Document Verified and Authentic"}
              </p>
              <p className="text-xs text-green-600">
                {isTh ? "ลงนามดิจิทัลตาม พ.ร.บ. ธุรกรรมอิเล็กทรอนิกส์" : "Digitally signed under Electronic Transactions Act"}
              </p>
            </div>
          </div>
          {compliance && (
            <div className={`px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 ${compliance.color}`}>
              {compliance.icon}
              {isTh ? compliance.th : compliance.en}
            </div>
          )}
        </div>

        {/* Verification Code */}
        <div className="bg-gray-50 rounded-lg p-4 border border-dashed border-gray-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 mb-1">{isTh ? "รหัสยืนยัน" : "Verification Code"}</p>
              <p className="font-mono text-xl font-bold text-green-800 tracking-wider">
                {result.signature?.verificationCode}
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={handleCopyCode} className="gap-1.5">
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? (isTh ? "คัดลอกแล้ว" : "Copied") : (isTh ? "คัดลอก" : "Copy")}
            </Button>
          </div>
        </div>

        {/* Signer Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <User className="h-4 w-4 text-green-600" />
              {isTh ? "ผู้ลงนาม" : "Signer"}
            </h3>
            <div className="bg-white rounded-lg border p-3 space-y-1.5">
              <p className="font-medium">{result.signature?.signedByName}</p>
              {result.signature?.signedByPosition && (
                <p className="text-sm text-muted-foreground">{result.signature.signedByPosition}</p>
              )}
              {result.signature?.signedByRole && (
                <Badge variant="secondary" className="text-xs capitalize">{result.signature.signedByRole}</Badge>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <Calendar className="h-4 w-4 text-green-600" />
              {isTh ? "วันเวลาที่ลงนาม" : "Signed Date/Time"}
            </h3>
            <div className="bg-white rounded-lg border p-3 space-y-1.5">
              <p className="font-medium">
                {result.signature?.createdAt
                  ? new Date(result.signature.createdAt).toLocaleString(isTh ? "th-TH" : "en-US", {
                      year: "numeric", month: "long", day: "numeric",
                      hour: "2-digit", minute: "2-digit", second: "2-digit",
                    })
                  : "-"
                }
              </p>
              <p className="text-xs text-muted-foreground">
                {isTh ? "เวลาตามเซิร์ฟเวอร์ (UTC)" : "Server time (UTC)"}
              </p>
            </div>
          </div>
        </div>

        {/* Crypto Details */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
            <Fingerprint className="h-4 w-4 text-green-600" />
            {isTh ? "ข้อมูลการเข้ารหัส" : "Cryptographic Details"}
          </h3>
          <div className="bg-white rounded-lg border p-3 space-y-2 text-sm">
            {result.signature?.signatureHash && (
              <div>
                <span className="text-xs text-gray-500">SHA-256 Hash</span>
                <p className="font-mono text-xs text-gray-600 break-all mt-0.5">{result.signature.signatureHash}</p>
              </div>
            )}
            {result.signature?.algorithm && (
              <div>
                <span className="text-xs text-gray-500">{isTh ? "อัลกอริทึม" : "Algorithm"}</span>
                <p className="font-mono text-xs text-gray-600 mt-0.5">{result.signature.algorithm}</p>
              </div>
            )}
            {result.signature?.documentType && (
              <div>
                <span className="text-xs text-gray-500">{isTh ? "ประเภทเอกสาร" : "Document Type"}</span>
                <p className="text-xs text-gray-600 mt-0.5">
                  {result.signature.documentType === "verification_report"
                    ? (isTh ? "รายงานผลการตรวจสอบ" : "Verification Report")
                    : result.signature.documentType === "inspection_report"
                      ? (isTh ? "รายงานการตรวจสอบพื้นที่" : "Inspection Report")
                      : (isTh ? "ใบอนุญาต" : "Permit Certificate")
                  }
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Application Info */}
        {result.application && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <FileText className="h-4 w-4 text-green-600" />
              {isTh ? "ข้อมูลคำขอ" : "Application Information"}
            </h3>
            <div className="bg-white rounded-lg border p-3">
              <div className="grid grid-cols-2 gap-y-2 text-sm">
                <span className="text-gray-500">{isTh ? "เลขที่คำขอ" : "Application No."}</span>
                <span className="font-mono font-semibold">{result.application.applicationNumber}</span>
                <span className="text-gray-500">{isTh ? "ผู้ยื่นคำขอ" : "Applicant"}</span>
                <span>{result.application.applicantName}</span>
                <span className="text-gray-500">{isTh ? "สถานะ" : "Status"}</span>
                <span className="capitalize">{result.application.status?.replace(/_/g, " ")}</span>
                <span className="text-gray-500">{isTh ? "วันที่ยื่น" : "Submitted"}</span>
                <span>
                  {new Date(result.application.createdAt).toLocaleDateString(isTh ? "th-TH" : "en-US", {
                    year: "numeric", month: "long", day: "numeric",
                  })}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Compliance Info */}
        {compliance && (
          <div className="bg-blue-50/50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Award className="h-5 w-5 text-blue-600 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-medium text-blue-800">
                  {isTh ? "ระดับความสอดคล้องทางกฎหมาย" : "Legal Compliance Level"}
                </p>
                <p className="text-xs text-blue-600 mt-1">
                  {isTh ? compliance.desc.th : compliance.desc.en}
                  {" — "}
                  {isTh
                    ? "ตาม พ.ร.บ.ว่าด้วยธุรกรรมทางอิเล็กทรอนิกส์ พ.ศ. 2544"
                    : "Under the Electronic Transactions Act B.E. 2544"
                  }
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Certificate Footer */}
      <div className="bg-gray-50 border-t px-6 py-3 text-center">
        <p className="text-xs text-gray-400">
          {isTh
            ? "เอกสารนี้ได้รับการยืนยันโดยระบบบริการอัจฉริยะ กรมป่าไม้ — ตรวจสอบได้ที่ doforest.info/verify-document"
            : "Verified by Forest Smart Service Platform — Verify at doforest.info/verify-document"
          }
        </p>
      </div>
    </div>
  );
}

// ─── Main Page ───
export default function VerifyDocument() {
  const { language } = useI18n();
  const isTh = language === "th";
  const params = useParams<{ code?: string }>();
  const [manualCode, setManualCode] = useState(params.code || "");
  const [searchCode, setSearchCode] = useState(params.code || "");
  const [inputMethod, setInputMethod] = useState<"code" | "scan">("code");

  const { data: result, isLoading } = trpc.documentSignature.verify.useQuery(
    { code: searchCode },
    { enabled: !!searchCode && searchCode.length > 3 }
  );

  const handleSearch = () => {
    if (manualCode.trim()) {
      setSearchCode(manualCode.trim());
    }
  };

  const handleQrScan = (code: string) => {
    // Extract verification code from URL or use as-is
    const match = code.match(/verify-document\/([A-Za-z0-9_-]+)/);
    const verCode = match ? match[1] : code;
    setManualCode(verCode);
    setSearchCode(verCode);
    setInputMethod("code");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-800 to-emerald-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute -top-10 -right-10 w-64 h-64 border border-white/20 rounded-full" />
          <div className="absolute -bottom-10 -left-10 w-48 h-48 border border-white/20 rounded-full" />
        </div>
        <div className="max-w-3xl mx-auto px-4 py-8 text-center relative">
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center">
              <Shield className="h-7 w-7" />
            </div>
          </div>
          <h1 className="text-2xl font-bold mb-1">
            {isTh ? "ตรวจสอบลายเซ็นดิจิทัล" : "Digital Signature Verification"}
          </h1>
          <p className="text-green-200 text-sm">
            {isTh
              ? "ระบบตรวจสอบความถูกต้องของเอกสารและลายเซ็นดิจิทัล กรมป่าไม้"
              : "Royal Forest Department — Document & Digital Signature Verification"}
          </p>
          <div className="flex items-center justify-center gap-4 mt-4">
            <Badge className="bg-white/10 text-white/90 border-white/20 text-xs gap-1">
              <Lock className="h-3 w-3" /> {isTh ? "ปลอดภัย" : "Secure"}
            </Badge>
            <Badge className="bg-white/10 text-white/90 border-white/20 text-xs gap-1">
              <ShieldCheck className="h-3 w-3" /> {isTh ? "พ.ร.บ. ธุรกรรมอิเล็กทรอนิกส์" : "E-Transactions Act"}
            </Badge>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Input Methods */}
        <div className="bg-white rounded-xl shadow-lg border overflow-hidden mb-8">
          <Tabs value={inputMethod} onValueChange={(v) => setInputMethod(v as "code" | "scan")}>
            <TabsList className="w-full rounded-none border-b bg-gray-50/50 h-11">
              <TabsTrigger value="code" className="flex-1 gap-2 data-[state=active]:bg-white">
                <Hash className="h-4 w-4" /> {isTh ? "กรอกรหัส" : "Enter Code"}
              </TabsTrigger>
              <TabsTrigger value="scan" className="flex-1 gap-2 data-[state=active]:bg-white">
                <QrCode className="h-4 w-4" /> {isTh ? "สแกน QR Code" : "Scan QR Code"}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="code" className="p-6 mt-0">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {isTh ? "กรอกรหัสยืนยันเอกสาร (DS-XXXX หรือ RFD-XXXX)" : "Enter Document Verification Code (DS-XXXX or RFD-XXXX)"}
              </label>
              <div className="flex gap-2">
                <Input
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  placeholder="DS-XXXX... or RFD-XXXX-XXXX-XXXX"
                  className="font-mono text-lg tracking-wider"
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                />
                <Button
                  onClick={handleSearch}
                  className="bg-green-700 hover:bg-green-800 text-white px-6"
                  disabled={isLoading}
                >
                  {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4 mr-2" />}
                  {isTh ? "ตรวจสอบ" : "Verify"}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                {isTh
                  ? "รหัสยืนยันอยู่บนเอกสารที่ลงนามดิจิทัล หรือสแกนจาก QR Code"
                  : "The verification code is on the digitally signed document, or scan from the QR Code"}
              </p>
            </TabsContent>

            <TabsContent value="scan" className="p-6 mt-0">
              <QrScanner onScan={handleQrScan} isTh={isTh} />
            </TabsContent>
          </Tabs>
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="text-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-green-600 mx-auto mb-3" />
            <p className="text-gray-500">{isTh ? "กำลังตรวจสอบลายเซ็นดิจิทัล..." : "Verifying digital signature..."}</p>
          </div>
        )}

        {/* Valid Result - Certificate Style */}
        {result && !isLoading && result.valid && result.signature && (
          <VerificationCertificate result={result} isTh={isTh} />
        )}

        {/* Revoked */}
        {result && !isLoading && result.revoked && (
          <div className="bg-white rounded-xl shadow-lg border overflow-hidden">
            <div className="bg-gradient-to-r from-red-50 to-orange-50 border-b-2 border-red-200 p-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center">
                  <XCircle className="h-8 w-8 text-red-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-red-800">
                    {isTh ? "ลายเซ็นถูกเพิกถอน" : "Signature Revoked"}
                  </h2>
                  <p className="text-sm text-red-600 mt-0.5">
                    {isTh ? "ลายเซ็นดิจิทัลของเอกสารนี้ถูกเพิกถอนแล้ว" : "The digital signature of this document has been revoked"}
                  </p>
                </div>
              </div>
            </div>
            {result.signature && (
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-y-2 text-sm bg-gray-50 rounded-lg p-4">
                  <span className="text-gray-500">{isTh ? "รหัสยืนยัน" : "Code"}</span>
                  <span className="font-mono font-bold">{result.signature.verificationCode}</span>
                  <span className="text-gray-500">{isTh ? "ผู้ลงนาม" : "Signed by"}</span>
                  <span>{result.signature.signedByName}</span>
                </div>
                {result.signature.revokedReason && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <h3 className="text-sm font-semibold text-red-700 mb-1">
                      {isTh ? "เหตุผลการเพิกถอน" : "Revocation Reason"}
                    </h3>
                    <p className="text-sm text-red-600">{result.signature.revokedReason}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Not Found */}
        {result && !isLoading && !result.valid && !result.revoked && (
          <div className="bg-white rounded-xl shadow-lg border p-8 text-center">
            <AlertTriangle className="h-12 w-12 text-amber-400 mx-auto mb-3" />
            <h2 className="text-lg font-bold text-amber-800 mb-1">
              {isTh ? "ไม่พบเอกสาร" : "Document Not Found"}
            </h2>
            <p className="text-gray-600 text-sm">
              {isTh
                ? "ไม่พบรหัสยืนยันนี้ในระบบ กรุณาตรวจสอบรหัสอีกครั้ง"
                : "This verification code was not found. Please check the code and try again."}
            </p>
          </div>
        )}

        {/* Initial state */}
        {!result && !isLoading && !searchCode && (
          <div className="text-center py-12">
            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
              <Shield className="h-10 w-10 text-green-300" />
            </div>
            <h2 className="text-lg font-semibold text-gray-700 mb-2">
              {isTh ? "ตรวจสอบเอกสารของคุณ" : "Verify Your Document"}
            </h2>
            <p className="text-gray-500 text-sm max-w-md mx-auto">
              {isTh
                ? "กรอกรหัสยืนยันเอกสาร หรือสแกน QR Code จากเอกสารที่ต้องการตรวจสอบ เพื่อยืนยันว่าเอกสารเป็นของจริงและไม่ถูกแก้ไข"
                : "Enter the document verification code or scan the QR Code from the document to verify its authenticity and integrity"}
            </p>
            <div className="flex items-center justify-center gap-6 mt-6 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-green-500" /> {isTh ? "ฟรี ไม่มีค่าใช้จ่าย" : "Free of charge"}</span>
              <span className="flex items-center gap-1.5"><Lock className="h-3.5 w-3.5 text-green-500" /> {isTh ? "ปลอดภัย" : "Secure"}</span>
              <span className="flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-green-500" /> {isTh ? "เป็นทางการ" : "Official"}</span>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 text-center text-xs text-gray-400 space-y-1">
          <p>{isTh ? "ระบบบริการอัจฉริยะ กรมป่าไม้" : "Forest Smart Service Platform — Royal Forest Department"}</p>
          <p>
            {isTh
              ? "ลายเซ็นดิจิทัลตาม พ.ร.บ.ว่าด้วยธุรกรรมทางอิเล็กทรอนิกส์ พ.ศ. 2544 (แก้ไขเพิ่มเติม พ.ศ. 2562)"
              : "Digital signatures under the Electronic Transactions Act B.E. 2544 (Amended B.E. 2562)"}
          </p>
        </div>
      </div>
    </div>
  );
}
