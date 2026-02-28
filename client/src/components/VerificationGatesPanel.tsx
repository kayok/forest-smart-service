import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  Shield, CheckCircle2, XCircle, Clock, AlertTriangle, Loader2,
  Fingerprint, Building2, Scale, MapPin, TreePine, Eye, RefreshCw,
  ShieldCheck, ShieldX, ShieldAlert, Ban, PlayCircle,
} from "lucide-react";

const GATE_LABELS: Record<string, { th: string; en: string; icon: React.ReactNode }> = {
  external_verification: { th: "ตรวจสอบคุณสมบัติจากหน่วยงานภายนอก", en: "External Agency Verification", icon: <Shield className="h-4 w-4" /> },
  field_inspection: { th: "ตรวจสอบพื้นที่", en: "Field Inspection", icon: <TreePine className="h-4 w-4" /> },
  governor_approval: { th: "ผู้ว่าราชการจังหวัดอนุมัติ", en: "Governor Approval", icon: <ShieldCheck className="h-4 w-4" /> },
  committee_approval: { th: "คณะกรรมการอนุมัติ", en: "Committee Approval", icon: <ShieldCheck className="h-4 w-4" /> },
};

const GATE_STATUS: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  pending: { label: "รอดำเนินการ", color: "bg-gray-100 text-gray-700", icon: <Clock className="h-3.5 w-3.5" /> },
  in_progress: { label: "กำลังดำเนินการ", color: "bg-blue-100 text-blue-700", icon: <Loader2 className="h-3.5 w-3.5 animate-spin" /> },
  passed: { label: "ผ่าน", color: "bg-emerald-100 text-emerald-700", icon: <CheckCircle2 className="h-3.5 w-3.5" /> },
  failed: { label: "ไม่ผ่าน", color: "bg-red-100 text-red-700", icon: <XCircle className="h-3.5 w-3.5" /> },
  waived: { label: "ยกเว้น", color: "bg-amber-100 text-amber-700", icon: <Ban className="h-3.5 w-3.5" /> },
  not_required: { label: "ไม่จำเป็น", color: "bg-gray-100 text-gray-500", icon: <Ban className="h-3.5 w-3.5" /> },
};

const AGENCY_ICONS: Record<string, React.ReactNode> = {
  thaid: <Fingerprint className="h-4 w-4" />,
  dbd: <Building2 className="h-4 w-4" />,
  court: <Scale className="h-4 w-4" />,
  led: <MapPin className="h-4 w-4" />,
};

const AGENCY_LABELS: Record<string, string> = {
  thaid: "ThaID ยืนยันตัวตน",
  dbd: "กรมพัฒนาธุรกิจการค้า",
  court: "ศาลยุติธรรม",
  led: "กรมบังคับคดี",
};

interface Props {
  applicationId: number;
  applicantType?: string;
  serviceType?: string;
  citizenId?: string;
  fullName?: string;
  isOfficer?: boolean;
  isAdmin?: boolean;
}

export default function VerificationGatesPanel({
  applicationId, applicantType, serviceType, citizenId, fullName,
  isOfficer, isAdmin,
}: Props) {
  const { language } = useI18n();
  const isTh = language === "th";
  const [waiveDialog, setWaiveDialog] = useState<{ gateType: string } | null>(null);
  const [waiveReason, setWaiveReason] = useState("");

  // Queries
  const { data: gates, refetch: refetchGates } = trpc.verificationGate.byApplication.useQuery({ applicationId });
  const { data: extVerifications, refetch: refetchExt } = trpc.externalVerification.byApplication.useQuery({ applicationId });
  const { data: canProgress } = trpc.verificationGate.canProgress.useQuery({ applicationId });

  // Mutations
  const initGatesMut = trpc.verificationGate.initialize.useMutation({
    onSuccess: () => { refetchGates(); toast.success("เริ่มต้น Verification Gates สำเร็จ"); },
    onError: (e) => toast.error(e.message),
  });
  const initExtMut = trpc.externalVerification.initialize.useMutation({
    onSuccess: () => { refetchExt(); toast.success("เริ่มต้นการตรวจสอบหน่วยงานภายนอกสำเร็จ"); },
    onError: (e) => toast.error(e.message),
  });
  const runAgencyMut = trpc.externalVerification.runAgencyCheck.useMutation({
    onSuccess: (data) => {
      refetchExt(); refetchGates();
      if (data.verified) toast.success(data.message || "ตรวจสอบผ่าน");
      else toast.error(data.message || "ตรวจสอบไม่ผ่าน");
    },
    onError: (e) => toast.error(e.message),
  });
  const runAllMut = trpc.externalVerification.runAll.useMutation({
    onSuccess: (data) => {
      refetchExt(); refetchGates();
      if (data.allPassed) toast.success("ตรวจสอบทุกหน่วยงานผ่านแล้ว");
      else toast.info(`ผ่าน ${data.stats.passed}/${data.stats.total} หน่วยงาน`);
    },
    onError: (e) => toast.error(e.message),
  });
  const waiveMut = trpc.verificationGate.waive.useMutation({
    onSuccess: () => {
      refetchGates(); setWaiveDialog(null); setWaiveReason("");
      toast.success("ยกเว้น Gate สำเร็จ");
    },
    onError: (e) => toast.error(e.message),
  });

  const handleInitialize = () => {
    if (!serviceType || !applicantType) {
      toast.error("ไม่พบข้อมูลประเภทบริการหรือประเภทผู้ยื่น");
      return;
    }
    initGatesMut.mutate({ applicationId, serviceType, applicantType });
    initExtMut.mutate({ applicationId, applicantType });
  };

  const handleRunAll = () => {
    if (!citizenId || !fullName) {
      toast.error("ไม่พบเลขบัตรประชาชนหรือชื่อผู้ยื่น");
      return;
    }
    runAllMut.mutate({ applicationId, citizenId, fullName });
  };

  const handleRunSingle = (agencyCode: string) => {
    const requestData: Record<string, string> = {};
    if (agencyCode === "thaid") {
      requestData.citizenId = citizenId || "";
      requestData.fullName = fullName || "";
    }
    runAgencyMut.mutate({ applicationId, agencyCode, requestData });
  };

  const noGates = !gates || gates.length === 0;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Shield className="h-5 w-5 text-emerald-600" />
            Verification Gates
          </CardTitle>
          {canProgress && (
            <Badge className={canProgress.canProgress ? "bg-emerald-600" : "bg-amber-500"}>
              {canProgress.canProgress ? "พร้อมอนุมัติ" : `ติดค้าง ${canProgress.blockers.length} รายการ`}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Initialize button */}
        {noGates && isOfficer && (
          <div className="text-center py-4">
            <p className="text-sm text-muted-foreground mb-3">ยังไม่ได้เริ่มต้นระบบตรวจสอบ</p>
            <Button onClick={handleInitialize} disabled={initGatesMut.isPending} className="gap-2">
              <PlayCircle className="h-4 w-4" />
              {initGatesMut.isPending ? "กำลังเริ่มต้น..." : "เริ่มต้น Verification Gates"}
            </Button>
          </div>
        )}

        {/* Gates overview */}
        {gates && gates.length > 0 && (
          <div className="space-y-2">
            {gates.map((gate: any) => {
              const info = GATE_LABELS[gate.gateType] || { th: gate.gateType, en: gate.gateType, icon: <Shield className="h-4 w-4" /> };
              const status = GATE_STATUS[gate.status] || GATE_STATUS.pending;

              return (
                <div key={gate.id} className="flex items-center justify-between p-3 rounded-lg border bg-card">
                  <div className="flex items-center gap-3">
                    <div className={`p-1.5 rounded-md ${
                      gate.status === "passed" || gate.status === "waived" ? "bg-emerald-100 text-emerald-600" :
                      gate.status === "failed" ? "bg-red-100 text-red-600" :
                      "bg-gray-100 text-gray-500"
                    }`}>
                      {info.icon}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{isTh ? info.th : info.en}</p>
                      {gate.status === "waived" && gate.waivedByName && (
                        <p className="text-xs text-muted-foreground">ยกเว้นโดย: {gate.waivedByName}</p>
                      )}
                      {gate.notes && (
                        <p className="text-xs text-muted-foreground">{gate.notes}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={`${status.color} gap-1`}>
                      {status.icon} {status.label}
                    </Badge>
                    {isAdmin && gate.status !== "passed" && gate.status !== "waived" && (
                      <Button
                        variant="ghost" size="sm"
                        onClick={() => setWaiveDialog({ gateType: gate.gateType })}
                        className="text-xs"
                      >
                        ยกเว้น
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* External Verifications Detail */}
        {extVerifications && extVerifications.length > 0 && (
          <div className="space-y-2 pt-2 border-t">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-medium flex items-center gap-2">
                <Eye className="h-4 w-4" />
                ผลตรวจสอบหน่วยงานภายนอก
              </h4>
              {isOfficer && (
                <Button
                  variant="outline" size="sm"
                  onClick={handleRunAll}
                  disabled={runAllMut.isPending}
                  className="gap-1 text-xs"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${runAllMut.isPending ? "animate-spin" : ""}`} />
                  ตรวจสอบทั้งหมด
                </Button>
              )}
            </div>

            {extVerifications.map((v: any) => {
              const agencyIcon = AGENCY_ICONS[v.agencyCode] || <Shield className="h-4 w-4" />;
              const agencyLabel = AGENCY_LABELS[v.agencyCode] || v.agencyName;
              const status = GATE_STATUS[v.status] || GATE_STATUS.pending;

              return (
                <div key={v.id} className="flex items-center justify-between p-2.5 rounded-lg border bg-muted/30">
                  <div className="flex items-center gap-2.5">
                    <div className={`p-1 rounded ${
                      v.status === "passed" ? "bg-emerald-100 text-emerald-600" :
                      v.status === "failed" || v.status === "error" ? "bg-red-100 text-red-600" :
                      "bg-gray-100 text-gray-500"
                    }`}>
                      {agencyIcon}
                    </div>
                    <div>
                      <p className="text-sm">{agencyLabel}</p>
                      {v.notes && <p className="text-xs text-muted-foreground">{v.notes}</p>}
                      {v.errorMessage && <p className="text-xs text-red-500">{v.errorMessage}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className={`text-xs gap-1 ${
                      v.status === "passed" ? "text-emerald-600 border-emerald-300" :
                      v.status === "failed" || v.status === "error" ? "text-red-600 border-red-300" :
                      ""
                    }`}>
                      {status.icon} {status.label}
                    </Badge>
                    {isOfficer && v.status !== "passed" && (
                      <Button
                        variant="ghost" size="sm"
                        onClick={() => handleRunSingle(v.agencyCode)}
                        disabled={runAgencyMut.isPending}
                        className="h-7 px-2 text-xs"
                      >
                        <RefreshCw className={`h-3 w-3 mr-1 ${runAgencyMut.isPending ? "animate-spin" : ""}`} />
                        ตรวจสอบ
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Blockers warning */}
        {canProgress && !canProgress.canProgress && canProgress.blockers.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm">
            <div className="flex items-start gap-2 text-amber-800">
              <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
              <div>
                <p className="font-medium">ไม่สามารถอนุมัติคำขอได้</p>
                <ul className="mt-1 space-y-0.5 text-xs">
                  {canProgress.blockers.map((b: string, i: number) => (
                    <li key={i}>• {b}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </CardContent>

      {/* Waive Dialog */}
      <Dialog open={!!waiveDialog} onOpenChange={() => setWaiveDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>ยกเว้น Verification Gate</DialogTitle>
            <DialogDescription>
              กรุณาระบุเหตุผลในการยกเว้น Gate นี้ การยกเว้นจะถูกบันทึกใน Audit Log
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={waiveReason}
            onChange={e => setWaiveReason(e.target.value)}
            placeholder="เหตุผลในการยกเว้น..."
            rows={3}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setWaiveDialog(null)}>ยกเลิก</Button>
            <Button
              onClick={() => {
                if (!waiveDialog || !waiveReason.trim()) {
                  toast.error("กรุณาระบุเหตุผล");
                  return;
                }
                waiveMut.mutate({
                  applicationId,
                  gateType: waiveDialog.gateType,
                  reason: waiveReason,
                });
              }}
              disabled={waiveMut.isPending}
            >
              {waiveMut.isPending ? "กำลังบันทึก..." : "ยืนยันยกเว้น"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
