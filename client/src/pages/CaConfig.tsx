import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  KeyRound, Plus, Trash2, Shield, ShieldCheck, Globe, Server,
  CheckCircle2, XCircle, AlertTriangle, Loader2, RefreshCw, Star,
  FileKey, Lock, Eye, EyeOff, Users, Clock, ChevronDown, ChevronUp,
  Fingerprint, Award, Settings, Download, Upload,
} from "lucide-react";

// ─── Provider Type Definitions ───
const PROVIDER_TYPES = [
  { value: "self_signed", label: "Self-Signed (Internal PKI)", labelTh: "Self-Signed (PKI ภายใน)", icon: <Lock className="h-4 w-4" />, compliance: "type2_section26", desc: "สร้าง Key ภายในระบบ สอดคล้อง มาตรา 26", descEn: "Internal key generation, compliant with Section 26" },
  { value: "thai_digital_id", label: "Thai Digital ID", labelTh: "Thai Digital ID", icon: <Fingerprint className="h-4 w-4" />, compliance: "type3_section26_28", desc: "CA ที่ได้รับอนุญาตจาก ETDA สอดคล้อง มาตรา 26+28", descEn: "ETDA-licensed CA, compliant with Section 26+28" },
  { value: "inet_ca", label: "Internet Thailand (INET)", labelTh: "Internet Thailand (INET)", icon: <Globe className="h-4 w-4" />, compliance: "type3_section26_28", desc: "CA ที่ได้รับอนุญาตจาก ETDA สอดคล้อง มาตรา 26+28", descEn: "ETDA-licensed CA, compliant with Section 26+28" },
  { value: "nrca", label: "NRCA Thailand", labelTh: "NRCA Thailand (ราก CA แห่งชาติ)", icon: <Award className="h-4 w-4" />, compliance: "type3_section26_28", desc: "National Root CA of Thailand", descEn: "National Root CA of Thailand" },
  { value: "custom_ca", label: "Custom CA", labelTh: "CA ภายนอก (กำหนดเอง)", icon: <Server className="h-4 w-4" />, compliance: "type2_section26", desc: "เชื่อมต่อ CA ภายนอกอื่นๆ", descEn: "Connect to other external CAs" },
];

const COMPLIANCE_LABELS: Record<string, { th: string; en: string; color: string }> = {
  type2_section26: { th: "Type 2 (มาตรา 26)", en: "Type 2 (Section 26)", color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300" },
  type3_section26_28: { th: "Type 3 (มาตรา 26+28)", en: "Type 3 (Section 26+28)", color: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300" },
};

export default function CaConfig() {
  const { language: lang } = useI18n();
  const [activeTab, setActiveTab] = useState("providers");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingCa, setEditingCa] = useState<any>(null);
  const [showApiKey, setShowApiKey] = useState<Record<number, boolean>>({});
  const [expandedCards, setExpandedCards] = useState<Record<number, boolean>>({});

  // Queries
  const caListQ = trpc.caConfig.list.useQuery();
  const keyRequestsQ = trpc.keyRequests.list.useQuery();
  const keyRequestStatsQ = trpc.keyRequests.stats.useQuery();
  const allKeysQ = trpc.signingKeys.listAll.useQuery();
  const utils = trpc.useUtils();

  // Mutations
  const createCa = trpc.caConfig.create.useMutation({ onSuccess: () => { utils.caConfig.list.invalidate(); toast.success(lang === "th" ? "สร้าง CA สำเร็จ" : "CA created"); setShowCreateDialog(false); } });
  const updateCa = trpc.caConfig.update.useMutation({ onSuccess: () => { utils.caConfig.list.invalidate(); toast.success(lang === "th" ? "อัปเดตสำเร็จ" : "Updated"); setEditingCa(null); } });
  const deleteCa = trpc.caConfig.delete.useMutation({ onSuccess: () => { utils.caConfig.list.invalidate(); toast.success(lang === "th" ? "ลบสำเร็จ" : "Deleted"); } });
  const setPrimary = trpc.caConfig.setPrimary.useMutation({ onSuccess: () => { utils.caConfig.list.invalidate(); toast.success(lang === "th" ? "ตั้งเป็น Primary สำเร็จ" : "Set as primary"); } });
  const testCa = trpc.caConfig.test.useMutation({ onSuccess: (data) => { utils.caConfig.list.invalidate(); if (data.success) toast.success(data.message); else toast.error(data.message); } });
  const reviewRequest = trpc.keyRequests.review.useMutation({ onSuccess: () => { utils.keyRequests.list.invalidate(); utils.keyRequests.stats.invalidate(); toast.success(lang === "th" ? "ดำเนินการสำเร็จ" : "Done"); } });
  const generateKey = trpc.keyRequests.generateKey.useMutation({ onSuccess: (data) => { utils.keyRequests.list.invalidate(); utils.signingKeys.listAll.invalidate(); toast.success(lang === "th" ? `สร้าง Key สำเร็จ (${data.fingerprint?.slice(0, 16)}...)` : `Key generated (${data.fingerprint?.slice(0, 16)}...)`); } });
  const revokeKey = trpc.signingKeys.adminRevoke.useMutation({ onSuccess: () => { utils.signingKeys.listAll.invalidate(); toast.success(lang === "th" ? "เพิกถอน Key สำเร็จ" : "Key revoked"); } });

  // Form state for create/edit
  const [form, setForm] = useState({
    name: "", providerType: "self_signed" as string, description: "", descriptionTh: "",
    endpoint: "", apiKey: "", certChain: "", rootCert: "",
    keyAlgorithm: "RSA-2048" as string, hashAlgorithm: "SHA-256" as string,
    complianceLevel: "type2_section26" as string,
  });

  const [generatePassphrase, setGeneratePassphrase] = useState("");
  const [generatingRequestId, setGeneratingRequestId] = useState<number | null>(null);
  const [revokeReason, setRevokeReason] = useState("");
  const [revokingKeyId, setRevokingKeyId] = useState<number | null>(null);

  const resetForm = () => setForm({ name: "", providerType: "self_signed", description: "", descriptionTh: "", endpoint: "", apiKey: "", certChain: "", rootCert: "", keyAlgorithm: "RSA-2048", hashAlgorithm: "SHA-256", complianceLevel: "type2_section26" });

  const stats = keyRequestStatsQ.data;
  const pendingRequests = useMemo(() => (keyRequestsQ.data || []).filter(r => r.status === "pending"), [keyRequestsQ.data]);
  const approvedRequests = useMemo(() => (keyRequestsQ.data || []).filter(r => r.status === "approved"), [keyRequestsQ.data]);

  return (
    <div className="container max-w-[1400px] py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <KeyRound className="h-6 w-6 text-green-600" />
            {lang === "th" ? "จัดการ CA & คีย์ลายเซ็นดิจิทัล" : "CA & Digital Signing Key Management"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {lang === "th"
              ? "กำหนดค่า Certificate Authority, จัดการคำขอคีย์, และดูแลคีย์ลายเซ็นของเจ้าหน้าที่ (สอดคล้อง พ.ร.บ. ธุรกรรมอิเล็กทรอนิกส์)"
              : "Configure Certificate Authorities, manage key requests, and oversee officer signing keys (Thai Electronic Transactions Act compliant)"}
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30"><Server className="h-5 w-5 text-blue-600" /></div>
            <div>
              <p className="text-2xl font-bold">{caListQ.data?.length || 0}</p>
              <p className="text-xs text-muted-foreground">{lang === "th" ? "CA Providers" : "CA Providers"}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-900/30"><Clock className="h-5 w-5 text-amber-600" /></div>
            <div>
              <p className="text-2xl font-bold">{stats?.pending || 0}</p>
              <p className="text-xs text-muted-foreground">{lang === "th" ? "คำขอรอดำเนินการ" : "Pending Requests"}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30"><FileKey className="h-5 w-5 text-green-600" /></div>
            <div>
              <p className="text-2xl font-bold">{allKeysQ.data?.length || 0}</p>
              <p className="text-xs text-muted-foreground">{lang === "th" ? "คีย์ทั้งหมด" : "Total Keys"}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/30"><ShieldCheck className="h-5 w-5 text-emerald-600" /></div>
            <div>
              <p className="text-2xl font-bold">{stats?.completed || 0}</p>
              <p className="text-xs text-muted-foreground">{lang === "th" ? "ออก Key แล้ว" : "Keys Issued"}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="providers" className="gap-1.5">
            <Server className="h-4 w-4" /> {lang === "th" ? "CA Providers" : "CA Providers"}
          </TabsTrigger>
          <TabsTrigger value="requests" className="gap-1.5">
            <Clock className="h-4 w-4" /> {lang === "th" ? "คำขอคีย์" : "Key Requests"}
            {(stats?.pending || 0) > 0 && <Badge variant="destructive" className="ml-1 h-5 px-1.5 text-xs">{stats?.pending}</Badge>}
          </TabsTrigger>
          <TabsTrigger value="keys" className="gap-1.5">
            <FileKey className="h-4 w-4" /> {lang === "th" ? "คีย์ทั้งหมด" : "All Keys"}
          </TabsTrigger>
        </TabsList>

        {/* ─── Tab 1: CA Providers ─── */}
        <TabsContent value="providers" className="space-y-4 mt-4">
          <div className="flex justify-between items-center">
            <p className="text-sm text-muted-foreground">
              {lang === "th" ? "กำหนดค่า Certificate Authority สำหรับออกใบรับรองลายเซ็นดิจิทัล" : "Configure Certificate Authorities for issuing digital signature certificates"}
            </p>
            <Button onClick={() => { resetForm(); setShowCreateDialog(true); }} className="gap-1.5">
              <Plus className="h-4 w-4" /> {lang === "th" ? "เพิ่ม CA" : "Add CA"}
            </Button>
          </div>

          {caListQ.isLoading ? (
            <div className="flex items-center justify-center py-12"><Loader2 className="h-6 w-6 animate-spin" /></div>
          ) : !caListQ.data?.length ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <Server className="h-12 w-12 text-muted-foreground/30 mb-4" />
                <h3 className="font-medium text-lg">{lang === "th" ? "ยังไม่มี CA Provider" : "No CA Providers"}</h3>
                <p className="text-sm text-muted-foreground mt-1 max-w-md">
                  {lang === "th" ? "เพิ่ม CA Provider เพื่อเริ่มออกคีย์ลายเซ็นดิจิทัลให้เจ้าหน้าที่" : "Add a CA Provider to start issuing digital signing keys to officers"}
                </p>
                <Button onClick={() => { resetForm(); setShowCreateDialog(true); }} className="mt-4 gap-1.5">
                  <Plus className="h-4 w-4" /> {lang === "th" ? "เพิ่ม CA แรก" : "Add First CA"}
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {caListQ.data.map((ca: any) => {
                const provider = PROVIDER_TYPES.find(p => p.value === ca.providerType);
                const compliance = COMPLIANCE_LABELS[ca.complianceLevel] || COMPLIANCE_LABELS.type2_section26;
                const expanded = expandedCards[ca.id];
                return (
                  <Card key={ca.id} className={ca.isPrimary ? "border-green-500/50 bg-green-50/30 dark:bg-green-950/10" : ""}>
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3 flex-1">
                          <div className={`p-2.5 rounded-lg ${ca.isActive ? "bg-green-100 dark:bg-green-900/30" : "bg-gray-100 dark:bg-gray-800"}`}>
                            {provider?.icon || <Server className="h-5 w-5" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-semibold">{ca.name}</h3>
                              {ca.isPrimary && <Badge className="bg-green-600 text-white text-xs"><Star className="h-3 w-3 mr-1" /> Primary</Badge>}
                              <Badge variant={ca.isActive ? "default" : "secondary"} className="text-xs">
                                {ca.isActive ? (lang === "th" ? "เปิดใช้งาน" : "Active") : (lang === "th" ? "ปิดใช้งาน" : "Inactive")}
                              </Badge>
                              <Badge className={`text-xs ${compliance.color}`}>{lang === "th" ? compliance.th : compliance.en}</Badge>
                              {ca.testResult === "success" && <Badge variant="outline" className="text-xs text-green-600 border-green-300"><CheckCircle2 className="h-3 w-3 mr-1" /> Tested</Badge>}
                              {ca.testResult === "failed" && <Badge variant="outline" className="text-xs text-red-600 border-red-300"><XCircle className="h-3 w-3 mr-1" /> Failed</Badge>}
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">{lang === "th" ? provider?.labelTh : provider?.label} — {ca.keyAlgorithm} / {ca.hashAlgorithm}</p>
                            {ca.descriptionTh && <p className="text-sm mt-1">{lang === "th" ? ca.descriptionTh : ca.description}</p>}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <Button variant="outline" size="sm" onClick={() => testCa.mutate({ id: ca.id })} disabled={testCa.isPending}>
                            {testCa.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
                          </Button>
                          {!ca.isPrimary && ca.isActive && (
                            <Button variant="outline" size="sm" onClick={() => setPrimary.mutate({ id: ca.id })} title="Set as Primary">
                              <Star className="h-3.5 w-3.5" />
                            </Button>
                          )}
                          <Button variant="ghost" size="sm" onClick={() => setExpandedCards(p => ({ ...p, [ca.id]: !p[ca.id] }))}>
                            {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                          </Button>
                        </div>
                      </div>

                      {expanded && (
                        <div className="mt-4 pt-4 border-t space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {ca.endpoint && (
                              <div>
                                <Label className="text-xs text-muted-foreground">Endpoint</Label>
                                <p className="text-sm font-mono bg-muted/50 rounded px-2 py-1 mt-1 break-all">{ca.endpoint}</p>
                              </div>
                            )}
                            {ca.apiKey && (
                              <div>
                                <Label className="text-xs text-muted-foreground">API Key</Label>
                                <div className="flex items-center gap-2 mt-1">
                                  <p className="text-sm font-mono bg-muted/50 rounded px-2 py-1 flex-1">
                                    {showApiKey[ca.id] ? ca.apiKey : "••••••••••••••••"}
                                  </p>
                                  <Button variant="ghost" size="sm" onClick={() => setShowApiKey(p => ({ ...p, [ca.id]: !p[ca.id] }))}>
                                    {showApiKey[ca.id] ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                                  </Button>
                                </div>
                              </div>
                            )}
                            <div>
                              <Label className="text-xs text-muted-foreground">{lang === "th" ? "อัลกอริทึม" : "Algorithm"}</Label>
                              <p className="text-sm mt-1">{ca.keyAlgorithm} / {ca.hashAlgorithm}</p>
                            </div>
                            {ca.lastTestedAt && (
                              <div>
                                <Label className="text-xs text-muted-foreground">{lang === "th" ? "ทดสอบล่าสุด" : "Last Tested"}</Label>
                                <p className="text-sm mt-1">{new Date(ca.lastTestedAt).toLocaleString()}</p>
                              </div>
                            )}
                          </div>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm" onClick={() => {
                              setForm({ name: ca.name, providerType: ca.providerType, description: ca.description || "", descriptionTh: ca.descriptionTh || "", endpoint: ca.endpoint || "", apiKey: ca.apiKey || "", certChain: ca.certChain || "", rootCert: ca.rootCert || "", keyAlgorithm: ca.keyAlgorithm, hashAlgorithm: ca.hashAlgorithm, complianceLevel: ca.complianceLevel });
                              setEditingCa(ca);
                            }}>
                              <Settings className="h-3.5 w-3.5 mr-1.5" /> {lang === "th" ? "แก้ไข" : "Edit"}
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => updateCa.mutate({ id: ca.id, isActive: !ca.isActive })}>
                              {ca.isActive ? (lang === "th" ? "ปิดใช้งาน" : "Deactivate") : (lang === "th" ? "เปิดใช้งาน" : "Activate")}
                            </Button>
                            <Button variant="destructive" size="sm" onClick={() => { if (confirm(lang === "th" ? "ยืนยันลบ CA นี้?" : "Delete this CA?")) deleteCa.mutate({ id: ca.id }); }}>
                              <Trash2 className="h-3.5 w-3.5 mr-1.5" /> {lang === "th" ? "ลบ" : "Delete"}
                            </Button>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* ─── Tab 2: Key Requests ─── */}
        <TabsContent value="requests" className="space-y-4 mt-4">
          <div className="space-y-4">
            {/* Pending Requests */}
            {pendingRequests.length > 0 && (
              <div className="space-y-3">
                <h3 className="font-semibold flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                  {lang === "th" ? `คำขอรอดำเนินการ (${pendingRequests.length})` : `Pending Requests (${pendingRequests.length})`}
                </h3>
                {pendingRequests.map((req: any) => (
                  <Card key={req.id} className="border-amber-200 dark:border-amber-800/50">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{req.requesterName || "Officer"}</span>
                            <Badge variant="outline" className="text-xs">{req.requesterRole}</Badge>
                            <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 text-xs">
                              {req.requestType === "new_key" ? (lang === "th" ? "ขอ Key ใหม่" : "New Key") : req.requestType}
                            </Badge>
                          </div>
                          {req.purpose && <p className="text-sm text-muted-foreground mt-1">{req.purpose}</p>}
                          <p className="text-xs text-muted-foreground mt-1">{lang === "th" ? "ส่งเมื่อ" : "Submitted"}: {new Date(req.createdAt).toLocaleString()}</p>
                          {req.preferredAlgorithm && <p className="text-xs text-muted-foreground">{lang === "th" ? "อัลกอริทึม" : "Algorithm"}: {req.preferredAlgorithm}</p>}
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => reviewRequest.mutate({ id: req.id, status: "approved" })} disabled={reviewRequest.isPending}>
                            <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> {lang === "th" ? "อนุมัติ" : "Approve"}
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => reviewRequest.mutate({ id: req.id, status: "rejected", reviewNotes: prompt(lang === "th" ? "เหตุผลที่ปฏิเสธ:" : "Rejection reason:") || undefined })} disabled={reviewRequest.isPending}>
                            <XCircle className="h-3.5 w-3.5 mr-1" /> {lang === "th" ? "ปฏิเสธ" : "Reject"}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* Approved - Ready to Generate */}
            {approvedRequests.length > 0 && (
              <div className="space-y-3">
                <h3 className="font-semibold flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                  {lang === "th" ? `อนุมัติแล้ว — รอสร้าง Key (${approvedRequests.length})` : `Approved — Ready to Generate (${approvedRequests.length})`}
                </h3>
                {approvedRequests.map((req: any) => (
                  <Card key={req.id} className="border-green-200 dark:border-green-800/50">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{req.requesterName || "Officer"}</span>
                            <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 text-xs">{lang === "th" ? "อนุมัติแล้ว" : "Approved"}</Badge>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">{req.preferredAlgorithm || "RSA-2048"} — {req.requestType}</p>
                        </div>
                        <Button size="sm" onClick={() => { setGeneratingRequestId(req.id); setGeneratePassphrase(""); }}>
                          <FileKey className="h-3.5 w-3.5 mr-1" /> {lang === "th" ? "สร้าง Key" : "Generate Key"}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* All Requests History */}
            <div className="space-y-3">
              <h3 className="font-semibold">{lang === "th" ? "ประวัติคำขอทั้งหมด" : "All Request History"}</h3>
              {keyRequestsQ.isLoading ? (
                <div className="flex items-center justify-center py-8"><Loader2 className="h-6 w-6 animate-spin" /></div>
              ) : !keyRequestsQ.data?.length ? (
                <Card className="border-dashed">
                  <CardContent className="flex flex-col items-center justify-center py-8 text-center">
                    <Clock className="h-10 w-10 text-muted-foreground/30 mb-3" />
                    <p className="text-sm text-muted-foreground">{lang === "th" ? "ยังไม่มีคำขอ" : "No requests yet"}</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="overflow-x-auto rounded-lg border">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="text-left p-3 font-medium">{lang === "th" ? "ผู้ขอ" : "Requester"}</th>
                        <th className="text-left p-3 font-medium">{lang === "th" ? "ประเภท" : "Type"}</th>
                        <th className="text-left p-3 font-medium">{lang === "th" ? "สถานะ" : "Status"}</th>
                        <th className="text-left p-3 font-medium">{lang === "th" ? "ผู้ตรวจสอบ" : "Reviewer"}</th>
                        <th className="text-left p-3 font-medium">{lang === "th" ? "วันที่" : "Date"}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(keyRequestsQ.data || []).map((req: any) => (
                        <tr key={req.id} className="border-t hover:bg-muted/30">
                          <td className="p-3">{req.requesterName || "-"}</td>
                          <td className="p-3">{req.requestType}</td>
                          <td className="p-3">
                            <Badge variant={req.status === "completed" ? "default" : req.status === "approved" ? "outline" : req.status === "rejected" ? "destructive" : "secondary"} className="text-xs">
                              {req.status}
                            </Badge>
                          </td>
                          <td className="p-3">{req.reviewerName || "-"}</td>
                          <td className="p-3 text-muted-foreground">{new Date(req.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        {/* ─── Tab 3: All Keys ─── */}
        <TabsContent value="keys" className="space-y-4 mt-4">
          {allKeysQ.isLoading ? (
            <div className="flex items-center justify-center py-12"><Loader2 className="h-6 w-6 animate-spin" /></div>
          ) : !allKeysQ.data?.length ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <FileKey className="h-12 w-12 text-muted-foreground/30 mb-4" />
                <h3 className="font-medium text-lg">{lang === "th" ? "ยังไม่มีคีย์" : "No Keys"}</h3>
                <p className="text-sm text-muted-foreground mt-1">{lang === "th" ? "คีย์จะปรากฏเมื่ออนุมัติและสร้างจากคำขอ" : "Keys will appear once requests are approved and generated"}</p>
              </CardContent>
            </Card>
          ) : (
            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left p-3 font-medium">{lang === "th" ? "เจ้าของ" : "Owner"}</th>
                    <th className="text-left p-3 font-medium">{lang === "th" ? "ชื่อคีย์" : "Key Alias"}</th>
                    <th className="text-left p-3 font-medium">{lang === "th" ? "อัลกอริทึม" : "Algorithm"}</th>
                    <th className="text-left p-3 font-medium">{lang === "th" ? "Fingerprint" : "Fingerprint"}</th>
                    <th className="text-left p-3 font-medium">{lang === "th" ? "สถานะ" : "Status"}</th>
                    <th className="text-left p-3 font-medium">{lang === "th" ? "สร้างเมื่อ" : "Created"}</th>
                    <th className="text-right p-3 font-medium"></th>
                  </tr>
                </thead>
                <tbody>
                  {(allKeysQ.data || []).map((item: any) => (
                    <tr key={item.key.id} className="border-t hover:bg-muted/30">
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <span>{item.userName || "-"}</span>
                          {item.key.isDefault && <Badge className="text-xs bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">Default</Badge>}
                        </div>
                      </td>
                      <td className="p-3 font-mono text-xs">{item.key.keyAlias}</td>
                      <td className="p-3">{item.key.keyAlgorithm}</td>
                      <td className="p-3 font-mono text-xs">{item.key.fingerprint?.slice(0, 16)}...</td>
                      <td className="p-3">
                        <Badge variant={item.key.status === "active" ? "default" : item.key.status === "revoked" ? "destructive" : "secondary"} className="text-xs">
                          {item.key.status}
                        </Badge>
                      </td>
                      <td className="p-3 text-muted-foreground">{new Date(item.key.createdAt).toLocaleDateString()}</td>
                      <td className="p-3 text-right">
                        {item.key.status === "active" && (
                          <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700" onClick={() => { setRevokingKeyId(item.key.id); setRevokeReason(""); }}>
                            <XCircle className="h-3.5 w-3.5 mr-1" /> {lang === "th" ? "เพิกถอน" : "Revoke"}
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* ─── Create/Edit CA Dialog ─── */}
      <Dialog open={showCreateDialog || !!editingCa} onOpenChange={(open) => { if (!open) { setShowCreateDialog(false); setEditingCa(null); } }}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <KeyRound className="h-5 w-5" />
              {editingCa ? (lang === "th" ? "แก้ไข CA Provider" : "Edit CA Provider") : (lang === "th" ? "เพิ่ม CA Provider ใหม่" : "Add New CA Provider")}
            </DialogTitle>
            <DialogDescription>
              {lang === "th" ? "กำหนดค่า Certificate Authority สำหรับออกคีย์ลายเซ็นดิจิทัล" : "Configure Certificate Authority for issuing digital signing keys"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <Label>{lang === "th" ? "ชื่อ CA" : "CA Name"}</Label>
                <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. กรมป่าไม้ Internal CA" />
              </div>
              <div className="col-span-2">
                <Label>{lang === "th" ? "ประเภท Provider" : "Provider Type"}</Label>
                <Select value={form.providerType} onValueChange={v => {
                  const prov = PROVIDER_TYPES.find(p => p.value === v);
                  setForm(f => ({ ...f, providerType: v, complianceLevel: prov?.compliance || "type2_section26" }));
                }}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {PROVIDER_TYPES.map(p => (
                      <SelectItem key={p.value} value={p.value}>
                        <span className="flex items-center gap-2">{p.icon} {lang === "th" ? p.labelTh : p.label}</span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-1">
                  {PROVIDER_TYPES.find(p => p.value === form.providerType)?.[lang === "th" ? "desc" : "descEn"]}
                </p>
              </div>
              <div>
                <Label>{lang === "th" ? "คำอธิบาย (ไทย)" : "Description (Thai)"}</Label>
                <Input value={form.descriptionTh} onChange={e => setForm(f => ({ ...f, descriptionTh: e.target.value }))} />
              </div>
              <div>
                <Label>{lang === "th" ? "คำอธิบาย (อังกฤษ)" : "Description (English)"}</Label>
                <Input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              </div>
            </div>

            {/* Setup Guide */}
            {form.providerType !== "self_signed" && (
              <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800/50 rounded-lg p-4 space-y-2">
                <h4 className="font-medium text-sm flex items-center gap-2 text-blue-700 dark:text-blue-300">
                  <Shield className="h-4 w-4" />
                  {lang === "th" ? "ขั้นตอนการตั้งค่า" : "Setup Guide"}
                </h4>
                <ol className="text-xs text-blue-600 dark:text-blue-400 space-y-1 list-decimal list-inside">
                  {(lang === "th"
                    ? (form.providerType === "thai_digital_id" ? ["ลงทะเบียนที่ Thai Digital ID (thaidigitalid.com)", "สมัครบัญชี Organization Certificate Authority", "รับ API Credentials (Client ID + Secret)", "กำหนดค่า Endpoint URL และ API Key ด้านล่าง"]
                      : form.providerType === "nrca" ? ["ติดต่อ ETDA เพื่อลงทะเบียนเป็น Subordinate CA", "ส่งเอกสารองค์กรและข้อมูลเจ้าหน้าที่", "รับ NRCA Root Certificate และ API Access", "กำหนดค่า API Key และอัปโหลด Certificate Chain"]
                      : form.providerType === "inet_ca" ? ["ติดต่อ INET เพื่อสมัครบริการ CA", "ดำเนินการ KYC และยืนยันตัวตนองค์กร", "รับ API Credentials และเอกสาร", "กำหนดค่า Endpoint และ API Key"]
                      : ["รับ API Credentials จาก CA Provider", "กำหนดค่า CA Endpoint URL", "อัปโหลด Root Certificate และ Certificate Chain", "ทดสอบการเชื่อมต่อ"])
                    : (form.providerType === "thai_digital_id" ? ["Register at Thai Digital ID portal", "Apply for Organization CA account", "Get API credentials (Client ID + Secret)", "Configure endpoint URL and API key below"]
                      : form.providerType === "nrca" ? ["Contact ETDA to register as Subordinate CA", "Submit organization documents", "Receive NRCA root certificate and API access", "Configure API key and upload certificate chain"]
                      : form.providerType === "inet_ca" ? ["Contact INET for CA service subscription", "Complete KYC and organization verification", "Receive API credentials", "Configure endpoint and API key"]
                      : ["Obtain API credentials from CA provider", "Configure CA endpoint URL", "Upload root certificate and chain", "Test connectivity"])
                  ).map((step, i) => <li key={i}>{step}</li>)}
                </ol>
              </div>
            )}

            {form.providerType !== "self_signed" && (
              <div className="space-y-4 border-t pt-4">
                <h4 className="font-medium text-sm">{lang === "th" ? "การเชื่อมต่อ CA" : "CA Connection"}</h4>
                <div>
                  <Label>Endpoint URL</Label>
                  <Input value={form.endpoint} onChange={e => setForm(f => ({ ...f, endpoint: e.target.value }))} placeholder={form.providerType === "thai_digital_id" ? "https://api.thaidigitalid.com/v1" : form.providerType === "nrca" ? "https://nrca.go.th/cmp" : form.providerType === "inet_ca" ? "https://ca.inet.co.th/api" : "https://your-ca.example.com/api"} />
                </div>
                <div>
                  <Label>API Key</Label>
                  <Input type="password" value={form.apiKey} onChange={e => setForm(f => ({ ...f, apiKey: e.target.value }))} placeholder="••••••••" />
                </div>
                <div>
                  <Label>{lang === "th" ? "Certificate Chain (PEM)" : "Certificate Chain (PEM)"}</Label>
                  <Textarea value={form.certChain} onChange={e => setForm(f => ({ ...f, certChain: e.target.value }))} placeholder="-----BEGIN CERTIFICATE-----" rows={3} className="font-mono text-xs" />
                </div>
                <div>
                  <Label>{lang === "th" ? "Root Certificate (PEM)" : "Root Certificate (PEM)"}</Label>
                  <Textarea value={form.rootCert} onChange={e => setForm(f => ({ ...f, rootCert: e.target.value }))} placeholder="-----BEGIN CERTIFICATE-----" rows={3} className="font-mono text-xs" />
                </div>
              </div>
            )}

            <div className="space-y-4 border-t pt-4">
              <h4 className="font-medium text-sm">{lang === "th" ? "อัลกอริทึมและความสอดคล้อง" : "Algorithm & Compliance"}</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>{lang === "th" ? "อัลกอริทึมคีย์" : "Key Algorithm"}</Label>
                  <Select value={form.keyAlgorithm} onValueChange={v => setForm(f => ({ ...f, keyAlgorithm: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="RSA-2048">RSA-2048</SelectItem>
                      <SelectItem value="RSA-4096">RSA-4096</SelectItem>
                      <SelectItem value="ECDSA-P256">ECDSA P-256</SelectItem>
                      <SelectItem value="ECDSA-P384">ECDSA P-384</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>{lang === "th" ? "อัลกอริทึม Hash" : "Hash Algorithm"}</Label>
                  <Select value={form.hashAlgorithm} onValueChange={v => setForm(f => ({ ...f, hashAlgorithm: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SHA-256">SHA-256</SelectItem>
                      <SelectItem value="SHA-384">SHA-384</SelectItem>
                      <SelectItem value="SHA-512">SHA-512</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label>{lang === "th" ? "ระดับความสอดคล้อง" : "Compliance Level"}</Label>
                <Select value={form.complianceLevel} onValueChange={v => setForm(f => ({ ...f, complianceLevel: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="type2_section26">Type 2 — มาตรา 26 (Reliable e-Signature)</SelectItem>
                    <SelectItem value="type3_section26_28">Type 3 — มาตรา 26+28 (CA-Certified)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowCreateDialog(false); setEditingCa(null); }}>
              {lang === "th" ? "ยกเลิก" : "Cancel"}
            </Button>
            <Button onClick={() => {
              if (editingCa) {
                updateCa.mutate({ id: editingCa.id, ...form } as any);
              } else {
                createCa.mutate(form as any);
              }
            }} disabled={createCa.isPending || updateCa.isPending || !form.name}>
              {(createCa.isPending || updateCa.isPending) && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {editingCa ? (lang === "th" ? "บันทึก" : "Save") : (lang === "th" ? "สร้าง" : "Create")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ─── Generate Key Dialog ─── */}
      <Dialog open={!!generatingRequestId} onOpenChange={(open) => { if (!open) setGeneratingRequestId(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileKey className="h-5 w-5" />
              {lang === "th" ? "สร้าง Signing Key" : "Generate Signing Key"}
            </DialogTitle>
            <DialogDescription>
              {lang === "th"
                ? "กำหนด Passphrase สำหรับเข้ารหัส Private Key — ผู้ใช้จะต้องใช้ Passphrase นี้ทุกครั้งที่เซ็นเอกสาร"
                : "Set a passphrase to encrypt the private key — the user will need this passphrase every time they sign a document"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>{lang === "th" ? "Passphrase (อย่างน้อย 8 ตัวอักษร)" : "Passphrase (min 8 characters)"}</Label>
              <Input type="password" value={generatePassphrase} onChange={e => setGeneratePassphrase(e.target.value)} placeholder="••••••••" />
              <p className="text-xs text-muted-foreground mt-1">
                {lang === "th" ? "⚠️ กรุณาส่ง Passphrase นี้ให้ผู้ขออย่างปลอดภัย (ห้ามส่งผ่านอีเมลหรือแชท)" : "⚠️ Share this passphrase securely with the requester (do not send via email or chat)"}
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setGeneratingRequestId(null)}>{lang === "th" ? "ยกเลิก" : "Cancel"}</Button>
            <Button onClick={() => {
              if (generatingRequestId && generatePassphrase.length >= 8) {
                generateKey.mutate({ requestId: generatingRequestId, passphrase: generatePassphrase });
                setGeneratingRequestId(null);
              }
            }} disabled={generatePassphrase.length < 8 || generateKey.isPending}>
              {generateKey.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {lang === "th" ? "สร้าง Key" : "Generate Key"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ─── Revoke Key Dialog ─── */}
      <Dialog open={!!revokingKeyId} onOpenChange={(open) => { if (!open) setRevokingKeyId(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <XCircle className="h-5 w-5" />
              {lang === "th" ? "เพิกถอน Signing Key" : "Revoke Signing Key"}
            </DialogTitle>
            <DialogDescription>
              {lang === "th" ? "การเพิกถอนจะทำให้คีย์นี้ไม่สามารถใช้เซ็นเอกสารได้อีก" : "Revoking will permanently disable this key from signing documents"}
            </DialogDescription>
          </DialogHeader>
          <div>
            <Label>{lang === "th" ? "เหตุผลในการเพิกถอน" : "Revocation Reason"}</Label>
            <Textarea value={revokeReason} onChange={e => setRevokeReason(e.target.value)} placeholder={lang === "th" ? "ระบุเหตุผล..." : "Enter reason..."} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRevokingKeyId(null)}>{lang === "th" ? "ยกเลิก" : "Cancel"}</Button>
            <Button variant="destructive" onClick={() => {
              if (revokingKeyId && revokeReason) {
                revokeKey.mutate({ id: revokingKeyId, reason: revokeReason });
                setRevokingKeyId(null);
              }
            }} disabled={!revokeReason || revokeKey.isPending}>
              {lang === "th" ? "ยืนยันเพิกถอน" : "Confirm Revoke"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
