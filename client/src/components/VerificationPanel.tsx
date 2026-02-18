import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, ShieldX, ShieldAlert, Loader2, CheckCircle2, XCircle, Clock, Building2, Scale, Gavel } from "lucide-react";
import { toast } from "sonner";

type VerificationResult = {
  thaID?: { verified: boolean; message: string };
  dbd?: { verified: boolean; message: string } | null;
  court?: { verified: boolean; hasCriminalRecord: boolean; hasForestryOffense: boolean; message: string };
  legalExecution?: { verified: boolean; hasDebt: boolean; message: string };
  overallPassed?: boolean;
  verifiedAt?: string;
};

interface VerificationPanelProps {
  applicationId: number;
  citizenId?: string;
  fullName?: string;
  taxId?: string;
  companyName?: string;
  existingResult?: VerificationResult | null;
  isOfficer?: boolean;
}

export default function VerificationPanel({
  applicationId, citizenId, fullName, taxId, companyName, existingResult, isOfficer = false,
}: VerificationPanelProps) {
  const { t, language } = useI18n();
  const [result, setResult] = useState<VerificationResult | null>(existingResult || null);
  const [verifying, setVerifying] = useState(false);

  const verifyAll = trpc.verification.verifyAll.useMutation({
    onSuccess: (data) => {
      setResult(data);
      setVerifying(false);
      toast.success(language === "th" ? "ตรวจสอบคุณสมบัติเสร็จสิ้น" : "Qualification verification completed");
    },
    onError: () => {
      setVerifying(false);
      toast.error(language === "th" ? "เกิดข้อผิดพลาด" : "Verification failed");
    },
  });

  const handleVerifyAll = () => {
    if (!citizenId || !fullName) {
      toast.error(language === "th" ? "กรุณาระบุเลขประจำตัวประชาชนและชื่อ" : "Please provide citizen ID and name");
      return;
    }
    setVerifying(true);
    verifyAll.mutate({ applicationId, citizenId, fullName, taxId, companyName });
  };

  const checks = [
    {
      key: "thaID",
      icon: ShieldCheck,
      label: t("verify.thaId"),
      desc: language === "th" ? "ยืนยันตัวตนผ่านระบบ ThaID" : "Identity verification via ThaID",
      result: result?.thaID,
    },
    {
      key: "dbd",
      icon: Building2,
      label: t("verify.dbd"),
      desc: language === "th" ? "ตรวจสอบข้อมูลนิติบุคคลจากกรมพัฒนาธุรกิจการค้า" : "Company verification via DBD",
      result: result?.dbd,
      optional: true,
    },
    {
      key: "court",
      icon: Scale,
      label: t("verify.court"),
      desc: language === "th" ? "ตรวจสอบประวัติคดีจากศาลยุติธรรม" : "Criminal record check via Court of Justice",
      result: result?.court,
    },
    {
      key: "legal",
      icon: Gavel,
      label: t("verify.legal"),
      desc: language === "th" ? "ตรวจสอบข้อมูลบังคับคดีจากกรมบังคับคดี" : "Legal execution check via LED",
      result: result?.legalExecution,
    },
  ];

  return (
    <Card className="border-blue-200 bg-blue-50/30">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-blue-600" />
            {t("verify.title")}
          </CardTitle>
          {result?.overallPassed !== undefined && (
            <Badge variant={result.overallPassed ? "default" : "destructive"} className={result.overallPassed ? "bg-green-600" : ""}>
              {result.overallPassed
                ? (language === "th" ? "ผ่านทั้งหมด" : "All Passed")
                : (language === "th" ? "ไม่ผ่าน" : "Failed")}
            </Badge>
          )}
        </div>
        <p className="text-xs text-gray-500">{t("verify.description")}</p>
      </CardHeader>
      <CardContent className="space-y-3">
        {checks.map((check) => {
          const checkResult = check.result;
          const isPending = !checkResult && !check.optional;
          const isSkipped = !checkResult && check.optional;

          return (
            <div key={check.key} className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-100">
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                checkResult?.verified ? "bg-green-100" : checkResult && !checkResult.verified ? "bg-red-100" : "bg-gray-100"
              }`}>
                <check.icon className={`h-4.5 w-4.5 ${
                  checkResult?.verified ? "text-green-600" : checkResult && !checkResult.verified ? "text-red-600" : "text-gray-400"
                }`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-900">{check.label}</span>
                  {checkResult?.verified && <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />}
                  {checkResult && !checkResult.verified && <XCircle className="h-3.5 w-3.5 text-red-600" />}
                  {isPending && !result && <Clock className="h-3.5 w-3.5 text-gray-400" />}
                </div>
                <p className="text-xs text-gray-500 truncate">
                  {checkResult ? checkResult.message : check.desc}
                </p>
              </div>
              <div>
                {checkResult?.verified && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-medium">{t("verify.status.pass")}</span>
                )}
                {checkResult && !checkResult.verified && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-medium">{t("verify.status.fail")}</span>
                )}
                {isSkipped && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 font-medium">N/A</span>
                )}
                {isPending && !result && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-medium">{t("verify.status.pending")}</span>
                )}
              </div>
            </div>
          );
        })}

        {result?.verifiedAt && (
          <p className="text-xs text-gray-400 text-right">
            {language === "th" ? "ตรวจสอบเมื่อ" : "Verified at"}: {new Date(result.verifiedAt).toLocaleString(language === "th" ? "th-TH" : "en-US")}
          </p>
        )}

        {isOfficer && (
          <Button
            onClick={handleVerifyAll}
            disabled={verifying || !citizenId}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
          >
            {verifying ? (
              <><Loader2 className="h-4 w-4 animate-spin mr-2" /> {language === "th" ? "กำลังตรวจสอบ..." : "Verifying..."}</>
            ) : (
              <><ShieldCheck className="h-4 w-4 mr-2" /> {t("verify.runAll")}</>
            )}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
