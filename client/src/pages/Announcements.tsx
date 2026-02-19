import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import {
  Megaphone, Send, Loader2, Search, Users, CheckCircle2,
  Filter, FileText, Clock, AlertTriangle, Zap, X,
} from "lucide-react";
import { toast } from "sonner";

type RecipientFilter = "all_applicants" | "by_status" | "by_service" | "by_province" | "custom";

export default function Announcements() {
  const { language } = useI18n();
  const isTh = language === "th";
  const { user } = useAuth();

  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");
  const [recipientFilter, setRecipientFilter] = useState<RecipientFilter>("all_applicants");
  const [statusFilter, setStatusFilter] = useState("all");
  const [serviceFilter, setServiceFilter] = useState("all");
  const [provinceFilter, setProvinceFilter] = useState("");
  const [search, setSearch] = useState("");
  const [selectedUserIds, setSelectedUserIds] = useState<number[]>([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [sentHistory, setSentHistory] = useState<Array<{
    subject: string; recipientCount: number; sentAt: Date; filter: string;
  }>>([]);

  // Fetch all applications to determine recipients
  const { data: allApps } = trpc.application.list.useQuery({ status: "all", serviceType: "all" });
  const sendAnnouncementMutation = trpc.chat.sendAnnouncement.useMutation({
    onSuccess: (data: { sentCount: number }) => {
      toast.success(
        isTh ? `ส่งประกาศสำเร็จ (${data.sentCount} คน)` : `Announcement sent (${data.sentCount} recipients)`,
      );
      setSentHistory(prev => [{
        subject,
        recipientCount: data.sentCount,
        sentAt: new Date(),
        filter: recipientFilter,
      }, ...prev]);
      setSubject("");
      setContent("");
      setSelectedUserIds([]);
      setConfirmOpen(false);
    },
    onError: (err: any) => {
      toast.error(isTh ? "ส่งประกาศไม่สำเร็จ" : "Failed to send announcement", { description: err.message });
    },
  });

  // Compute unique applicants from applications
  const applicants = useMemo(() => {
    if (!allApps) return [];
    const map = new Map<number, {
      id: number; name: string; province: string; serviceTypes: Set<string>; statuses: Set<string>; appCount: number;
    }>();
    for (const app of allApps) {
      const existing = map.get(app.applicantId);
      if (existing) {
        existing.serviceTypes.add(app.serviceType);
        existing.statuses.add(app.status);
        existing.appCount++;
      } else {
        map.set(app.applicantId, {
          id: app.applicantId,
          name: app.applicantName || `User #${app.applicantId}`,
          province: app.locationProvince || "",
          serviceTypes: new Set([app.serviceType]),
          statuses: new Set([app.status]),
          appCount: 1,
        });
      }
    }
    return Array.from(map.values());
  }, [allApps]);

  // Filter applicants based on selected criteria
  const filteredApplicants = useMemo(() => {
    let result = applicants;
    if (recipientFilter === "by_status" && statusFilter !== "all") {
      result = result.filter(a => a.statuses.has(statusFilter));
    }
    if (recipientFilter === "by_service" && serviceFilter !== "all") {
      result = result.filter(a => a.serviceTypes.has(serviceFilter));
    }
    if (recipientFilter === "by_province" && provinceFilter) {
      result = result.filter(a => a.province.includes(provinceFilter));
    }
    if (search) {
      const term = search.toLowerCase();
      result = result.filter(a => a.name.toLowerCase().includes(term) || a.province.toLowerCase().includes(term));
    }
    return result;
  }, [applicants, recipientFilter, statusFilter, serviceFilter, provinceFilter, search]);

  // Determine final recipient IDs
  const recipientIds = useMemo(() => {
    if (recipientFilter === "custom") {
      return selectedUserIds;
    }
    return filteredApplicants.map(a => a.id);
  }, [recipientFilter, filteredApplicants, selectedUserIds]);

  const toggleUser = (userId: number) => {
    setSelectedUserIds(prev =>
      prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
    );
  };

  const selectAll = () => {
    setSelectedUserIds(filteredApplicants.map(a => a.id));
  };

  const deselectAll = () => {
    setSelectedUserIds([]);
  };

  const handleSend = () => {
    if (!subject.trim() || !content.trim()) {
      toast.error(isTh ? "กรุณากรอกหัวข้อและเนื้อหา" : "Please fill in subject and content");
      return;
    }
    if (recipientIds.length === 0) {
      toast.error(isTh ? "ไม่มีผู้รับ" : "No recipients selected");
      return;
    }
    setConfirmOpen(true);
  };

  const confirmSend = () => {
    sendAnnouncementMutation.mutate({
      subject: subject.trim(),
      content: content.trim(),
      recipientIds,
    });
  };

  const statusOptions = [
    { value: "all", label: isTh ? "ทุกสถานะ" : "All Statuses" },
    { value: "submitted", label: isTh ? "ยื่นแล้ว" : "Submitted" },
    { value: "under_review", label: isTh ? "กำลังพิจารณา" : "Under Review" },
    { value: "payment_pending", label: isTh ? "รอชำระเงิน" : "Payment Pending" },
    { value: "permit_issued", label: isTh ? "ออกใบอนุญาตแล้ว" : "Permit Issued" },
    { value: "rejected", label: isTh ? "ปฏิเสธ" : "Rejected" },
  ];

  const serviceOptions = [
    { value: "all", label: isTh ? "ทุกประเภท" : "All Types" },
    { value: "section_4_1_bangkok", label: "ม.4(1) กรุงเทพฯ" },
    { value: "section_4_1_regional", label: "ม.4(1) ภูมิภาค" },
    { value: "section_13_1", label: "ม.13/1" },
    { value: "section_16", label: "ม.16" },
    { value: "section_17", label: "ม.17" },
    { value: "section_18", label: "ม.18" },
    { value: "section_20", label: "ม.20" },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Megaphone className="h-6 w-6 text-green-600" />
          {isTh ? "ประกาศ/แจ้งข่าว" : "Announcements"}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {isTh ? "ส่งข้อความประกาศถึงผู้ยื่นคำขอหลายคนพร้อมกัน" : "Send announcements to multiple applicants at once"}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Compose Section */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">{isTh ? "เขียนประกาศ" : "Compose Announcement"}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Canned Response Picker */}
              <AnnouncementCannedPicker
                isTh={isTh}
                onSelect={(title, body) => {
                  setSubject(title);
                  setContent(body);
                }}
              />

              <div>
                <label className="text-sm font-medium mb-1 block">{isTh ? "หัวข้อ" : "Subject"}</label>
                <Input
                  value={subject}
                  onChange={e => setSubject(e.target.value)}
                  placeholder={isTh ? "เช่น แจ้งปรับปรุงระบบ, แจ้งกำหนดการตรวจพื้นที่" : "e.g. System maintenance notice"}
                  maxLength={200}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">{isTh ? "เนื้อหา" : "Content"}</label>
                <Textarea
                  value={content}
                  onChange={e => setContent(e.target.value)}
                  placeholder={isTh ? "พิมพ์เนื้อหาประกาศ..." : "Type announcement content..."}
                  rows={6}
                  maxLength={2000}
                />
                <p className="text-[10px] text-muted-foreground text-right mt-1">{content.length}/2000</p>
              </div>
            </CardContent>
          </Card>

          {/* Recipient Filter */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Filter className="h-4 w-4" />
                {isTh ? "เลือกผู้รับ" : "Select Recipients"}
              </CardTitle>
              <CardDescription>
                {isTh ? "กรองกลุ่มผู้รับประกาศ" : "Filter announcement recipients"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Select value={recipientFilter} onValueChange={v => setRecipientFilter(v as RecipientFilter)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all_applicants">{isTh ? "ผู้ยื่นคำขอทั้งหมด" : "All Applicants"}</SelectItem>
                  <SelectItem value="by_status">{isTh ? "กรองตามสถานะคำขอ" : "Filter by Application Status"}</SelectItem>
                  <SelectItem value="by_service">{isTh ? "กรองตามประเภทบริการ" : "Filter by Service Type"}</SelectItem>
                  <SelectItem value="by_province">{isTh ? "กรองตามจังหวัด" : "Filter by Province"}</SelectItem>
                  <SelectItem value="custom">{isTh ? "เลือกรายบุคคล" : "Select Individually"}</SelectItem>
                </SelectContent>
              </Select>

              {recipientFilter === "by_status" && (
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {statusOptions.map(o => (
                      <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              {recipientFilter === "by_service" && (
                <Select value={serviceFilter} onValueChange={setServiceFilter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {serviceOptions.map(o => (
                      <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              {recipientFilter === "by_province" && (
                <Input
                  value={provinceFilter}
                  onChange={e => setProvinceFilter(e.target.value)}
                  placeholder={isTh ? "พิมพ์ชื่อจังหวัด..." : "Type province name..."}
                />
              )}

              {recipientFilter === "custom" && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        className="pl-9"
                        placeholder={isTh ? "ค้นหาผู้ยื่นคำขอ..." : "Search applicants..."}
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                      />
                    </div>
                    <Button variant="outline" size="sm" onClick={selectAll}>
                      {isTh ? "เลือกทั้งหมด" : "Select All"}
                    </Button>
                    <Button variant="outline" size="sm" onClick={deselectAll}>
                      {isTh ? "ยกเลิกทั้งหมด" : "Clear"}
                    </Button>
                  </div>
                  <div className="max-h-60 overflow-y-auto border rounded-lg divide-y">
                    {filteredApplicants.length === 0 ? (
                      <div className="p-4 text-center text-sm text-muted-foreground">
                        {isTh ? "ไม่พบผู้ยื่นคำขอ" : "No applicants found"}
                      </div>
                    ) : (
                      filteredApplicants.map(a => (
                        <label key={a.id} className="flex items-center gap-3 p-3 hover:bg-accent/50 cursor-pointer transition-colors">
                          <Checkbox
                            checked={selectedUserIds.includes(a.id)}
                            onCheckedChange={() => toggleUser(a.id)}
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{a.name}</p>
                            <p className="text-[10px] text-muted-foreground">
                              {a.province || (isTh ? "ไม่ระบุจังหวัด" : "No province")} · {a.appCount} {isTh ? "คำขอ" : "apps"}
                            </p>
                          </div>
                        </label>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* Recipient summary */}
              <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-green-600" />
                  <span className="text-sm font-medium">
                    {isTh ? "ผู้รับ:" : "Recipients:"}
                  </span>
                </div>
                <Badge variant={recipientIds.length > 0 ? "default" : "secondary"} className={recipientIds.length > 0 ? "bg-green-600" : ""}>
                  {recipientIds.length} {isTh ? "คน" : "people"}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Send Button */}
          <Button
            onClick={handleSend}
            disabled={!subject.trim() || !content.trim() || recipientIds.length === 0 || sendAnnouncementMutation.isPending}
            className="w-full bg-green-600 hover:bg-green-700 text-white"
            size="lg"
          >
            {sendAnnouncementMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <Send className="h-4 w-4 mr-2" />
            )}
            {isTh ? `ส่งประกาศถึง ${recipientIds.length} คน` : `Send to ${recipientIds.length} recipients`}
          </Button>
        </div>

        {/* Sidebar - History */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Clock className="h-4 w-4" />
                {isTh ? "ประวัติการส่ง" : "Send History"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {sentHistory.length === 0 ? (
                <div className="text-center py-6 text-muted-foreground">
                  <Megaphone className="h-8 w-8 mx-auto mb-2 opacity-40" />
                  <p className="text-xs">{isTh ? "ยังไม่มีประวัติการส่ง" : "No announcements sent yet"}</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {sentHistory.map((h, i) => (
                    <div key={i} className="border rounded-lg p-3 space-y-1">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 text-green-600 shrink-0" />
                        <p className="text-sm font-medium truncate">{h.subject}</p>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                        <Users className="h-3 w-3" />
                        <span>{h.recipientCount} {isTh ? "คน" : "recipients"}</span>
                        <span>·</span>
                        <span>{h.sentAt.toLocaleTimeString(isTh ? "th-TH" : "en-US", { hour: "2-digit", minute: "2-digit" })}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                {isTh ? "หมายเหตุ" : "Notes"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="text-xs text-muted-foreground space-y-2">
                <li className="flex gap-2">
                  <span className="text-green-600 font-bold">•</span>
                  {isTh ? "ประกาศจะส่งเป็นข้อความในระบบแชทและการแจ้งเตือน" : "Announcements are sent as chat messages and notifications"}
                </li>
                <li className="flex gap-2">
                  <span className="text-green-600 font-bold">•</span>
                  {isTh ? "ผู้รับจะเห็นข้อความในหน้าข้อความของตน" : "Recipients will see the message in their Messages page"}
                </li>
                <li className="flex gap-2">
                  <span className="text-green-600 font-bold">•</span>
                  {isTh ? "ไม่สามารถยกเลิกหลังส่งแล้ว" : "Cannot be undone after sending"}
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isTh ? "ยืนยันการส่งประกาศ" : "Confirm Announcement"}</DialogTitle>
            <DialogDescription>
              {isTh
                ? `คุณกำลังจะส่งประกาศถึง ${recipientIds.length} คน`
                : `You are about to send an announcement to ${recipientIds.length} recipients`}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div>
              <p className="text-xs text-muted-foreground">{isTh ? "หัวข้อ" : "Subject"}</p>
              <p className="text-sm font-medium">{subject}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{isTh ? "เนื้อหา" : "Content"}</p>
              <p className="text-sm whitespace-pre-wrap line-clamp-4">{content}</p>
            </div>
            <div className="flex items-center gap-2 p-2 bg-muted/50 rounded-lg">
              <Users className="h-4 w-4 text-green-600" />
              <span className="text-sm">
                {recipientIds.length} {isTh ? "คน" : "recipients"}
              </span>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              {isTh ? "ยกเลิก" : "Cancel"}
            </Button>
            <Button
              onClick={confirmSend}
              disabled={sendAnnouncementMutation.isPending}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              {sendAnnouncementMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Send className="h-4 w-4 mr-2" />
              )}
              {isTh ? "ยืนยันส่ง" : "Confirm Send"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── Canned Response Picker for Announcements ───
function AnnouncementCannedPicker({ isTh, onSelect }: { isTh: boolean; onSelect: (title: string, content: string) => void }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const { data: responses, isLoading } = trpc.cannedResponse.list.useQuery(undefined, { enabled: open });

  const CATEGORY_LABELS: Record<string, string> = {
    general: isTh ? "ทั่วไป" : "General",
    request_docs: isTh ? "ขอเอกสาร" : "Request Docs",
    approval: isTh ? "อนุมัติ" : "Approval",
    rejection: isTh ? "ปฏิเสธ" : "Rejection",
    inspection: isTh ? "ตรวจพื้นที่" : "Inspection",
    status_update: isTh ? "อัปเดตสถานะ" : "Status Update",
    payment: isTh ? "ชำระเงิน" : "Payment",
    permit: isTh ? "ใบอนุญาต" : "Permit",
  };

  const filtered = useMemo(() => {
    if (!responses) return [];
    if (!search.trim()) return responses;
    const term = search.toLowerCase();
    return responses.filter((r: any) =>
      r.title.toLowerCase().includes(term) || r.content.toLowerCase().includes(term)
    );
  }, [responses, search]);

  return (
    <div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="gap-1.5 text-green-700 border-green-300 hover:bg-green-50 hover:border-green-400"
        onClick={() => setOpen(true)}
      >
        <Zap className="h-3.5 w-3.5" />
        {isTh ? "ดึงจากข้อความสำเร็จรูป" : "Use Canned Response"}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-green-600" />
              {isTh ? "เลือกข้อความสำเร็จรูป" : "Select Canned Response"}
            </DialogTitle>
            <DialogDescription>
              {isTh ? "เลือกข้อความเพื่อนำไปใช้ในฟอร์มประกาศ (หัวข้อและเนื้อหาจะถูกกรอกอัตโนมัติ)" : "Select a response to auto-fill the announcement form (subject and content)"}
            </DialogDescription>
          </DialogHeader>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder={isTh ? "ค้นหาข้อความสำเร็จรูป..." : "Search canned responses..."}
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <div className="max-h-[350px] overflow-y-auto space-y-1 -mx-1 px-1">
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Zap className="h-8 w-8 mx-auto mb-2 opacity-40" />
                <p className="text-sm">
                  {isTh
                    ? (search ? "ไม่พบข้อความที่ตรงกัน" : "ยังไม่มีข้อความสำเร็จรูป กรุณาสร้างในหน้า 'ข้อความสำเร็จรูป'")
                    : (search ? "No matching responses" : "No canned responses yet. Create them in 'Canned Responses' page.")}
                </p>
              </div>
            ) : (
              filtered.map((r: any) => (
                <button
                  key={r.id}
                  className="w-full text-left px-3 py-3 rounded-lg border hover:border-green-400 hover:bg-green-50/50 transition-all group"
                  onClick={() => {
                    onSelect(r.title, r.content);
                    setOpen(false);
                    toast.success(isTh ? `ใช้ข้อความ "${r.title}" แล้ว` : `Applied "${r.title}"`);
                  }}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="outline" className="text-[10px] px-1.5 py-0 shrink-0">
                      {CATEGORY_LABELS[r.category] || r.category || (isTh ? "ทั่วไป" : "General")}
                    </Badge>
                    <span className="font-medium text-sm group-hover:text-green-700 transition-colors">{r.title}</span>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2">{r.content}</p>
                </button>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
