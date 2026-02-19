import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Zap, Plus, Edit2, Trash2, MessageSquare } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const CATEGORIES = [
  { value: "general", th: "ทั่วไป", en: "General" },
  { value: "request_docs", th: "ขอเอกสาร", en: "Request Docs" },
  { value: "approval", th: "อนุมัติ", en: "Approval" },
  { value: "rejection", th: "ปฏิเสธ", en: "Rejection" },
  { value: "inspection", th: "ตรวจพื้นที่", en: "Inspection" },
  { value: "status_update", th: "อัปเดตสถานะ", en: "Status Update" },
  { value: "payment", th: "ชำระเงิน", en: "Payment" },
  { value: "permit", th: "ใบอนุญาต", en: "Permit" },
  { value: "announcement", th: "ประกาศ", en: "Announcement" },
];

export default function CannedResponses() {
  const { language } = useI18n();
  const isTh = language === "th";
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("general");
  const [filterCategory, setFilterCategory] = useState("all");

  const utils = trpc.useUtils();
  const { data: responses, isLoading } = trpc.cannedResponse.list.useQuery();
  const createMutation = trpc.cannedResponse.create.useMutation({
    onSuccess: () => {
      utils.cannedResponse.list.invalidate();
      toast.success(isTh ? "สร้างข้อความสำเร็จรูปแล้ว" : "Canned response created");
      resetForm();
    },
  });
  const updateMutation = trpc.cannedResponse.update.useMutation({
    onSuccess: () => {
      utils.cannedResponse.list.invalidate();
      toast.success(isTh ? "อัปเดตแล้ว" : "Updated");
      resetForm();
    },
  });
  const deleteMutation = trpc.cannedResponse.delete.useMutation({
    onSuccess: () => {
      utils.cannedResponse.list.invalidate();
      toast.success(isTh ? "ลบแล้ว" : "Deleted");
    },
  });

  const resetForm = () => {
    setDialogOpen(false);
    setEditingId(null);
    setTitle("");
    setContent("");
    setCategory("general");
  };

  const handleEdit = (r: any) => {
    setEditingId(r.id);
    setTitle(r.title);
    setContent(r.content);
    setCategory(r.category || "general");
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!title.trim() || !content.trim()) return;
    if (editingId) {
      updateMutation.mutate({ id: editingId, title, content, category });
    } else {
      createMutation.mutate({ title, content, category });
    }
  };

  const filtered = (responses || []).filter((r: any) =>
    filterCategory === "all" || r.category === filterCategory
  );

  const getCategoryLabel = (cat: string) => {
    const c = CATEGORIES.find(c => c.value === cat);
    return c ? (isTh ? c.th : c.en) : cat;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Zap className="h-6 w-6 text-primary" />
            {isTh ? "ข้อความสำเร็จรูป" : "Canned Responses"}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {isTh ? "จัดการข้อความสำเร็จรูปสำหรับใช้ในระบบแชท" : "Manage quick reply templates for chat"}
          </p>
        </div>
        <Button onClick={() => { resetForm(); setDialogOpen(true); }} className="gap-2">
          <Plus className="h-4 w-4" />
          {isTh ? "เพิ่มข้อความ" : "Add Response"}
        </Button>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-2">
        <Select value={filterCategory} onValueChange={setFilterCategory}>
          <SelectTrigger className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{isTh ? "ทุกหมวดหมู่" : "All Categories"}</SelectItem>
            {CATEGORIES.map(c => (
              <SelectItem key={c.value} value={c.value}>{isTh ? c.th : c.en}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span className="text-sm text-muted-foreground">
          {filtered.length} {isTh ? "รายการ" : "items"}
        </span>
      </div>

      {/* List */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <MessageSquare className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground">{isTh ? "ยังไม่มีข้อความสำเร็จรูป" : "No canned responses yet"}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {filtered.map((r: any) => (
            <Card key={r.id} className="group">
              <CardContent className="py-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0 shrink-0">
                        {getCategoryLabel(r.category)}
                      </Badge>
                      <h3 className="font-semibold text-sm truncate">{r.title}</h3>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">{r.content}</p>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => handleEdit(r)}>
                      <Edit2 className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 text-red-500 hover:text-red-600"
                      onClick={() => {
                        if (confirm(isTh ? "ต้องการลบข้อความนี้?" : "Delete this response?")) {
                          deleteMutation.mutate({ id: r.id });
                        }
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingId
                ? (isTh ? "แก้ไขข้อความสำเร็จรูป" : "Edit Canned Response")
                : (isTh ? "เพิ่มข้อความสำเร็จรูป" : "Add Canned Response")}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">{isTh ? "หมวดหมู่" : "Category"}</label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map(c => (
                    <SelectItem key={c.value} value={c.value}>{isTh ? c.th : c.en}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium">{isTh ? "ชื่อ" : "Title"}</label>
              <Input
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder={isTh ? "เช่น ขอเอกสารเพิ่มเติม" : "e.g. Request additional docs"}
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-sm font-medium">{isTh ? "เนื้อหาข้อความ" : "Message Content"}</label>
              <Textarea
                value={content}
                onChange={e => setContent(e.target.value)}
                placeholder={isTh ? "พิมพ์เนื้อหาข้อความที่ต้องการใช้ซ้ำ..." : "Type the reusable message content..."}
                className="mt-1"
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={resetForm}>{isTh ? "ยกเลิก" : "Cancel"}</Button>
            <Button
              onClick={handleSave}
              disabled={!title.trim() || !content.trim() || createMutation.isPending || updateMutation.isPending}
            >
              {(createMutation.isPending || updateMutation.isPending) ? (
                <span className="animate-spin mr-2">⏳</span>
              ) : null}
              {editingId ? (isTh ? "บันทึก" : "Save") : (isTh ? "สร้าง" : "Create")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
