import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import {
  RefreshCw, Clock, CheckCircle2, XCircle, AlertTriangle,
  Calendar, FileText, Search, Timer, Shield
} from "lucide-react";

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  pending: { label: "รอพิจารณา", color: "bg-amber-100 text-amber-800 border-amber-200", icon: <Clock className="w-3 h-3" /> },
  approved: { label: "อนุมัติ", color: "bg-green-100 text-green-800 border-green-200", icon: <CheckCircle2 className="w-3 h-3" /> },
  rejected: { label: "ปฏิเสธ", color: "bg-red-100 text-red-800 border-red-200", icon: <XCircle className="w-3 h-3" /> },
};

export default function PermitRenewal() {
  const { user } = useAuth();
  const { t } = useI18n();
  const isOfficer = user?.role === "admin" || user?.role === "officer";

  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [showApproveDialog, setShowApproveDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [selectedRenewal, setSelectedRenewal] = useState<any>(null);
  const [newExpiryDate, setNewExpiryDate] = useState("");
  const [reviewNotes, setReviewNotes] = useState("");

  const renewalsQuery = trpc.permitRenewal.list.useQuery({ status: statusFilter !== "all" ? statusFilter : undefined });
  const statsQuery = trpc.permitRenewal.stats.useQuery();
  const expiringQuery = trpc.permitRenewal.expiring.useQuery({ daysAhead: 90 });

  const approveMutation = trpc.permitRenewal.approve.useMutation({
    onSuccess: () => {
      toast.success("อนุมัติต่ออายุใบอนุญาตสำเร็จ");
      renewalsQuery.refetch();
      statsQuery.refetch();
      setShowApproveDialog(false);
      setSelectedRenewal(null);
      setNewExpiryDate("");
      setReviewNotes("");
    },
    onError: (err) => toast.error(err.message),
  });

  const rejectMutation = trpc.permitRenewal.reject.useMutation({
    onSuccess: () => {
      toast.success("ปฏิเสธคำขอต่ออายุแล้ว");
      renewalsQuery.refetch();
      statsQuery.refetch();
      setShowRejectDialog(false);
      setSelectedRenewal(null);
      setReviewNotes("");
    },
    onError: (err) => toast.error(err.message),
  });

  const stats = statsQuery.data;
  const renewals = renewalsQuery.data || [];
  const expiring = expiringQuery.data || [];

  const filteredRenewals = useMemo(() => {
    if (!searchTerm) return renewals;
    const s = searchTerm.toLowerCase();
    return renewals.filter((r: any) =>
      r.permitNumber?.toLowerCase().includes(s) ||
      r.holderName?.toLowerCase().includes(s) ||
      r.requesterName?.toLowerCase().includes(s)
    );
  }, [renewals, searchTerm]);

  const formatDate = (d: any) => {
    if (!d) return "-";
    return new Date(d).toLocaleDateString("th-TH", { year: "numeric", month: "long", day: "numeric" });
  };

  const getDaysUntilExpiry = (d: any) => {
    if (!d) return 999;
    const diff = new Date(d).getTime() - Date.now();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <RefreshCw className="w-7 h-7 text-green-600" />
            ต่ออายุใบอนุญาต
          </h1>
          <p className="text-muted-foreground mt-1">จัดการคำขอต่ออายุใบอนุญาตและแจ้งเตือนใบอนุญาตใกล้หมดอายุ</p>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Card className="border-amber-200 bg-amber-50/50">
            <CardContent className="p-4 text-center">
              <Clock className="w-6 h-6 text-amber-600 mx-auto mb-1" />
              <div className="text-2xl font-bold text-amber-700">{stats.pendingRenewals}</div>
              <div className="text-xs text-amber-600">รอพิจารณา</div>
            </CardContent>
          </Card>
          <Card className="border-green-200 bg-green-50/50">
            <CardContent className="p-4 text-center">
              <CheckCircle2 className="w-6 h-6 text-green-600 mx-auto mb-1" />
              <div className="text-2xl font-bold text-green-700">{stats.approvedRenewals}</div>
              <div className="text-xs text-green-600">อนุมัติแล้ว</div>
            </CardContent>
          </Card>
          <Card className="border-red-200 bg-red-50/50">
            <CardContent className="p-4 text-center">
              <XCircle className="w-6 h-6 text-red-600 mx-auto mb-1" />
              <div className="text-2xl font-bold text-red-700">{stats.rejectedRenewals}</div>
              <div className="text-xs text-red-600">ปฏิเสธ</div>
            </CardContent>
          </Card>
          <Card className="border-orange-200 bg-orange-50/50">
            <CardContent className="p-4 text-center">
              <AlertTriangle className="w-6 h-6 text-orange-600 mx-auto mb-1" />
              <div className="text-2xl font-bold text-orange-700">{stats.expiringIn30Days}</div>
              <div className="text-xs text-orange-600">หมดอายุใน 30 วัน</div>
            </CardContent>
          </Card>
          <Card className="border-blue-200 bg-blue-50/50">
            <CardContent className="p-4 text-center">
              <Timer className="w-6 h-6 text-blue-600 mx-auto mb-1" />
              <div className="text-2xl font-bold text-blue-700">{stats.expiringIn90Days}</div>
              <div className="text-xs text-blue-600">หมดอายุใน 90 วัน</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Expiring Permits Alert */}
      {expiring.length > 0 && (
        <Card className="border-orange-300 bg-gradient-to-r from-orange-50 to-amber-50">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2 text-orange-700">
              <AlertTriangle className="w-5 h-5" />
              ใบอนุญาตใกล้หมดอายุ ({expiring.length} ใบ)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {expiring.slice(0, 10).map((p: any) => {
                const days = getDaysUntilExpiry(p.expiryDate);
                return (
                  <div key={p.id} className="flex items-center justify-between p-2 bg-white/70 rounded-lg border border-orange-100">
                    <div className="flex items-center gap-3">
                      <FileText className="w-4 h-4 text-orange-500" />
                      <div>
                        <span className="font-medium text-sm">{p.permitNumber}</span>
                        <span className="text-xs text-muted-foreground ml-2">{p.holderName}</span>
                      </div>
                    </div>
                    <Badge variant="outline" className={days <= 30 ? "border-red-300 text-red-700 bg-red-50" : "border-orange-300 text-orange-700 bg-orange-50"}>
                      {days <= 0 ? "หมดอายุแล้ว" : `อีก ${days} วัน`}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="ค้นหาเลขที่ใบอนุญาต, ชื่อผู้ถือ..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">ทุกสถานะ</SelectItem>
            <SelectItem value="pending">รอพิจารณา</SelectItem>
            <SelectItem value="approved">อนุมัติ</SelectItem>
            <SelectItem value="rejected">ปฏิเสธ</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Renewals List */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">คำขอต่ออายุใบอนุญาต ({filteredRenewals.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredRenewals.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <RefreshCw className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>ยังไม่มีคำขอต่ออายุใบอนุญาต</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredRenewals.map((r: any) => {
                const sc = STATUS_CONFIG[r.status] || STATUS_CONFIG.pending;
                return (
                  <div key={r.id} className="border rounded-lg p-4 hover:bg-accent/30 transition-colors">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="outline" className={sc.color}>
                            {sc.icon}
                            <span className="ml-1">{sc.label}</span>
                          </Badge>
                          <span className="font-mono text-sm font-medium">{r.permitNumber}</span>
                        </div>
                        <p className="text-sm text-muted-foreground">{r.holderName} &middot; {r.serviceType}</p>
                        <p className="text-sm mt-1"><span className="text-muted-foreground">เหตุผล:</span> {r.reason}</p>
                        <div className="flex flex-wrap gap-4 mt-2 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            หมดอายุเดิม: {formatDate(r.currentExpiryDate)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            ขอต่อถึง: {formatDate(r.requestedExpiryDate)}
                          </span>
                          <span>ผู้ขอ: {r.requesterName}</span>
                          <span>วันที่ขอ: {formatDate(r.createdAt)}</span>
                        </div>
                        {r.reviewNotes && (
                          <p className="text-xs mt-2 p-2 bg-muted/50 rounded">
                            <span className="font-medium">หมายเหตุผู้พิจารณา:</span> {r.reviewNotes}
                          </p>
                        )}
                        {r.newExpiryDate && (
                          <p className="text-xs mt-1 text-green-600">
                            <Shield className="w-3 h-3 inline mr-1" />
                            วันหมดอายุใหม่: {formatDate(r.newExpiryDate)}
                          </p>
                        )}
                      </div>
                      {isOfficer && r.status === "pending" && (
                        <div className="flex gap-2 shrink-0">
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-green-600 border-green-300 hover:bg-green-50"
                            onClick={() => {
                              setSelectedRenewal(r);
                              setNewExpiryDate(r.requestedExpiryDate ? new Date(r.requestedExpiryDate).toISOString().split("T")[0] : "");
                              setShowApproveDialog(true);
                            }}
                          >
                            <CheckCircle2 className="w-4 h-4 mr-1" />
                            อนุมัติ
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-red-600 border-red-300 hover:bg-red-50"
                            onClick={() => {
                              setSelectedRenewal(r);
                              setShowRejectDialog(true);
                            }}
                          >
                            <XCircle className="w-4 h-4 mr-1" />
                            ปฏิเสธ
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Approve Dialog */}
      <Dialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
              อนุมัติต่ออายุใบอนุญาต
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {selectedRenewal && (
              <div className="p-3 bg-muted/50 rounded-lg text-sm">
                <p><strong>เลขที่:</strong> {selectedRenewal.permitNumber}</p>
                <p><strong>ผู้ถือ:</strong> {selectedRenewal.holderName}</p>
                <p><strong>หมดอายุเดิม:</strong> {formatDate(selectedRenewal.currentExpiryDate)}</p>
              </div>
            )}
            <div>
              <label className="text-sm font-medium mb-1 block">วันหมดอายุใหม่</label>
              <Input
                type="date"
                value={newExpiryDate}
                onChange={(e) => setNewExpiryDate(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">หมายเหตุ (ถ้ามี)</label>
              <Textarea
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                placeholder="หมายเหตุเพิ่มเติม..."
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowApproveDialog(false)}>ยกเลิก</Button>
            <Button
              className="bg-green-600 hover:bg-green-700"
              disabled={!newExpiryDate || approveMutation.isPending}
              onClick={() => {
                if (selectedRenewal && newExpiryDate) {
                  approveMutation.mutate({
                    id: selectedRenewal.id,
                    newExpiryDate: new Date(newExpiryDate),
                    reviewNotes: reviewNotes || undefined,
                  });
                }
              }}
            >
              {approveMutation.isPending ? "กำลังดำเนินการ..." : "อนุมัติ"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <XCircle className="w-5 h-5 text-red-600" />
              ปฏิเสธคำขอต่ออายุ
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {selectedRenewal && (
              <div className="p-3 bg-muted/50 rounded-lg text-sm">
                <p><strong>เลขที่:</strong> {selectedRenewal.permitNumber}</p>
                <p><strong>ผู้ถือ:</strong> {selectedRenewal.holderName}</p>
              </div>
            )}
            <div>
              <label className="text-sm font-medium mb-1 block">เหตุผลในการปฏิเสธ <span className="text-red-500">*</span></label>
              <Textarea
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                placeholder="ระบุเหตุผลในการปฏิเสธ..."
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRejectDialog(false)}>ยกเลิก</Button>
            <Button
              variant="destructive"
              disabled={!reviewNotes.trim() || rejectMutation.isPending}
              onClick={() => {
                if (selectedRenewal && reviewNotes.trim()) {
                  rejectMutation.mutate({
                    id: selectedRenewal.id,
                    reviewNotes: reviewNotes.trim(),
                  });
                }
              }}
            >
              {rejectMutation.isPending ? "กำลังดำเนินการ..." : "ปฏิเสธ"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
