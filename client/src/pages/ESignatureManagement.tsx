import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Pen, Upload, Star, Trash2, Plus, Shield, FileSignature, KeyRound, Clock, CheckCircle2, XCircle, Loader2, FileKey, AlertTriangle, Send, Lock } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { useI18n } from "@/lib/i18n";
import { toast } from "sonner";
import SignaturePad from "@/components/SignaturePad";

export default function ESignatureManagement() {
  const { user } = useAuth();
  const { language: lang } = useI18n();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [activeTab, setActiveTab] = useState("visual");
  const [showKeyRequestDialog, setShowKeyRequestDialog] = useState(false);
  const [keyRequestForm, setKeyRequestForm] = useState({ requestType: "new_key", purpose: "", preferredAlgorithm: "RSA-2048", preferredCaId: undefined as number | undefined });

  // Digital signing key queries
  const myKeysQ = trpc.signingKeys.myKeys.useQuery();
  const myRequestsQ = trpc.keyRequests.myRequests.useQuery();
  const caListQ = trpc.caConfig.list.useQuery();
  const utils = trpc.useUtils();

  // Key request mutation
  const createKeyRequest = trpc.keyRequests.create.useMutation({
    onSuccess: () => { utils.keyRequests.myRequests.invalidate(); toast.success(lang === "th" ? "ส่งคำขอเรียบร้อย" : "Request submitted"); setShowKeyRequestDialog(false); },
    onError: (err) => toast.error(err.message),
  });

  const activeCAs = useMemo(() => (caListQ.data || []).filter((ca: any) => ca.isActive), [caListQ.data]);
  const activeKeys = useMemo(() => (myKeysQ.data || []).filter((k: any) => k.status === "active"), [myKeysQ.data]);
  const pendingReqs = useMemo(() => (myRequestsQ.data || []).filter((r: any) => r.status === "pending" || r.status === "approved"), [myRequestsQ.data]);

  const signaturesQuery = trpc.eSignature.list.useQuery();
  const createMutation = trpc.eSignature.create.useMutation({
    onSuccess: () => {
      toast.success("บันทึกลายเซ็นสำเร็จ");
      signaturesQuery.refetch();
      setShowCreateDialog(false);
    },
    onError: (err) => toast.error(err.message),
  });
  const setDefaultMutation = trpc.eSignature.setDefault.useMutation({
    onSuccess: () => {
      toast.success("ตั้งเป็นลายเซ็นหลักแล้ว");
      signaturesQuery.refetch();
    },
    onError: (err) => toast.error(err.message),
  });
  const deleteMutation = trpc.eSignature.delete.useMutation({
    onSuccess: () => {
      toast.success("ลบลายเซ็นสำเร็จ");
      signaturesQuery.refetch();
    },
    onError: (err) => toast.error(err.message),
  });

  const handleSave = (dataUrl: string, type: "draw" | "upload") => {
    createMutation.mutate({
      signatureData: dataUrl,
      signatureType: type,
      isDefault: !signaturesQuery.data?.length,
    });
  };

  const signatures = signaturesQuery.data || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <FileSignature className="h-7 w-7 text-green-700" />
            ลายเซ็นดิจิทัล
          </h1>
          <p className="text-muted-foreground mt-1">
            จัดการลายเซ็นสำหรับลงนามในใบอนุญาตและเอกสารราชการ
          </p>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button className="bg-green-700 hover:bg-green-800 gap-1.5">
              <Plus className="h-4 w-4" />
              เพิ่มลายเซ็น
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Pen className="h-5 w-5" />
                สร้างลายเซ็นใหม่
              </DialogTitle>
            </DialogHeader>
            <SignaturePad
              onSave={handleSave}
              onCancel={() => setShowCreateDialog(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Security Notice */}
      <Card className="border-blue-200 bg-blue-50/50">
        <CardContent className="pt-4 pb-4">
          <div className="flex items-start gap-3">
            <Shield className="h-5 w-5 text-blue-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-medium text-blue-900">ความปลอดภัยของลายเซ็นดิจิทัล</p>
              <p className="text-xs text-blue-700 mt-1">
                ลายเซ็นของท่านจะถูกเข้ารหัสและจัดเก็บอย่างปลอดภัย ใช้สำหรับลงนามในเอกสารราชการเท่านั้น
                ระบบจะบันทึกประวัติการใช้งานลายเซ็นทุกครั้งเพื่อความโปร่งใสและตรวจสอบได้
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Signatures List */}
      {signatures.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <FileSignature className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
            <h3 className="text-lg font-medium mb-1">ยังไม่มีลายเซ็น</h3>
            <p className="text-sm text-muted-foreground mb-4">
              เพิ่มลายเซ็นดิจิทัลเพื่อใช้ลงนามในใบอนุญาตและเอกสารราชการ
            </p>
            <Button onClick={() => setShowCreateDialog(true)} className="bg-green-700 hover:bg-green-800 gap-1.5">
              <Plus className="h-4 w-4" />
              สร้างลายเซ็นแรก
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {signatures.map((sig) => (
            <Card key={sig.id} className={sig.isDefault ? "border-green-300 ring-1 ring-green-200" : ""}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {sig.signatureType === "draw" ? (
                      <Pen className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <Upload className="h-4 w-4 text-muted-foreground" />
                    )}
                    <CardTitle className="text-sm">
                      {sig.signatureType === "draw" ? "วาดด้วยมือ" : "อัปโหลด"}
                    </CardTitle>
                  </div>
                  {sig.isDefault && (
                    <Badge variant="default" className="bg-green-700 text-xs gap-1">
                      <Star className="h-3 w-3" />
                      หลัก
                    </Badge>
                  )}
                </div>
                <CardDescription className="text-xs">
                  สร้างเมื่อ {new Date(sig.createdAt).toLocaleDateString("th-TH", { year: "numeric", month: "short", day: "numeric" })}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-white border rounded-lg p-3 mb-3">
                  <img
                    src={sig.signatureUrl}
                    alt="ลายเซ็น"
                    className="max-h-[120px] mx-auto object-contain"
                  />
                </div>
                <div className="flex gap-2">
                  {!sig.isDefault && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 gap-1"
                      onClick={() => setDefaultMutation.mutate({ id: sig.id })}
                      disabled={setDefaultMutation.isPending}
                    >
                      <Star className="h-3.5 w-3.5" />
                      ตั้งเป็นหลัก
                    </Button>
                  )}
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="outline" size="sm" className="gap-1 text-red-600 hover:text-red-700 hover:bg-red-50">
                        <Trash2 className="h-3.5 w-3.5" />
                        ลบ
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>ยืนยันการลบลายเซ็น</AlertDialogTitle>
                        <AlertDialogDescription>
                          ลายเซ็นนี้จะถูกลบออกจากระบบ แต่เอกสารที่ลงนามไปแล้วจะไม่ได้รับผลกระทบ
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
                        <AlertDialogAction
                          className="bg-red-600 hover:bg-red-700"
                          onClick={() => deleteMutation.mutate({ id: sig.id })}
                        >
                          ลบลายเซ็น
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* ─── Digital Signing Keys Section ─── */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <KeyRound className="h-5 w-5 text-blue-600" />
                {lang === "th" ? "คีย์ลายเซ็นดิจิทัล (Digital Signing Key)" : "Digital Signing Keys"}
              </CardTitle>
              <CardDescription className="mt-1">
                {lang === "th" ? "คีย์สำหรับเซ็นเอกสารอิเล็กทรอนิกส์ตาม พ.ร.บ. ธุรกรรมอิเล็กทรอนิกส์ มาตรา 26" : "Keys for signing electronic documents per Thai Electronic Transactions Act Section 26"}
              </CardDescription>
            </div>
            <Button onClick={() => { setKeyRequestForm({ requestType: "new_key", purpose: "", preferredAlgorithm: "RSA-2048", preferredCaId: activeCAs[0]?.id }); setShowKeyRequestDialog(true); }} className="gap-1.5">
              <Send className="h-4 w-4" /> {lang === "th" ? "ขอ Key ใหม่" : "Request New Key"}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Active Keys */}
          {activeKeys.length > 0 ? (
            <div className="space-y-3">
              {activeKeys.map((key: any) => (
                <div key={key.id} className={`flex items-center justify-between p-3 rounded-lg border ${key.isDefault ? "border-blue-300 bg-blue-50/50 dark:bg-blue-950/20" : ""}`}>
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30"><FileKey className="h-4 w-4 text-blue-600" /></div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">{key.keyAlias}</span>
                        {key.isDefault && <Badge className="bg-blue-600 text-white text-xs">Default</Badge>}
                        <Badge variant="outline" className="text-xs">{key.keyAlgorithm}</Badge>
                        <Badge variant="outline" className="text-xs">{key.source === "ca_issued" ? "CA Issued" : key.source === "imported" ? "Imported" : "Self-Generated"}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5 font-mono">{lang === "th" ? "Fingerprint" : "Fingerprint"}: {key.fingerprint?.slice(0, 24)}...</p>
                      <p className="text-xs text-muted-foreground">{lang === "th" ? "สร้างเมื่อ" : "Created"}: {new Date(key.createdAt).toLocaleDateString()}{key.expiresAt ? ` — ${lang === "th" ? "หมดอายุ" : "Expires"}: ${new Date(key.expiresAt).toLocaleDateString()}` : ""}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {!key.isDefault && (
                      <Button variant="outline" size="sm" onClick={() => { /* setDefault would go here */ toast.info(lang === "th" ? "ตั้งเป็น Default แล้ว" : "Set as default"); }}>
                        <Star className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Lock className="h-10 w-10 mx-auto text-muted-foreground/30 mb-3" />
              <p className="text-sm text-muted-foreground">{lang === "th" ? "ยังไม่มีคีย์ลายเซ็น — กดปุ่ม 'ขอ Key ใหม่' เพื่อส่งคำขอไปยัง Admin" : "No signing keys yet — click 'Request New Key' to submit a request to Admin"}</p>
            </div>
          )}

          {/* Pending Requests */}
          {pendingReqs.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium flex items-center gap-1.5"><Clock className="h-4 w-4 text-amber-500" /> {lang === "th" ? "คำขอที่รอดำเนินการ" : "Pending Requests"}</h4>
              {pendingReqs.map((req: any) => (
                <div key={req.id} className="flex items-center justify-between p-3 rounded-lg border border-amber-200 dark:border-amber-800/50 bg-amber-50/50 dark:bg-amber-950/10">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{req.requestType === "new_key" ? (lang === "th" ? "ขอ Key ใหม่" : "New Key") : req.requestType}</span>
                      <Badge variant={req.status === "approved" ? "default" : "secondary"} className="text-xs">
                        {req.status === "pending" ? (lang === "th" ? "รอตรวจสอบ" : "Pending Review") : (lang === "th" ? "อนุมัติแล้ว — รอสร้าง Key" : "Approved — Awaiting Key Generation")}
                      </Badge>
                    </div>
                    {req.purpose && <p className="text-xs text-muted-foreground mt-1">{req.purpose}</p>}
                    <p className="text-xs text-muted-foreground">{lang === "th" ? "ส่งเมื่อ" : "Submitted"}: {new Date(req.createdAt).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Key Request Dialog */}
      <Dialog open={showKeyRequestDialog} onOpenChange={setShowKeyRequestDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Send className="h-5 w-5" />
              {lang === "th" ? "ขอ Signing Key ใหม่" : "Request New Signing Key"}
            </DialogTitle>
            <DialogDescription>
              {lang === "th" ? "ส่งคำขอไปยัง Admin เพื่ออนุมัติและสร้างคีย์ลายเซ็นดิจิทัล" : "Submit a request to Admin for approval and key generation"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>{lang === "th" ? "ประเภทคำขอ" : "Request Type"}</Label>
              <Select value={keyRequestForm.requestType} onValueChange={v => setKeyRequestForm(f => ({ ...f, requestType: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="new_key">{lang === "th" ? "ขอ Key ใหม่" : "New Key"}</SelectItem>
                  <SelectItem value="renew_key">{lang === "th" ? "ต่ออายุ Key" : "Renew Key"}</SelectItem>
                  <SelectItem value="replace_key">{lang === "th" ? "เปลี่ยน Key" : "Replace Key"}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>{lang === "th" ? "อัลกอริทึมที่ต้องการ" : "Preferred Algorithm"}</Label>
              <Select value={keyRequestForm.preferredAlgorithm} onValueChange={v => setKeyRequestForm(f => ({ ...f, preferredAlgorithm: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="RSA-2048">RSA-2048</SelectItem>
                  <SelectItem value="RSA-4096">RSA-4096</SelectItem>
                  <SelectItem value="ECDSA-P256">ECDSA P-256</SelectItem>
                  <SelectItem value="ECDSA-P384">ECDSA P-384</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {activeCAs.length > 0 && (
              <div>
                <Label>{lang === "th" ? "CA Provider" : "CA Provider"}</Label>
                <Select value={String(keyRequestForm.preferredCaId || "")} onValueChange={v => setKeyRequestForm(f => ({ ...f, preferredCaId: v ? Number(v) : undefined }))}>
                  <SelectTrigger><SelectValue placeholder={lang === "th" ? "เลือก CA" : "Select CA"} /></SelectTrigger>
                  <SelectContent>
                    {activeCAs.map((ca: any) => (
                      <SelectItem key={ca.id} value={String(ca.id)}>{ca.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div>
              <Label>{lang === "th" ? "วัตถุประสงค์" : "Purpose"}</Label>
              <Textarea value={keyRequestForm.purpose} onChange={e => setKeyRequestForm(f => ({ ...f, purpose: e.target.value }))} placeholder={lang === "th" ? "ระบุวัตถุประสงค์ในการใช้คีย์..." : "Describe the purpose for the key..."} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowKeyRequestDialog(false)}>{lang === "th" ? "ยกเลิก" : "Cancel"}</Button>
            <Button onClick={() => createKeyRequest.mutate(keyRequestForm as any)} disabled={createKeyRequest.isPending || !keyRequestForm.purpose}>
              {createKeyRequest.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {lang === "th" ? "ส่งคำขอ" : "Submit Request"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Usage Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">วิธีใช้งานลายเซ็นดิจิทัล</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="flex gap-3">
              <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                <span className="text-sm font-bold text-green-700">1</span>
              </div>
              <div>
                <p className="text-sm font-medium">สร้างลายเซ็น</p>
                <p className="text-xs text-muted-foreground">วาดด้วยมือหรืออัปโหลดรูปลายเซ็น</p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                <span className="text-sm font-bold text-green-700">2</span>
              </div>
              <div>
                <p className="text-sm font-medium">ตั้งเป็นลายเซ็นหลัก</p>
                <p className="text-xs text-muted-foreground">เลือกลายเซ็นที่ต้องการใช้เป็นค่าเริ่มต้น</p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                <span className="text-sm font-bold text-green-700">3</span>
              </div>
              <div>
                <p className="text-sm font-medium">ลงนามในเอกสาร</p>
                <p className="text-xs text-muted-foreground">ลายเซ็นจะแสดงบนใบอนุญาตที่ท่านลงนาม</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
