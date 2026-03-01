import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Bookmark, Plus, Trash2, FileText, Copy, Loader2, Edit2, HelpCircle, Calendar } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { SubNavTabs } from "@/components/SubNavTabs";

const SERVICE_LABELS: Record<string, Record<string, string>> = {
  section_4_1_bangkok: { th: "ม.4(1) กรุงเทพฯ", en: "Sec.4(1) Bangkok" },
  section_4_1_regional: { th: "ม.4(1) ภูมิภาค", en: "Sec.4(1) Regional" },
  section_13_1: { th: "ม.13/1", en: "Sec.13/1" },
  section_16: { th: "ม.16", en: "Sec.16" },
  section_17: { th: "ม.17", en: "Sec.17" },
  section_18: { th: "ม.18", en: "Sec.18" },
  section_20: { th: "ม.20", en: "Sec.20" },
};

export default function MyTemplates() {
  const { language } = useI18n();
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [editId, setEditId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const templates = trpc.template.list.useQuery(undefined, { enabled: !!user });
  const deleteMutation = trpc.template.delete.useMutation({
    onSuccess: () => {
      toast.success(language === "th" ? "ลบแบบร่างแล้ว" : "Template deleted");
      templates.refetch();
      setDeleteId(null);
    },
    onError: (e) => toast.error(e.message),
  });
  const updateMutation = trpc.template.update.useMutation({
    onSuccess: () => {
      toast.success(language === "th" ? "อัปเดตชื่อแล้ว" : "Name updated");
      templates.refetch();
      setEditId(null);
    },
    onError: (e) => toast.error(e.message),
  });

  const handleUseTemplate = (template: any) => {
    // Store template data in sessionStorage and navigate to apply form
    sessionStorage.setItem("template_data", JSON.stringify(template.formData));
    sessionStorage.setItem("template_serviceType", template.serviceType);
    setLocation(`/apply/${template.serviceType}`);
    toast.success(language === "th" ? "โหลดแบบร่างแล้ว" : "Template loaded");
  };

  if (!user) {
    return (
      <div className="container max-w-4xl py-8 text-center">
        <Bookmark className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-40" />
        <p className="text-muted-foreground">{language === "th" ? "กรุณาเข้าสู่ระบบเพื่อใช้งาน" : "Please sign in to use templates"}</p>
      </div>
    );
  }

  return (
    <div className="container max-w-4xl py-8 space-y-6">
      <SubNavTabs tabs={[
        { labelKey: "nav.faq", path: "/faq", icon: HelpCircle },
        { labelKey: "nav.myTemplates", path: "/my-templates", icon: Bookmark },
        { labelKey: "nav.queueBooking", path: "/queue-booking", icon: Calendar },
      ]} />
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Bookmark className="h-6 w-6 text-emerald-600" />
          {language === "th" ? "แบบร่างคำขอ" : "My Templates"}
        </h1>
        <p className="text-muted-foreground mt-1">
          {language === "th"
            ? "บันทึกแบบร่างคำขอเพื่อใช้ซ้ำได้ ไม่ต้องกรอกข้อมูลใหม่ทุกครั้ง"
            : "Save application drafts as templates for quick reuse"}
        </p>
      </div>

      {/* Templates List */}
      {templates.isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : !templates.data?.length ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Bookmark className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-30" />
            <p className="text-lg font-medium text-muted-foreground">
              {language === "th" ? "ยังไม่มีแบบร่าง" : "No templates yet"}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              {language === "th"
                ? "เมื่อกรอกคำขอ คุณสามารถกด \"บันทึกเป็นแบบร่าง\" เพื่อเก็บไว้ใช้ซ้ำได้"
                : "When filling an application, click \"Save as Template\" to save for reuse"}
            </p>
            <Button className="mt-4" onClick={() => setLocation("/apply")}>
              <Plus className="h-4 w-4 mr-1" />
              {language === "th" ? "เริ่มยื่นคำขอ" : "Start New Application"}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {templates.data.map((tmpl) => (
            <Card key={tmpl.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    {editId === tmpl.id ? (
                      <div className="flex items-center gap-2">
                        <Input
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="h-8 text-sm"
                          autoFocus
                        />
                        <Button
                          size="sm"
                          onClick={() => updateMutation.mutate({ id: tmpl.id, name: editName })}
                          disabled={updateMutation.isPending}
                        >
                          {language === "th" ? "บันทึก" : "Save"}
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setEditId(null)}>
                          {language === "th" ? "ยกเลิก" : "Cancel"}
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                        <h3 className="font-medium">{tmpl.name}</h3>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-6 w-6"
                          onClick={() => { setEditId(tmpl.id); setEditName(tmpl.name); }}
                        >
                          <Edit2 className="h-3 w-3" />
                        </Button>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2 mt-2">
                      <Badge variant="secondary" className="text-xs">
                        {SERVICE_LABELS[tmpl.serviceType]?.[language] || tmpl.serviceType}
                      </Badge>
                      {tmpl.locationProvince && (
                        <Badge variant="outline" className="text-xs">{tmpl.locationProvince}</Badge>
                      )}
                      {tmpl.applicantType && (
                        <Badge variant="outline" className="text-xs">
                          {tmpl.applicantType === "individual"
                            ? (language === "th" ? "บุคคลธรรมดา" : "Individual")
                            : (language === "th" ? "นิติบุคคล" : "Juristic Person")}
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      {language === "th" ? "สร้างเมื่อ: " : "Created: "}
                      {new Date(tmpl.createdAt).toLocaleDateString(language === "th" ? "th-TH" : "en-US", { dateStyle: "medium" })}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button size="sm" onClick={() => handleUseTemplate(tmpl)}>
                      <Copy className="h-3 w-3 mr-1" />
                      {language === "th" ? "ใช้แบบร่าง" : "Use"}
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-destructive hover:text-destructive"
                      onClick={() => setDeleteId(tmpl.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteId !== null} onOpenChange={(open) => !open && setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{language === "th" ? "ยืนยันการลบ" : "Confirm Delete"}</DialogTitle>
            <DialogDescription>
              {language === "th"
                ? "คุณต้องการลบแบบร่างนี้หรือไม่? การดำเนินการนี้ไม่สามารถย้อนกลับได้"
                : "Are you sure you want to delete this template? This action cannot be undone."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>
              {language === "th" ? "ยกเลิก" : "Cancel"}
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteId && deleteMutation.mutate({ id: deleteId })}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Trash2 className="h-4 w-4 mr-1" />}
              {language === "th" ? "ลบ" : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
