import { useState, useMemo, useCallback } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Loader2, Search, ShieldCheck, Check, X, ChevronDown, ChevronRight,
  History, ArrowLeft, Shield, Key, AlertTriangle, CheckCircle2, XCircle,
  Clock, User, Plus, Pencil, Trash2, Copy, Zap, FileText, Eye,
  ArrowRightLeft, Package,
} from "lucide-react";
import { toast } from "sonner";
import { ROLE_CATALOG, getRoleLabel, getRoleColor, type RoleTier } from "@shared/roles";
import { useAuth } from "@/_core/hooks/useAuth";
import { Link } from "wouter";

// ─── Thai labels for resources ───
const RESOURCE_LABELS_TH: Record<string, string> = {
  service: "บริการ", case: "คำขอ", document: "เอกสาร", permit: "ใบอนุญาต",
  payment: "การชำระเงิน", report: "รายงาน", audit: "ตรวจสอบ", user: "ผู้ใช้",
  system: "ระบบ", vc: "Verifiable Credential", inspection: "ตรวจพื้นที่",
  sla: "SLA", workflow: "กระบวนงาน", notification: "แจ้งเตือน",
  gis: "GIS/แผนที่", security: "ความปลอดภัย", rbac: "จัดการสิทธิ์",
  abac: "ABAC", pii: "ข้อมูลส่วนบุคคล", integration: "เชื่อมต่อระบบ",
  breakglass: "เข้าถึงฉุกเฉิน",
};

// ─── Thai labels for actions ───
const ACTION_LABELS_TH: Record<string, string> = {
  read: "ดู", create: "สร้าง", update: "แก้ไข", delete: "ลบ",
  submit: "ยื่น", search: "ค้นหา", assign: "มอบหมาย", comment: "แสดงความเห็น",
  recommend: "เสนอความเห็น", approve: "อนุมัติ", reject: "ปฏิเสธ",
  close: "ปิด", reopen: "เปิดใหม่", upload: "อัปโหลด", download: "ดาวน์โหลด",
  verify: "ตรวจสอบ", issue: "ออก", revoke: "เพิกถอน", reissue: "ออกใหม่",
  manage: "จัดการ", config: "ตั้งค่า", view: "ดู", export: "ส่งออก",
  monitor: "ติดตาม", override: "แทนที่", activate: "เปิดใช้งาน",
  send: "ส่ง", access: "เข้าถึง", escalate: "ยกระดับ",
  verify_public: "ตรวจสอบสาธารณะ", calculate: "คำนวณ", reconcile: "กระทบยอด",
  refund: "คืนเงิน", initiate: "เริ่มต้น", schedule: "กำหนดเวลา",
  archive: "จัดเก็บ", classify: "จำแนก", record: "บันทึก", edit: "แก้ไข",
  layer_read: "ดูชั้นข้อมูล", area_check: "ตรวจพื้นที่", extend: "ขยายเวลา",
  config_read: "ดูการตั้งค่า", config_update: "แก้ไขการตั้งค่า",
  export_full: "ส่งออกเต็ม", export_masked: "ส่งออกปกปิด",
  key_rotate: "หมุนเวียนกุญแจ", mfa_enroll: "ลงทะเบียน MFA",
  ip_allowlist: "รายการ IP อนุญาต", backup: "สำรองข้อมูล", monitoring: "ติดตามระบบ",
  assign_role: "มอบบทบาท", deactivate: "ปิดใช้งาน",
  bizportal_read: "อ่าน BizPortal", bizportal_write: "เขียน BizPortal",
  dds_read: "อ่าน DDS",
};

// ─── Tier labels ───
const TIER_LABELS: Record<string, string> = {
  HQ: "ส่วนกลาง", Province: "จังหวัด", Regional: "ภาค",
  System: "ระบบ", External: "ภายนอก",
};

type PermissionData = {
  id: number; code: string; resource: string; action: string;
  description: string | null; sensitivity: string | null;
};

type RolePermissionData = {
  roleId: string; permissionCode: string; isGranted: number | boolean;
};

type TemplateData = {
  id: number; name: string; nameTh: string | null; description: string | null;
  descriptionTh: string | null; tier: string | null; permissions: string[];
  isDefault: boolean; createdBy: number | null; createdAt: string; updatedAt: string;
};

export default function PermissionMatrix() {
  const { user } = useAuth();
  const isTh = true;
  const [activeTab, setActiveTab] = useState("matrix");
  const [searchPerm, setSearchPerm] = useState("");
  const [filterResource, setFilterResource] = useState("all");
  const [filterTier, setFilterTier] = useState("all");
  const [expandedResources, setExpandedResources] = useState<Set<string>>(new Set());

  // Template states
  const [showTemplateDialog, setShowTemplateDialog] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<TemplateData | null>(null);
  const [showApplyDialog, setShowApplyDialog] = useState(false);
  const [applyTarget, setApplyTarget] = useState<{ roleId: string; templateId: number } | null>(null);
  const [selectedApplyRole, setSelectedApplyRole] = useState("");
  const [selectedApplyTemplate, setSelectedApplyTemplate] = useState<number | null>(null);

  // ─── Data queries ───
  const { data: allPerms, isLoading: loadingPerms } = trpc.admin.permissions.useQuery();
  const { data: allRolePerms, isLoading: loadingRolePerms, refetch: refetchRolePerms } = trpc.admin.allRolePermissions.useQuery();
  const { data: auditLogs, isLoading: loadingAudit, refetch: refetchAudit } = trpc.admin.permissionAuditLogs.useQuery(
    { limit: 200 }, { enabled: activeTab === "audit" }
  );
  const { data: templates, isLoading: loadingTemplates, refetch: refetchTemplates } = trpc.admin.permissionTemplatesList.useQuery(
    undefined, { enabled: activeTab === "templates" || activeTab === "matrix" }
  );

  const grantMut = trpc.admin.grantPermission.useMutation({
    onSuccess: () => { refetchRolePerms(); refetchAudit(); },
    onError: (e) => toast.error(e.message),
  });
  const revokeMut = trpc.admin.revokePermission.useMutation({
    onSuccess: () => { refetchRolePerms(); refetchAudit(); },
    onError: (e) => toast.error(e.message),
  });
  const createTemplateMut = trpc.admin.createPermissionTemplate.useMutation({
    onSuccess: () => { refetchTemplates(); toast.success("สร้าง Template สำเร็จ"); setShowTemplateDialog(false); },
    onError: (e) => toast.error(e.message),
  });
  const updateTemplateMut = trpc.admin.updatePermissionTemplate.useMutation({
    onSuccess: () => { refetchTemplates(); toast.success("อัปเดต Template สำเร็จ"); setShowTemplateDialog(false); },
    onError: (e) => toast.error(e.message),
  });
  const deleteTemplateMut = trpc.admin.deletePermissionTemplate.useMutation({
    onSuccess: () => { refetchTemplates(); toast.success("ลบ Template สำเร็จ"); },
    onError: (e) => toast.error(e.message),
  });
  const applyTemplateMut = trpc.admin.applyPermissionTemplate.useMutation({
    onSuccess: (result) => {
      refetchRolePerms(); refetchAudit(); refetchTemplates();
      toast.success(`ใช้ Template สำเร็จ: เพิ่ม ${result.added} สิทธิ์, ลบ ${result.removed} สิทธิ์`);
      setShowApplyDialog(false); setApplyTarget(null);
    },
    onError: (e) => toast.error(e.message),
  });

  // ─── Build permission map ───
  const permMap = useMemo(() => {
    const map = new Map<string, boolean>();
    if (allRolePerms) {
      (allRolePerms as RolePermissionData[]).forEach((rp) => {
        if (rp.isGranted) map.set(`${rp.roleId}:${rp.permissionCode}`, true);
      });
    }
    return map;
  }, [allRolePerms]);

  // ─── Get unique resources ───
  const resources = useMemo(() => {
    if (!allPerms) return [];
    return Array.from(new Set((allPerms as PermissionData[]).map((p) => p.resource))).sort();
  }, [allPerms]);

  // ─── Get roles filtered by tier ───
  const filteredRoles = useMemo(() => {
    const roleIds = Object.keys(ROLE_CATALOG).filter((id) => {
      if (["admin", "officer", "citizen", "committee", "governor"].includes(id)) return false;
      if (filterTier !== "all" && ROLE_CATALOG[id]?.tier !== filterTier) return false;
      return true;
    });
    return roleIds.sort((a, b) => {
      const ta = ROLE_CATALOG[a]?.tier || "";
      const tb = ROLE_CATALOG[b]?.tier || "";
      if (ta !== tb) return ta.localeCompare(tb);
      return a.localeCompare(b);
    });
  }, [filterTier]);

  const lang = "th" as const;

  // ─── Group permissions by resource ───
  const groupedPerms = useMemo(() => {
    if (!allPerms) return {};
    const groups: Record<string, PermissionData[]> = {};
    (allPerms as PermissionData[]).forEach((p) => {
      if (filterResource !== "all" && p.resource !== filterResource) return;
      if (searchPerm) {
        const s = searchPerm.toLowerCase();
        const matchCode = p.code.toLowerCase().includes(s);
        const matchDesc = p.description?.toLowerCase().includes(s);
        const matchThResource = RESOURCE_LABELS_TH[p.resource]?.includes(s);
        const matchThAction = ACTION_LABELS_TH[p.action]?.includes(s);
        if (!matchCode && !matchDesc && !matchThResource && !matchThAction) return;
      }
      if (!groups[p.resource]) groups[p.resource] = [];
      groups[p.resource].push(p);
    });
    return groups;
  }, [allPerms, filterResource, searchPerm]);

  // ─── Toggle permission ───
  const handleToggle = useCallback((roleId: string, permCode: string) => {
    const key = `${roleId}:${permCode}`;
    if (permMap.has(key)) {
      revokeMut.mutate({ roleId, permissionCode: permCode });
      toast.info(`เพิกถอนสิทธิ์ ${permCode} จาก ${getRoleLabel(roleId, lang)}`);
    } else {
      grantMut.mutate({ roleId, permissionCode: permCode });
      toast.success(`มอบสิทธิ์ ${permCode} ให้ ${getRoleLabel(roleId, lang)}`);
    }
  }, [permMap, grantMut, revokeMut]);

  const toggleResource = (resource: string) => {
    setExpandedResources((prev) => {
      const next = new Set(prev);
      if (next.has(resource)) next.delete(resource); else next.add(resource);
      return next;
    });
  };

  const expandAll = () => setExpandedResources(new Set<string>(Object.keys(groupedPerms)));
  const collapseAll = () => setExpandedResources(new Set());

  // ─── Stats ───
  const stats = useMemo(() => ({
    totalPerms: allPerms?.length || 0,
    totalGrants: permMap.size,
    totalRoles: filteredRoles.length,
    totalTemplates: templates?.length || 0,
  }), [allPerms, permMap, filteredRoles, templates]);

  // ─── Apply template handler ───
  const handleApplyTemplate = (roleId: string, templateId: number) => {
    setApplyTarget({ roleId, templateId });
    setShowApplyDialog(true);
  };

  // ─── Quick apply from matrix tab ───
  const handleQuickApply = () => {
    if (selectedApplyRole && selectedApplyTemplate) {
      handleApplyTemplate(selectedApplyRole, selectedApplyTemplate);
    }
  };

  if (loadingPerms || loadingRolePerms) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
      </div>
    );
  }

  return (
    <div className="container max-w-[1600px] py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/officer/admin">
          <Button variant="ghost" size="sm" className="gap-1.5">
            <ArrowLeft className="h-4 w-4" />กลับ
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-green-600" />
            จัดการสิทธิ์แบบ Matrix
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            เปิด/ปิดสิทธิ์แต่ละรายการต่อบทบาท ด้วยตาราง checkbox หรือใช้ Template สำเร็จรูป
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <Key className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.totalPerms}</p>
              <p className="text-xs text-muted-foreground">สิทธิ์ทั้งหมด</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <Shield className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.totalRoles}</p>
              <p className="text-xs text-muted-foreground">บทบาท</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-lg">
              <CheckCircle2 className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.totalGrants}</p>
              <p className="text-xs text-muted-foreground">สิทธิ์ที่มอบแล้ว</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
              <Package className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.totalTemplates}</p>
              <p className="text-xs text-muted-foreground">Template</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="matrix" className="gap-1.5">
            <ShieldCheck className="h-4 w-4" />ตาราง Matrix
          </TabsTrigger>
          <TabsTrigger value="templates" className="gap-1.5">
            <Package className="h-4 w-4" />Template สำเร็จรูป
          </TabsTrigger>
          <TabsTrigger value="audit" className="gap-1.5">
            <History className="h-4 w-4" />ประวัติการเปลี่ยนแปลง
          </TabsTrigger>
        </TabsList>

        {/* ═══ Matrix Tab ═══ */}
        <TabsContent value="matrix" className="space-y-4 mt-4">
          {/* Quick Apply Template */}
          <Card className="border-purple-200 dark:border-purple-800 bg-purple-50/50 dark:bg-purple-950/20">
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                <div className="flex items-center gap-2 text-purple-700 dark:text-purple-300">
                  <Zap className="h-5 w-5" />
                  <span className="font-semibold text-sm">ใช้ Template สำเร็จรูป</span>
                </div>
                <Select value={selectedApplyRole} onValueChange={setSelectedApplyRole}>
                  <SelectTrigger className="w-[220px] bg-background">
                    <SelectValue placeholder="เลือกบทบาท..." />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredRoles.map((roleId) => (
                      <SelectItem key={roleId} value={roleId}>
                        {getRoleLabel(roleId, lang)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={selectedApplyTemplate ? String(selectedApplyTemplate) : ""} onValueChange={(v) => setSelectedApplyTemplate(Number(v))}>
                  <SelectTrigger className="w-[250px] bg-background">
                    <SelectValue placeholder="เลือก Template..." />
                  </SelectTrigger>
                  <SelectContent>
                    {(templates as TemplateData[] | undefined)?.map((t) => (
                      <SelectItem key={t.id} value={String(t.id)}>
                        {t.nameTh || t.name} ({(t.permissions as string[]).length} สิทธิ์)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  onClick={handleQuickApply}
                  disabled={!selectedApplyRole || !selectedApplyTemplate}
                  className="bg-purple-600 hover:bg-purple-700 text-white gap-1.5"
                >
                  <Zap className="h-4 w-4" />ใช้ Template
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="ค้นหาสิทธิ์..." value={searchPerm} onChange={(e) => setSearchPerm(e.target.value)} className="pl-10" />
            </div>
            <Select value={filterResource} onValueChange={setFilterResource}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="ทรัพยากร" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">ทั้งหมด</SelectItem>
                {resources.map((r) => (
                  <SelectItem key={r} value={r}>{RESOURCE_LABELS_TH[r] || r} ({r})</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterTier} onValueChange={setFilterTier}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="ระดับบทบาท" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">ทุกระดับ</SelectItem>
                {Object.entries(TIER_LABELS).map(([k, v]) => (
                  <SelectItem key={k} value={k}>{v}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex gap-1">
              <Button variant="outline" size="sm" onClick={expandAll}>ขยายทั้งหมด</Button>
              <Button variant="outline" size="sm" onClick={collapseAll}>ยุบทั้งหมด</Button>
            </div>
          </div>

          {/* Matrix Table */}
          <Card>
            <ScrollArea className="w-full">
              <div className="min-w-[800px]">
                {/* Role headers */}
                <div className="sticky top-0 z-10 bg-background border-b">
                  <div className="flex">
                    <div className="w-[280px] shrink-0 p-3 font-semibold text-sm border-r bg-muted/50">
                      สิทธิ์ / บทบาท →
                    </div>
                    <div className="flex overflow-x-auto">
                      {filteredRoles.map((roleId) => {
                        const roleDef = ROLE_CATALOG[roleId];
                        const color = getRoleColor(roleId);
                        return (
                          <TooltipProvider key={roleId}>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="w-[100px] shrink-0 p-2 text-center border-r cursor-help" style={{ borderBottom: `3px solid ${color}` }}>
                                  <p className="text-[9px] font-bold truncate" style={{ color }}>{getRoleLabel(roleId, lang).split(" ")[0]}</p>
                                  <p className="text-[8px] text-muted-foreground truncate">{roleDef?.tier || ""}</p>
                                </div>
                              </TooltipTrigger>
                              <TooltipContent side="bottom" className="max-w-[250px]">
                                <p className="font-semibold">{getRoleLabel(roleId, lang)}</p>
                                <p className="text-xs text-muted-foreground">{roleDef?.descriptionTh || roleId}</p>
                                <p className="text-xs mt-1">ระดับ: {roleDef?.tier || "-"}</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Permission rows grouped by resource */}
                {Object.entries(groupedPerms).sort(([a], [b]) => a.localeCompare(b)).map(([resource, perms]) => {
                  const isExpanded = expandedResources.has(resource);
                  const grantCount = perms.reduce((acc, p) => acc + filteredRoles.filter((r) => permMap.has(`${r}:${p.code}`)).length, 0);
                  const totalPossible = perms.length * filteredRoles.length;

                  return (
                    <div key={resource}>
                      <div className="flex items-center cursor-pointer hover:bg-muted/50 transition-colors border-b" onClick={() => toggleResource(resource)}>
                        <div className="w-[280px] shrink-0 p-2.5 flex items-center gap-2 border-r bg-muted/30">
                          {isExpanded ? <ChevronDown className="h-4 w-4 text-green-600" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
                          <span className="font-semibold text-sm">{RESOURCE_LABELS_TH[resource] || resource}</span>
                          <Badge variant="outline" className="text-[9px] ml-auto">{perms.length} สิทธิ์</Badge>
                          <Badge variant="secondary" className="text-[9px]">{grantCount}/{totalPossible}</Badge>
                        </div>
                        <div className="flex-1" />
                      </div>

                      {isExpanded && perms.sort((a, b) => a.code.localeCompare(b.code)).map((perm) => (
                        <div key={perm.code} className="flex border-b hover:bg-muted/20 transition-colors">
                          <div className="w-[280px] shrink-0 p-2 pl-8 border-r">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-medium">{ACTION_LABELS_TH[perm.action] || perm.action}</span>
                              {perm.sensitivity === "Critical" && <AlertTriangle className="h-3 w-3 text-red-500" />}
                              {perm.sensitivity === "High" && <AlertTriangle className="h-3 w-3 text-amber-500" />}
                            </div>
                            <p className="text-[10px] text-muted-foreground truncate" title={perm.code}>{perm.code}</p>
                          </div>
                          <div className="flex">
                            {filteredRoles.map((roleId) => {
                              const key = `${roleId}:${perm.code}`;
                              const isGranted = permMap.has(key);
                              const isPending = grantMut.isPending || revokeMut.isPending;
                              return (
                                <div key={roleId} className="w-[100px] shrink-0 flex items-center justify-center border-r">
                                  <button
                                    onClick={() => handleToggle(roleId, perm.code)}
                                    disabled={isPending}
                                    className={`w-7 h-7 rounded-md flex items-center justify-center transition-all ${
                                      isGranted
                                        ? "bg-green-100 dark:bg-green-900/40 text-green-600 hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-900/40"
                                        : "bg-muted/30 text-muted-foreground/30 hover:bg-green-100 hover:text-green-600 dark:hover:bg-green-900/40"
                                    }`}
                                  >
                                    {isGranted ? <Check className="h-4 w-4" /> : <X className="h-3 w-3" />}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })}

                {Object.keys(groupedPerms).length === 0 && (
                  <div className="p-8 text-center text-muted-foreground">
                    <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>ไม่พบสิทธิ์ที่ตรงกับเงื่อนไข</p>
                  </div>
                )}
              </div>
            </ScrollArea>
          </Card>
        </TabsContent>

        {/* ═══ Templates Tab ═══ */}
        <TabsContent value="templates" className="space-y-4 mt-4">
          <TemplateManager
            templates={templates as TemplateData[] | undefined}
            allPerms={allPerms as PermissionData[] | undefined}
            isLoading={loadingTemplates}
            filteredRoles={filteredRoles}
            permMap={permMap}
            onCreateTemplate={(data) => createTemplateMut.mutate(data)}
            onUpdateTemplate={(data) => updateTemplateMut.mutate(data)}
            onDeleteTemplate={(id) => {
              if (confirm("ยืนยันลบ Template นี้?")) deleteTemplateMut.mutate({ id });
            }}
            onApplyTemplate={handleApplyTemplate}
            isCreating={createTemplateMut.isPending}
            isUpdating={updateTemplateMut.isPending}
          />
        </TabsContent>

        {/* ═══ Audit Trail Tab ═══ */}
        <TabsContent value="audit" className="space-y-4 mt-4">
          <PermissionAuditTrail logs={auditLogs} isLoading={loadingAudit} />
        </TabsContent>
      </Tabs>

      {/* Apply Template Confirmation Dialog */}
      {showApplyDialog && applyTarget && (
        <ApplyTemplateDialog
          roleId={applyTarget.roleId}
          templateId={applyTarget.templateId}
          templates={templates as TemplateData[] | undefined}
          allPerms={allPerms as PermissionData[] | undefined}
          permMap={permMap}
          isApplying={applyTemplateMut.isPending}
          onConfirm={() => applyTemplateMut.mutate(applyTarget)}
          onCancel={() => { setShowApplyDialog(false); setApplyTarget(null); }}
        />
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// Template Manager Component
// ═══════════════════════════════════════════════════════════════
function TemplateManager({
  templates, allPerms, isLoading, filteredRoles, permMap,
  onCreateTemplate, onUpdateTemplate, onDeleteTemplate, onApplyTemplate,
  isCreating, isUpdating,
}: {
  templates: TemplateData[] | undefined;
  allPerms: PermissionData[] | undefined;
  isLoading: boolean;
  filteredRoles: string[];
  permMap: Map<string, boolean>;
  onCreateTemplate: (data: any) => void;
  onUpdateTemplate: (data: any) => void;
  onDeleteTemplate: (id: number) => void;
  onApplyTemplate: (roleId: string, templateId: number) => void;
  isCreating: boolean;
  isUpdating: boolean;
}) {
  const [showEditor, setShowEditor] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<TemplateData | null>(null);
  const [showApplySelect, setShowApplySelect] = useState<number | null>(null);
  const [applyRoleId, setApplyRoleId] = useState("");
  const [searchTemplate, setSearchTemplate] = useState("");
  const lang = "th" as const;

  const filteredTemplates = useMemo(() => {
    if (!templates) return [];
    if (!searchTemplate) return templates;
    const s = searchTemplate.toLowerCase();
    return templates.filter((t) =>
      t.name.toLowerCase().includes(s) || t.nameTh?.toLowerCase().includes(s) ||
      t.description?.toLowerCase().includes(s) || t.descriptionTh?.toLowerCase().includes(s)
    );
  }, [templates, searchTemplate]);

  // Group permissions by resource for display
  const permsByResource = useMemo(() => {
    if (!allPerms) return {};
    const groups: Record<string, PermissionData[]> = {};
    (allPerms as PermissionData[]).forEach((p) => {
      if (!groups[p.resource]) groups[p.resource] = [];
      groups[p.resource].push(p);
    });
    return groups;
  }, [allPerms]);

  const handleEdit = (template: TemplateData) => {
    setEditingTemplate(template);
    setShowEditor(true);
  };

  const handleCreate = () => {
    setEditingTemplate(null);
    setShowEditor(true);
  };

  const handleCopyFromRole = (roleId: string) => {
    if (!allPerms) return;
    const rolePerms = (allPerms as PermissionData[])
      .filter((p) => permMap.has(`${roleId}:${p.code}`))
      .map((p) => p.code);
    const roleName = getRoleLabel(roleId, lang);
    setEditingTemplate({
      id: 0, name: `Copy of ${roleId}`, nameTh: `คัดลอกจาก ${roleName}`,
      description: `Copied from role ${roleId}`, descriptionTh: `คัดลอกสิทธิ์จากบทบาท ${roleName}`,
      tier: ROLE_CATALOG[roleId]?.tier || null, permissions: rolePerms,
      isDefault: false, createdBy: null, createdAt: "", updatedAt: "",
    });
    setShowEditor(true);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-green-600" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="ค้นหา Template..." value={searchTemplate} onChange={(e) => setSearchTemplate(e.target.value)} className="pl-10" />
        </div>
        <div className="flex gap-2">
          <Select onValueChange={(v) => handleCopyFromRole(v)}>
            <SelectTrigger className="w-[220px]">
              <SelectValue placeholder="คัดลอกจากบทบาท..." />
            </SelectTrigger>
            <SelectContent>
              {filteredRoles.map((roleId) => (
                <SelectItem key={roleId} value={roleId}>
                  <div className="flex items-center gap-2">
                    <Copy className="h-3 w-3" />
                    {getRoleLabel(roleId, lang)}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={handleCreate} className="gap-1.5 bg-green-600 hover:bg-green-700">
            <Plus className="h-4 w-4" />สร้าง Template ใหม่
          </Button>
        </div>
      </div>

      {/* Template Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredTemplates.map((template) => (
          <Card key={template.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Package className="h-4 w-4 text-purple-600" />
                    {template.nameTh || template.name}
                    {template.isDefault && (
                      <Badge variant="secondary" className="text-[9px]">ค่าเริ่มต้น</Badge>
                    )}
                  </CardTitle>
                  {template.tier && (
                    <Badge variant="outline" className="text-[9px] mt-1">
                      {TIER_LABELS[template.tier] || template.tier}
                    </Badge>
                  )}
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(template)}>
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-red-500 hover:text-red-600" onClick={() => onDeleteTemplate(template.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {template.descriptionTh && (
                <p className="text-xs text-muted-foreground">{template.descriptionTh}</p>
              )}
              <div className="flex items-center gap-2">
                <Badge className="bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400">
                  <Key className="h-3 w-3 mr-1" />
                  {(template.permissions as string[]).length} สิทธิ์
                </Badge>
              </div>

              {/* Permission preview */}
              <div className="space-y-1">
                <p className="text-[10px] font-semibold text-muted-foreground">สิทธิ์ที่รวมอยู่:</p>
                <div className="flex flex-wrap gap-1 max-h-[60px] overflow-hidden">
                  {(template.permissions as string[]).slice(0, 8).map((code) => (
                    <Badge key={code} variant="outline" className="text-[9px] font-mono">{code}</Badge>
                  ))}
                  {(template.permissions as string[]).length > 8 && (
                    <Badge variant="secondary" className="text-[9px]">
                      +{(template.permissions as string[]).length - 8} อื่นๆ
                    </Badge>
                  )}
                </div>
              </div>

              {/* Apply button */}
              <div className="pt-2 border-t">
                {showApplySelect === template.id ? (
                  <div className="flex gap-2">
                    <Select value={applyRoleId} onValueChange={setApplyRoleId}>
                      <SelectTrigger className="flex-1 h-8 text-xs">
                        <SelectValue placeholder="เลือกบทบาท..." />
                      </SelectTrigger>
                      <SelectContent>
                        {filteredRoles.map((roleId) => (
                          <SelectItem key={roleId} value={roleId}>{getRoleLabel(roleId, lang)}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      size="sm" className="h-8 bg-purple-600 hover:bg-purple-700 text-white gap-1"
                      disabled={!applyRoleId}
                      onClick={() => {
                        if (applyRoleId) {
                          onApplyTemplate(applyRoleId, template.id);
                          setShowApplySelect(null);
                          setApplyRoleId("");
                        }
                      }}
                    >
                      <Zap className="h-3 w-3" />ใช้
                    </Button>
                    <Button size="sm" variant="ghost" className="h-8" onClick={() => { setShowApplySelect(null); setApplyRoleId(""); }}>
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="outline" size="sm" className="w-full gap-1.5 text-purple-600 border-purple-200 hover:bg-purple-50"
                    onClick={() => setShowApplySelect(template.id)}
                  >
                    <Zap className="h-3.5 w-3.5" />ใช้ Template กับบทบาท
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}

        {filteredTemplates.length === 0 && (
          <div className="col-span-full p-12 text-center text-muted-foreground">
            <Package className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">ยังไม่มี Template</p>
            <p className="text-sm mt-1">สร้าง Template สำเร็จรูปเพื่อมอบสิทธิ์ให้บทบาทต่างๆ ได้ในคลิกเดียว</p>
          </div>
        )}
      </div>

      {/* Template Editor Dialog */}
      {showEditor && (
        <TemplateEditorDialog
          template={editingTemplate}
          allPerms={allPerms}
          permsByResource={permsByResource}
          isSaving={isCreating || isUpdating}
          onSave={(data) => {
            if (editingTemplate && editingTemplate.id > 0) {
              onUpdateTemplate({ id: editingTemplate.id, ...data });
            } else {
              onCreateTemplate(data);
            }
            setShowEditor(false);
          }}
          onCancel={() => setShowEditor(false)}
        />
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// Template Editor Dialog
// ═══════════════════════════════════════════════════════════════
function TemplateEditorDialog({
  template, allPerms, permsByResource, isSaving, onSave, onCancel,
}: {
  template: TemplateData | null;
  allPerms: PermissionData[] | undefined;
  permsByResource: Record<string, PermissionData[]>;
  isSaving: boolean;
  onSave: (data: any) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(template?.name || "");
  const [nameTh, setNameTh] = useState(template?.nameTh || "");
  const [description, setDescription] = useState(template?.description || "");
  const [descriptionTh, setDescriptionTh] = useState(template?.descriptionTh || "");
  const [tier, setTier] = useState(template?.tier || "");
  const [selectedPerms, setSelectedPerms] = useState<Set<string>>(
    new Set(template?.permissions || [])
  );
  const [searchPerm, setSearchPerm] = useState("");
  const [expandedRes, setExpandedRes] = useState<Set<string>>(new Set());

  const togglePerm = (code: string) => {
    setSelectedPerms((prev) => {
      const next = new Set(prev);
      if (next.has(code)) next.delete(code); else next.add(code);
      return next;
    });
  };

  const toggleAllInResource = (resource: string) => {
    const perms = permsByResource[resource] || [];
    const allSelected = perms.every((p) => selectedPerms.has(p.code));
    setSelectedPerms((prev) => {
      const next = new Set(prev);
      perms.forEach((p) => {
        if (allSelected) next.delete(p.code); else next.add(p.code);
      });
      return next;
    });
  };

  const handleSave = () => {
    if (!nameTh && !name) { toast.error("กรุณาระบุชื่อ Template"); return; }
    onSave({
      name: name || nameTh,
      nameTh: nameTh || name,
      description,
      descriptionTh,
      tier: tier || undefined,
      permissions: Array.from(selectedPerms),
    });
  };

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onCancel(); }}>
      <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="h-5 w-5 text-purple-600" />
            {template && template.id > 0 ? "แก้ไข Template" : "สร้าง Template ใหม่"}
          </DialogTitle>
          <DialogDescription>
            กำหนดชุดสิทธิ์สำเร็จรูปเพื่อมอบให้บทบาทต่างๆ ได้อย่างรวดเร็ว
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Basic info */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>ชื่อ Template (ภาษาไทย) *</Label>
              <Input value={nameTh} onChange={(e) => setNameTh(e.target.value)} placeholder="เช่น ผู้รับเรื่อง" />
            </div>
            <div>
              <Label>ชื่อ Template (English)</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Permit Receiver" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>คำอธิบาย (ภาษาไทย)</Label>
              <Textarea value={descriptionTh} onChange={(e) => setDescriptionTh(e.target.value)} placeholder="อธิบายว่า Template นี้เหมาะกับบทบาทใด" rows={2} />
            </div>
            <div>
              <Label>ระดับ (Tier)</Label>
              <Select value={tier} onValueChange={setTier}>
                <SelectTrigger>
                  <SelectValue placeholder="เลือกระดับ..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">ทุกระดับ</SelectItem>
                  {Object.entries(TIER_LABELS).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Permission selector */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label className="flex items-center gap-2">
                <Key className="h-4 w-4 text-green-600" />
                เลือกสิทธิ์ ({selectedPerms.size} รายการ)
              </Label>
              <div className="flex gap-1">
                <Button variant="outline" size="sm" className="text-xs h-7" onClick={() => setSelectedPerms(new Set((allPerms || []).map((p: any) => p.code)))}>
                  เลือกทั้งหมด
                </Button>
                <Button variant="outline" size="sm" className="text-xs h-7" onClick={() => setSelectedPerms(new Set())}>
                  ล้างทั้งหมด
                </Button>
              </div>
            </div>
            <div className="relative mb-2">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="ค้นหาสิทธิ์..." value={searchPerm} onChange={(e) => setSearchPerm(e.target.value)} className="pl-10 h-8 text-sm" />
            </div>
            <div className="border rounded-lg max-h-[300px] overflow-y-auto">
              {Object.entries(permsByResource).sort(([a], [b]) => a.localeCompare(b)).map(([resource, perms]) => {
                const filteredPerms = searchPerm
                  ? perms.filter((p) => {
                      const s = searchPerm.toLowerCase();
                      return p.code.toLowerCase().includes(s) || p.description?.toLowerCase().includes(s) ||
                        RESOURCE_LABELS_TH[p.resource]?.includes(s) || ACTION_LABELS_TH[p.action]?.includes(s);
                    })
                  : perms;
                if (filteredPerms.length === 0) return null;

                const isExpanded = expandedRes.has(resource);
                const selectedCount = filteredPerms.filter((p) => selectedPerms.has(p.code)).length;
                const allSelected = selectedCount === filteredPerms.length;

                return (
                  <div key={resource}>
                    <div
                      className="flex items-center gap-2 p-2 bg-muted/30 border-b cursor-pointer hover:bg-muted/50"
                      onClick={() => {
                        setExpandedRes((prev) => {
                          const next = new Set(prev);
                          if (next.has(resource)) next.delete(resource); else next.add(resource);
                          return next;
                        });
                      }}
                    >
                      {isExpanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                      <Checkbox
                        checked={allSelected}
                        onCheckedChange={() => toggleAllInResource(resource)}
                        onClick={(e) => e.stopPropagation()}
                        className="h-4 w-4"
                      />
                      <span className="text-sm font-medium">{RESOURCE_LABELS_TH[resource] || resource}</span>
                      <Badge variant="secondary" className="text-[9px] ml-auto">{selectedCount}/{filteredPerms.length}</Badge>
                    </div>
                    {isExpanded && filteredPerms.map((perm) => (
                      <div
                        key={perm.code}
                        className="flex items-center gap-2 p-1.5 pl-10 border-b hover:bg-muted/20 cursor-pointer"
                        onClick={() => togglePerm(perm.code)}
                      >
                        <Checkbox checked={selectedPerms.has(perm.code)} onCheckedChange={() => togglePerm(perm.code)} className="h-3.5 w-3.5" />
                        <span className="text-xs">{ACTION_LABELS_TH[perm.action] || perm.action}</span>
                        <code className="text-[10px] text-muted-foreground">{perm.code}</code>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>ยกเลิก</Button>
          <Button onClick={handleSave} disabled={isSaving} className="bg-green-600 hover:bg-green-700 gap-1.5">
            {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
            {template && template.id > 0 ? "บันทึกการเปลี่ยนแปลง" : "สร้าง Template"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ═══════════════════════════════════════════════════════════════
// Apply Template Confirmation Dialog
// ═══════════════════════════════════════════════════════════════
function ApplyTemplateDialog({
  roleId, templateId, templates, allPerms, permMap, isApplying, onConfirm, onCancel,
}: {
  roleId: string;
  templateId: number;
  templates: TemplateData[] | undefined;
  allPerms: PermissionData[] | undefined;
  permMap: Map<string, boolean>;
  isApplying: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const lang = "th" as const;
  const template = templates?.find((t) => t.id === templateId);
  if (!template) return null;

  const templatePerms = template.permissions as string[];
  const currentCodes = new Set(
    (allPerms || []).filter((p: any) => permMap.has(`${roleId}:${p.code}`)).map((p: any) => p.code)
  );
  const targetCodes = new Set(templatePerms);

  const toAdd = templatePerms.filter((c) => !currentCodes.has(c));
  const toRemove = Array.from(currentCodes).filter((c) => !targetCodes.has(c));
  const unchanged = templatePerms.filter((c) => currentCodes.has(c));

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onCancel(); }}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ArrowRightLeft className="h-5 w-5 text-purple-600" />
            ยืนยันใช้ Template
          </DialogTitle>
          <DialogDescription>
            ใช้ Template "{template.nameTh || template.name}" กับบทบาท "{getRoleLabel(roleId, lang)}"
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Summary */}
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 bg-green-50 dark:bg-green-950/30 rounded-lg">
              <p className="text-2xl font-bold text-green-600">{toAdd.length}</p>
              <p className="text-xs text-green-600">สิทธิ์ที่จะเพิ่ม</p>
            </div>
            <div className="p-3 bg-red-50 dark:bg-red-950/30 rounded-lg">
              <p className="text-2xl font-bold text-red-600">{toRemove.length}</p>
              <p className="text-xs text-red-600">สิทธิ์ที่จะลบ</p>
            </div>
            <div className="p-3 bg-gray-50 dark:bg-gray-950/30 rounded-lg">
              <p className="text-2xl font-bold text-gray-600">{unchanged.length}</p>
              <p className="text-xs text-gray-600">ไม่เปลี่ยนแปลง</p>
            </div>
          </div>

          {/* Details */}
          {toAdd.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-green-600 mb-1 flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3" />สิทธิ์ที่จะเพิ่ม:
              </p>
              <div className="flex flex-wrap gap-1 max-h-[80px] overflow-y-auto">
                {toAdd.map((code) => (
                  <Badge key={code} variant="outline" className="text-[9px] font-mono border-green-300 text-green-700">{code}</Badge>
                ))}
              </div>
            </div>
          )}
          {toRemove.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-red-600 mb-1 flex items-center gap-1">
                <XCircle className="h-3 w-3" />สิทธิ์ที่จะลบ:
              </p>
              <div className="flex flex-wrap gap-1 max-h-[80px] overflow-y-auto">
                {toRemove.map((code) => (
                  <Badge key={code} variant="outline" className="text-[9px] font-mono border-red-300 text-red-700">{code}</Badge>
                ))}
              </div>
            </div>
          )}

          {toAdd.length === 0 && toRemove.length === 0 && (
            <div className="text-center py-4 text-muted-foreground">
              <CheckCircle2 className="h-8 w-8 mx-auto mb-2 text-green-500" />
              <p className="font-medium">สิทธิ์ตรงกับ Template แล้ว</p>
              <p className="text-sm">ไม่มีการเปลี่ยนแปลง</p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>ยกเลิก</Button>
          <Button
            onClick={onConfirm}
            disabled={isApplying || (toAdd.length === 0 && toRemove.length === 0)}
            className="bg-purple-600 hover:bg-purple-700 text-white gap-1.5"
          >
            {isApplying && <Loader2 className="h-4 w-4 animate-spin" />}
            <Zap className="h-4 w-4" />
            ยืนยันใช้ Template
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ═══════════════════════════════════════════════════════════════
// Permission Audit Trail Component
// ═══════════════════════════════════════════════════════════════
const langAudit = "th" as const;

function PermissionAuditTrail({ logs, isLoading }: { logs: any[] | undefined; isLoading: boolean }) {
  const [filterAction, setFilterAction] = useState("all");
  const [searchAudit, setSearchAudit] = useState("");

  const filteredLogs = useMemo(() => {
    if (!logs) return [];
    return logs.filter((log: any) => {
      if (filterAction !== "all" && log.action !== filterAction) return false;
      if (searchAudit) {
        const s = searchAudit.toLowerCase();
        const matchUser = log.userName?.toLowerCase().includes(s);
        const matchRole = log.details?.roleId?.toLowerCase().includes(s);
        const matchPerm = log.details?.permissionCode?.toLowerCase().includes(s);
        const matchId = log.resourceId?.toLowerCase().includes(s);
        const matchDetails = typeof log.details === "string" && log.details.toLowerCase().includes(s);
        if (!matchUser && !matchRole && !matchPerm && !matchId && !matchDetails) return false;
      }
      return true;
    });
  }, [logs, filterAction, searchAudit]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-green-600" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="ค้นหาผู้ใช้ บทบาท หรือสิทธิ์..." value={searchAudit} onChange={(e) => setSearchAudit(e.target.value)} className="pl-10" />
        </div>
        <Select value={filterAction} onValueChange={setFilterAction}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="ประเภท" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">ทั้งหมด</SelectItem>
            <SelectItem value="grant">มอบสิทธิ์</SelectItem>
            <SelectItem value="revoke">เพิกถอนสิทธิ์</SelectItem>
            <SelectItem value="create">สร้าง Template</SelectItem>
            <SelectItem value="update">แก้ไข Template</SelectItem>
            <SelectItem value="delete">ลบ Template</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[180px]">วันที่/เวลา</TableHead>
                <TableHead className="w-[150px]">ผู้ดำเนินการ</TableHead>
                <TableHead className="w-[120px]">การกระทำ</TableHead>
                <TableHead>รายละเอียด</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                    <History className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    ไม่มีประวัติการเปลี่ยนแปลง
                  </TableCell>
                </TableRow>
              ) : (
                filteredLogs.map((log: any) => {
                  const isGrant = log.action === "grant" || log.action === "grant_permission";
                  const isRevoke = log.action === "revoke" || log.action === "revoke_permission";
                  const isCreate = log.action === "create";
                  const isUpdate = log.action === "update";
                  const isDelete = log.action === "delete";
                  const roleId = log.details?.roleId || log.resourceId?.split(":")[0] || "-";
                  const permCode = log.details?.permissionCode || log.resourceId?.split(":")[1] || "";
                  const detailsStr = typeof log.details === "string" ? log.details : "";

                  return (
                    <TableRow key={log.id}>
                      <TableCell className="text-xs">
                        <div className="flex items-center gap-1.5">
                          <Clock className="h-3 w-3 text-muted-foreground" />
                          {new Date(log.createdAt).toLocaleString("th-TH", {
                            year: "numeric", month: "short", day: "numeric",
                            hour: "2-digit", minute: "2-digit",
                          })}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <User className="h-3 w-3 text-muted-foreground" />
                          <span className="text-xs font-medium">{log.userName || `User #${log.userId}`}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={isGrant ? "default" : isRevoke ? "destructive" : "secondary"}
                          className={`text-[10px] ${
                            isGrant ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400" :
                            isCreate ? "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400" :
                            isUpdate ? "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400" :
                            isDelete ? "bg-red-100 text-red-700" : ""
                          }`}
                        >
                          {isGrant && <><CheckCircle2 className="h-3 w-3 mr-1" />มอบสิทธิ์</>}
                          {isRevoke && <><XCircle className="h-3 w-3 mr-1" />เพิกถอน</>}
                          {isCreate && <><Plus className="h-3 w-3 mr-1" />สร้าง</>}
                          {isUpdate && <><Pencil className="h-3 w-3 mr-1" />แก้ไข</>}
                          {isDelete && <><Trash2 className="h-3 w-3 mr-1" />ลบ</>}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {(isGrant || isRevoke) && (
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium" style={{ color: getRoleColor(roleId) }}>
                              {getRoleLabel(roleId, langAudit)}
                            </span>
                            {permCode && <code className="text-[10px] bg-muted px-1.5 py-0.5 rounded">{permCode}</code>}
                            {detailsStr && <span className="text-[10px] text-muted-foreground">{detailsStr}</span>}
                          </div>
                        )}
                        {(isCreate || isUpdate || isDelete) && (
                          <span className="text-xs text-muted-foreground">{detailsStr || log.resourceId}</span>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
