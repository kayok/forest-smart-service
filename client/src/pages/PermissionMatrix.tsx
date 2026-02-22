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
import {
  Loader2, Search, ShieldCheck, Check, X, Filter, ChevronDown, ChevronRight,
  History, ArrowLeft, Shield, Key, AlertTriangle, CheckCircle2, XCircle,
  Clock, User, FileText,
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
};

// ─── Tier labels ───
const TIER_LABELS: Record<string, string> = {
  HQ: "ส่วนกลาง", Province: "จังหวัด", Regional: "ภาค",
  System: "ระบบ", External: "ภายนอก",
};

type PermissionData = {
  id: number;
  code: string;
  resource: string;
  action: string;
  description: string | null;
  sensitivity: string | null;
};

type RolePermissionData = {
  roleId: string;
  permissionCode: string;
  isGranted: number | boolean;
};

export default function PermissionMatrix() {
  const { user } = useAuth();
  const isTh = true; // Thai language
  const [activeTab, setActiveTab] = useState("matrix");
  const [searchPerm, setSearchPerm] = useState("");
  const [filterResource, setFilterResource] = useState("all");
  const [filterTier, setFilterTier] = useState("all");
  const [expandedResources, setExpandedResources] = useState<Set<string>>(new Set());

  // ─── Data queries ───
  const { data: allPerms, isLoading: loadingPerms } = trpc.admin.permissions.useQuery();
  const { data: allRolePerms, isLoading: loadingRolePerms, refetch: refetchRolePerms } = trpc.admin.allRolePermissions.useQuery();
  const { data: auditLogs, isLoading: loadingAudit, refetch: refetchAudit } = trpc.admin.permissionAuditLogs.useQuery(
    { limit: 200 },
    { enabled: activeTab === "audit" }
  );

  const grantMut = trpc.admin.grantPermission.useMutation({
    onSuccess: () => { refetchRolePerms(); refetchAudit(); },
    onError: (e) => toast.error(e.message),
  });
  const revokeMut = trpc.admin.revokePermission.useMutation({
    onSuccess: () => { refetchRolePerms(); refetchAudit(); },
    onError: (e) => toast.error(e.message),
  });

  // ─── Build permission map: roleId:permCode -> boolean ───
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
    const res = Array.from(new Set((allPerms as PermissionData[]).map((p) => p.resource)));
    return res.sort();
  }, [allPerms]);

  // ─── Get roles filtered by tier ───
  const filteredRoles = useMemo(() => {
    const roleIds = Object.keys(ROLE_CATALOG).filter((id) => {
      // Exclude legacy roles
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
      toast.info(isTh ? `เพิกถอนสิทธิ์ ${permCode} จาก ${getRoleLabel(roleId, lang)}` : `Revoked ${permCode} from ${roleId}`);
    } else {
      grantMut.mutate({ roleId, permissionCode: permCode });
      toast.success(isTh ? `มอบสิทธิ์ ${permCode} ให้ ${getRoleLabel(roleId, lang)}` : `Granted ${permCode} to ${roleId}`);
    }
  }, [permMap, grantMut, revokeMut, isTh]);

  // ─── Toggle resource group expand ───
  const toggleResource = (resource: string) => {
    setExpandedResources((prev) => {
      const next = new Set(prev);
      if (next.has(resource)) next.delete(resource);
      else next.add(resource);
      return next;
    });
  };

  const expandAll = () => setExpandedResources(new Set<string>(Object.keys(groupedPerms)));
  const collapseAll = () => setExpandedResources(new Set());

  // ─── Stats ───
  const stats = useMemo(() => {
    const totalPerms = allPerms?.length || 0;
    const totalGrants = permMap.size;
    const totalRoles = filteredRoles.length;
    return { totalPerms, totalGrants, totalRoles };
  }, [allPerms, permMap, filteredRoles]);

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
            <ArrowLeft className="h-4 w-4" />
            {isTh ? "กลับ" : "Back"}
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-green-600" />
            {isTh ? "จัดการสิทธิ์แบบ Matrix" : "Permission Matrix"}
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {isTh ? "เปิด/ปิดสิทธิ์แต่ละรายการต่อบทบาท ด้วยตาราง checkbox" : "Toggle permissions per role with checkbox matrix"}
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <Key className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.totalPerms}</p>
              <p className="text-xs text-muted-foreground">{isTh ? "สิทธิ์ทั้งหมด" : "Total Permissions"}</p>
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
              <p className="text-xs text-muted-foreground">{isTh ? "บทบาท" : "Roles"}</p>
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
              <p className="text-xs text-muted-foreground">{isTh ? "สิทธิ์ที่มอบแล้ว" : "Granted"}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="matrix" className="gap-1.5">
            <ShieldCheck className="h-4 w-4" />
            {isTh ? "ตาราง Matrix" : "Matrix"}
          </TabsTrigger>
          <TabsTrigger value="audit" className="gap-1.5">
            <History className="h-4 w-4" />
            {isTh ? "ประวัติการเปลี่ยนแปลง" : "Audit Trail"}
          </TabsTrigger>
        </TabsList>

        {/* ═══ Matrix Tab ═══ */}
        <TabsContent value="matrix" className="space-y-4 mt-4">
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={isTh ? "ค้นหาสิทธิ์..." : "Search permissions..."}
                value={searchPerm}
                onChange={(e) => setSearchPerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterResource} onValueChange={setFilterResource}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder={isTh ? "ทรัพยากร" : "Resource"} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{isTh ? "ทั้งหมด" : "All Resources"}</SelectItem>
                {resources.map((r) => (
                  <SelectItem key={r} value={r}>{RESOURCE_LABELS_TH[r] || r} ({r})</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterTier} onValueChange={setFilterTier}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder={isTh ? "ระดับบทบาท" : "Role Tier"} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{isTh ? "ทุกระดับ" : "All Tiers"}</SelectItem>
                {Object.entries(TIER_LABELS).map(([k, v]) => (
                  <SelectItem key={k} value={k}>{v}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex gap-1">
              <Button variant="outline" size="sm" onClick={expandAll}>
                {isTh ? "ขยายทั้งหมด" : "Expand All"}
              </Button>
              <Button variant="outline" size="sm" onClick={collapseAll}>
                {isTh ? "ยุบทั้งหมด" : "Collapse All"}
              </Button>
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
                      {isTh ? "สิทธิ์ / บทบาท →" : "Permission / Role →"}
                    </div>
                    <div className="flex overflow-x-auto">
                      {filteredRoles.map((roleId) => {
                        const roleDef = ROLE_CATALOG[roleId];
                        const color = getRoleColor(roleId);
                        return (
                          <TooltipProvider key={roleId}>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div
                                  className="w-[100px] shrink-0 p-2 text-center border-r cursor-help"
                                  style={{ borderBottom: `3px solid ${color}` }}
                                >
                                  <p className="text-[9px] font-bold truncate" style={{ color }}>
                                    {getRoleLabel(roleId, lang).split(" ")[0]}
                                  </p>
                                  <p className="text-[8px] text-muted-foreground truncate">
                                    {roleDef?.tier || ""}
                                  </p>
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
                  const grantCount = perms.reduce((acc, p) => {
                    return acc + filteredRoles.filter((r) => permMap.has(`${r}:${p.code}`)).length;
                  }, 0);
                  const totalPossible = perms.length * filteredRoles.length;

                  return (
                    <div key={resource}>
                      {/* Resource group header */}
                      <div
                        className="flex items-center cursor-pointer hover:bg-muted/50 transition-colors border-b"
                        onClick={() => toggleResource(resource)}
                      >
                        <div className="w-[280px] shrink-0 p-2.5 flex items-center gap-2 border-r bg-muted/30">
                          {isExpanded ? <ChevronDown className="h-4 w-4 text-green-600" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
                          <span className="font-semibold text-sm">{RESOURCE_LABELS_TH[resource] || resource}</span>
                          <Badge variant="outline" className="text-[9px] ml-auto">
                            {perms.length} {isTh ? "สิทธิ์" : "perms"}
                          </Badge>
                          <Badge variant="secondary" className="text-[9px]">
                            {grantCount}/{totalPossible}
                          </Badge>
                        </div>
                        <div className="flex-1" />
                      </div>

                      {/* Permission rows */}
                      {isExpanded && perms.sort((a, b) => a.code.localeCompare(b.code)).map((perm) => (
                        <div key={perm.code} className="flex border-b hover:bg-muted/20 transition-colors">
                          <div className="w-[280px] shrink-0 p-2 pl-8 border-r">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-medium">
                                {ACTION_LABELS_TH[perm.action] || perm.action}
                              </span>
                              {perm.sensitivity === "Critical" && (
                                <AlertTriangle className="h-3 w-3 text-red-500" />
                              )}
                              {perm.sensitivity === "High" && (
                                <AlertTriangle className="h-3 w-3 text-amber-500" />
                              )}
                            </div>
                            <p className="text-[10px] text-muted-foreground truncate" title={perm.code}>
                              {perm.code}
                            </p>
                          </div>
                          <div className="flex">
                            {filteredRoles.map((roleId) => {
                              const key = `${roleId}:${perm.code}`;
                              const isGranted = permMap.has(key);
                              const isPending = (grantMut.isPending || revokeMut.isPending);
                              return (
                                <div
                                  key={roleId}
                                  className="w-[100px] shrink-0 flex items-center justify-center border-r"
                                >
                                  <button
                                    onClick={() => handleToggle(roleId, perm.code)}
                                    disabled={isPending}
                                    className={`w-7 h-7 rounded-md flex items-center justify-center transition-all ${
                                      isGranted
                                        ? "bg-green-100 dark:bg-green-900/40 text-green-600 hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-900/40"
                                        : "bg-muted/30 text-muted-foreground/30 hover:bg-green-100 hover:text-green-600 dark:hover:bg-green-900/40"
                                    }`}
                                  >
                                    {isGranted ? (
                                      <Check className="h-4 w-4" />
                                    ) : (
                                      <X className="h-3 w-3" />
                                    )}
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
                    <p>{isTh ? "ไม่พบสิทธิ์ที่ตรงกับเงื่อนไข" : "No permissions match the filter"}</p>
                  </div>
                )}
              </div>
            </ScrollArea>
          </Card>
        </TabsContent>

        {/* ═══ Audit Trail Tab ═══ */}
        <TabsContent value="audit" className="space-y-4 mt-4">
          <PermissionAuditTrail logs={auditLogs} isLoading={loadingAudit} isTh={isTh} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// Permission Audit Trail Component
// ═══════════════════════════════════════════════════════════════
const langAudit = "th" as const;

function PermissionAuditTrail({
  logs,
  isLoading,
  isTh,
}: {
  logs: any[] | undefined;
  isLoading: boolean;
  isTh: boolean;
}) {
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
        if (!matchUser && !matchRole && !matchPerm && !matchId) return false;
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
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={isTh ? "ค้นหาผู้ใช้ บทบาท หรือสิทธิ์..." : "Search user, role, or permission..."}
            value={searchAudit}
            onChange={(e) => setSearchAudit(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filterAction} onValueChange={setFilterAction}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder={isTh ? "ประเภท" : "Action"} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{isTh ? "ทั้งหมด" : "All Actions"}</SelectItem>
            <SelectItem value="grant_permission">{isTh ? "มอบสิทธิ์" : "Grant"}</SelectItem>
            <SelectItem value="revoke_permission">{isTh ? "เพิกถอนสิทธิ์" : "Revoke"}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Audit Log Table */}
      <Card>
        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[180px]">{isTh ? "วันที่/เวลา" : "Date/Time"}</TableHead>
                <TableHead className="w-[150px]">{isTh ? "ผู้ดำเนินการ" : "User"}</TableHead>
                <TableHead className="w-[120px]">{isTh ? "การกระทำ" : "Action"}</TableHead>
                <TableHead>{isTh ? "บทบาท" : "Role"}</TableHead>
                <TableHead>{isTh ? "สิทธิ์" : "Permission"}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    <History className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    {isTh ? "ไม่มีประวัติการเปลี่ยนแปลงสิทธิ์" : "No permission change history"}
                  </TableCell>
                </TableRow>
              ) : (
                filteredLogs.map((log: any) => {
                  const isGrant = log.action === "grant_permission";
                  const roleId = log.details?.roleId || log.resourceId?.split(":")[0] || "-";
                  const permCode = log.details?.permissionCode || log.resourceId?.split(":")[1] || "-";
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
                          variant={isGrant ? "default" : "destructive"}
                          className={`text-[10px] ${isGrant ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400" : ""}`}
                        >
                          {isGrant ? (
                            <><CheckCircle2 className="h-3 w-3 mr-1" />{isTh ? "มอบสิทธิ์" : "Grant"}</>
                          ) : (
                            <><XCircle className="h-3 w-3 mr-1" />{isTh ? "เพิกถอน" : "Revoke"}</>
                          )}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className="text-xs font-medium" style={{ color: getRoleColor(roleId) }}>
                          {getRoleLabel(roleId, langAudit)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <code className="text-[10px] bg-muted px-1.5 py-0.5 rounded">{permCode}</code>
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
