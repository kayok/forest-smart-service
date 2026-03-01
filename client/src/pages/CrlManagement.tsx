import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { ShieldX, ShieldCheck, ShieldAlert, Search, RefreshCw, Ban, RotateCcw, AlertTriangle, CheckCircle2, Clock } from "lucide-react";

const REVOCATION_REASONS = [
  { value: "key_compromise", th: "คีย์ถูกเปิดเผย", en: "Key Compromise" },
  { value: "ca_compromise", th: "CA ถูกเปิดเผย", en: "CA Compromise" },
  { value: "affiliation_changed", th: "เปลี่ยนสังกัด", en: "Affiliation Changed" },
  { value: "superseded", th: "ถูกแทนที่", en: "Superseded" },
  { value: "cessation_of_operation", th: "หยุดดำเนินการ", en: "Cessation of Operation" },
  { value: "certificate_hold", th: "ระงับชั่วคราว", en: "Certificate Hold" },
  { value: "privilege_withdrawn", th: "ถอนสิทธิ์", en: "Privilege Withdrawn" },
  { value: "unspecified", th: "ไม่ระบุ", en: "Unspecified" },
];

export default function CrlManagement() {
  const { language } = useI18n();
  const isTh = language === "th";
  const [search, setSearch] = useState("");
  const [revokeDialog, setRevokeDialog] = useState(false);
  const [selectedKeyId, setSelectedKeyId] = useState<number | null>(null);
  const [reason, setReason] = useState("key_compromise");
  const [notes, setNotes] = useState("");
  const [reinstateId, setReinstateId] = useState<number | null>(null);
  const [reinstateNotes, setReinstateNotes] = useState("");

  const crlList = trpc.crl.list.useQuery({ limit: 100, offset: 0 });
  const crlStats = trpc.crl.stats.useQuery();
  const signingKeys = trpc.signingKeys.listAll.useQuery();
  const utils = trpc.useUtils();

  const revokeMutation = trpc.crl.revokeCertificate.useMutation({
    onSuccess: () => {
      toast.success(isTh ? "เพิกถอนใบรับรองสำเร็จ" : "Certificate revoked successfully");
      setRevokeDialog(false);
      setSelectedKeyId(null);
      setReason("key_compromise");
      setNotes("");
      utils.crl.list.invalidate();
      utils.crl.stats.invalidate();
      utils.signingKeys.listAll.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const reinstateMutation = trpc.crl.reinstate.useMutation({
    onSuccess: () => {
      toast.success(isTh ? "คืนสถานะใบรับรองสำเร็จ" : "Certificate reinstated successfully");
      setReinstateId(null);
      setReinstateNotes("");
      utils.crl.list.invalidate();
      utils.crl.stats.invalidate();
      utils.signingKeys.listAll.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const activeKeys = useMemo(() => {
    if (!signingKeys.data) return [];
    return (signingKeys.data as any[]).filter((k) => k.status === "active");
  }, [signingKeys.data]);

  const filteredEntries = useMemo(() => {
    if (!crlList.data) return [];
    if (!search) return crlList.data;
    const s = search.toLowerCase();
    return (crlList.data as any[]).filter(
      (e) =>
        (e.userName || "").toLowerCase().includes(s) ||
        (e.certificateSerial || "").toLowerCase().includes(s) ||
        (e.fingerprint || "").toLowerCase().includes(s) ||
        (e.caName || "").toLowerCase().includes(s)
    );
  }, [crlList.data, search]);

  const statusBadge = (status: string) => {
    switch (status) {
      case "revoked":
        return <Badge variant="destructive" className="gap-1"><Ban className="h-3 w-3" />{isTh ? "เพิกถอน" : "Revoked"}</Badge>;
      case "hold":
        return <Badge variant="outline" className="gap-1 border-amber-500 text-amber-600"><Clock className="h-3 w-3" />{isTh ? "ระงับชั่วคราว" : "On Hold"}</Badge>;
      case "reinstated":
        return <Badge variant="outline" className="gap-1 border-green-500 text-green-600"><CheckCircle2 className="h-3 w-3" />{isTh ? "คืนสถานะ" : "Reinstated"}</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const stats = crlStats.data || { total: 0, revoked: 0, hold: 0, reinstated: 0 };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <ShieldX className="h-6 w-6 text-destructive" />
            {isTh ? "จัดการ Certificate Revocation List (CRL)" : "CRL Management"}
          </h1>
          <p className="text-muted-foreground mt-1">
            {isTh ? "เพิกถอน ระงับ และคืนสถานะใบรับรองดิจิทัล" : "Revoke, hold, and reinstate digital certificates"}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setRevokeDialog(true)} className="gap-2 shrink-0">
          <ShieldAlert className="h-4 w-4" />
          {isTh ? "เพิกถอนใบรับรอง" : "Revoke Certificate"}
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card><CardContent className="pt-4 pb-3 px-4"><div className="text-2xl font-bold">{stats.total}</div><div className="text-xs text-muted-foreground">{isTh ? "รายการทั้งหมด" : "Total Entries"}</div></CardContent></Card>
        <Card><CardContent className="pt-4 pb-3 px-4"><div className="text-2xl font-bold text-destructive">{stats.revoked}</div><div className="text-xs text-muted-foreground">{isTh ? "เพิกถอนแล้ว" : "Revoked"}</div></CardContent></Card>
        <Card><CardContent className="pt-4 pb-3 px-4"><div className="text-2xl font-bold text-amber-600">{stats.hold}</div><div className="text-xs text-muted-foreground">{isTh ? "ระงับชั่วคราว" : "On Hold"}</div></CardContent></Card>
        <Card><CardContent className="pt-4 pb-3 px-4"><div className="text-2xl font-bold text-green-600">{stats.reinstated}</div><div className="text-xs text-muted-foreground">{isTh ? "คืนสถานะแล้ว" : "Reinstated"}</div></CardContent></Card>
      </div>

      {/* CRL Table */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <CardTitle className="text-lg">{isTh ? "รายการ CRL" : "CRL Entries"}</CardTitle>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder={isTh ? "ค้นหา..." : "Search..."} value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-9" />
              </div>
              <Button variant="ghost" size="icon" className="h-9 w-9 shrink-0" onClick={() => { crlList.refetch(); crlStats.refetch(); }}>
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredEntries.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <ShieldCheck className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p>{isTh ? "ยังไม่มีรายการ CRL" : "No CRL entries yet"}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>#</TableHead>
                    <TableHead>{isTh ? "ผู้ใช้" : "User"}</TableHead>
                    <TableHead>Fingerprint</TableHead>
                    <TableHead>CA</TableHead>
                    <TableHead>{isTh ? "เหตุผล" : "Reason"}</TableHead>
                    <TableHead>{isTh ? "สถานะ" : "Status"}</TableHead>
                    <TableHead>{isTh ? "วันที่" : "Date"}</TableHead>
                    <TableHead>{isTh ? "โดย" : "By"}</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEntries.map((entry: any) => (
                    <TableRow key={entry.id}>
                      <TableCell className="font-mono text-xs">{entry.id}</TableCell>
                      <TableCell className="font-medium">{entry.userName || "-"}</TableCell>
                      <TableCell className="font-mono text-xs max-w-[120px] truncate">{entry.fingerprint?.slice(0, 16) || "-"}...</TableCell>
                      <TableCell>{entry.caName || "-"}</TableCell>
                      <TableCell className="text-xs">{REVOCATION_REASONS.find((r) => r.value === entry.revocationReason)?.[language as "th" | "en"] || entry.revocationReason}</TableCell>
                      <TableCell>{statusBadge(entry.status)}</TableCell>
                      <TableCell className="text-xs">{entry.revokedAt ? new Date(entry.revokedAt).toLocaleDateString("th-TH") : "-"}</TableCell>
                      <TableCell className="text-xs">{entry.revokedByName || "-"}</TableCell>
                      <TableCell>
                        {entry.status === "hold" && (
                          <Button variant="ghost" size="sm" className="h-7 text-xs gap-1" onClick={() => setReinstateId(entry.id)}>
                            <RotateCcw className="h-3 w-3" />{isTh ? "คืนสถานะ" : "Reinstate"}
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Revoke Dialog */}
      <Dialog open={revokeDialog} onOpenChange={setRevokeDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><AlertTriangle className="h-5 w-5 text-destructive" />{isTh ? "เพิกถอนใบรับรอง" : "Revoke Certificate"}</DialogTitle>
            <DialogDescription>{isTh ? "เลือก Signing Key ที่ต้องการเพิกถอนและระบุเหตุผล" : "Select a signing key to revoke and provide a reason"}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Signing Key</Label>
              <Select value={selectedKeyId ? String(selectedKeyId) : ""} onValueChange={(v) => setSelectedKeyId(Number(v))}>
                <SelectTrigger><SelectValue placeholder={isTh ? "เลือก Signing Key..." : "Select signing key..."} /></SelectTrigger>
                <SelectContent>
                  {activeKeys.map((k: any) => (
                    <SelectItem key={k.id} value={String(k.id)}>{k.keyAlias || k.fingerprint?.slice(0, 16)} — {k.userName || `User #${k.userId}`}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>{isTh ? "เหตุผลการเพิกถอน" : "Revocation Reason"}</Label>
              <Select value={reason} onValueChange={setReason}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{REVOCATION_REASONS.map((r) => (<SelectItem key={r.value} value={r.value}>{r[language as "th" | "en"]}</SelectItem>))}</SelectContent>
              </Select>
            </div>
            <div>
              <Label>{isTh ? "หมายเหตุ" : "Notes"}</Label>
              <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={isTh ? "หมายเหตุเพิ่มเติม..." : "Additional notes..."} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRevokeDialog(false)}>{isTh ? "ยกเลิก" : "Cancel"}</Button>
            <Button variant="destructive" disabled={!selectedKeyId || revokeMutation.isPending} onClick={() => {
              if (!selectedKeyId) return;
              revokeMutation.mutate({ signingKeyId: selectedKeyId, revocationReason: reason as any, notes: notes || undefined });
            }}>
              {revokeMutation.isPending ? (isTh ? "กำลังดำเนินการ..." : "Processing...") : (isTh ? "เพิกถอน" : "Revoke")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reinstate Dialog */}
      <Dialog open={reinstateId !== null} onOpenChange={(open) => { if (!open) setReinstateId(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><RotateCcw className="h-5 w-5 text-green-600" />{isTh ? "คืนสถานะใบรับรอง" : "Reinstate Certificate"}</DialogTitle>
            <DialogDescription>{isTh ? "คืนสถานะใบรับรองที่ถูกระงับชั่วคราว" : "Reinstate a certificate that was placed on hold"}</DialogDescription>
          </DialogHeader>
          <div>
            <Label>{isTh ? "หมายเหตุ" : "Notes"}</Label>
            <Textarea value={reinstateNotes} onChange={(e) => setReinstateNotes(e.target.value)} placeholder={isTh ? "เหตุผลในการคืนสถานะ..." : "Reason for reinstatement..."} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReinstateId(null)}>{isTh ? "ยกเลิก" : "Cancel"}</Button>
            <Button className="bg-green-600 hover:bg-green-700 text-white" disabled={reinstateMutation.isPending} onClick={() => {
              if (reinstateId === null) return;
              reinstateMutation.mutate({ id: reinstateId, notes: reinstateNotes || undefined });
            }}>
              {reinstateMutation.isPending ? (isTh ? "กำลังดำเนินการ..." : "Processing...") : (isTh ? "คืนสถานะ" : "Reinstate")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
