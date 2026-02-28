import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { SERVICE_TYPES } from "@shared/services";
import { Plus, Pencil, Trash2, Copy, FileText, GripVertical, Star, X, ChevronDown, ChevronUp } from "lucide-react";

type ConditionItem = { textTh: string; textEn: string };

type Template = {
  id: number;
  name: string;
  serviceType: string;
  conditions: any;
  headerTh: string | null;
  headerEn: string | null;
  isDefault: boolean;
  isActive: boolean;
  createdBy: number | null;
  updatedBy: number | null;
  createdAt: Date;
  updatedAt: Date;
};

const SERVICE_LABELS: Record<string, { th: string; en: string }> = {
  section_4_1_bangkok: { th: "ม.4(1) กรุงเทพฯ", en: "Sec.4(1) BKK" },
  section_4_1_regional: { th: "ม.4(1) ภูมิภาค", en: "Sec.4(1) Regional" },
  section_13_1: { th: "ม.13/1", en: "Sec.13/1" },
  section_16: { th: "ม.16", en: "Sec.16" },
  section_17: { th: "ม.17", en: "Sec.17" },
  section_18: { th: "ม.18", en: "Sec.18" },
  section_20: { th: "ม.20", en: "Sec.20" },
};

export default function PermitConditionTemplates() {
  const { language } = useI18n();
  const isTh = language === "th";

  const utils = trpc.useUtils();

  const [filterService, setFilterService] = useState<string>("all");
  const [showEditor, setShowEditor] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const [previewTemplate, setPreviewTemplate] = useState<Template | null>(null);

  // Form state
  const [formName, setFormName] = useState("");
  const [formServiceType, setFormServiceType] = useState<string>(SERVICE_TYPES[0]);
  const [formHeaderTh, setFormHeaderTh] = useState("ผู้รับอนุญาตจะต้องปฏิบัติตามเงื่อนไขที่แนบท้ายหนังสืออนุญาตนี้");
  const [formHeaderEn, setFormHeaderEn] = useState("The permit holder must comply with the conditions attached to this permit.");
  const [formConditions, setFormConditions] = useState<ConditionItem[]>([
    { textTh: "", textEn: "" },
  ]);
  const [formIsDefault, setFormIsDefault] = useState(false);

  const { data: templates, isLoading } = trpc.permitConditionTemplate.list.useQuery(
    filterService !== "all" ? { serviceType: filterService } : undefined
  );

  const createMutation = trpc.permitConditionTemplate.create.useMutation({
    onSuccess: () => {
      utils.permitConditionTemplate.list.invalidate();
      toast.success(isTh ? "สร้างแม่แบบสำเร็จ" : "Template created successfully");
      closeEditor();
    },
    onError: (e) => toast.error(e.message),
  });

  const updateMutation = trpc.permitConditionTemplate.update.useMutation({
    onSuccess: () => {
      utils.permitConditionTemplate.list.invalidate();
      toast.success(isTh ? "อัปเดตแม่แบบสำเร็จ" : "Template updated successfully");
      closeEditor();
    },
    onError: (e) => toast.error(e.message),
  });

  const deleteMutation = trpc.permitConditionTemplate.delete.useMutation({
    onSuccess: () => {
      utils.permitConditionTemplate.list.invalidate();
      toast.success(isTh ? "ลบแม่แบบสำเร็จ" : "Template deleted successfully");
      setDeleteConfirm(null);
    },
    onError: (e) => toast.error(e.message),
  });

  function openNewEditor() {
    setEditingTemplate(null);
    setFormName("");
    setFormServiceType(SERVICE_TYPES[0]);
    setFormHeaderTh("ผู้รับอนุญาตจะต้องปฏิบัติตามเงื่อนไขที่แนบท้ายหนังสืออนุญาตนี้");
    setFormHeaderEn("The permit holder must comply with the conditions attached to this permit.");
    setFormConditions([{ textTh: "", textEn: "" }]);
    setFormIsDefault(false);
    setShowEditor(true);
  }

  function openEditEditor(t: Template) {
    const conds = t.conditions as ConditionItem[];
    setEditingTemplate(t);
    setFormName(t.name);
    setFormServiceType(t.serviceType);
    setFormHeaderTh(t.headerTh || "");
    setFormHeaderEn(t.headerEn || "");
    setFormConditions(conds.length > 0 ? [...conds] : [{ textTh: "", textEn: "" }]);
    setFormIsDefault(t.isDefault);
    setShowEditor(true);
  }

  function duplicateTemplate(t: Template) {
    const conds = t.conditions as ConditionItem[];
    setEditingTemplate(null);
    setFormName(`${t.name} (${isTh ? "สำเนา" : "Copy"})`);
    setFormServiceType(t.serviceType);
    setFormHeaderTh(t.headerTh || "");
    setFormHeaderEn(t.headerEn || "");
    setFormConditions([...conds]);
    setFormIsDefault(false);
    setShowEditor(true);
  }

  function closeEditor() {
    setShowEditor(false);
    setEditingTemplate(null);
  }

  function addCondition() {
    setFormConditions([...formConditions, { textTh: "", textEn: "" }]);
  }

  function removeCondition(idx: number) {
    setFormConditions(formConditions.filter((_, i) => i !== idx));
  }

  function updateCondition(idx: number, field: "textTh" | "textEn", value: string) {
    const updated = [...formConditions];
    updated[idx] = { ...updated[idx], [field]: value };
    setFormConditions(updated);
  }

  function moveCondition(idx: number, direction: "up" | "down") {
    const newIdx = direction === "up" ? idx - 1 : idx + 1;
    if (newIdx < 0 || newIdx >= formConditions.length) return;
    const updated = [...formConditions];
    [updated[idx], updated[newIdx]] = [updated[newIdx], updated[idx]];
    setFormConditions(updated);
  }

  function handleSave() {
    const validConditions = formConditions.filter(c => c.textTh.trim() || c.textEn.trim());
    if (!formName.trim()) {
      toast.error(isTh ? "กรุณาระบุชื่อแม่แบบ" : "Please enter template name");
      return;
    }
    if (validConditions.length === 0) {
      toast.error(isTh ? "กรุณาเพิ่มเงื่อนไขอย่างน้อย 1 ข้อ" : "Please add at least 1 condition");
      return;
    }

    if (editingTemplate) {
      updateMutation.mutate({
        id: editingTemplate.id,
        name: formName.trim(),
        conditions: validConditions,
        headerTh: formHeaderTh.trim() || undefined,
        headerEn: formHeaderEn.trim() || undefined,
        isDefault: formIsDefault,
      });
    } else {
      createMutation.mutate({
        name: formName.trim(),
        serviceType: formServiceType,
        conditions: validConditions,
        headerTh: formHeaderTh.trim() || undefined,
        headerEn: formHeaderEn.trim() || undefined,
        isDefault: formIsDefault,
      });
    }
  }

  const groupedTemplates = useMemo(() => {
    if (!templates) return {};
    const groups: Record<string, Template[]> = {};
    for (const t of (templates as unknown as Template[])) {
      if (!groups[t.serviceType]) groups[t.serviceType] = [];
      groups[t.serviceType].push(t);
    }
    return groups;
  }, [templates]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <FileText className="h-6 w-6 text-green-600" />
            {isTh ? "แม่แบบเงื่อนไขใบอนุญาต" : "Permit Condition Templates"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isTh
              ? "จัดการเงื่อนไขที่แสดงในใบอนุญาตแต่ละประเภท เจ้าหน้าที่สามารถสร้าง แก้ไข และเลือกใช้แม่แบบเงื่อนไขที่เหมาะสม"
              : "Manage conditions displayed on each permit type. Officers can create, edit, and select appropriate condition templates."}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={filterService} onValueChange={setFilterService}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{isTh ? "ทุกประเภท" : "All Types"}</SelectItem>
              {SERVICE_TYPES.map(st => (
                <SelectItem key={st} value={st}>
                  {isTh ? SERVICE_LABELS[st]?.th : SERVICE_LABELS[st]?.en}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={openNewEditor} className="bg-green-600 hover:bg-green-700 text-white">
            <Plus className="h-4 w-4 mr-1" />
            {isTh ? "สร้างแม่แบบใหม่" : "New Template"}
          </Button>
        </div>
      </div>

      {/* Template List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin h-8 w-8 border-4 border-green-600 border-t-transparent rounded-full" />
        </div>
      ) : !templates || (templates as unknown as Template[]).length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <FileText className="h-12 w-12 text-muted-foreground/40 mb-4" />
            <p className="text-lg font-medium text-muted-foreground">
              {isTh ? "ยังไม่มีแม่แบบเงื่อนไข" : "No condition templates yet"}
            </p>
            <p className="text-sm text-muted-foreground/70 mt-1">
              {isTh ? "กดปุ่ม \"สร้างแม่แบบใหม่\" เพื่อเริ่มต้น" : "Click \"New Template\" to get started"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedTemplates).map(([serviceType, tpls]) => (
            <div key={serviceType}>
              <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <Badge variant="outline" className="text-green-700 border-green-300 bg-green-50">
                  {isTh ? SERVICE_LABELS[serviceType]?.th : SERVICE_LABELS[serviceType]?.en}
                </Badge>
                <span className="text-sm text-muted-foreground">({tpls.length} {isTh ? "แม่แบบ" : "templates"})</span>
              </h2>
              <div className="grid gap-4">
                {tpls.map((t) => (
                  <Card key={t.id} className={`transition-all hover:shadow-md ${!t.isActive ? "opacity-60" : ""}`}>
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          <CardTitle className="text-base">{t.name}</CardTitle>
                          {t.isDefault && (
                            <Badge className="bg-amber-100 text-amber-800 border-amber-300">
                              <Star className="h-3 w-3 mr-1" />
                              {isTh ? "ค่าเริ่มต้น" : "Default"}
                            </Badge>
                          )}
                          {!t.isActive && (
                            <Badge variant="secondary">{isTh ? "ปิดใช้งาน" : "Inactive"}</Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setPreviewTemplate(t)} title={isTh ? "ดูตัวอย่าง" : "Preview"}>
                            <FileText className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => duplicateTemplate(t)} title={isTh ? "คัดลอก" : "Duplicate"}>
                            <Copy className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditEditor(t)} title={isTh ? "แก้ไข" : "Edit"}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-red-600 hover:text-red-700" onClick={() => setDeleteConfirm(t.id)} title={isTh ? "ลบ" : "Delete"}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      <CardDescription className="text-xs">
                        {isTh ? "เงื่อนไข" : "Conditions"}: {(t.conditions as ConditionItem[]).length} {isTh ? "ข้อ" : "items"} &middot; {isTh ? "แก้ไขล่าสุด" : "Updated"}: {new Date(t.updatedAt).toLocaleDateString(isTh ? "th-TH" : "en-US")}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
                        {(t.conditions as ConditionItem[]).slice(0, 3).map((c, i) => (
                          <li key={i} className="truncate">{isTh ? c.textTh : c.textEn}</li>
                        ))}
                        {(t.conditions as ConditionItem[]).length > 3 && (
                          <li className="text-xs italic">... {isTh ? `อีก ${(t.conditions as ConditionItem[]).length - 3} ข้อ` : `${(t.conditions as ConditionItem[]).length - 3} more`}</li>
                        )}
                      </ol>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Editor Dialog */}
      <Dialog open={showEditor} onOpenChange={setShowEditor}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingTemplate
                ? (isTh ? "แก้ไขแม่แบบเงื่อนไข" : "Edit Condition Template")
                : (isTh ? "สร้างแม่แบบเงื่อนไขใหม่" : "Create New Condition Template")}
            </DialogTitle>
            <DialogDescription>
              {isTh
                ? "กำหนดเงื่อนไขที่จะแสดงในใบอนุญาต สามารถเพิ่ม ลบ หรือเรียงลำดับเงื่อนไขได้"
                : "Define conditions to display on permits. You can add, remove, or reorder conditions."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-2">
            {/* Template Name */}
            <div className="space-y-2">
              <Label>{isTh ? "ชื่อแม่แบบ" : "Template Name"}</Label>
              <Input
                value={formName}
                onChange={e => setFormName(e.target.value)}
                placeholder={isTh ? "เช่น เงื่อนไขมาตรฐาน ม.16" : "e.g. Standard Conditions Sec.16"}
              />
            </div>

            {/* Service Type (only for new) */}
            {!editingTemplate && (
              <div className="space-y-2">
                <Label>{isTh ? "ประเภทบริการ" : "Service Type"}</Label>
                <Select value={formServiceType} onValueChange={(v) => setFormServiceType(v as any)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SERVICE_TYPES.map(st => (
                      <SelectItem key={st} value={st}>
                        {isTh ? SERVICE_LABELS[st]?.th : SERVICE_LABELS[st]?.en}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Header text */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{isTh ? "ข้อความนำ (ภาษาไทย)" : "Header Text (Thai)"}</Label>
                <Textarea
                  value={formHeaderTh}
                  onChange={e => setFormHeaderTh(e.target.value)}
                  rows={2}
                  className="text-sm"
                />
              </div>
              <div className="space-y-2">
                <Label>{isTh ? "ข้อความนำ (ภาษาอังกฤษ)" : "Header Text (English)"}</Label>
                <Textarea
                  value={formHeaderEn}
                  onChange={e => setFormHeaderEn(e.target.value)}
                  rows={2}
                  className="text-sm"
                />
              </div>
            </div>

            {/* Default toggle */}
            <div className="flex items-center gap-3">
              <Switch checked={formIsDefault} onCheckedChange={setFormIsDefault} />
              <Label className="cursor-pointer">
                {isTh ? "ตั้งเป็นแม่แบบเริ่มต้นสำหรับประเภทบริการนี้" : "Set as default template for this service type"}
              </Label>
            </div>

            {/* Conditions */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold">
                  {isTh ? "รายการเงื่อนไข" : "Condition Items"} ({formConditions.length})
                </Label>
                <Button variant="outline" size="sm" onClick={addCondition}>
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  {isTh ? "เพิ่มเงื่อนไข" : "Add Condition"}
                </Button>
              </div>

              <div className="space-y-3">
                {formConditions.map((c, idx) => (
                  <div key={idx} className="border rounded-lg p-3 bg-muted/30 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-muted-foreground">
                        {isTh ? `ข้อ ${idx + 1}` : `Item ${idx + 1}`}
                      </span>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => moveCondition(idx, "up")} disabled={idx === 0}>
                          <ChevronUp className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => moveCondition(idx, "down")} disabled={idx === formConditions.length - 1}>
                          <ChevronDown className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-6 w-6 text-red-500" onClick={() => removeCondition(idx)} disabled={formConditions.length <= 1}>
                          <X className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      <Textarea
                        value={c.textTh}
                        onChange={e => updateCondition(idx, "textTh", e.target.value)}
                        placeholder={isTh ? "เงื่อนไข (ภาษาไทย)" : "Condition (Thai)"}
                        rows={2}
                        className="text-sm"
                      />
                      <Textarea
                        value={c.textEn}
                        onChange={e => updateCondition(idx, "textEn", e.target.value)}
                        placeholder={isTh ? "เงื่อนไข (ภาษาอังกฤษ)" : "Condition (English)"}
                        rows={2}
                        className="text-sm"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={closeEditor}>
              {isTh ? "ยกเลิก" : "Cancel"}
            </Button>
            <Button
              onClick={handleSave}
              disabled={createMutation.isPending || updateMutation.isPending}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              {(createMutation.isPending || updateMutation.isPending) && (
                <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2" />
              )}
              {editingTemplate ? (isTh ? "บันทึกการแก้ไข" : "Save Changes") : (isTh ? "สร้างแม่แบบ" : "Create Template")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={!!previewTemplate} onOpenChange={() => setPreviewTemplate(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{isTh ? "ตัวอย่างเงื่อนไขในใบอนุญาต" : "Permit Condition Preview"}</DialogTitle>
            <DialogDescription>{previewTemplate?.name}</DialogDescription>
          </DialogHeader>
          {previewTemplate && (
            <div className="border rounded-lg p-6 bg-white text-black">
              <p className="font-semibold text-sm mb-2">{isTh ? "เงื่อนไข" : "Conditions"}</p>
              <p className="text-xs mb-3 text-gray-600">
                {isTh ? previewTemplate.headerTh : previewTemplate.headerEn}
              </p>
              <ol className="list-decimal list-inside space-y-1.5 text-xs">
                {(previewTemplate.conditions as ConditionItem[]).map((c: ConditionItem, i: number) => (
                  <li key={i}>{isTh ? c.textTh : c.textEn}</li>
                ))}
              </ol>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={deleteConfirm !== null} onOpenChange={() => setDeleteConfirm(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{isTh ? "ยืนยันการลบ" : "Confirm Delete"}</DialogTitle>
            <DialogDescription>
              {isTh
                ? "คุณแน่ใจหรือไม่ว่าต้องการลบแม่แบบนี้? การดำเนินการนี้ไม่สามารถย้อนกลับได้"
                : "Are you sure you want to delete this template? This action cannot be undone."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirm(null)}>
              {isTh ? "ยกเลิก" : "Cancel"}
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteConfirm && deleteMutation.mutate({ id: deleteConfirm })}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending && (
                <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2" />
              )}
              {isTh ? "ลบแม่แบบ" : "Delete Template"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
