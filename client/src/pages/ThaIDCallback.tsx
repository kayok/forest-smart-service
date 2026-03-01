import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle2, XCircle, ShieldCheck, ArrowLeft } from "lucide-react";

/**
 * ThaID OAuth Callback Page
 * Handles the redirect from ThaID (DOPA) after user authenticates.
 * Extracts authorization code from URL params, exchanges it via backend,
 * and shows verification result.
 */
export default function ThaIDCallback() {
  const { t, language } = useI18n();
  const isTh = language === "th";
  const [, setLocation] = useLocation();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [errorMsg, setErrorMsg] = useState("");
  const [verifiedData, setVerifiedData] = useState<any>(null);

  const verifyMutation = trpc.thaid.verifyCallback.useMutation({
    onSuccess: (data) => {
      setVerifiedData(data);
      setStatus("success");
    },
    onError: (err) => {
      setErrorMsg(err.message || (isTh ? "การยืนยันตัวตนล้มเหลว" : "Identity verification failed"));
      setStatus("error");
    },
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    const state = params.get("state");
    const error = params.get("error");

    if (error) {
      setErrorMsg(isTh ? `ThaID ปฏิเสธการยืนยัน: ${error}` : `ThaID denied: ${error}`);
      setStatus("error");
      return;
    }

    if (!code) {
      setErrorMsg(isTh ? "ไม่พบรหัสอนุญาตจาก ThaID" : "No authorization code from ThaID");
      setStatus("error");
      return;
    }

    // Exchange code for identity verification
    verifyMutation.mutate({
      code,
      state: state || undefined,
      redirectUri: `${window.location.origin}/thaid/callback`,
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-xl">
        <CardContent className="p-8 text-center space-y-6">
          {/* Header */}
          <div className="flex justify-center">
            <div className={`w-20 h-20 rounded-full flex items-center justify-center ${
              status === "loading" ? "bg-blue-100" :
              status === "success" ? "bg-green-100" : "bg-red-100"
            }`}>
              {status === "loading" && <Loader2 className="h-10 w-10 text-blue-600 animate-spin" />}
              {status === "success" && <CheckCircle2 className="h-10 w-10 text-green-600" />}
              {status === "error" && <XCircle className="h-10 w-10 text-red-600" />}
            </div>
          </div>

          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {status === "loading" && (isTh ? "กำลังยืนยันตัวตน..." : "Verifying Identity...")}
              {status === "success" && (isTh ? "ยืนยันตัวตนสำเร็จ" : "Identity Verified")}
              {status === "error" && (isTh ? "การยืนยันล้มเหลว" : "Verification Failed")}
            </h2>
            <p className="text-sm text-muted-foreground mt-2">
              {status === "loading" && (isTh ? "กำลังเชื่อมต่อกับ ThaID (กรมการปกครอง)" : "Connecting to ThaID (DOPA)")}
              {status === "success" && (isTh ? "ข้อมูลตัวตนของท่านได้รับการยืนยันแล้ว" : "Your identity has been verified successfully")}
              {status === "error" && errorMsg}
            </p>
          </div>

          {/* Verified Data */}
          {status === "success" && verifiedData && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-left space-y-3">
              <div className="flex items-center gap-2 text-green-700 font-semibold">
                <ShieldCheck className="h-5 w-5" />
                {isTh ? "ข้อมูลที่ยืนยัน" : "Verified Information"}
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <span className="text-muted-foreground">{isTh ? "ชื่อ-นามสกุล:" : "Full Name:"}</span>
                <span className="font-medium">{verifiedData.name || "-"}</span>
                <span className="text-muted-foreground">{isTh ? "เลขบัตรประชาชน:" : "Citizen ID:"}</span>
                <span className="font-medium">{verifiedData.citizenId ? `${verifiedData.citizenId.slice(0, 4)}****${verifiedData.citizenId.slice(-4)}` : "-"}</span>
                <span className="text-muted-foreground">{isTh ? "วันเกิด:" : "Date of Birth:"}</span>
                <span className="font-medium">{verifiedData.dateOfBirth || "-"}</span>
              </div>
              {verifiedData.applicationId && (
                <p className="text-xs text-green-600 mt-2">
                  {isTh ? `เชื่อมโยงกับคำขอหมายเลข: ${verifiedData.applicationNumber || verifiedData.applicationId}` : `Linked to application: ${verifiedData.applicationNumber || verifiedData.applicationId}`}
                </p>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col gap-2">
            {status === "success" && (
              <Button
                className="w-full bg-green-700 hover:bg-green-800"
                onClick={() => {
                  const returnPath = new URLSearchParams(window.location.search).get("returnPath");
                  setLocation(returnPath || "/applications");
                }}
              >
                {isTh ? "กลับไปหน้าคำขอ" : "Back to Applications"}
              </Button>
            )}
            {status === "error" && (
              <>
                <Button
                  className="w-full"
                  variant="outline"
                  onClick={() => setLocation("/applications")}
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  {isTh ? "กลับหน้าคำขอ" : "Back to Applications"}
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
