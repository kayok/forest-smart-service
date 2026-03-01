import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Activity, RefreshCw, CheckCircle2, AlertTriangle, XCircle, Wifi, WifiOff, Clock, Loader2, Server, Shield, Key, AlertCircle } from "lucide-react";

export default function CaHealthDashboard() {
  const { language } = useI18n();
  const isTh = language === "th";
  const [historyDialog, setHistoryDialog] = useState<number | null>(null);
  const [isChecking, setIsChecking] = useState(false);

  const summary = trpc.caHealth.summary.useQuery();
  const history = trpc.caHealth.history.useQuery({ caConfigId: historyDialog ?? undefined, limit: 20 }, { enabled: historyDialog !== null });
  const checkAllMutation = trpc.caHealth.checkAll.useMutation({
    onSuccess: (data) => {
      toast.success(isTh ? `ตรวจสอบ ${data.results.length} CA providers สำเร็จ` : `Checked ${data.results.length} CA providers`);
      setIsChecking(false);
      summary.refetch();
    },
    onError: (e) => { toast.error(e.message); setIsChecking(false); },
  });
  const checkOneMutation = trpc.caHealth.checkOne.useMutation({
    onSuccess: (data) => {
      toast.success(isTh ? `ตรวจสอบ ${data.caName} สำเร็จ: ${data.status}` : `Checked ${data.caName}: ${data.status}`);
      summary.refetch();
    },
    onError: (e) => toast.error(e.message),
  });

  const statusBadge = (status: string) => {
    switch (status) {
      case "healthy": return <Badge className="gap-1 bg-green-600"><CheckCircle2 className="h-3 w-3" />{isTh ? "ปกติ" : "Healthy"}</Badge>;
      case "degraded": return <Badge className="gap-1 bg-amber-600"><AlertTriangle className="h-3 w-3" />{isTh ? "ช้า" : "Degraded"}</Badge>;
      case "down": return <Badge variant="destructive" className="gap-1"><WifiOff className="h-3 w-3" />{isTh ? "ไม่ตอบสนอง" : "Down"}</Badge>;
      case "error": return <Badge variant="destructive" className="gap-1"><XCircle className="h-3 w-3" />{isTh ? "ข้อผิดพลาด" : "Error"}</Badge>;
      default: return <Badge variant="secondary" className="gap-1"><Clock className="h-3 w-3" />{isTh ? "ยังไม่ตรวจ" : "Not Checked"}</Badge>;
    }
  };

  const statusIcon = (status: string) => {
    switch (status) {
      case "healthy": return <div className="h-3 w-3 rounded-full bg-green-500 animate-pulse" />;
      case "degraded": return <div className="h-3 w-3 rounded-full bg-amber-500 animate-pulse" />;
      case "down": case "error": return <div className="h-3 w-3 rounded-full bg-red-500" />;
      default: return <div className="h-3 w-3 rounded-full bg-gray-400" />;
    }
  };

  const summaryData = (summary.data || []) as any[];
  const healthyCnt = summaryData.filter((s) => s.lastCheck?.status === "healthy").length;
  const degradedCnt = summaryData.filter((s) => s.lastCheck?.status === "degraded").length;
  const totalCerts = summaryData.reduce((a: number, s: any) => a + (s.activeCertCount || 0), 0);
  const expiringCerts = summaryData.reduce((a: number, s: any) => a + (s.expiringCertCount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Activity className="h-6 w-6 text-primary" />
            {isTh ? "สถานะ CA Provider" : "CA Health Dashboard"}
          </h1>
          <p className="text-muted-foreground mt-1">
            {isTh ? "ตรวจสอบสถานะการเชื่อมต่อ จำนวนใบรับรอง และระยะเวลาหมดอายุ" : "Monitor connectivity, certificate counts, and expiry timelines"}
          </p>
        </div>
        <Button size="sm" onClick={() => { setIsChecking(true); checkAllMutation.mutate(); }} disabled={isChecking} className="gap-2 shrink-0">
          {isChecking ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          {isTh ? "ตรวจสอบทั้งหมด" : "Check All"}
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        <Card><CardContent className="pt-4 pb-3 px-4"><div className="flex items-center gap-2 mb-1"><Server className="h-4 w-4 text-muted-foreground" /></div><div className="text-2xl font-bold">{summaryData.length}</div><div className="text-xs text-muted-foreground">{isTh ? "CA ทั้งหมด" : "Total CAs"}</div></CardContent></Card>
        <Card><CardContent className="pt-4 pb-3 px-4"><div className="flex items-center gap-2 mb-1"><Wifi className="h-4 w-4 text-green-600" /></div><div className="text-2xl font-bold text-green-600">{healthyCnt}</div><div className="text-xs text-muted-foreground">{isTh ? "ปกติ" : "Healthy"}</div></CardContent></Card>
        <Card><CardContent className="pt-4 pb-3 px-4"><div className="flex items-center gap-2 mb-1"><AlertCircle className="h-4 w-4 text-amber-600" /></div><div className="text-2xl font-bold text-amber-600">{degradedCnt}</div><div className="text-xs text-muted-foreground">{isTh ? "ช้า/มีปัญหา" : "Degraded"}</div></CardContent></Card>
        <Card><CardContent className="pt-4 pb-3 px-4"><div className="flex items-center gap-2 mb-1"><Key className="h-4 w-4 text-primary" /></div><div className="text-2xl font-bold">{totalCerts}</div><div className="text-xs text-muted-foreground">{isTh ? "ใบรับรองทั้งหมด" : "Active Certs"}</div></CardContent></Card>
        <Card><CardContent className="pt-4 pb-3 px-4"><div className="flex items-center gap-2 mb-1"><AlertTriangle className="h-4 w-4 text-amber-600" /></div><div className="text-2xl font-bold text-amber-600">{expiringCerts}</div><div className="text-xs text-muted-foreground">{isTh ? "ใกล้หมดอายุ" : "Expiring"}</div></CardContent></Card>
      </div>

      {/* CA Provider Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {summaryData.map((ca: any) => (
          <Card key={ca.caConfigId} className="relative overflow-hidden">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {statusIcon(ca.lastCheck?.status || "unknown")}
                  <CardTitle className="text-base">{ca.caName}</CardTitle>
                </div>
                {ca.isActive ? (
                  <Badge variant="outline" className="text-xs border-green-500 text-green-600">{isTh ? "เปิดใช้" : "Active"}</Badge>
                ) : (
                  <Badge variant="secondary" className="text-xs">{isTh ? "ปิดใช้" : "Inactive"}</Badge>
                )}
              </div>
              <CardDescription className="text-xs">
                {ca.lastCheck ? (
                  <>{isTh ? "ตรวจล่าสุด" : "Last check"}: {new Date(ca.lastCheck.checkedAt).toLocaleString("th-TH")}{ca.lastCheck.latencyMs !== null && <> · {ca.lastCheck.latencyMs}ms</>}</>
                ) : (isTh ? "ยังไม่เคยตรวจสอบ" : "Never checked")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between mb-3">
                {ca.lastCheck ? statusBadge(ca.lastCheck.status) : statusBadge("unknown")}
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-muted/50 rounded-lg p-2"><div className="text-lg font-bold text-green-600">{ca.activeCertCount}</div><div className="text-[10px] text-muted-foreground">{isTh ? "ใช้งาน" : "Active"}</div></div>
                <div className="bg-muted/50 rounded-lg p-2"><div className="text-lg font-bold text-amber-600">{ca.expiringCertCount}</div><div className="text-[10px] text-muted-foreground">{isTh ? "ใกล้หมด" : "Expiring"}</div></div>
                <div className="bg-muted/50 rounded-lg p-2"><div className="text-lg font-bold text-destructive">{ca.revokedCertCount}</div><div className="text-[10px] text-muted-foreground">{isTh ? "เพิกถอน" : "Revoked"}</div></div>
              </div>
              <div className="flex items-center gap-2 mt-3">
                <Button variant="outline" size="sm" className="flex-1 h-8 text-xs" onClick={() => setHistoryDialog(ca.caConfigId)}>
                  <Clock className="h-3 w-3 mr-1" />{isTh ? "ประวัติ" : "History"}
                </Button>
                <Button variant="outline" size="sm" className="flex-1 h-8 text-xs" disabled={checkOneMutation.isPending} onClick={() => checkOneMutation.mutate({ caConfigId: ca.caConfigId })}>
                  <RefreshCw className="h-3 w-3 mr-1" />{isTh ? "ตรวจสอบ" : "Check"}
                </Button>
              </div>
              {ca.lastCheck?.errorMessage && (
                <div className="mt-2 p-2 bg-destructive/10 rounded text-xs text-destructive">{ca.lastCheck.errorMessage}</div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {summaryData.length === 0 && (
        <Card><CardContent className="py-12 text-center text-muted-foreground">
          <Shield className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p>{isTh ? "ยังไม่มี CA Provider ที่กำหนดค่า" : "No CA providers configured"}</p>
          <p className="text-xs mt-1">{isTh ? "กรุณาเพิ่ม CA Provider ในหน้าจัดการ CA" : "Please add CA providers in CA Config page"}</p>
        </CardContent></Card>
      )}

      {/* History Dialog */}
      <Dialog open={historyDialog !== null} onOpenChange={(open) => { if (!open) setHistoryDialog(null); }}>
        <DialogContent className="max-w-2xl max-h-[70vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{isTh ? "ประวัติการตรวจสอบ" : "Health Check History"}</DialogTitle>
            <DialogDescription>{summaryData.find((s: any) => s.caConfigId === historyDialog)?.caName || ""}</DialogDescription>
          </DialogHeader>
          {history.isLoading ? (
            <div className="flex justify-center py-8"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{isTh ? "เวลา" : "Time"}</TableHead>
                    <TableHead>{isTh ? "สถานะ" : "Status"}</TableHead>
                    <TableHead>{isTh ? "เวลาตอบ" : "Latency"}</TableHead>
                    <TableHead>{isTh ? "ใบรับรอง" : "Certs"}</TableHead>
                    <TableHead>{isTh ? "ข้อผิดพลาด" : "Error"}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {((history.data || []) as any[]).map((h: any) => (
                    <TableRow key={h.id}>
                      <TableCell className="text-xs">{new Date(h.checkedAt).toLocaleString("th-TH")}</TableCell>
                      <TableCell>{statusBadge(h.status)}</TableCell>
                      <TableCell className="text-xs">{h.latencyMs !== null ? `${h.latencyMs}ms` : "-"}</TableCell>
                      <TableCell className="text-xs">
                        <span className="text-green-600">{h.activeCertCount || 0}</span>
                        {(h.expiringCertCount || 0) > 0 && <> / <span className="text-amber-600">{h.expiringCertCount}</span></>}
                      </TableCell>
                      <TableCell className="text-xs text-destructive max-w-[200px] truncate">{h.errorMessage || "-"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
