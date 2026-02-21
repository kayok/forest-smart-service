import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { Loader2, CheckCircle2, XCircle, Clock, UserCog, Search, Filter } from "lucide-react";
import { getRoleLabel, getRoleColor, ROLE_CATALOG, getRolesByTier, type RoleTier } from "@shared/roles";

const TIER_LABELS: Record<RoleTier, { th: string; en: string }> = {
  HQ: { th: "ส่วนกลาง", en: "Headquarters" },
  Regional: { th: "ภูมิภาค (สจป.)", en: "Regional (สจป.)" },
  Province: { th: "จังหวัด", en: "Province" },
  FieldCenter: { th: "ศูนย์ป่าไม้", en: "Forest Center" },
  External: { th: "ภายนอก", en: "External" },
};

export function RoleChangeRequestsPanel({ isTh }: { isTh: boolean }) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [reviewDialog, setReviewDialog] = useState<any>(null);
  const [reviewNote, setReviewNote] = useState("");
  const [createDialog, setCreateDialog] = useState(false);
  const [newRequest, setNewRequest] = useState({ userId: 0, currentRole: "", requestedRole: "", reason: "" });

  const { data: requests, isLoading, refetch } = trpc.admin.roleChangeRequests.useQuery({ status: statusFilter === "all" ? undefined : statusFilter });
  const { data: users } = trpc.admin.users.useQuery();
  const createMut = trpc.admin.createRoleChangeRequest.useMutation({
    onSuccess: () => { toast.success(isTh ? "สร้างคำขอสำเร็จ" : "Request created"); refetch(); setCreateDialog(false); },
    onError: (e: any) => toast.error(e.message),
  });
  const reviewMut = trpc.admin.reviewRoleChangeRequest.useMutation({
    onSuccess: () => { toast.success(isTh ? "ดำเนินการสำเร็จ" : "Review completed"); refetch(); setReviewDialog(null); setReviewNote(""); },
    onError: (e: any) => toast.error(e.message),
  });

  const filteredRequests = (requests || []).filter((r: any) => {
    if (!search) return true;
    const s = search.toLowerCase();
    return r.requestedByName?.toLowerCase().includes(s) || r.currentRole?.toLowerCase().includes(s) || r.requestedRole?.toLowerCase().includes(s);
  });

  const statusBadge = (status: string) => {
    if (status === "pending") return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-300"><Clock className="h-3 w-3 mr-1" />{isTh ? "รอดำเนินการ" : "Pending"}</Badge>;
    if (status === "approved") return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300"><CheckCircle2 className="h-3 w-3 mr-1" />{isTh ? "อนุมัติ" : "Approved"}</Badge>;
    return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-300"><XCircle className="h-3 w-3 mr-1" />{isTh ? "ปฏิเสธ" : "Rejected"}</Badge>;
  };

  const pendingCount = (requests || []).filter((r: any) => r.status === "pending").length;

  return (
    <>
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <UserCog className="h-5 w-5 text-green-600" />
              {isTh ? "คำขอเปลี่ยนบทบาท (Maker-Checker)" : "Role Change Requests (Maker-Checker)"}
              {pendingCount > 0 && <Badge className="bg-yellow-500 text-white ml-2">{pendingCount}</Badge>}
            </CardTitle>
            <Button size="sm" onClick={() => setCreateDialog(true)} className="bg-green-600 hover:bg-green-700 text-white gap-1.5">
              <UserCog className="h-4 w-4" />
              {isTh ? "สร้างคำขอ" : "New Request"}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {isTh
              ? "ระบบ Maker-Checker: ผู้ดูแลระบบ (Maker) สร้างคำขอเปลี่ยนบทบาท → ผู้ดูแลระบบอีกคน (Checker) อนุมัติหรือปฏิเสธ ตาม พ.ร.บ.คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 และมาตรฐาน ISO 27001"
              : "Maker-Checker: Admin (Maker) creates role change request → Another admin (Checker) approves or rejects per PDPA B.E. 2562 & ISO 27001"}
          </p>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder={isTh ? "ค้นหา..." : "Search..."} value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 h-9" />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40 h-9">
                <Filter className="h-3.5 w-3.5 mr-1.5" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{isTh ? "ทั้งหมด" : "All"}</SelectItem>
                <SelectItem value="pending">{isTh ? "รอดำเนินการ" : "Pending"}</SelectItem>
                <SelectItem value="approved">{isTh ? "อนุมัติแล้ว" : "Approved"}</SelectItem>
                <SelectItem value="rejected">{isTh ? "ปฏิเสธแล้ว" : "Rejected"}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-green-600" /></div>
          ) : filteredRequests.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">
              <UserCog className="h-10 w-10 mx-auto mb-2 opacity-30" />
              <p>{isTh ? "ไม่มีคำขอเปลี่ยนบทบาท" : "No role change requests"}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">#</TableHead>
                    <TableHead>{isTh ? "ผู้ใช้" : "User"}</TableHead>
                    <TableHead>{isTh ? "บทบาทปัจจุบัน" : "Current Role"}</TableHead>
                    <TableHead>{isTh ? "บทบาทที่ขอ" : "Requested Role"}</TableHead>
                    <TableHead>{isTh ? "ผู้ร้องขอ" : "Requested By"}</TableHead>
                    <TableHead>{isTh ? "สถานะ" : "Status"}</TableHead>
                    <TableHead>{isTh ? "วันที่" : "Date"}</TableHead>
                    <TableHead className="text-right">{isTh ? "จัดการ" : "Actions"}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRequests.map((req: any) => {
                    const targetUser = users?.find((u: any) => u.id === req.userId);
                    return (
                      <TableRow key={req.id}>
                        <TableCell className="font-mono text-xs">{req.id}</TableCell>
                        <TableCell>
                          <div className="font-medium text-sm">{targetUser?.name || `User #${req.userId}`}</div>
                          <div className="text-xs text-muted-foreground">{targetUser?.email || ""}</div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={getRoleColor(req.currentRole)}>
                            {getRoleLabel(req.currentRole, isTh ? "th" : "en")}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={getRoleColor(req.requestedRole)}>
                            {getRoleLabel(req.requestedRole, isTh ? "th" : "en")}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm">{req.requestedByName || `#${req.requestedBy}`}</TableCell>
                        <TableCell>{statusBadge(req.status)}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{new Date(req.createdAt).toLocaleDateString(isTh ? "th-TH" : "en-US")}</TableCell>
                        <TableCell className="text-right">
                          {req.status === "pending" ? (
                            <div className="flex gap-1 justify-end">
                              <Button size="sm" variant="outline" className="h-7 text-green-700 border-green-300 hover:bg-green-50" onClick={() => { setReviewDialog({ ...req, action: "approved" }); setReviewNote(""); }}>
                                <CheckCircle2 className="h-3.5 w-3.5 mr-1" />{isTh ? "อนุมัติ" : "Approve"}
                              </Button>
                              <Button size="sm" variant="outline" className="h-7 text-red-700 border-red-300 hover:bg-red-50" onClick={() => { setReviewDialog({ ...req, action: "rejected" }); setReviewNote(""); }}>
                                <XCircle className="h-3.5 w-3.5 mr-1" />{isTh ? "ปฏิเสธ" : "Reject"}
                              </Button>
                            </div>
                          ) : (
                            <div className="text-xs text-muted-foreground">
                              {req.reviewedByName && <span>{isTh ? "โดย " : "By "}{req.reviewedByName}</span>}
                              {req.reviewNote && <div className="italic mt-0.5">"{req.reviewNote}"</div>}
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Review Dialog */}
      <Dialog open={!!reviewDialog} onOpenChange={() => setReviewDialog(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {reviewDialog?.action === "approved"
                ? (isTh ? "อนุมัติคำขอเปลี่ยนบทบาท" : "Approve Role Change")
                : (isTh ? "ปฏิเสธคำขอเปลี่ยนบทบาท" : "Reject Role Change")}
            </DialogTitle>
            <DialogDescription>
              {isTh ? "กรุณาระบุหมายเหตุ (ถ้ามี)" : "Please provide a note (optional)"}
            </DialogDescription>
          </DialogHeader>
          {reviewDialog && (
            <div className="space-y-3 py-2">
              <div className="p-3 bg-muted/30 rounded-lg border text-sm space-y-1">
                <p><strong>{isTh ? "ผู้ใช้:" : "User:"}</strong> #{reviewDialog.userId}</p>
                <p><strong>{isTh ? "จาก:" : "From:"}</strong> {getRoleLabel(reviewDialog.currentRole, isTh ? "th" : "en")}</p>
                <p><strong>{isTh ? "เป็น:" : "To:"}</strong> {getRoleLabel(reviewDialog.requestedRole, isTh ? "th" : "en")}</p>
                {reviewDialog.reason && <p><strong>{isTh ? "เหตุผล:" : "Reason:"}</strong> {reviewDialog.reason}</p>}
              </div>
              <Textarea placeholder={isTh ? "หมายเหตุ..." : "Note..."} value={reviewNote} onChange={(e) => setReviewNote(e.target.value)} rows={3} />
            </div>
          )}
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setReviewDialog(null)}>{isTh ? "ยกเลิก" : "Cancel"}</Button>
            <Button
              onClick={() => reviewMut.mutate({ id: reviewDialog.id, status: reviewDialog.action, reviewNote: reviewNote || undefined })}
              disabled={reviewMut.isPending}
              className={reviewDialog?.action === "approved" ? "bg-green-600 hover:bg-green-700 text-white" : "bg-red-600 hover:bg-red-700 text-white"}
            >
              {reviewMut.isPending && <Loader2 className="h-4 w-4 animate-spin mr-1" />}
              {reviewDialog?.action === "approved" ? (isTh ? "อนุมัติ" : "Approve") : (isTh ? "ปฏิเสธ" : "Reject")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Request Dialog */}
      <Dialog open={createDialog} onOpenChange={setCreateDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserCog className="h-5 w-5 text-green-600" />
              {isTh ? "สร้างคำขอเปลี่ยนบทบาท" : "Create Role Change Request"}
            </DialogTitle>
            <DialogDescription>{isTh ? "เลือกผู้ใช้และบทบาทใหม่ที่ต้องการ" : "Select user and the new role"}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">{isTh ? "เลือกผู้ใช้ *" : "Select User *"}</label>
              <Select value={newRequest.userId ? String(newRequest.userId) : "none"} onValueChange={(v) => {
                const user = users?.find((u: any) => u.id === Number(v));
                setNewRequest({ ...newRequest, userId: Number(v), currentRole: user?.role || "" });
              }}>
                <SelectTrigger className="h-9"><SelectValue placeholder={isTh ? "เลือกผู้ใช้" : "Select user"} /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none" disabled>{isTh ? "-- เลือก --" : "-- Select --"}</SelectItem>
                  {users?.map((u: any) => (
                    <SelectItem key={u.id} value={String(u.id)}>
                      {u.name} ({getRoleLabel(u.role, isTh ? "th" : "en")})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {newRequest.currentRole && (
              <div className="p-2 bg-muted/30 rounded border text-sm">
                <span className="text-muted-foreground">{isTh ? "บทบาทปัจจุบัน: " : "Current role: "}</span>
                <Badge variant="outline" className={getRoleColor(newRequest.currentRole)}>
                  {getRoleLabel(newRequest.currentRole, isTh ? "th" : "en")}
                </Badge>
              </div>
            )}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">{isTh ? "บทบาทใหม่ *" : "New Role *"}</label>
              <Select value={newRequest.requestedRole || "none"} onValueChange={(v) => setNewRequest({ ...newRequest, requestedRole: v })}>
                <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none" disabled>{isTh ? "-- เลือก --" : "-- Select --"}</SelectItem>
                  {(["HQ", "Regional", "Province", "FieldCenter", "External"] as RoleTier[]).map(tier => (
                    <div key={tier}>
                      <div className="px-2 py-1 text-xs font-bold text-muted-foreground bg-muted/50">{TIER_LABELS[tier][isTh ? "th" : "en"]}</div>
                      {getRolesByTier(tier).map(r => (
                        <SelectItem key={r.id} value={r.id}>
                          <span className="flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${getRoleColor(r.id).split(" ")[0]}`} />
                            {isTh ? r.labelTh : r.labelEn}
                          </span>
                        </SelectItem>
                      ))}
                    </div>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">{isTh ? "เหตุผล" : "Reason"}</label>
              <Textarea value={newRequest.reason} onChange={(e) => setNewRequest({ ...newRequest, reason: e.target.value })} placeholder={isTh ? "ระบุเหตุผลในการเปลี่ยนบทบาท..." : "Reason for role change..."} rows={3} />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setCreateDialog(false)}>{isTh ? "ยกเลิก" : "Cancel"}</Button>
            <Button
              onClick={() => createMut.mutate({
                userId: newRequest.userId,
                currentRole: newRequest.currentRole,
                requestedRole: newRequest.requestedRole,
                reason: newRequest.reason || undefined,
              })}
              disabled={!newRequest.userId || !newRequest.requestedRole || newRequest.requestedRole === "none" || createMut.isPending}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              {createMut.isPending && <Loader2 className="h-4 w-4 animate-spin mr-1" />}
              {isTh ? "สร้างคำขอ" : "Create Request"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
