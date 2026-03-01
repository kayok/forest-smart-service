import { useState, useMemo, useCallback, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import {
  Mail, Plus, Pencil, Trash2, Eye, EyeOff, Search, Filter,
  Code, Variable, Send, RefreshCw, Copy, Check, ChevronRight,
  FileText, Loader2, AlertTriangle, Braces, LayoutTemplate,
  Palette, ArrowLeft, Save, Undo2, X,
} from "lucide-react";

// ─── Category Definitions ───
const CATEGORIES: Record<string, { th: string; en: string; color: string; icon: React.ReactNode }> = {
  status_change: { th: "เปลี่ยนสถานะ", en: "Status Change", color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300", icon: <RefreshCw className="h-3.5 w-3.5" /> },
  document_revision: { th: "แก้ไขเอกสาร", en: "Document Revision", color: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300", icon: <FileText className="h-3.5 w-3.5" /> },
  payment: { th: "การชำระเงิน", en: "Payment", color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300", icon: <Check className="h-3.5 w-3.5" /> },
  permit: { th: "ใบอนุญาต", en: "Permit", color: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300", icon: <LayoutTemplate className="h-3.5 w-3.5" /> },
  sla: { th: "SLA", en: "SLA", color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300", icon: <AlertTriangle className="h-3.5 w-3.5" /> },
  assignment: { th: "มอบหมายงาน", en: "Assignment", color: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300", icon: <Send className="h-3.5 w-3.5" /> },
  system: { th: "ระบบ", en: "System", color: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300", icon: <Code className="h-3.5 w-3.5" /> },
};

// ─── Sample Variables for Preview ───
const SAMPLE_VARIABLES: Record<string, string> = {
  applicant_name: "นายสมชาย ใจดี",
  application_id: "APP-2026-0001",
  service_type: "ขออนุญาตใช้พื้นที่ป่าไม้",
  status: "อนุมัติ",
  status_en: "Approved",
  officer_name: "นางสาวสมหญิง รักป่า",
  officer_position: "นักวิชาการป่าไม้ชำนาญการ",
  comment: "เอกสารครบถ้วน ผ่านการตรวจสอบแล้ว",
  document_name: "สำเนาบัตรประชาชน",
  revision_reason: "เอกสารไม่ชัดเจน กรุณาอัปโหลดใหม่",
  deadline: "15 มีนาคม 2569",
  amount: "5,000",
  payment_method: "โอนผ่านธนาคาร",
  receipt_number: "REC-2026-0001",
  permit_number: "RFD-2026-0001",
  permit_type: "ใบอนุญาตใช้พื้นที่ป่าไม้",
  issue_date: "1 มีนาคม 2569",
  expiry_date: "28 กุมภาพันธ์ 2570",
  verification_url: "https://doforest.info/verify/RFD-2026-0001",
  qr_code_url: "https://doforest.info/verify/RFD-2026-0001",
  sla_hours: "48",
  portal_url: "https://doforest.info",
};

function renderTemplate(template: string, variables: Record<string, string>): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => variables[key] || `{{${key}}}`);
}

// ─── Variable Insertion Toolbar ───
function VariableToolbar({ variables, onInsert, lang }: { variables: string[]; onInsert: (v: string) => void; lang: string }) {
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? variables : variables.slice(0, 8);
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Braces className="h-4 w-4 text-muted-foreground" />
        <span className="text-xs font-medium text-muted-foreground">{lang === "th" ? "คลิกเพื่อแทรกตัวแปร:" : "Click to insert variable:"}</span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {shown.map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => onInsert(v)}
            className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-mono rounded-md border border-dashed border-blue-300 bg-blue-50 text-blue-700 hover:bg-blue-100 hover:border-blue-400 transition-colors dark:bg-blue-950/30 dark:text-blue-300 dark:border-blue-700 dark:hover:bg-blue-900/40"
          >
            <Variable className="h-3 w-3" />
            {`{{${v}}}`}
          </button>
        ))}
        {variables.length > 8 && (
          <button type="button" onClick={() => setExpanded(!expanded)} className="text-xs text-blue-600 hover:underline">
            {expanded ? (lang === "th" ? "ย่อ" : "Less") : `+${variables.length - 8} ${lang === "th" ? "อื่นๆ" : "more"}`}
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Template Editor Panel ───
function TemplateEditorPanel({
  template,
  onSave,
  onCancel,
  lang,
}: {
  template: any;
  onSave: (data: any) => void;
  onCancel: () => void;
  lang: string;
}) {
  const [form, setForm] = useState({
    subjectTh: template.subjectTh || "",
    subjectEn: template.subjectEn || "",
    bodyTh: template.bodyTh || "",
    bodyEn: template.bodyEn || "",
    isActive: template.isActive ?? true,
  });
  const [previewLang, setPreviewLang] = useState<"th" | "en">("th");
  const [activeField, setActiveField] = useState<"subjectTh" | "subjectEn" | "bodyTh" | "bodyEn">("bodyTh");
  const [copied, setCopied] = useState(false);

  const variables = useMemo(() => {
    try {
      return Array.isArray(template.variables) ? template.variables : JSON.parse(template.variables || "[]");
    } catch { return []; }
  }, [template.variables]);

  const handleInsertVariable = useCallback((varName: string) => {
    const insertion = `{{${varName}}}`;
    setForm((prev) => ({ ...prev, [activeField]: prev[activeField as keyof typeof prev] + insertion }));
    toast.info(`${lang === "th" ? "แทรก" : "Inserted"} {{${varName}}}`);
  }, [activeField, lang]);

  const previewSubject = renderTemplate(previewLang === "th" ? form.subjectTh : form.subjectEn, SAMPLE_VARIABLES);
  const previewBody = renderTemplate(previewLang === "th" ? form.bodyTh : form.bodyEn, SAMPLE_VARIABLES);

  const handleCopyPreview = () => {
    navigator.clipboard.writeText(`${previewSubject}\n\n${previewBody}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={onCancel} className="gap-1">
            <ArrowLeft className="h-4 w-4" /> {lang === "th" ? "กลับ" : "Back"}
          </Button>
          <div>
            <h2 className="text-lg font-bold">{lang === "th" ? template.descriptionTh || template.code : template.description || template.code}</h2>
            <div className="flex items-center gap-2 mt-0.5">
              <Badge className={CATEGORIES[template.category]?.color || "bg-gray-100"}>
                {lang === "th" ? CATEGORIES[template.category]?.th : CATEGORIES[template.category]?.en}
              </Badge>
              <code className="text-xs text-muted-foreground font-mono">{template.code}</code>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2">
            <Label className="text-sm">{lang === "th" ? "เปิดใช้งาน" : "Active"}</Label>
            <Switch checked={form.isActive} onCheckedChange={(v) => setForm((f) => ({ ...f, isActive: v }))} />
          </div>
          <Button onClick={() => onSave(form)} className="gap-1.5 bg-green-700 hover:bg-green-800">
            <Save className="h-4 w-4" /> {lang === "th" ? "บันทึก" : "Save"}
          </Button>
        </div>
      </div>

      {/* Variable Toolbar */}
      {variables.length > 0 && (
        <Card>
          <CardContent className="pt-4 pb-3">
            <VariableToolbar variables={variables} onInsert={handleInsertVariable} lang={lang} />
          </CardContent>
        </Card>
      )}

      {/* Editor + Preview Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Editor Side */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Pencil className="h-4 w-4" />
                {lang === "th" ? "แก้ไขเทมเพลต" : "Edit Template"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Tabs defaultValue="th">
                <TabsList className="w-full">
                  <TabsTrigger value="th" className="flex-1">🇹🇭 ภาษาไทย</TabsTrigger>
                  <TabsTrigger value="en" className="flex-1">🇬🇧 English</TabsTrigger>
                </TabsList>
                <TabsContent value="th" className="space-y-3 mt-3">
                  <div>
                    <Label className="text-xs">{lang === "th" ? "หัวข้อ (ไทย)" : "Subject (Thai)"}</Label>
                    <Input
                      value={form.subjectTh}
                      onChange={(e) => setForm((f) => ({ ...f, subjectTh: e.target.value }))}
                      onFocus={() => setActiveField("subjectTh")}
                      className="font-mono text-sm"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">{lang === "th" ? "เนื้อหา (ไทย)" : "Body (Thai)"}</Label>
                    <Textarea
                      value={form.bodyTh}
                      onChange={(e) => setForm((f) => ({ ...f, bodyTh: e.target.value }))}
                      onFocus={() => setActiveField("bodyTh")}
                      className="font-mono text-sm min-h-[300px] leading-relaxed"
                    />
                  </div>
                </TabsContent>
                <TabsContent value="en" className="space-y-3 mt-3">
                  <div>
                    <Label className="text-xs">{lang === "th" ? "หัวข้อ (อังกฤษ)" : "Subject (English)"}</Label>
                    <Input
                      value={form.subjectEn}
                      onChange={(e) => setForm((f) => ({ ...f, subjectEn: e.target.value }))}
                      onFocus={() => setActiveField("subjectEn")}
                      className="font-mono text-sm"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">{lang === "th" ? "เนื้อหา (อังกฤษ)" : "Body (English)"}</Label>
                    <Textarea
                      value={form.bodyEn}
                      onChange={(e) => setForm((f) => ({ ...f, bodyEn: e.target.value }))}
                      onFocus={() => setActiveField("bodyEn")}
                      className="font-mono text-sm min-h-[300px] leading-relaxed"
                    />
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        {/* Preview Side */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Eye className="h-4 w-4" />
                  {lang === "th" ? "ตัวอย่าง" : "Preview"}
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Select value={previewLang} onValueChange={(v) => setPreviewLang(v as "th" | "en")}>
                    <SelectTrigger className="w-[100px] h-7 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="th">🇹🇭 ไทย</SelectItem>
                      <SelectItem value="en">🇬🇧 EN</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button variant="outline" size="sm" onClick={handleCopyPreview} className="h-7 gap-1 text-xs">
                    {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    {copied ? (lang === "th" ? "คัดลอกแล้ว" : "Copied") : (lang === "th" ? "คัดลอก" : "Copy")}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {/* Email Preview */}
              <div className="border rounded-lg overflow-hidden">
                {/* Email Header */}
                <div className="bg-gradient-to-r from-green-800 to-emerald-900 text-white px-4 py-3">
                  <div className="flex items-center gap-2 mb-1">
                    <Mail className="h-4 w-4" />
                    <span className="text-xs opacity-80">{lang === "th" ? "กรมป่าไม้ — แจ้งเตือนอัตโนมัติ" : "Royal Forest Department — Auto Notification"}</span>
                  </div>
                  <p className="font-medium text-sm">{previewSubject || (lang === "th" ? "(ไม่มีหัวข้อ)" : "(No subject)")}</p>
                </div>
                {/* Email Body */}
                <div className="bg-white dark:bg-gray-950 p-4">
                  <div className="text-sm leading-relaxed whitespace-pre-wrap text-gray-800 dark:text-gray-200">
                    {previewBody || (lang === "th" ? "(ไม่มีเนื้อหา)" : "(No body)")}
                  </div>
                </div>
                {/* Email Footer */}
                <div className="bg-gray-50 dark:bg-gray-900 px-4 py-2 border-t">
                  <p className="text-xs text-muted-foreground text-center">
                    {lang === "th" ? "ระบบบริการอัจฉริยะ กรมป่าไม้ — อีเมลนี้ส่งโดยอัตโนมัติ กรุณาอย่าตอบกลับ" : "Forest Smart Service — This is an automated email, please do not reply"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Variable Reference */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs flex items-center gap-1.5">
                <Braces className="h-3.5 w-3.5" />
                {lang === "th" ? "ตัวแปรที่ใช้ได้" : "Available Variables"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-1">
                {variables.map((v: string) => (
                  <div key={v} className="flex items-center justify-between text-xs p-1.5 rounded bg-muted/50">
                    <code className="font-mono text-blue-600 dark:text-blue-400">{`{{${v}}}`}</code>
                    <span className="text-muted-foreground truncate ml-2">{SAMPLE_VARIABLES[v] ? `= ${SAMPLE_VARIABLES[v].slice(0, 20)}` : ""}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ───
export default function EmailTemplateEditor() {
  const { language: lang } = useI18n();
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [createForm, setCreateForm] = useState({
    templateCode: "",
    category: "status_change" as "status_change" | "document_revision" | "payment" | "permit" | "sla" | "assignment" | "system",
    subjectTh: "",
    subjectEn: "",
    bodyTh: "",
    bodyEn: "",
    variables: [] as string[],
    descriptionTh: "",
    description: "",
  });
  const [newVariable, setNewVariable] = useState("");

  const utils = trpc.useUtils();
  const templatesQ = trpc.emailTemplates.list.useQuery();
  const updateMutation = trpc.emailTemplates.update.useMutation({
    onSuccess: () => {
      utils.emailTemplates.list.invalidate();
      toast.success(lang === "th" ? "บันทึกเทมเพลตสำเร็จ" : "Template saved");
      setSelectedTemplate(null);
    },
    onError: (err) => toast.error(err.message),
  });
  const createMutation = trpc.emailTemplates.create.useMutation({
    onSuccess: () => {
      utils.emailTemplates.list.invalidate();
      toast.success(lang === "th" ? "สร้างเทมเพลตสำเร็จ" : "Template created");
      setShowCreateDialog(false);
      setCreateForm({ templateCode: "", category: "status_change", subjectTh: "", subjectEn: "", bodyTh: "", bodyEn: "", variables: [], descriptionTh: "", description: "" });
    },
    onError: (err) => toast.error(err.message),
  });
  const deleteMutation = trpc.emailTemplates.delete.useMutation({
    onSuccess: () => {
      utils.emailTemplates.list.invalidate();
      toast.success(lang === "th" ? "ลบเทมเพลตสำเร็จ" : "Template deleted");
    },
    onError: (err) => toast.error(err.message),
  });

  const templates = useMemo(() => {
    let list = templatesQ.data || [];
    if (filterCategory !== "all") list = list.filter((t: any) => t.category === filterCategory);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter((t: any) =>
        t.code?.toLowerCase().includes(q) ||
        t.subjectTh?.toLowerCase().includes(q) ||
        t.subjectEn?.toLowerCase().includes(q) ||
        t.descriptionTh?.toLowerCase().includes(q) ||
        t.description?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [templatesQ.data, filterCategory, searchQuery]);

  const stats = useMemo(() => {
    const all = templatesQ.data || [];
    const active = all.filter((t: any) => t.isActive);
    const cats = new Set(all.map((t: any) => t.category));
    return { total: all.length, active: active.length, categories: cats.size };
  }, [templatesQ.data]);

  const handleSave = (data: any) => {
    updateMutation.mutate({ id: selectedTemplate.id, ...data });
  };

  const handleAddVariable = () => {
    if (newVariable.trim() && !createForm.variables.includes(newVariable.trim())) {
      setCreateForm((f) => ({ ...f, variables: [...f.variables, newVariable.trim()] }));
      setNewVariable("");
    }
  };

  // ─── If editing a template, show editor ───
  if (selectedTemplate) {
    return <TemplateEditorPanel template={selectedTemplate} onSave={handleSave} onCancel={() => setSelectedTemplate(null)} lang={lang} />;
  }

  // ─── Template List View ───
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Mail className="h-7 w-7 text-green-700" />
            {lang === "th" ? "จัดการเทมเพลตอีเมล" : "Email Template Editor"}
          </h1>
          <p className="text-muted-foreground mt-1">
            {lang === "th" ? "แก้ไขเทมเพลตการแจ้งเตือนทางอีเมลพร้อมตัวอย่างแบบเรียลไทม์" : "Edit email notification templates with real-time preview"}
          </p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)} className="gap-1.5 bg-green-700 hover:bg-green-800">
          <Plus className="h-4 w-4" /> {lang === "th" ? "สร้างเทมเพลตใหม่" : "New Template"}
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-4 pb-3 text-center">
            <p className="text-2xl font-bold text-green-700">{stats.total}</p>
            <p className="text-xs text-muted-foreground">{lang === "th" ? "เทมเพลตทั้งหมด" : "Total Templates"}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-3 text-center">
            <p className="text-2xl font-bold text-blue-600">{stats.active}</p>
            <p className="text-xs text-muted-foreground">{lang === "th" ? "เปิดใช้งาน" : "Active"}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-3 text-center">
            <p className="text-2xl font-bold text-purple-600">{stats.categories}</p>
            <p className="text-xs text-muted-foreground">{lang === "th" ? "หมวดหมู่" : "Categories"}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={lang === "th" ? "ค้นหาเทมเพลต..." : "Search templates..."}
            className="pl-9"
          />
        </div>
        <Select value={filterCategory} onValueChange={setFilterCategory}>
          <SelectTrigger className="w-[180px]">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{lang === "th" ? "ทุกหมวดหมู่" : "All Categories"}</SelectItem>
            {Object.entries(CATEGORIES).map(([key, cat]) => (
              <SelectItem key={key} value={key}>{lang === "th" ? cat.th : cat.en}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Template List */}
      {templatesQ.isLoading ? (
        <div className="text-center py-12"><Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" /></div>
      ) : templates.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Mail className="h-12 w-12 mx-auto text-muted-foreground/30 mb-3" />
            <p className="text-muted-foreground">{lang === "th" ? "ไม่พบเทมเพลต" : "No templates found"}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {templates.map((t: any) => {
            const cat = CATEGORIES[t.category];
            const vars = (() => { try { return Array.isArray(t.variables) ? t.variables : JSON.parse(t.variables || "[]"); } catch { return []; } })();
            return (
              <Card key={t.id} className="hover:shadow-md transition-shadow cursor-pointer group" onClick={() => setSelectedTemplate(t)}>
                <CardContent className="py-3 px-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className={`p-2 rounded-lg ${cat?.color || "bg-gray-100"}`}>
                        {cat?.icon || <Mail className="h-4 w-4" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm truncate">
                            {lang === "th" ? (t.descriptionTh || t.subjectTh || t.code) : (t.description || t.subjectEn || t.code)}
                          </span>
                          {!t.isActive && (
                            <Badge variant="secondary" className="text-xs">{lang === "th" ? "ปิด" : "Inactive"}</Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <code className="text-xs text-muted-foreground font-mono">{t.code}</code>
                          <Badge className={`text-xs ${cat?.color || "bg-gray-100"}`}>
                            {lang === "th" ? cat?.th : cat?.en}
                          </Badge>
                          {vars.length > 0 && (
                            <span className="text-xs text-muted-foreground">{vars.length} {lang === "th" ? "ตัวแปร" : "vars"}</span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="outline" size="sm" className="h-7 gap-1 text-xs" onClick={(e) => { e.stopPropagation(); setSelectedTemplate(t); }}>
                        <Pencil className="h-3 w-3" /> {lang === "th" ? "แก้ไข" : "Edit"}
                      </Button>
                      <Button variant="outline" size="sm" className="h-7 text-red-600 hover:text-red-700 hover:bg-red-50" onClick={(e) => { e.stopPropagation(); if (confirm(lang === "th" ? "ยืนยันการลบเทมเพลตนี้?" : "Delete this template?")) deleteMutation.mutate({ id: t.id }); }}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create Template Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              {lang === "th" ? "สร้างเทมเพลตใหม่" : "Create New Template"}
            </DialogTitle>
            <DialogDescription>
              {lang === "th" ? "สร้างเทมเพลตอีเมลใหม่สำหรับการแจ้งเตือนอัตโนมัติ" : "Create a new email template for automated notifications"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">{lang === "th" ? "รหัสเทมเพลต" : "Template Code"}</Label>
                <Input value={createForm.templateCode} onChange={(e) => setCreateForm((f) => ({ ...f, templateCode: e.target.value }))} placeholder="e.g. custom_notification" className="font-mono text-sm" />
              </div>
              <div>
                <Label className="text-xs">{lang === "th" ? "หมวดหมู่" : "Category"}</Label>
                <Select value={createForm.category} onValueChange={(v) => setCreateForm((f) => ({ ...f, category: v as typeof f.category }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(CATEGORIES).map(([key, cat]) => (
                      <SelectItem key={key} value={key}>{lang === "th" ? cat.th : cat.en}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">{lang === "th" ? "คำอธิบาย (ไทย)" : "Description (Thai)"}</Label>
                <Input value={createForm.descriptionTh} onChange={(e) => setCreateForm((f) => ({ ...f, descriptionTh: e.target.value }))} />
              </div>
              <div>
                <Label className="text-xs">{lang === "th" ? "คำอธิบาย (อังกฤษ)" : "Description (English)"}</Label>
                <Input value={createForm.description} onChange={(e) => setCreateForm((f) => ({ ...f, description: e.target.value }))} />
              </div>
            </div>
            <Separator />
            <div>
              <Label className="text-xs">{lang === "th" ? "หัวข้อ (ไทย)" : "Subject (Thai)"}</Label>
              <Input value={createForm.subjectTh} onChange={(e) => setCreateForm((f) => ({ ...f, subjectTh: e.target.value }))} />
            </div>
            <div>
              <Label className="text-xs">{lang === "th" ? "หัวข้อ (อังกฤษ)" : "Subject (English)"}</Label>
              <Input value={createForm.subjectEn} onChange={(e) => setCreateForm((f) => ({ ...f, subjectEn: e.target.value }))} />
            </div>
            <div>
              <Label className="text-xs">{lang === "th" ? "เนื้อหา (ไทย)" : "Body (Thai)"}</Label>
              <Textarea value={createForm.bodyTh} onChange={(e) => setCreateForm((f) => ({ ...f, bodyTh: e.target.value }))} className="min-h-[120px] font-mono text-sm" />
            </div>
            <div>
              <Label className="text-xs">{lang === "th" ? "เนื้อหา (อังกฤษ)" : "Body (English)"}</Label>
              <Textarea value={createForm.bodyEn} onChange={(e) => setCreateForm((f) => ({ ...f, bodyEn: e.target.value }))} className="min-h-[120px] font-mono text-sm" />
            </div>
            <div>
              <Label className="text-xs">{lang === "th" ? "ตัวแปร" : "Variables"}</Label>
              <div className="flex gap-2">
                <Input value={newVariable} onChange={(e) => setNewVariable(e.target.value)} placeholder="variable_name" className="font-mono text-sm" onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddVariable())} />
                <Button type="button" variant="outline" size="sm" onClick={handleAddVariable}>+</Button>
              </div>
              {createForm.variables.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {createForm.variables.map((v) => (
                    <Badge key={v} variant="secondary" className="gap-1 font-mono text-xs">
                      {`{{${v}}}`}
                      <button type="button" onClick={() => setCreateForm((f) => ({ ...f, variables: f.variables.filter((x) => x !== v) }))} className="ml-1 hover:text-red-600">
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>{lang === "th" ? "ยกเลิก" : "Cancel"}</Button>
            <Button
              onClick={() => createMutation.mutate(createForm)}
              disabled={createMutation.isPending || !createForm.templateCode || !createForm.subjectTh || !createForm.bodyTh}
              className="bg-green-700 hover:bg-green-800"
            >
              {createMutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {lang === "th" ? "สร้างเทมเพลต" : "Create Template"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
