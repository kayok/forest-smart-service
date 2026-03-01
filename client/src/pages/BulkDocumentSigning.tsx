import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import {
  FileSignature, CheckCircle2, XCircle, AlertTriangle, Shield, ShieldCheck,
  Loader2, FileText, Filter, Search, ChevronDown, ChevronUp
} from "lucide-react";

const SERVICE_LABELS: Record<string, { th: string; en: string }> = {
  section_4_1_bangkok: { th: "ม.4(1) กรุงเทพฯ", en: "S.4(1) Bangkok" },
  section_4_1_regional: { th: "ม.4(1) ภูมิภาค", en: "S.4(1) Regional" },
  section_13_1: { th: "ม.13/1", en: "S.13/1" },
  section_16: { th: "ม.16", en: "S.16" },
  section_17: { th: "ม.17", en: "S.17" },
  section_18: { th: "ม.18", en: "S.18" },
  section_20: { th: "ม.20", en: "S.20" },
};

const STATUS_LABELS: Record<string, { th: string; en: string; color: string }> = {
  approved: { th: "อนุมัติแล้ว", en: "Approved", color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" },
  permit_issued: { th: "ออกใบอนุญาตแล้ว", en: "Permit Issued", color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" },
  committee_approved: { th: "คณะกรรมการอนุมัติ", en: "Committee Approved", color: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400" },
};

export default function BulkDocumentSigning() {
  const { user } = useAuth();
  const { language } = useI18n();

  const t = language === "th";

  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [documentType, setDocumentType] = useState<"verification_report" | "inspection_report" | "permit_certificate">("permit_certificate");
  const [statusFilter, setStatusFilter] = useState<string>("approved");
  const [searchQuery, setSearchQuery] = useState("");
  const [showSignDialog, setShowSignDialog] = useState(false);
  const [signerPosition, setSignerPosition] = useState("");
  const [useDigitalKey, setUseDigitalKey] = useState(false);
  const [selectedKeyId, setSelectedKeyId] = useState<number | undefined>();
  const [passphrase, setPassphrase] = useState("");
  const [isSigning, setIsSigning] = useState(false);
  const [signingProgress, setSigningProgress] = useState(0);
  const [signingResults, setSigningResults] = useState<{ applicationId: number; success: boolean; verificationCode?: string; error?: string }[] | null>(null);
  const [showResults, setShowResults] = useState(false);

  // Fetch applications that can be signed
  const { data: applications, isLoading } = trpc.application.list.useQuery({
    status: statusFilter || undefined,
  });

  // Fetch user's signing keys
  const { data: signingKeys } = trpc.signingKeys.myKeys.useQuery();

  const bulkSign = trpc.documentSignature.bulkSign.useMutation();

  // Filter applications
  const filteredApps = useMemo(() => {
    if (!applications) return [];
    return applications.filter((app: any) => {
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matchNum = app.applicationNumber?.toLowerCase().includes(q);
        const matchName = app.applicantName?.toLowerCase().includes(q);
        if (!matchNum && !matchName) return false;
      }
      return true;
    });
  }, [applications, searchQuery]);

  const toggleSelect = (id: number) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredApps.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredApps.map((a: any) => a.id));
    }
  };

  const handleBulkSign = async () => {
    if (!user || selectedIds.length === 0) return;

    setIsSigning(true);
    setSigningProgress(10);

    try {
      const result = await bulkSign.mutateAsync({
        applicationIds: selectedIds,
        documentType,
        signerName: user.name || "Officer",
        signerPosition: signerPosition || undefined,
        baseUrl: window.location.origin,
        useDigitalKey,
        signingKeyId: useDigitalKey ? selectedKeyId : undefined,
        passphrase: useDigitalKey ? passphrase : undefined,
      });

      setSigningProgress(100);
      setSigningResults(result.results);
      setShowSignDialog(false);
      setShowResults(true);
      setSelectedIds([]);

      toast.success(
        t ? `เซ็นเอกสารสำเร็จ ${result.success} จาก ${result.total} ฉบับ` : `${result.success} of ${result.total} documents signed successfully`
      );
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setIsSigning(false);
      setPassphrase("");
    }
  };

  const activeKey = signingKeys?.find((k: any) => k.id === selectedKeyId);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <FileSignature className="h-7 w-7 text-primary" />
            {t ? "เซ็นเอกสารแบบกลุ่ม" : "Bulk Document Signing"}
          </h1>
          <p className="text-muted-foreground mt-1">
            {t ? "เซ็นเอกสารหลายฉบับพร้อมกันด้วยลายเซ็นดิจิทัล" : "Sign multiple documents at once with digital signature"}
          </p>
        </div>
        {selectedIds.length > 0 && (
          <Button onClick={() => setShowSignDialog(true)} className="gap-2" size="lg">
            <FileSignature className="h-5 w-5" />
            {t ? `เซ็น ${selectedIds.length} ฉบับ` : `Sign ${selectedIds.length} Documents`}
          </Button>
        )}
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={t ? "ค้นหาเลขที่คำขอ หรือชื่อผู้ยื่น..." : "Search application number or applicant..."}
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[200px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="approved">{t ? "อนุมัติแล้ว" : "Approved"}</SelectItem>
                <SelectItem value="committee_approved">{t ? "คณะกรรมการอนุมัติ" : "Committee Approved"}</SelectItem>
                <SelectItem value="permit_issued">{t ? "ออกใบอนุญาตแล้ว" : "Permit Issued"}</SelectItem>
              </SelectContent>
            </Select>
            <Select value={documentType} onValueChange={v => setDocumentType(v as any)}>
              <SelectTrigger className="w-[220px]">
                <FileText className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="permit_certificate">{t ? "ใบอนุญาต" : "Permit Certificate"}</SelectItem>
                <SelectItem value="verification_report">{t ? "รายงานตรวจสอบ" : "Verification Report"}</SelectItem>
                <SelectItem value="inspection_report">{t ? "รายงานตรวจพื้นที่" : "Inspection Report"}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Selection Info Bar */}
      {filteredApps.length > 0 && (
        <div className="flex items-center justify-between bg-muted/50 rounded-lg px-4 py-3">
          <div className="flex items-center gap-3">
            <Checkbox
              checked={selectedIds.length === filteredApps.length && filteredApps.length > 0}
              onCheckedChange={toggleSelectAll}
            />
            <span className="text-sm text-muted-foreground">
              {selectedIds.length > 0
                ? (t ? `เลือกแล้ว ${selectedIds.length} จาก ${filteredApps.length} รายการ` : `${selectedIds.length} of ${filteredApps.length} selected`)
                : (t ? `${filteredApps.length} รายการ` : `${filteredApps.length} items`)}
            </span>
          </div>
          {selectedIds.length > 0 && (
            <Button variant="ghost" size="sm" onClick={() => setSelectedIds([])}>
              {t ? "ล้างการเลือก" : "Clear Selection"}
            </Button>
          )}
        </div>
      )}

      {/* Application List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : filteredApps.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <FileText className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <p className="text-muted-foreground">
              {t ? "ไม่พบเอกสารที่รอเซ็น" : "No documents pending signature"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {filteredApps.map((app: any) => (
            <Card
              key={app.id}
              className={`cursor-pointer transition-all hover:shadow-md ${
                selectedIds.includes(app.id) ? "ring-2 ring-primary bg-primary/5" : ""
              }`}
              onClick={() => toggleSelect(app.id)}
            >
              <CardContent className="py-4">
                <div className="flex items-center gap-4">
                  <Checkbox
                    checked={selectedIds.includes(app.id)}
                    onCheckedChange={() => toggleSelect(app.id)}
                    onClick={e => e.stopPropagation()}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono font-medium text-sm">{app.applicationNumber}</span>
                      <Badge variant="outline" className="text-xs">
                        {t ? SERVICE_LABELS[app.serviceType]?.th : SERVICE_LABELS[app.serviceType]?.en || app.serviceType}
                      </Badge>
                      <Badge className={`text-xs ${STATUS_LABELS[app.status]?.color || "bg-gray-100 text-gray-800"}`}>
                        {t ? STATUS_LABELS[app.status]?.th : STATUS_LABELS[app.status]?.en || app.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1 truncate">
                      {app.applicantName} — {new Date(app.createdAt).toLocaleDateString(t ? "th-TH" : "en-US")}
                    </p>
                  </div>
                  <div className="hidden sm:block text-right text-xs text-muted-foreground">
                    {app.province || (t ? "กรุงเทพฯ" : "Bangkok")}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Sign Dialog */}
      <Dialog open={showSignDialog} onOpenChange={setShowSignDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileSignature className="h-5 w-5 text-primary" />
              {t ? "ยืนยันการเซ็นเอกสารแบบกลุ่ม" : "Confirm Bulk Signing"}
            </DialogTitle>
            <DialogDescription>
              {t
                ? `กำลังจะเซ็น ${selectedIds.length} เอกสาร ประเภท "${documentType === "permit_certificate" ? "ใบอนุญาต" : documentType === "verification_report" ? "รายงานตรวจสอบ" : "รายงานตรวจพื้นที่"}"`
                : `About to sign ${selectedIds.length} documents of type "${documentType.replace(/_/g, " ")}"`}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Signer info */}
            <div className="space-y-2">
              <Label>{t ? "ตำแหน่งผู้เซ็น" : "Signer Position"}</Label>
              <Input
                value={signerPosition}
                onChange={e => setSignerPosition(e.target.value)}
                placeholder={t ? "เช่น อธิบดีกรมป่าไม้" : "e.g. Director-General"}
              />
            </div>

            {/* Digital Key Toggle */}
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <Checkbox
                checked={useDigitalKey}
                onCheckedChange={v => setUseDigitalKey(!!v)}
              />
              <div>
                <p className="text-sm font-medium flex items-center gap-1">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  {t ? "ใช้ลายเซ็นดิจิทัล (Digital Key)" : "Use Digital Signature Key"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {t ? "เซ็นด้วย Cryptographic Key สำหรับความน่าเชื่อถือสูง" : "Sign with cryptographic key for higher compliance"}
                </p>
              </div>
            </div>

            {useDigitalKey && (
              <>
                <div className="space-y-2">
                  <Label>{t ? "เลือก Signing Key" : "Select Signing Key"}</Label>
                  <Select
                    value={selectedKeyId?.toString() || ""}
                    onValueChange={v => setSelectedKeyId(parseInt(v))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t ? "เลือก key..." : "Select key..."} />
                    </SelectTrigger>
                    <SelectContent>
                      {signingKeys?.filter((k: any) => k.status === "active").map((k: any) => (
                        <SelectItem key={k.id} value={k.id.toString()}>
                          {k.keyAlias} ({k.keyAlgorithm})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {activeKey && (
                  <div className="p-3 rounded-lg bg-primary/5 border border-primary/20 text-sm">
                    <div className="flex items-center gap-2 mb-1">
                      <Shield className="h-4 w-4 text-primary" />
                      <span className="font-medium">{activeKey.keyAlias}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {t ? "ประเภท" : "Type"}: {activeKey.keyAlgorithm} |{" "}
                      {t ? "หมดอายุ" : "Expires"}: {activeKey.certificateExpiry ? new Date(activeKey.certificateExpiry).toLocaleDateString() : "N/A"}
                    </p>
                  </div>
                )}

                <div className="space-y-2">
                  <Label>{t ? "รหัสผ่าน (Passphrase)" : "Passphrase"}</Label>
                  <Input
                    type="password"
                    value={passphrase}
                    onChange={e => setPassphrase(e.target.value)}
                    placeholder={t ? "ใส่รหัสผ่านสำหรับ signing key" : "Enter signing key passphrase"}
                  />
                </div>
              </>
            )}

            {/* Warning */}
            <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
              <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-sm text-amber-800 dark:text-amber-300">
                <p className="font-medium">{t ? "คำเตือน" : "Warning"}</p>
                <p className="text-xs mt-1">
                  {t
                    ? "การเซ็นเอกสารแบบกลุ่มจะไม่สามารถยกเลิกได้ง่าย กรุณาตรวจสอบรายการให้ถูกต้องก่อนดำเนินการ"
                    : "Bulk signing cannot be easily undone. Please verify the selected documents before proceeding."}
                </p>
              </div>
            </div>

            {/* Progress */}
            {isSigning && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span>{t ? "กำลังเซ็นเอกสาร..." : "Signing documents..."}</span>
                  <span>{signingProgress}%</span>
                </div>
                <Progress value={signingProgress} />
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSignDialog(false)} disabled={isSigning}>
              {t ? "ยกเลิก" : "Cancel"}
            </Button>
            <Button
              onClick={handleBulkSign}
              disabled={isSigning || (useDigitalKey && (!selectedKeyId || !passphrase))}
              className="gap-2"
            >
              {isSigning ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <FileSignature className="h-4 w-4" />
              )}
              {isSigning
                ? (t ? "กำลังเซ็น..." : "Signing...")
                : (t ? `เซ็น ${selectedIds.length} ฉบับ` : `Sign ${selectedIds.length} Documents`)}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Results Dialog */}
      <Dialog open={showResults} onOpenChange={setShowResults}>
        <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
              {t ? "ผลการเซ็นเอกสาร" : "Signing Results"}
            </DialogTitle>
          </DialogHeader>

          {signingResults && (
            <div className="space-y-4">
              {/* Summary */}
              <div className="grid grid-cols-3 gap-3">
                <div className="text-center p-3 rounded-lg bg-muted/50">
                  <p className="text-2xl font-bold">{signingResults.length}</p>
                  <p className="text-xs text-muted-foreground">{t ? "ทั้งหมด" : "Total"}</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-green-50 dark:bg-green-900/20">
                  <p className="text-2xl font-bold text-green-600">{signingResults.filter(r => r.success).length}</p>
                  <p className="text-xs text-green-600">{t ? "สำเร็จ" : "Success"}</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-red-50 dark:bg-red-900/20">
                  <p className="text-2xl font-bold text-red-600">{signingResults.filter(r => !r.success).length}</p>
                  <p className="text-xs text-red-600">{t ? "ล้มเหลว" : "Failed"}</p>
                </div>
              </div>

              {/* Detail list */}
              <div className="space-y-2 max-h-[40vh] overflow-y-auto">
                {signingResults.map((r, i) => (
                  <div
                    key={i}
                    className={`flex items-center justify-between p-3 rounded-lg border ${
                      r.success
                        ? "border-green-200 bg-green-50/50 dark:border-green-800 dark:bg-green-900/10"
                        : "border-red-200 bg-red-50/50 dark:border-red-800 dark:bg-red-900/10"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {r.success ? (
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-600" />
                      )}
                      <span className="text-sm font-mono">#{r.applicationId}</span>
                    </div>
                    <div className="text-right">
                      {r.success ? (
                        <span className="text-xs font-mono text-green-700 dark:text-green-400">{r.verificationCode}</span>
                      ) : (
                        <span className="text-xs text-red-600">{r.error}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <DialogFooter>
            <Button onClick={() => setShowResults(false)}>
              {t ? "ปิด" : "Close"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
