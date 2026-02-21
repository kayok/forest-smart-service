import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import {
  Zap, Users, FileText, RefreshCw, UserPlus, Loader2, Plus, Pencil, Trash2,
  Route, BarChart3, ArrowUpDown, Settings2, Eye, ChevronDown, ChevronUp,
  Target, ShieldCheck, Building2, MapPin, Briefcase, Database, ArrowRightLeft,
} from "lucide-react";
import { useState, useMemo } from "react";
import { ROLE_CATALOG, REGIONAL_OFFICES, HQ_DIVISIONS } from "../../../shared/roles";
import { SERVICE_TYPES, APPLICATION_STATUSES, SERVICE_LAWS } from "../../../shared/services";

// ─── Types ───
type RoutingRule = {
  id: number;
  ruleName: string | null;
  ruleDescription: string | null;
  province: string | null;
  serviceType: string | null;
  workflowStep: string | null;
  assignToRole: string | null;
  assignToDivision: string | null;
  assignToRegionalOffice: string | null;
  assignToUserId: number | null;
  assignToUserName: string | null;
  routingStrategy: string;
  priority: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

// ─── Helpers ───
const serviceTypeLabel = (st: string, lang: string) => {
  const law = SERVICE_LAWS[st as keyof typeof SERVICE_LAWS];
  return lang === "th" ? law?.lawTh?.split(" - ")[1] || st : law?.lawEn?.split(" - ")[1] || st;
};

const roleLabel = (role: string, lang: string) => {
  const def = ROLE_CATALOG[role];
  return def ? (lang === "th" ? def.labelTh : def.labelEn) : role;
};

const divisionLabel = (divId: string, lang: string) => {
  const div = HQ_DIVISIONS.find(d => d.id === divId);
  return div ? (lang === "th" ? div.nameTh : div.nameEn) : divId;
};

const regionalOfficeLabel = (roId: string, lang: string) => {
  const ro = REGIONAL_OFFICES.find(r => r.id === roId);
  return ro ? (lang === "th" ? ro.nameTh : ro.nameEn) : roId;
};

const strategyLabel = (s: string, lang: string) => {
  const map: Record<string, { th: string; en: string }> = {
    least_loaded: { th: "งานน้อยสุดก่อน", en: "Least Loaded" },
    round_robin: { th: "สลับเวียน", en: "Round Robin" },
    specific_user: { th: "ระบุผู้รับผิดชอบ", en: "Specific User" },
  };
  return map[s]?.[lang === "th" ? "th" : "en"] || s;
};

// ─── Main Component ───
export default function AutoAssign() {
  const { language } = useI18n();
  const [activeTab, setActiveTab] = useState("assignments");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Zap className="h-6 w-6 text-amber-500" />
            {language === "th" ? "จัดสรรงานอัตโนมัติ" : "Auto-Assign Applications"}
          </h1>
          <p className="text-muted-foreground mt-1">
            {language === "th"
              ? "กระจายคำขอให้เจ้าหน้าที่อัตโนมัติตาม Routing Rules, workload และจังหวัด"
              : "Distribute applications to officers automatically by routing rules, workload and province"}
          </p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="assignments" className="flex items-center gap-1.5">
            <Zap className="h-4 w-4" />
            {language === "th" ? "จัดสรรงาน" : "Assignments"}
          </TabsTrigger>
          <TabsTrigger value="rules" className="flex items-center gap-1.5">
            <Route className="h-4 w-4" />
            {language === "th" ? "กฎการจัดสรร" : "Routing Rules"}
          </TabsTrigger>
          <TabsTrigger value="workload" className="flex items-center gap-1.5">
            <BarChart3 className="h-4 w-4" />
            {language === "th" ? "Workload" : "Workload"}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="assignments">
          <AssignmentsTab language={language} />
        </TabsContent>
        <TabsContent value="rules">
          <RoutingRulesTab language={language} />
        </TabsContent>
        <TabsContent value="workload">
          <WorkloadTab language={language} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// TAB 1: Assignments (existing functionality, enhanced)
// ═══════════════════════════════════════════════════════════════
function AssignmentsTab({ language }: { language: string }) {
  const [selectedProvince, setSelectedProvince] = useState<string>("all");

  const unassigned = trpc.workflow.unassigned.useQuery(undefined, { refetchInterval: 15000 });
  const officers = trpc.workflow.getOfficers.useQuery(
    selectedProvince !== "all" ? { province: selectedProvince } : undefined
  );
  const utils = trpc.useUtils();

  const autoAssignMutation = trpc.workflow.autoAssign.useMutation({
    onSuccess: (data) => {
      if (data.officerName) {
        toast.success(language === "th"
          ? `มอบหมายให้ ${data.officerName} แล้ว${data.ruleName ? ` (กฎ: ${data.ruleName})` : ""}`
          : `Assigned to ${data.officerName}${data.ruleName ? ` (rule: ${data.ruleName})` : ""}`
        );
      } else {
        toast.warning(language === "th" ? "ไม่พบเจ้าหน้าที่ว่าง" : "No available officers");
      }
      utils.workflow.unassigned.invalidate();
      utils.workflow.getOfficers.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const bulkAutoAssignMutation = trpc.workflow.bulkAutoAssign.useMutation({
    onSuccess: (data) => {
      toast.success(
        language === "th"
          ? `จัดสรรงานอัตโนมัติ ${data.assigned}/${data.total} รายการ`
          : `Auto-assigned ${data.assigned}/${data.total} applications`
      );
      utils.workflow.unassigned.invalidate();
      utils.workflow.getOfficers.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const provinces = Array.from(new Set((unassigned.data || []).map(a => a.locationProvince).filter(Boolean)));

  return (
    <div className="space-y-4 mt-4">
      {/* Actions Bar */}
      <div className="flex flex-wrap gap-2 items-center justify-between">
        <div className="flex gap-2 items-center">
          <Select value={selectedProvince} onValueChange={setSelectedProvince}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder={language === "th" ? "กรองจังหวัด" : "Filter Province"} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{language === "th" ? "ทุกจังหวัด" : "All Provinces"}</SelectItem>
              {provinces.map(p => (
                <SelectItem key={p!} value={p!}>{p}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => { utils.workflow.unassigned.invalidate(); utils.workflow.getOfficers.invalidate(); }}>
            <RefreshCw className="h-4 w-4 mr-1" />
            {language === "th" ? "รีเฟรช" : "Refresh"}
          </Button>
          <Button
            onClick={() => bulkAutoAssignMutation.mutate()}
            disabled={bulkAutoAssignMutation.isPending || !unassigned.data?.length}
            className="bg-amber-600 hover:bg-amber-700"
          >
            {bulkAutoAssignMutation.isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Zap className="h-4 w-4 mr-1" />}
            {language === "th" ? "จัดสรรทั้งหมดอัตโนมัติ" : "Auto-Assign All"}
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">{unassigned.data?.length || 0}</p>
                <p className="text-sm text-muted-foreground">{language === "th" ? "คำขอรอจัดสรร" : "Unassigned"}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">{officers.data?.length || 0}</p>
                <p className="text-sm text-muted-foreground">{language === "th" ? "เจ้าหน้าที่พร้อม" : "Available Officers"}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400">
                <UserPlus className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">{provinces.length}</p>
                <p className="text-sm text-muted-foreground">{language === "th" ? "จังหวัดที่มีคำขอ" : "Provinces with Apps"}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Unassigned Applications */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <FileText className="h-5 w-5" />
              {language === "th" ? "คำขอที่ยังไม่มอบหมาย" : "Unassigned Applications"}
            </CardTitle>
            <CardDescription>
              {language === "th" ? "กดจัดสรรเพื่อให้ระบบเลือกเจ้าหน้าที่ตาม Routing Rules" : "Click assign to let routing engine select the best officer"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {unassigned.isLoading ? (
              <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
            ) : !unassigned.data?.length ? (
              <div className="text-center py-8 text-muted-foreground">
                <Zap className="h-10 w-10 mx-auto mb-2 opacity-30" />
                <p>{language === "th" ? "ไม่มีคำขอที่รอจัดสรร" : "No unassigned applications"}</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[500px] overflow-y-auto">
                {unassigned.data.map((app) => (
                  <div key={app.id} className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-sm">{app.applicationNumber}</p>
                      <p className="text-xs text-muted-foreground truncate">{app.applicantName || "-"}</p>
                      <div className="flex gap-1 mt-1 flex-wrap">
                        {app.locationProvince && (
                          <Badge variant="outline" className="text-xs">{app.locationProvince}</Badge>
                        )}
                        <Badge variant="secondary" className="text-xs">{app.serviceType}</Badge>
                        <Badge variant="secondary" className="text-xs">{app.status}</Badge>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => autoAssignMutation.mutate({ applicationId: app.id })}
                      disabled={autoAssignMutation.isPending}
                    >
                      <Zap className="h-3 w-3 mr-1" />
                      {language === "th" ? "จัดสรร" : "Assign"}
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Officers Workload */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Users className="h-5 w-5" />
              {language === "th" ? "เจ้าหน้าที่และ Workload" : "Officers & Workload"}
            </CardTitle>
            <CardDescription>
              {language === "th" ? "เรียงตามจำนวนงานน้อยไปมาก" : "Sorted by workload ascending"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {officers.isLoading ? (
              <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
            ) : !officers.data?.length ? (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="h-10 w-10 mx-auto mb-2 opacity-30" />
                <p>{language === "th" ? "ไม่พบเจ้าหน้าที่" : "No officers found"}</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[500px] overflow-y-auto">
                {officers.data.map((officer) => (
                  <div key={officer.id} className="flex items-center justify-between p-3 rounded-lg border bg-card">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-sm">{officer.name || `Officer #${officer.id}`}</p>
                      <div className="flex gap-1 mt-1 flex-wrap">
                        <Badge variant="outline" className="text-xs">
                          {roleLabel(officer.role, language)}
                        </Badge>
                        {officer.division && (
                          <Badge className="text-xs bg-purple-100 text-purple-700 hover:bg-purple-100 dark:bg-purple-900/30 dark:text-purple-300">
                            {divisionLabel(officer.division, language)}
                          </Badge>
                        )}
                        {officer.regionalOffice && (
                          <Badge className="text-xs bg-teal-100 text-teal-700 hover:bg-teal-100 dark:bg-teal-900/30 dark:text-teal-300">
                            {regionalOfficeLabel(officer.regionalOffice, language)}
                          </Badge>
                        )}
                        {officer.province && (
                          <Badge variant="outline" className="text-xs">{officer.province}</Badge>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold">{officer.workload}</p>
                      <p className="text-xs text-muted-foreground">{language === "th" ? "งาน" : "tasks"}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// TAB 2: Routing Rules CRUD
// ═══════════════════════════════════════════════════════════════
function RoutingRulesTab({ language }: { language: string }) {
  const rules = trpc.workflow.rules.list.useQuery();
  const utils = trpc.useUtils();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<RoutingRule | null>(null);
  const [expandedRuleId, setExpandedRuleId] = useState<number | null>(null);

  const createMutation = trpc.workflow.rules.create.useMutation({
    onSuccess: () => {
      toast.success(language === "th" ? "สร้างกฎสำเร็จ" : "Rule created");
      utils.workflow.rules.list.invalidate();
      setDialogOpen(false);
    },
    onError: (e) => toast.error(e.message),
  });

  const updateMutation = trpc.workflow.rules.update.useMutation({
    onSuccess: () => {
      toast.success(language === "th" ? "อัปเดตกฎสำเร็จ" : "Rule updated");
      utils.workflow.rules.list.invalidate();
      setDialogOpen(false);
      setEditingRule(null);
    },
    onError: (e) => toast.error(e.message),
  });

  const deleteMutation = trpc.workflow.rules.delete.useMutation({
    onSuccess: () => {
      toast.success(language === "th" ? "ลบกฎสำเร็จ" : "Rule deleted");
      utils.workflow.rules.list.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const toggleMutation = trpc.workflow.rules.update.useMutation({
    onSuccess: () => {
      utils.workflow.rules.list.invalidate();
    },
  });

  return (
    <div className="space-y-4 mt-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Route className="h-5 w-5 text-blue-500" />
            {language === "th" ? "กฎการจัดสรรงาน (Routing Rules)" : "Routing Rules"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {language === "th"
              ? "กำหนดกฎเพื่อจัดสรรคำขอให้เจ้าหน้าที่ตามจังหวัด, ประเภทบริการ, และขั้นตอน"
              : "Define rules to route applications to officers by province, service type, and workflow step"}
          </p>
        </div>
        <div className="flex gap-2">
          <SeedRulesButton language={language} onSuccess={() => utils.workflow.rules.list.invalidate()} />
          <Button onClick={() => { setEditingRule(null); setDialogOpen(true); }}>
            <Plus className="h-4 w-4 mr-1" />
            {language === "th" ? "เพิ่มกฎ" : "Add Rule"}
          </Button>
        </div>
      </div>

      {rules.isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : !rules.data?.length ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <Route className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">{language === "th" ? "ยังไม่มีกฎการจัดสรร" : "No routing rules yet"}</p>
            <p className="text-sm mt-1">
              {language === "th"
                ? "สร้างกฎเพื่อให้ระบบจัดสรรคำขอให้เจ้าหน้าที่อัตโนมัติ"
                : "Create rules to automatically route applications to officers"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {rules.data.map((rule) => (
            <Card key={rule.id} className={`transition-all ${!rule.isActive ? "opacity-60" : ""}`}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-sm">{rule.ruleName || `Rule #${rule.id}`}</h3>
                      <Badge variant={rule.isActive ? "default" : "secondary"} className="text-xs">
                        {rule.isActive ? (language === "th" ? "ใช้งาน" : "Active") : (language === "th" ? "ปิดใช้งาน" : "Inactive")}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {language === "th" ? `ลำดับ: ${rule.priority}` : `Priority: ${rule.priority}`}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {strategyLabel(rule.routingStrategy, language)}
                      </Badge>
                    </div>
                    {rule.ruleDescription && (
                      <p className="text-xs text-muted-foreground mt-1">{rule.ruleDescription}</p>
                    )}

                    {/* Criteria badges */}
                    <div className="flex gap-1.5 mt-2 flex-wrap">
                      {rule.province && (
                        <Badge className="text-xs bg-orange-100 text-orange-700 hover:bg-orange-100 dark:bg-orange-900/30 dark:text-orange-300">
                          <MapPin className="h-3 w-3 mr-0.5" /> {rule.province}
                        </Badge>
                      )}
                      {rule.serviceType && (
                        <Badge className="text-xs bg-blue-100 text-blue-700 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-300">
                          <Briefcase className="h-3 w-3 mr-0.5" /> {serviceTypeLabel(rule.serviceType, language)}
                        </Badge>
                      )}
                      {rule.workflowStep && (
                        <Badge className="text-xs bg-violet-100 text-violet-700 hover:bg-violet-100 dark:bg-violet-900/30 dark:text-violet-300">
                          <Target className="h-3 w-3 mr-0.5" /> {rule.workflowStep}
                        </Badge>
                      )}
                      <span className="text-xs text-muted-foreground mx-1">{language === "th" ? "→" : "→"}</span>
                      {rule.assignToRole && (
                        <Badge className="text-xs bg-green-100 text-green-700 hover:bg-green-100 dark:bg-green-900/30 dark:text-green-300">
                          <ShieldCheck className="h-3 w-3 mr-0.5" /> {roleLabel(rule.assignToRole, language)}
                        </Badge>
                      )}
                      {rule.assignToDivision && (
                        <Badge className="text-xs bg-purple-100 text-purple-700 hover:bg-purple-100 dark:bg-purple-900/30 dark:text-purple-300">
                          <Building2 className="h-3 w-3 mr-0.5" /> {divisionLabel(rule.assignToDivision, language)}
                        </Badge>
                      )}
                      {rule.assignToRegionalOffice && (
                        <Badge className="text-xs bg-teal-100 text-teal-700 hover:bg-teal-100 dark:bg-teal-900/30 dark:text-teal-300">
                          <Building2 className="h-3 w-3 mr-0.5" /> {regionalOfficeLabel(rule.assignToRegionalOffice, language)}
                        </Badge>
                      )}
                      {rule.assignToUserName && (
                        <Badge className="text-xs bg-amber-100 text-amber-700 hover:bg-amber-100 dark:bg-amber-900/30 dark:text-amber-300">
                          <Users className="h-3 w-3 mr-0.5" /> {rule.assignToUserName}
                        </Badge>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 shrink-0">
                    <Switch
                      checked={rule.isActive}
                      onCheckedChange={(checked) => toggleMutation.mutate({ id: rule.id, isActive: checked })}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => setExpandedRuleId(expandedRuleId === rule.id ? null : rule.id)}
                    >
                      {expandedRuleId === rule.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => { setEditingRule(rule); setDialogOpen(true); }}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive"
                      onClick={() => {
                        if (confirm(language === "th" ? "ยืนยันลบกฎนี้?" : "Delete this rule?")) {
                          deleteMutation.mutate({ id: rule.id });
                        }
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Expanded details */}
                {expandedRuleId === rule.id && (
                  <div className="mt-3 pt-3 border-t">
                    <RulePreview rule={rule} language={language} />
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit Dialog */}
      <RuleFormDialog
        open={dialogOpen}
        onOpenChange={(open) => { setDialogOpen(open); if (!open) setEditingRule(null); }}
        editingRule={editingRule}
        language={language}
        onSubmit={(data) => {
          if (editingRule) {
            updateMutation.mutate({ id: editingRule.id, ...data });
          } else {
            createMutation.mutate(data);
          }
        }}
        isPending={createMutation.isPending || updateMutation.isPending}
      />
    </div>
  );
}

// ─── Rule Preview (shows matching officers) ───
function RulePreview({ rule, language }: { rule: RoutingRule; language: string }) {
  const preview = trpc.workflow.previewRouting.useQuery({
    province: rule.province || undefined,
    serviceType: rule.serviceType || undefined,
    workflowStep: rule.workflowStep || undefined,
  });

  if (preview.isLoading) return <div className="flex justify-center py-4"><Loader2 className="h-4 w-4 animate-spin" /></div>;

  const matchingRule = preview.data?.find((r: any) => r.id === rule.id);

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-muted-foreground">
        {language === "th" ? "ตัวอย่างผลลัพธ์ (Preview)" : "Preview Results"}
      </p>
      {matchingRule ? (
        <div>
          <p className="text-sm">
            {language === "th"
              ? `พบเจ้าหน้าที่ที่ตรงเงื่อนไข: ${matchingRule.candidateOfficerCount} คน`
              : `Matching officers: ${matchingRule.candidateOfficerCount}`}
          </p>
          {matchingRule.candidateOfficers?.length > 0 && (
            <div className="mt-2 space-y-1">
              {matchingRule.candidateOfficers.map((o: any) => (
                <div key={o.id} className="flex items-center justify-between text-xs p-1.5 rounded bg-muted/50">
                  <span>{o.name || `#${o.id}`}</span>
                  <div className="flex gap-1">
                    <Badge variant="outline" className="text-xs">{roleLabel(o.role, language)}</Badge>
                    <span className="text-muted-foreground">{o.workload} {language === "th" ? "งาน" : "tasks"}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          {language === "th" ? "ไม่พบเจ้าหน้าที่ที่ตรงเงื่อนไข" : "No matching officers found"}
        </p>
      )}
    </div>
  );
}

// ─── Rule Form Dialog ───
function RuleFormDialog({
  open, onOpenChange, editingRule, language, onSubmit, isPending,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingRule: RoutingRule | null;
  language: string;
  onSubmit: (data: any) => void;
  isPending: boolean;
}) {
  const [form, setForm] = useState({
    ruleName: "",
    ruleDescription: "",
    province: "",
    serviceType: "",
    workflowStep: "",
    assignToRole: "",
    assignToDivision: "",
    assignToRegionalOffice: "",
    routingStrategy: "least_loaded",
    priority: 0,
    isActive: true,
  });

  // Reset form when dialog opens
  const prevOpen = useState(false);
  if (open && !prevOpen[0]) {
    if (editingRule) {
      setForm({
        ruleName: editingRule.ruleName || "",
        ruleDescription: editingRule.ruleDescription || "",
        province: editingRule.province || "",
        serviceType: editingRule.serviceType || "",
        workflowStep: editingRule.workflowStep || "",
        assignToRole: editingRule.assignToRole || "",
        assignToDivision: editingRule.assignToDivision || "",
        assignToRegionalOffice: editingRule.assignToRegionalOffice || "",
        routingStrategy: editingRule.routingStrategy || "least_loaded",
        priority: editingRule.priority || 0,
        isActive: editingRule.isActive,
      });
    } else {
      setForm({
        ruleName: "", ruleDescription: "", province: "", serviceType: "",
        workflowStep: "", assignToRole: "", assignToDivision: "",
        assignToRegionalOffice: "", routingStrategy: "least_loaded",
        priority: 0, isActive: true,
      });
    }
  }
  prevOpen[0] = open;

  const handleSubmit = () => {
    if (!form.ruleName.trim()) {
      toast.error(language === "th" ? "กรุณาระบุชื่อกฎ" : "Rule name is required");
      return;
    }
    const data: any = {
      ruleName: form.ruleName,
      routingStrategy: form.routingStrategy,
      priority: form.priority,
      isActive: form.isActive,
    };
    if (form.ruleDescription) data.ruleDescription = form.ruleDescription;
    if (form.province) data.province = form.province;
    if (form.serviceType) data.serviceType = form.serviceType;
    if (form.workflowStep) data.workflowStep = form.workflowStep;
    if (form.assignToRole) data.assignToRole = form.assignToRole;
    if (form.assignToDivision) data.assignToDivision = form.assignToDivision;
    if (form.assignToRegionalOffice) data.assignToRegionalOffice = form.assignToRegionalOffice;
    onSubmit(data);
  };

  // Get all officer roles for dropdown
  const officerRoles = useMemo(() =>
    Object.values(ROLE_CATALOG).filter(r => r.isOfficer && !["user", "RFD-EXT-CITIZEN", "RFD-EXT-BUSINESS"].includes(r.id)),
    []
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {editingRule
              ? (language === "th" ? "แก้ไขกฎการจัดสรร" : "Edit Routing Rule")
              : (language === "th" ? "สร้างกฎการจัดสรรใหม่" : "Create Routing Rule")}
          </DialogTitle>
          <DialogDescription>
            {language === "th"
              ? "กำหนดเงื่อนไขและเป้าหมายสำหรับจัดสรรคำขอให้เจ้าหน้าที่"
              : "Define criteria and target for routing applications to officers"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Basic Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2 sm:col-span-2">
              <Label>{language === "th" ? "ชื่อกฎ *" : "Rule Name *"}</Label>
              <Input
                value={form.ruleName}
                onChange={(e) => setForm(f => ({ ...f, ruleName: e.target.value }))}
                placeholder={language === "th" ? "เช่น จัดสรรคำขอ ม.16 ภาคเหนือ" : "e.g. Route Sec.16 Northern Region"}
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>{language === "th" ? "คำอธิบาย" : "Description"}</Label>
              <Textarea
                value={form.ruleDescription}
                onChange={(e) => setForm(f => ({ ...f, ruleDescription: e.target.value }))}
                placeholder={language === "th" ? "อธิบายวัตถุประสงค์ของกฎนี้" : "Describe the purpose of this rule"}
                rows={2}
              />
            </div>
          </div>

          {/* Matching Criteria */}
          <div className="border rounded-lg p-4 space-y-3">
            <h4 className="font-medium text-sm flex items-center gap-2">
              <Target className="h-4 w-4 text-orange-500" />
              {language === "th" ? "เงื่อนไขการจับคู่ (Matching Criteria)" : "Matching Criteria"}
            </h4>
            <p className="text-xs text-muted-foreground">
              {language === "th"
                ? "ระบุเงื่อนไขที่คำขอต้องตรงกัน (เว้นว่างหมายถึงตรงกับทุกกรณี)"
                : "Specify conditions the application must match (leave empty for any)"}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">{language === "th" ? "จังหวัด" : "Province"}</Label>
                <Input
                  value={form.province}
                  onChange={(e) => setForm(f => ({ ...f, province: e.target.value }))}
                  placeholder={language === "th" ? "เช่น เชียงใหม่" : "e.g. Chiang Mai"}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">{language === "th" ? "ประเภทบริการ" : "Service Type"}</Label>
                <Select value={form.serviceType || "none"} onValueChange={(v) => setForm(f => ({ ...f, serviceType: v === "none" ? "" : v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">{language === "th" ? "ทุกประเภท" : "Any"}</SelectItem>
                    {SERVICE_TYPES.map(st => (
                      <SelectItem key={st} value={st}>{serviceTypeLabel(st, language)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">{language === "th" ? "ขั้นตอน Workflow" : "Workflow Step"}</Label>
                <Select value={form.workflowStep || "none"} onValueChange={(v) => setForm(f => ({ ...f, workflowStep: v === "none" ? "" : v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">{language === "th" ? "ทุกขั้นตอน" : "Any"}</SelectItem>
                    {APPLICATION_STATUSES.map(s => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Target */}
          <div className="border rounded-lg p-4 space-y-3">
            <h4 className="font-medium text-sm flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-green-500" />
              {language === "th" ? "เป้าหมายการจัดสรร (Routing Target)" : "Routing Target"}
            </h4>
            <p className="text-xs text-muted-foreground">
              {language === "th"
                ? "ระบุบทบาท/ฝ่าย/สจป. ที่ต้องการจัดสรรให้"
                : "Specify the role/division/regional office to route to"}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">{language === "th" ? "บทบาท" : "Role"}</Label>
                <Select value={form.assignToRole || "none"} onValueChange={(v) => setForm(f => ({ ...f, assignToRole: v === "none" ? "" : v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">{language === "th" ? "ไม่ระบุ" : "Any"}</SelectItem>
                    {officerRoles.map(r => (
                      <SelectItem key={r.id} value={r.id}>{language === "th" ? r.labelTh : r.labelEn}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">{language === "th" ? "ฝ่าย (HQ)" : "Division (HQ)"}</Label>
                <Select value={form.assignToDivision || "none"} onValueChange={(v) => setForm(f => ({ ...f, assignToDivision: v === "none" ? "" : v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">{language === "th" ? "ไม่ระบุ" : "Any"}</SelectItem>
                    {HQ_DIVISIONS.map(d => (
                      <SelectItem key={d.id} value={d.id}>{language === "th" ? d.nameTh : d.nameEn}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">{language === "th" ? "สจป." : "Regional Office"}</Label>
                <Select value={form.assignToRegionalOffice || "none"} onValueChange={(v) => setForm(f => ({ ...f, assignToRegionalOffice: v === "none" ? "" : v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">{language === "th" ? "ไม่ระบุ" : "Any"}</SelectItem>
                    {REGIONAL_OFFICES.map(ro => (
                      <SelectItem key={ro.id} value={ro.id}>{language === "th" ? ro.nameTh : ro.nameEn}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Strategy & Priority */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs">{language === "th" ? "กลยุทธ์การจัดสรร" : "Routing Strategy"}</Label>
              <Select value={form.routingStrategy} onValueChange={(v) => setForm(f => ({ ...f, routingStrategy: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="least_loaded">{language === "th" ? "งานน้อยสุดก่อน" : "Least Loaded"}</SelectItem>
                  <SelectItem value="round_robin">{language === "th" ? "สลับเวียน" : "Round Robin"}</SelectItem>
                  <SelectItem value="specific_user">{language === "th" ? "ระบุผู้รับผิดชอบ" : "Specific User"}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">{language === "th" ? "ลำดับความสำคัญ" : "Priority"}</Label>
              <Input
                type="number"
                value={form.priority}
                onChange={(e) => setForm(f => ({ ...f, priority: parseInt(e.target.value) || 0 }))}
                min={0}
                max={100}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">{language === "th" ? "สถานะ" : "Status"}</Label>
              <div className="flex items-center gap-2 h-9">
                <Switch
                  checked={form.isActive}
                  onCheckedChange={(checked) => setForm(f => ({ ...f, isActive: checked }))}
                />
                <span className="text-sm">{form.isActive ? (language === "th" ? "ใช้งาน" : "Active") : (language === "th" ? "ปิดใช้งาน" : "Inactive")}</span>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {language === "th" ? "ยกเลิก" : "Cancel"}
          </Button>
          <Button onClick={handleSubmit} disabled={isPending}>
            {isPending && <Loader2 className="h-4 w-4 mr-1 animate-spin" />}
            {editingRule
              ? (language === "th" ? "บันทึก" : "Save")
              : (language === "th" ? "สร้างกฎ" : "Create Rule")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ═══════════════════════════════════════════════════════════════
// TAB 3: Workload Dashboard
// ═══════════════════════════════════════════════════════════════
function WorkloadTab({ language }: { language: string }) {
  const workload = trpc.workflow.workloadSummary.useQuery(undefined, { refetchInterval: 15000 });
  const [sortBy, setSortBy] = useState<"active" | "completed" | "name">("active");
  const [filterRole, setFilterRole] = useState<string>("all");
  const [filterDivision, setFilterDivision] = useState<string>("all");

  const sortedData = useMemo(() => {
    if (!workload.data) return [];
    let data = [...workload.data];

    // Filter
    if (filterRole !== "all") {
      data = data.filter(o => o.role === filterRole);
    }
    if (filterDivision !== "all") {
      data = data.filter(o => o.division === filterDivision || o.regionalOffice === filterDivision);
    }

    // Sort
    if (sortBy === "active") data.sort((a, b) => b.activeAssignments - a.activeAssignments);
    else if (sortBy === "completed") data.sort((a, b) => b.completedAssignments - a.completedAssignments);
    else data.sort((a, b) => (a.name || "").localeCompare(b.name || ""));

    return data;
  }, [workload.data, sortBy, filterRole, filterDivision]);

  // Aggregate stats
  const stats = useMemo(() => {
    if (!workload.data) return { totalOfficers: 0, totalActive: 0, totalCompleted: 0, avgActive: 0 };
    const totalOfficers = workload.data.length;
    const totalActive = workload.data.reduce((s, o) => s + o.activeAssignments, 0);
    const totalCompleted = workload.data.reduce((s, o) => s + o.completedAssignments, 0);
    return {
      totalOfficers,
      totalActive,
      totalCompleted,
      avgActive: totalOfficers > 0 ? (totalActive / totalOfficers).toFixed(1) : "0",
    };
  }, [workload.data]);

  // Get unique roles and divisions for filter
  const uniqueRoles = useMemo(() =>
    Array.from(new Set((workload.data || []).map(o => o.role).filter(Boolean))),
    [workload.data]
  );
  const uniqueDivisions = useMemo(() => {
    const divs = new Set<string>();
    (workload.data || []).forEach(o => {
      if (o.division) divs.add(o.division);
      if (o.regionalOffice) divs.add(o.regionalOffice);
    });
    return Array.from(divs);
  }, [workload.data]);

  return (
    <div className="space-y-4 mt-4">
      {/* Header with auto-refresh indicator */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-semibold">{language === "th" ? "ภาระงานเจ้าหน้าที่" : "Officer Workload"}</h3>
          <Badge variant="outline" className="text-xs gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
            {language === "th" ? "อัปเดตอัตโนมัติ" : "Live"}
          </Badge>
        </div>
        <Button variant="ghost" size="sm" onClick={() => workload.refetch()} disabled={workload.isFetching}>
          <RefreshCw className={`h-3.5 w-3.5 mr-1 ${workload.isFetching ? "animate-spin" : ""}`} />
          {language === "th" ? "รีเฟรช" : "Refresh"}
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-2xl font-bold">{stats.totalOfficers}</p>
            <p className="text-sm text-muted-foreground">{language === "th" ? "เจ้าหน้าที่ทั้งหมด" : "Total Officers"}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-2xl font-bold text-blue-600">{stats.totalActive}</p>
            <p className="text-sm text-muted-foreground">{language === "th" ? "งานที่กำลังดำเนินการ" : "Active Assignments"}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-2xl font-bold text-green-600">{stats.totalCompleted}</p>
            <p className="text-sm text-muted-foreground">{language === "th" ? "งานที่เสร็จแล้ว" : "Completed"}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-2xl font-bold text-amber-600">{stats.avgActive}</p>
            <p className="text-sm text-muted-foreground">{language === "th" ? "เฉลี่ยต่อคน" : "Avg Active/Officer"}</p>
          </CardContent>
        </Card>
      </div>

      {/* Workload Distribution Chart */}
      {workload.data && workload.data.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {language === "th" ? "การกระจายภาระงาน" : "Workload Distribution"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1.5">
              {(() => {
                const maxActive = Math.max(...workload.data.map(o => o.activeAssignments), 1);
                const top10 = [...workload.data].sort((a, b) => b.activeAssignments - a.activeAssignments).slice(0, 10);
                return top10.map((o) => (
                  <div key={o.id} className="flex items-center gap-2 text-xs">
                    <span className="w-28 truncate text-right text-muted-foreground">{o.name || `#${o.id}`}</span>
                    <div className="flex-1 h-4 rounded bg-muted overflow-hidden relative">
                      <div
                        className={`h-full rounded transition-all duration-500 ${
                          o.activeAssignments > Number(stats.avgActive) * 1.5
                            ? "bg-amber-500"
                            : o.activeAssignments > Number(stats.avgActive)
                              ? "bg-blue-500"
                              : "bg-green-500"
                        }`}
                        style={{ width: `${(o.activeAssignments / maxActive) * 100}%` }}
                      />
                      <span className="absolute inset-y-0 right-1 flex items-center text-[10px] font-medium">
                        {o.activeAssignments}
                      </span>
                    </div>
                  </div>
                ));
              })()}
            </div>
            <div className="flex gap-4 mt-3 text-[10px] text-muted-foreground">
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded bg-green-500" />{language === "th" ? "ปกติ" : "Normal"}</span>
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded bg-blue-500" />{language === "th" ? "สูงกว่าเฉลี่ย" : "Above Avg"}</span>
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded bg-amber-500" />{language === "th" ? "งานเยอะ" : "High Load"}</span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <Select value={filterRole} onValueChange={setFilterRole}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder={language === "th" ? "กรองบทบาท" : "Filter Role"} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{language === "th" ? "ทุกบทบาท" : "All Roles"}</SelectItem>
            {uniqueRoles.map(r => (
              <SelectItem key={r} value={r}>{roleLabel(r, language)}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterDivision} onValueChange={setFilterDivision}>
          <SelectTrigger className="w-[250px]">
            <SelectValue placeholder={language === "th" ? "กรองฝ่าย/สจป." : "Filter Division/Office"} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{language === "th" ? "ทุกหน่วยงาน" : "All Units"}</SelectItem>
            {uniqueDivisions.map(d => (
              <SelectItem key={d} value={d}>
                {HQ_DIVISIONS.find(div => div.id === d)
                  ? divisionLabel(d, language)
                  : REGIONAL_OFFICES.find(ro => ro.id === d)
                    ? regionalOfficeLabel(d, language)
                    : d}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex gap-1 items-center ml-auto">
          <span className="text-xs text-muted-foreground mr-1">{language === "th" ? "เรียงตาม:" : "Sort:"}</span>
          <Button
            variant={sortBy === "active" ? "default" : "outline"}
            size="sm"
            onClick={() => setSortBy("active")}
          >
            {language === "th" ? "งานปัจจุบัน" : "Active"}
          </Button>
          <Button
            variant={sortBy === "completed" ? "default" : "outline"}
            size="sm"
            onClick={() => setSortBy("completed")}
          >
            {language === "th" ? "เสร็จแล้ว" : "Completed"}
          </Button>
          <Button
            variant={sortBy === "name" ? "default" : "outline"}
            size="sm"
            onClick={() => setSortBy("name")}
          >
            {language === "th" ? "ชื่อ" : "Name"}
          </Button>
        </div>
      </div>

      {/* Officer List */}
      {workload.isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : (
        <div className="space-y-2">
          {sortedData.map((officer) => {
            const maxWorkload = Math.max(...(workload.data || []).map(o => o.activeAssignments), 1);
            const barWidth = (officer.activeAssignments / maxWorkload) * 100;
            const isOverloaded = officer.activeAssignments > (stats.avgActive as any) * 1.5;

            return (
              <Card key={officer.id} className={isOverloaded ? "border-amber-300 dark:border-amber-700" : ""}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-medium text-sm">{officer.name || `Officer #${officer.id}`}</p>
                        <Badge variant="outline" className="text-xs">{roleLabel(officer.role, language)}</Badge>
                        {officer.division && (
                          <Badge className="text-xs bg-purple-100 text-purple-700 hover:bg-purple-100 dark:bg-purple-900/30 dark:text-purple-300">
                            {divisionLabel(officer.division, language)}
                          </Badge>
                        )}
                        {officer.regionalOffice && (
                          <Badge className="text-xs bg-teal-100 text-teal-700 hover:bg-teal-100 dark:bg-teal-900/30 dark:text-teal-300">
                            {regionalOfficeLabel(officer.regionalOffice, language)}
                          </Badge>
                        )}
                        {officer.province && (
                          <Badge variant="outline" className="text-xs">{officer.province}</Badge>
                        )}
                        {isOverloaded && (
                          <Badge className="text-xs bg-amber-100 text-amber-700 hover:bg-amber-100 dark:bg-amber-900/30 dark:text-amber-300">
                            {language === "th" ? "งานเยอะ" : "High Load"}
                          </Badge>
                        )}
                      </div>
                      {/* Workload bar */}
                      <div className="mt-2 flex items-center gap-3">
                        <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${isOverloaded ? "bg-amber-500" : "bg-blue-500"}`}
                            style={{ width: `${barWidth}%` }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground whitespace-nowrap">
                          {officer.activeAssignments} {language === "th" ? "งาน" : "active"}
                        </span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="flex gap-4">
                        <div>
                          <p className="text-lg font-bold text-blue-600">{officer.activeAssignments}</p>
                          <p className="text-xs text-muted-foreground">{language === "th" ? "กำลังทำ" : "Active"}</p>
                        </div>
                        <div>
                          <p className="text-lg font-bold text-green-600">{officer.completedAssignments}</p>
                          <p className="text-xs text-muted-foreground">{language === "th" ? "เสร็จ" : "Done"}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
          {sortedData.length === 0 && (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                <Users className="h-12 w-12 mx-auto mb-3 opacity-30" />
                <p>{language === "th" ? "ไม่พบเจ้าหน้าที่ตามเงื่อนไข" : "No officers match the filter"}</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}


// ═══════════════════════════════════════════════════════════════
// Seed Routing Rules Button
// ═══════════════════════════════════════════════════════════════
function SeedRulesButton({ language, onSuccess }: { language: string; onSuccess: () => void }) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const seedMutation = trpc.workflow.seedRules.useMutation({
    onSuccess: (data) => {
      toast.success(
        language === "th"
          ? `สร้างกฎสำเร็จรูป ${data.count} กฎ สำเร็จ`
          : `Seeded ${data.count} default routing rules`
      );
      setConfirmOpen(false);
      onSuccess();
    },
    onError: (e) => toast.error(e.message),
  });

  return (
    <>
      <Button variant="outline" onClick={() => setConfirmOpen(true)}>
        <Database className="h-4 w-4 mr-1" />
        {language === "th" ? "สร้างกฎสำเร็จรูป" : "Seed Default Rules"}
      </Button>
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Database className="h-5 w-5 text-amber-500" />
              {language === "th" ? "สร้างกฎจัดสรรสำเร็จรูป" : "Seed Default Routing Rules"}
            </DialogTitle>
            <DialogDescription>
              {language === "th"
                ? "ระบบจะสร้างกฎจัดสรรงานสำเร็จรูปสำหรับทุกประเภทบริการ × ทุกสจป. (13 สจป.) × ทุกขั้นตอน (รับเรื่อง, ตรวจสอบ, อนุมัติ, การเงิน, ออกใบอนุญาต) รวมกว่า 200 กฎ — หากมีกฎเดิมอยู่จะถูกลบและสร้างใหม่ทั้งหมด"
                : "This will generate default routing rules for all 7 service types × 13 regional offices × all workflow steps (receive, inspect, approve, finance, permit). Existing rules will be replaced."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              {language === "th" ? "ยกเลิก" : "Cancel"}
            </Button>
            <Button
              onClick={() => seedMutation.mutate()}
              disabled={seedMutation.isPending}
              className="bg-amber-600 hover:bg-amber-700"
            >
              {seedMutation.isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Database className="h-4 w-4 mr-1" />}
              {language === "th" ? "สร้างกฎสำเร็จรูป" : "Seed Rules"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
