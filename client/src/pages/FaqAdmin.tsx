import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Bot, Plus, Pencil, Trash2, Search, Download, Upload,
  Tag, MessageSquare, Filter, ChevronDown, ChevronUp, Eye,
} from "lucide-react";
import { toast } from "sonner";

type FaqEntryRow = {
  id: number;
  faqId: string;
  categoryCode: string;
  questionTh: string;
  questionEn: string;
  answerTh: string;
  answerEn: string;
  keywords: string[] | unknown;
  sortOrder: number;
  isActive: boolean;
  createdAt: string | Date | null;
  updatedAt: string | Date | null;
  createdBy: number | null;
  updatedBy: number | null;
};

type FaqCategoryRow = {
  id: number;
  code: string;
  labelTh: string;
  labelEn: string;
  sortOrder: number;
  isActive: boolean;
};

export default function FaqAdmin() {
  const { t, language } = useI18n();
  const [activeTab, setActiveTab] = useState("entries");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState<string>("all");

  // ─── Data fetching ───
  const categoriesQuery = trpc.faqAdmin.listCategories.useQuery();
  const entriesQuery = trpc.faqAdmin.listEntries.useQuery();
  const utils = trpc.useUtils();

  // ─── Mutations ───
  const seedMutation = trpc.faqAdmin.seed.useMutation({
    onSuccess: (data) => {
      if (data.seeded) {
        toast.success(language === "th" ? "นำเข้าข้อมูล FAQ สำเร็จ" : "FAQ data seeded successfully");
      } else {
        toast.info(language === "th" ? "มีข้อมูลอยู่แล้ว" : "Data already exists");
      }
      utils.faqAdmin.listCategories.invalidate();
      utils.faqAdmin.listEntries.invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const createCategoryMutation = trpc.faqAdmin.createCategory.useMutation({
    onSuccess: () => {
      toast.success(language === "th" ? "สร้างหมวดหมู่สำเร็จ" : "Category created");
      utils.faqAdmin.listCategories.invalidate();
      setCatDialogOpen(false);
    },
    onError: (err) => toast.error(err.message),
  });

  const updateCategoryMutation = trpc.faqAdmin.updateCategory.useMutation({
    onSuccess: () => {
      toast.success(language === "th" ? "อัปเดตหมวดหมู่สำเร็จ" : "Category updated");
      utils.faqAdmin.listCategories.invalidate();
      setCatDialogOpen(false);
    },
    onError: (err) => toast.error(err.message),
  });

  const deleteCategoryMutation = trpc.faqAdmin.deleteCategory.useMutation({
    onSuccess: () => {
      toast.success(language === "th" ? "ลบหมวดหมู่สำเร็จ" : "Category deleted");
      utils.faqAdmin.listCategories.invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const createEntryMutation = trpc.faqAdmin.createEntry.useMutation({
    onSuccess: () => {
      toast.success(language === "th" ? "สร้าง FAQ สำเร็จ" : "FAQ entry created");
      utils.faqAdmin.listEntries.invalidate();
      setEntryDialogOpen(false);
    },
    onError: (err) => toast.error(err.message),
  });

  const updateEntryMutation = trpc.faqAdmin.updateEntry.useMutation({
    onSuccess: () => {
      toast.success(language === "th" ? "อัปเดต FAQ สำเร็จ" : "FAQ entry updated");
      utils.faqAdmin.listEntries.invalidate();
      setEntryDialogOpen(false);
    },
    onError: (err) => toast.error(err.message),
  });

  const deleteEntryMutation = trpc.faqAdmin.deleteEntry.useMutation({
    onSuccess: () => {
      toast.success(language === "th" ? "ลบ FAQ สำเร็จ" : "FAQ entry deleted");
      utils.faqAdmin.listEntries.invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  // ─── Dialog state ───
  const [catDialogOpen, setCatDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<FaqCategoryRow | null>(null);
  const [catForm, setCatForm] = useState({ code: "", labelTh: "", labelEn: "", sortOrder: 0 });

  const [entryDialogOpen, setEntryDialogOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<FaqEntryRow | null>(null);
  const [entryForm, setEntryForm] = useState({
    faqId: "", categoryCode: "", questionTh: "", questionEn: "",
    answerTh: "", answerEn: "", keywords: "", sortOrder: 0, isActive: true,
  });

  const [previewEntry, setPreviewEntry] = useState<FaqEntryRow | null>(null);

  // ─── Filtered entries ───
  const filteredEntries = useMemo(() => {
    if (!entriesQuery.data) return [];
    let entries = entriesQuery.data as FaqEntryRow[];
    if (filterCategory !== "all") {
      entries = entries.filter((e) => e.categoryCode === filterCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      entries = entries.filter(
        (e) =>
          e.questionTh.toLowerCase().includes(q) ||
          e.questionEn.toLowerCase().includes(q) ||
          e.faqId.toLowerCase().includes(q)
      );
    }
    return entries;
  }, [entriesQuery.data, filterCategory, searchQuery]);

  const categories = (categoriesQuery.data || []) as FaqCategoryRow[];
  const hasData = categories.length > 0;

  // ─── Category dialog handlers ───
  function openNewCategory() {
    setEditingCategory(null);
    setCatForm({ code: "", labelTh: "", labelEn: "", sortOrder: categories.length });
    setCatDialogOpen(true);
  }

  function openEditCategory(cat: FaqCategoryRow) {
    setEditingCategory(cat);
    setCatForm({ code: cat.code, labelTh: cat.labelTh, labelEn: cat.labelEn, sortOrder: cat.sortOrder });
    setCatDialogOpen(true);
  }

  function saveCategory() {
    if (!catForm.code || !catForm.labelTh || !catForm.labelEn) {
      toast.error(language === "th" ? "กรุณากรอกข้อมูลให้ครบ" : "Please fill all fields");
      return;
    }
    if (editingCategory) {
      updateCategoryMutation.mutate({ id: editingCategory.id, ...catForm });
    } else {
      createCategoryMutation.mutate(catForm);
    }
  }

  // ─── Entry dialog handlers ───
  function generateFaqId(categoryCode: string) {
    const ts = Date.now().toString(36);
    const rand = Math.random().toString(36).substring(2, 6);
    return `${categoryCode || "faq"}-${ts}-${rand}`;
  }

  function openNewEntry() {
    setEditingEntry(null);
    const catCode = categories[0]?.code || "";
    setEntryForm({
      faqId: generateFaqId(catCode), categoryCode: catCode,
      questionTh: "", questionEn: "", answerTh: "", answerEn: "",
      keywords: "", sortOrder: filteredEntries.length, isActive: true,
    });
    setEntryDialogOpen(true);
  }

  function openEditEntry(entry: FaqEntryRow) {
    setEditingEntry(entry);
    const kw = Array.isArray(entry.keywords) ? (entry.keywords as string[]).join(", ") : "";
    setEntryForm({
      faqId: entry.faqId,
      categoryCode: entry.categoryCode,
      questionTh: entry.questionTh,
      questionEn: entry.questionEn,
      answerTh: entry.answerTh,
      answerEn: entry.answerEn,
      keywords: kw,
      sortOrder: entry.sortOrder,
      isActive: entry.isActive,
    });
    setEntryDialogOpen(true);
  }

  function saveEntry() {
    // Auto-generate faqId if empty
    let faqId = entryForm.faqId;
    if (!faqId) {
      faqId = generateFaqId(entryForm.categoryCode);
    }
    if (!entryForm.categoryCode || !entryForm.questionTh || !entryForm.answerTh) {
      toast.error(language === "th" ? "กรุณากรอกข้อมูลให้ครบ" : "Please fill required fields");
      return;
    }
    const keywordsArr = entryForm.keywords.split(",").map((k) => k.trim()).filter(Boolean);
    if (keywordsArr.length === 0) {
      toast.error(language === "th" ? "กรุณาใส่ keywords อย่างน้อย 1 คำ" : "Please add at least 1 keyword");
      return;
    }
    if (editingEntry) {
      updateEntryMutation.mutate({
        id: editingEntry.id,
        faqId: faqId,
        categoryCode: entryForm.categoryCode,
        questionTh: entryForm.questionTh,
        questionEn: entryForm.questionEn,
        answerTh: entryForm.answerTh,
        answerEn: entryForm.answerEn,
        keywords: keywordsArr,
        sortOrder: entryForm.sortOrder,
        isActive: entryForm.isActive,
      });
    } else {
      createEntryMutation.mutate({
        faqId: faqId,
        categoryCode: entryForm.categoryCode,
        questionTh: entryForm.questionTh,
        questionEn: entryForm.questionEn,
        answerTh: entryForm.answerTh,
        answerEn: entryForm.answerEn,
        keywords: keywordsArr,
        sortOrder: entryForm.sortOrder,
        isActive: entryForm.isActive,
      });
    }
  }

  function getCategoryLabel(code: string) {
    const cat = categories.find((c) => c.code === code);
    return cat ? (language === "th" ? cat.labelTh : cat.labelEn) : code;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Bot className="h-6 w-6 text-primary" />
            {language === "th" ? "จัดการ FAQ Bot" : "FAQ Bot Management"}
          </h1>
          <p className="text-muted-foreground mt-1">
            {language === "th"
              ? "เพิ่ม แก้ไข ลบ คำถาม-คำตอบที่พบบ่อย สำหรับ FAQ Bot อัตโนมัติ"
              : "Add, edit, delete frequently asked questions for the automated FAQ Bot"}
          </p>
        </div>
        {!hasData && (
          <Button
            onClick={() => seedMutation.mutate()}
            disabled={seedMutation.isPending}
            className="gap-2"
          >
            <Download className="h-4 w-4" />
            {seedMutation.isPending
              ? (language === "th" ? "กำลังนำเข้า..." : "Seeding...")
              : (language === "th" ? "นำเข้าข้อมูลเริ่มต้น" : "Seed Default Data")}
          </Button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4 pb-3 px-4">
            <div className="text-2xl font-bold">{categories.length}</div>
            <p className="text-xs text-muted-foreground">{language === "th" ? "หมวดหมู่" : "Categories"}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-3 px-4">
            <div className="text-2xl font-bold">{(entriesQuery.data as FaqEntryRow[] | undefined)?.length || 0}</div>
            <p className="text-xs text-muted-foreground">{language === "th" ? "FAQ ทั้งหมด" : "Total FAQs"}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-3 px-4">
            <div className="text-2xl font-bold text-green-600">
              {(entriesQuery.data as FaqEntryRow[] | undefined)?.filter((e) => e.isActive).length || 0}
            </div>
            <p className="text-xs text-muted-foreground">{language === "th" ? "เปิดใช้งาน" : "Active"}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-3 px-4">
            <div className="text-2xl font-bold text-orange-500">
              {(entriesQuery.data as FaqEntryRow[] | undefined)?.filter((e) => !e.isActive).length || 0}
            </div>
            <p className="text-xs text-muted-foreground">{language === "th" ? "ปิดใช้งาน" : "Inactive"}</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="entries" className="gap-1.5">
            <MessageSquare className="h-4 w-4" />
            {language === "th" ? "คำถาม-คำตอบ" : "Q&A Entries"}
          </TabsTrigger>
          <TabsTrigger value="categories" className="gap-1.5">
            <Tag className="h-4 w-4" />
            {language === "th" ? "หมวดหมู่" : "Categories"}
          </TabsTrigger>
        </TabsList>

        {/* ─── Entries Tab ─── */}
        <TabsContent value="entries" className="space-y-4">
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={language === "th" ? "ค้นหาคำถาม..." : "Search questions..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="w-[200px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{language === "th" ? "ทุกหมวดหมู่" : "All Categories"}</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat.code} value={cat.code}>
                    {language === "th" ? cat.labelTh : cat.labelEn}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={openNewEntry} className="gap-2" disabled={!hasData}>
              <Plus className="h-4 w-4" />
              {language === "th" ? "เพิ่ม FAQ" : "Add FAQ"}
            </Button>
          </div>

          {/* Entry list */}
          {filteredEntries.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                <Bot className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p className="font-medium">
                  {!hasData
                    ? (language === "th" ? "ยังไม่มีข้อมูล FAQ กรุณานำเข้าข้อมูลเริ่มต้น" : "No FAQ data yet. Please seed default data.")
                    : (language === "th" ? "ไม่พบ FAQ ที่ตรงกับเงื่อนไข" : "No FAQs match your criteria")}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {filteredEntries.map((entry) => (
                <FaqEntryCard
                  key={entry.id}
                  entry={entry}
                  language={language}
                  getCategoryLabel={getCategoryLabel}
                  onEdit={() => openEditEntry(entry)}
                  onDelete={() => {
                    if (confirm(language === "th" ? "ยืนยันลบ FAQ นี้?" : "Delete this FAQ?")) {
                      deleteEntryMutation.mutate({ id: entry.id });
                    }
                  }}
                  onToggleActive={() => {
                    updateEntryMutation.mutate({ id: entry.id, isActive: !entry.isActive });
                  }}
                  onPreview={() => setPreviewEntry(entry)}
                />
              ))}
            </div>
          )}
        </TabsContent>

        {/* ─── Categories Tab ─── */}
        <TabsContent value="categories" className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={openNewCategory} className="gap-2">
              <Plus className="h-4 w-4" />
              {language === "th" ? "เพิ่มหมวดหมู่" : "Add Category"}
            </Button>
          </div>

          {categories.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                <Tag className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>{language === "th" ? "ยังไม่มีหมวดหมู่" : "No categories yet"}</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map((cat) => {
                const entryCount = (entriesQuery.data as FaqEntryRow[] | undefined)?.filter(
                  (e) => e.categoryCode === cat.code
                ).length || 0;
                return (
                  <Card key={cat.id} className={!cat.isActive ? "opacity-60" : ""}>
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base">{language === "th" ? cat.labelTh : cat.labelEn}</CardTitle>
                        <Badge variant={cat.isActive ? "default" : "secondary"} className="text-xs">
                          {cat.isActive ? (language === "th" ? "เปิด" : "Active") : (language === "th" ? "ปิด" : "Inactive")}
                        </Badge>
                      </div>
                      <CardDescription className="text-xs">
                        Code: {cat.code} | {language === "th" ? "ลำดับ" : "Order"}: {cat.sortOrder}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">
                          {entryCount} {language === "th" ? "FAQ" : "entries"}
                        </span>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditCategory(cat)}>
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive"
                            onClick={() => {
                              if (confirm(language === "th" ? "ยืนยันลบหมวดหมู่นี้?" : "Delete this category?")) {
                                deleteCategoryMutation.mutate({ id: cat.id });
                              }
                            }}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* ─── Category Dialog ─── */}
      <Dialog open={catDialogOpen} onOpenChange={setCatDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingCategory
                ? (language === "th" ? "แก้ไขหมวดหมู่" : "Edit Category")
                : (language === "th" ? "เพิ่มหมวดหมู่ใหม่" : "New Category")}
            </DialogTitle>
            <DialogDescription>
              {language === "th" ? "กรอกข้อมูลหมวดหมู่ FAQ" : "Fill in FAQ category details"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Code</Label>
              <Input
                value={catForm.code}
                onChange={(e) => setCatForm({ ...catForm, code: e.target.value })}
                placeholder="e.g., general"
                disabled={!!editingCategory}
              />
            </div>
            <div>
              <Label>{language === "th" ? "ชื่อ (ไทย)" : "Label (Thai)"}</Label>
              <Input
                value={catForm.labelTh}
                onChange={(e) => setCatForm({ ...catForm, labelTh: e.target.value })}
                placeholder="ทั่วไป"
              />
            </div>
            <div>
              <Label>{language === "th" ? "ชื่อ (อังกฤษ)" : "Label (English)"}</Label>
              <Input
                value={catForm.labelEn}
                onChange={(e) => setCatForm({ ...catForm, labelEn: e.target.value })}
                placeholder="General"
              />
            </div>
            <div>
              <Label>{language === "th" ? "ลำดับ" : "Sort Order"}</Label>
              <Input
                type="number"
                value={catForm.sortOrder}
                onChange={(e) => setCatForm({ ...catForm, sortOrder: parseInt(e.target.value) || 0 })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCatDialogOpen(false)}>
              {language === "th" ? "ยกเลิก" : "Cancel"}
            </Button>
            <Button
              onClick={saveCategory}
              disabled={createCategoryMutation.isPending || updateCategoryMutation.isPending}
            >
              {language === "th" ? "บันทึก" : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ─── Entry Dialog ─── */}
      <Dialog open={entryDialogOpen} onOpenChange={setEntryDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingEntry
                ? (language === "th" ? "แก้ไข FAQ" : "Edit FAQ Entry")
                : (language === "th" ? "เพิ่ม FAQ ใหม่" : "New FAQ Entry")}
            </DialogTitle>
            <DialogDescription>
              {language === "th" ? "กรอกข้อมูลคำถาม-คำตอบ FAQ" : "Fill in FAQ question and answer details"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>FAQ ID <span className="text-[10px] text-muted-foreground">(auto)</span></Label>
                <Input
                  value={entryForm.faqId}
                  readOnly
                  className="bg-muted/50 text-muted-foreground cursor-not-allowed text-xs"
                />
              </div>
              <div>
                <Label>{language === "th" ? "หมวดหมู่" : "Category"}</Label>
                <Select
                  value={entryForm.categoryCode}
                  onValueChange={(v) => {
                    const newForm = { ...entryForm, categoryCode: v };
                    if (!editingEntry) {
                      newForm.faqId = generateFaqId(v);
                    }
                    setEntryForm(newForm);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.code} value={cat.code}>
                        {language === "th" ? cat.labelTh : cat.labelEn}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label>{language === "th" ? "คำถาม (ไทย) *" : "Question (Thai) *"}</Label>
              <Input
                value={entryForm.questionTh}
                onChange={(e) => setEntryForm({ ...entryForm, questionTh: e.target.value })}
                placeholder="ใบอนุญาตหมดอายุต้องทำอย่างไร?"
              />
            </div>
            <div>
              <Label>{language === "th" ? "คำถาม (อังกฤษ)" : "Question (English)"}</Label>
              <Input
                value={entryForm.questionEn}
                onChange={(e) => setEntryForm({ ...entryForm, questionEn: e.target.value })}
                placeholder="What to do when a permit expires?"
              />
            </div>

            <div>
              <Label>{language === "th" ? "คำตอบ (ไทย) *" : "Answer (Thai) *"}</Label>
              <Textarea
                value={entryForm.answerTh}
                onChange={(e) => setEntryForm({ ...entryForm, answerTh: e.target.value })}
                rows={6}
                placeholder="รองรับ Markdown: **ตัวหนา**, - รายการ, 1. ลำดับ"
              />
            </div>
            <div>
              <Label>{language === "th" ? "คำตอบ (อังกฤษ)" : "Answer (English)"}</Label>
              <Textarea
                value={entryForm.answerEn}
                onChange={(e) => setEntryForm({ ...entryForm, answerEn: e.target.value })}
                rows={6}
                placeholder="Supports Markdown: **bold**, - list, 1. ordered"
              />
            </div>

            <div>
              <Label>
                Keywords
                <span className="text-xs text-muted-foreground ml-2">
                  ({language === "th" ? "คั่นด้วยเครื่องหมายจุลภาค" : "comma-separated"})
                </span>
              </Label>
              <Input
                value={entryForm.keywords}
                onChange={(e) => setEntryForm({ ...entryForm, keywords: e.target.value })}
                placeholder="ต่ออายุ, หมดอายุ, renew, expire"
              />
              {entryForm.keywords && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {entryForm.keywords.split(",").map((k, i) => k.trim() && (
                    <Badge key={i} variant="secondary" className="text-xs">{k.trim()}</Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>{language === "th" ? "ลำดับ" : "Sort Order"}</Label>
                <Input
                  type="number"
                  value={entryForm.sortOrder}
                  onChange={(e) => setEntryForm({ ...entryForm, sortOrder: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div className="flex items-center gap-3 pt-6">
                <Switch
                  checked={entryForm.isActive}
                  onCheckedChange={(v) => setEntryForm({ ...entryForm, isActive: v })}
                />
                <Label>{language === "th" ? "เปิดใช้งาน" : "Active"}</Label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEntryDialogOpen(false)}>
              {language === "th" ? "ยกเลิก" : "Cancel"}
            </Button>
            <Button
              onClick={saveEntry}
              disabled={createEntryMutation.isPending || updateEntryMutation.isPending}
            >
              {createEntryMutation.isPending || updateEntryMutation.isPending
                ? (language === "th" ? "กำลังบันทึก..." : "Saving...")
                : (language === "th" ? "บันทึก" : "Save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ─── Preview Dialog ─── */}
      <Dialog open={!!previewEntry} onOpenChange={() => setPreviewEntry(null)}>
        <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              {language === "th" ? "ตัวอย่างคำตอบ" : "Answer Preview"}
            </DialogTitle>
            <DialogDescription>
              {previewEntry && (language === "th" ? previewEntry.questionTh : previewEntry.questionEn)}
            </DialogDescription>
          </DialogHeader>
          {previewEntry && (
            <div className="bg-muted/50 rounded-lg p-4 text-sm whitespace-pre-wrap">
              {language === "th" ? previewEntry.answerTh : previewEntry.answerEn}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── Sub-component: FAQ Entry Card ───

function FaqEntryCard({
  entry,
  language,
  getCategoryLabel,
  onEdit,
  onDelete,
  onToggleActive,
  onPreview,
}: {
  entry: FaqEntryRow;
  language: string;
  getCategoryLabel: (code: string) => string;
  onEdit: () => void;
  onDelete: () => void;
  onToggleActive: () => void;
  onPreview: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const keywords = Array.isArray(entry.keywords) ? (entry.keywords as string[]) : [];

  return (
    <Card className={!entry.isActive ? "opacity-60 border-dashed" : ""}>
      <CardContent className="py-4 px-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <Badge variant="outline" className="text-xs shrink-0">
                {getCategoryLabel(entry.categoryCode)}
              </Badge>
              <span className="text-xs text-muted-foreground font-mono">{entry.faqId}</span>
              {!entry.isActive && (
                <Badge variant="secondary" className="text-xs">{language === "th" ? "ปิด" : "Inactive"}</Badge>
              )}
            </div>
            <h3 className="font-medium text-sm leading-snug">
              {language === "th" ? entry.questionTh : entry.questionEn}
            </h3>
            {expanded && (
              <div className="mt-3 space-y-2">
                <div className="bg-muted/50 rounded-md p-3 text-xs whitespace-pre-wrap max-h-60 overflow-y-auto">
                  {language === "th" ? entry.answerTh : entry.answerEn}
                </div>
                {keywords.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {keywords.slice(0, 10).map((kw, i) => (
                      <Badge key={i} variant="secondary" className="text-[10px]">{kw}</Badge>
                    ))}
                    {keywords.length > 10 && (
                      <Badge variant="secondary" className="text-[10px]">+{keywords.length - 10}</Badge>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setExpanded(!expanded)}>
              {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onPreview}>
              <Eye className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onEdit}>
              <Pencil className="h-3.5 w-3.5" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onToggleActive}>
              <Switch checked={entry.isActive} className="scale-75" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={onDelete}>
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
