import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { KeyRound, Users, Plus, Eye, RefreshCw, CheckCircle2, XCircle, Clock, Loader2, SkipForward, Package } from "lucide-react";

export default function BulkKeyProvisioning() {
  const { language } = useI18n();
  const isTh = language === "th";
  const [createDialog, setCreateDialog] = useState(false);
  const [detailBatchId, setDetailBatchId] = useState<number | null>(null);
  const [batchName, setBatchName] = useState("");
  const [algorithm, setAlgorithm] = useState("RSA-2048");
  const [caConfigId, setCaConfigId] = useState<string>("");
  const [passphrase, setPassphrase] = useState("");
  const [selectedUserIds, setSelectedUserIds] = useState<Set<number>>(new Set());

  const batches = trpc.bulkKeys.listBatches.useQuery();
  const batchDetail = trpc.bulkKeys.getBatch.useQuery({ id: detailBatchId! }, { enabled: detailBatchId !== null });
  const allUsers = trpc.admin.users.useQuery();
  const caConfigs = trpc.caConfig.listActive.useQuery();
  const utils = trpc.useUtils();

  const createMutation = trpc.bulkKeys.createBatch.useMutation({
    onSuccess: (data) => {
      toast.success(isTh ? `สร้าง Batch #${data.batchId} สำเร็จ กำลังสร้างคีย์...` : `Batch #${data.batchId} created. Generating keys...`);
      setCreateDialog(false);
      setBatchName("");
      setPassphrase("");
      setSelectedUserIds(new Set());
      utils.bulkKeys.listBatches.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const officerUsers = useMemo(() => {
    if (!allUsers.data) return [];
    return (allUsers.data as any[]).filter((u) => u.role !== "user" && u.status !== "inactive");
  }, [allUsers.data]);

  const toggleUser = (userId: number) => {
    setSelectedUserIds((prev) => {
      const next = new Set(prev);
      if (next.has(userId)) next.delete(userId);
      else next.add(userId);
      return next;
    });
  };

  const toggleAll = () => {
    if (selectedUserIds.size === officerUsers.length) {
      setSelectedUserIds(new Set());
    } else {
      setSelectedUserIds(new Set(officerUsers.map((u: any) => u.id)));
    }
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case "completed": return <Badge className="gap-1 bg-green-600"><CheckCircle2 className="h-3 w-3" />{isTh ? "สำเร็จ" : "Completed"}</Badge>;
      case "processing": return <Badge className="gap-1 bg-blue-600"><Loader2 className="h-3 w-3 animate-spin" />{isTh ? "กำลังดำเนินการ" : "Processing"}</Badge>;
      case "partial": return <Badge className="gap-1 bg-amber-600"><Clock className="h-3 w-3" />{isTh ? "สำเร็จบางส่วน" : "Partial"}</Badge>;
      case "failed": return <Badge variant="destructive" className="gap-1"><XCircle className="h-3 w-3" />{isTh ? "ล้มเหลว" : "Failed"}</Badge>;
      default: return <Badge variant="secondary" className="gap-1"><Clock className="h-3 w-3" />{isTh ? "รอดำเนินการ" : "Pending"}</Badge>;
    }
  };

  const itemStatusIcon = (status: string) => {
    switch (status) {
      case "success": return <CheckCircle2 className="h-4 w-4 text-green-600" />;
      case "failed": return <XCircle className="h-4 w-4 text-destructive" />;
      case "skipped": return <SkipForward className="h-4 w-4 text-amber-500" />;
      case "processing": return <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />;
      default: return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <KeyRound className="h-6 w-6 text-primary" />
            {isTh ? "สร้างคีย์แบบกลุ่ม (Bulk Key Provisioning)" : "Bulk Key Provisioning"}
          </h1>
          <p className="text-muted-foreground mt-1">
            {isTh ? "สร้างและแจก Signing Keys ให้เจ้าหน้าที่หลายคนพร้อมกัน" : "Generate and distribute signing keys to multiple officers at once"}
          </p>
        </div>
        <Button size="sm" onClick={() => setCreateDialog(true)} className="gap-2 shrink-0">
          <Plus className="h-4 w-4" />
          {isTh ? "สร้าง Batch ใหม่" : "New Batch"}
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">{isTh ? "รายการ Batch" : "Batch History"}</CardTitle>
            <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => batches.refetch()}>
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {!batches.data || batches.data.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Package className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p>{isTh ? "ยังไม่มี Batch" : "No batches yet"}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>#</TableHead>
                    <TableHead>{isTh ? "ชื่อ Batch" : "Batch Name"}</TableHead>
                    <TableHead>{isTh ? "อัลกอริทึม" : "Algorithm"}</TableHead>
                    <TableHead>CA</TableHead>
                    <TableHead>{isTh ? "จำนวน" : "Keys"}</TableHead>
                    <TableHead>{isTh ? "ผลลัพธ์" : "Result"}</TableHead>
                    <TableHead>{isTh ? "สถานะ" : "Status"}</TableHead>
                    <TableHead>{isTh ? "สร้างโดย" : "Created By"}</TableHead>
                    <TableHead>{isTh ? "วันที่" : "Date"}</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(batches.data as any[]).map((b) => (
                    <TableRow key={b.id}>
                      <TableCell className="font-mono text-xs">{b.id}</TableCell>
                      <TableCell className="font-medium">{b.batchName}</TableCell>
                      <TableCell className="text-xs font-mono">{b.keyAlgorithm}</TableCell>
                      <TableCell className="text-xs">{b.caName || "-"}</TableCell>
                      <TableCell>{b.totalKeys}</TableCell>
                      <TableCell className="text-xs">
                        <span className="text-green-600">{b.successCount}</span>
                        {b.failedCount > 0 && <> / <span className="text-destructive">{b.failedCount}</span></>}
                      </TableCell>
                      <TableCell>{statusBadge(b.status)}</TableCell>
                      <TableCell className="text-xs">{b.createdByName || "-"}</TableCell>
                      <TableCell className="text-xs">{new Date(b.createdAt).toLocaleDateString("th-TH")}</TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm" className="h-7 text-xs gap-1" onClick={() => setDetailBatchId(b.id)}>
                          <Eye className="h-3 w-3" />{isTh ? "ดู" : "View"}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Batch Dialog */}
      <Dialog open={createDialog} onOpenChange={setCreateDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><KeyRound className="h-5 w-5 text-primary" />{isTh ? "สร้าง Batch ใหม่" : "Create New Batch"}</DialogTitle>
            <DialogDescription>{isTh ? "เลือกเจ้าหน้าที่และตั้งค่าการสร้างคีย์" : "Select officers and configure key generation"}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>{isTh ? "ชื่อ Batch" : "Batch Name"}</Label>
                <Input value={batchName} onChange={(e) => setBatchName(e.target.value)} placeholder={isTh ? "เช่น สร้างคีย์รอบ มี.ค. 2569" : "e.g. March 2026 key generation"} />
              </div>
              <div>
                <Label>{isTh ? "อัลกอริทึม" : "Algorithm"}</Label>
                <Select value={algorithm} onValueChange={setAlgorithm}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="RSA-2048">RSA-2048</SelectItem>
                    <SelectItem value="RSA-4096">RSA-4096</SelectItem>
                    <SelectItem value="ECDSA-P256">ECDSA-P256</SelectItem>
                    <SelectItem value="ECDSA-P384">ECDSA-P384</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>CA Provider</Label>
                <Select value={caConfigId} onValueChange={setCaConfigId}>
                  <SelectTrigger><SelectValue placeholder={isTh ? "เลือก CA (ไม่บังคับ)" : "Select CA (optional)"} /></SelectTrigger>
                  <SelectContent>
                    {(caConfigs.data as any[] || []).map((ca: any) => (
                      <SelectItem key={ca.id} value={String(ca.id)}>{ca.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>{isTh ? "รหัสผ่านคีย์" : "Key Passphrase"}</Label>
                <Input type="password" value={passphrase} onChange={(e) => setPassphrase(e.target.value)} placeholder={isTh ? "อย่างน้อย 8 ตัวอักษร" : "Min 8 characters"} />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <Label>{isTh ? "เลือกเจ้าหน้าที่" : "Select Officers"} ({selectedUserIds.size}/{officerUsers.length})</Label>
                <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={toggleAll}>
                  {selectedUserIds.size === officerUsers.length ? (isTh ? "ยกเลิกทั้งหมด" : "Deselect All") : (isTh ? "เลือกทั้งหมด" : "Select All")}
                </Button>
              </div>
              <div className="border rounded-lg max-h-60 overflow-y-auto">
                {officerUsers.length === 0 ? (
                  <div className="p-4 text-center text-muted-foreground text-sm">{isTh ? "ไม่พบเจ้าหน้าที่" : "No officers found"}</div>
                ) : (
                  officerUsers.map((u: any) => (
                    <div key={u.id} className="flex items-center gap-3 px-3 py-2 hover:bg-muted/50 border-b last:border-b-0">
                      <Checkbox checked={selectedUserIds.has(u.id)} onCheckedChange={() => toggleUser(u.id)} />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium truncate">{u.name || u.email}</div>
                        <div className="text-xs text-muted-foreground">{u.role} · {u.province || "-"}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialog(false)}>{isTh ? "ยกเลิก" : "Cancel"}</Button>
            <Button disabled={!batchName || selectedUserIds.size === 0 || passphrase.length < 8 || createMutation.isPending} onClick={() => {
              createMutation.mutate({
                batchName,
                keyAlgorithm: algorithm as any,
                caConfigId: caConfigId ? Number(caConfigId) : undefined,
                userIds: Array.from(selectedUserIds),
                passphrase,
              });
            }}>
              {createMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <KeyRound className="h-4 w-4 mr-2" />}
              {isTh ? `สร้างคีย์ ${selectedUserIds.size} รายการ` : `Generate ${selectedUserIds.size} Keys`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Batch Detail Dialog */}
      <Dialog open={detailBatchId !== null} onOpenChange={(open) => { if (!open) setDetailBatchId(null); }}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{isTh ? "รายละเอียด Batch" : "Batch Details"} #{detailBatchId}</DialogTitle>
            <DialogDescription>{batchDetail.data ? `${batchDetail.data.batchName} — ${batchDetail.data.keyAlgorithm}` : ""}</DialogDescription>
          </DialogHeader>
          {batchDetail.isLoading ? (
            <div className="flex justify-center py-8"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
          ) : batchDetail.data ? (
            <div className="space-y-4">
              <div className="flex items-center gap-4 flex-wrap">
                {statusBadge(batchDetail.data.status)}
                <span className="text-sm text-muted-foreground">
                  {isTh ? "สำเร็จ" : "Success"}: <strong className="text-green-600">{batchDetail.data.successCount}</strong> / {batchDetail.data.totalKeys}
                  {batchDetail.data.failedCount > 0 && <> · {isTh ? "ล้มเหลว" : "Failed"}: <strong className="text-destructive">{batchDetail.data.failedCount}</strong></>}
                </span>
              </div>
              {batchDetail.data.totalKeys > 0 && (
                <Progress value={((batchDetail.data.successCount + batchDetail.data.failedCount) / batchDetail.data.totalKeys) * 100} className="h-2" />
              )}
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{isTh ? "สถานะ" : "Status"}</TableHead>
                      <TableHead>{isTh ? "เจ้าหน้าที่" : "Officer"}</TableHead>
                      <TableHead>{isTh ? "ตำแหน่ง" : "Role"}</TableHead>
                      <TableHead>Fingerprint</TableHead>
                      <TableHead>{isTh ? "ข้อผิดพลาด" : "Error"}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {((batchDetail.data as any).items || []).map((item: any) => (
                      <TableRow key={item.id}>
                        <TableCell>{itemStatusIcon(item.status)}</TableCell>
                        <TableCell className="font-medium">{item.userName || `User #${item.userId}`}</TableCell>
                        <TableCell className="text-xs">{item.userRole || "-"}</TableCell>
                        <TableCell className="font-mono text-xs">{item.fingerprint?.slice(0, 16) || "-"}</TableCell>
                        <TableCell className="text-xs text-destructive max-w-[200px] truncate">{item.errorMessage || "-"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <div className="flex justify-end">
                <Button variant="ghost" size="sm" onClick={() => batchDetail.refetch()}>
                  <RefreshCw className="h-4 w-4 mr-1" />{isTh ? "รีเฟรช" : "Refresh"}
                </Button>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
