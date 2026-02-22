import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Loader2, Users, Shield, Settings, Search, UserCheck, Globe,
  MapPin, Filter, X, ChevronDown, ChevronUp, Pencil, Ban, CheckCircle2,
  Download, Building2, Activity, Clock, Trash2, AlertTriangle, UserPlus,
  Key, ShieldCheck, Building, Layers, Info, Scale, FileText, UserCog,
} from "lucide-react";
import { useState, useMemo, useCallback } from "react";
import { toast } from "sonner";
import { ROLE_CATALOG, getRoleLabel, getRoleColor, getRolesByTier, isOfficerRole, isAdminRole, ALL_ROLE_IDS, LEGACY_ROLE_IDS, REGIONAL_OFFICES, HQ_DIVISIONS, type RoleTier } from "@shared/roles";
import { RoleChangeRequestsPanel } from "@/components/RoleChangeRequestsPanel";

const PROVINCES = [
  "กรุงเทพมหานคร", "กระบี่", "กาญจนบุรี", "กาฬสินธุ์", "กำแพงเพชร",
  "ขอนแก่น", "จันทบุรี", "ฉะเชิงเทรา", "ชลบุรี", "ชัยนาท", "ชัยภูมิ",
  "ชุมพร", "เชียงราย", "เชียงใหม่", "ตรัง", "ตราด", "ตาก", "นครนายก",
  "นครปฐม", "นครพนม", "นครราชสีมา", "นครศรีธรรมราช", "นครสวรรค์",
  "นนทบุรี", "นราธิวาส", "น่าน", "บึงกาฬ", "บุรีรัมย์", "ปทุมธานี",
  "ประจวบคีรีขันธ์", "ปราจีนบุรี", "ปัตตานี", "พระนครศรีอยุธยา",
  "พังงา", "พัทลุง", "พิจิตร", "พิษณุโลก", "เพชรบุรี", "เพชรบูรณ์",
  "แพร่", "พะเยา", "ภูเก็ต", "มหาสารคาม", "มุกดาหาร", "แม่ฮ่องสอน",
  "ยโสธร", "ยะลา", "ร้อยเอ็ด", "ระนอง", "ระยอง", "ราชบุรี",
  "ลพบุรี", "ลำปาง", "ลำพูน", "เลย", "ศรีสะเกษ", "สกลนคร",
  "สงขลา", "สตูล", "สมุทรปราการ", "สมุทรสงคราม", "สมุทรสาคร",
  "สระแก้ว", "สระบุรี", "สิงห์บุรี", "สุโขทัย", "สุพรรณบุรี",
  "สุราษฎร์ธานี", "สุรินทร์", "หนองคาย", "หนองบัวลำภู", "อ่างทอง",
  "อุดรธานี", "อุทัยธานี", "อุตรดิตถ์", "อุบลราชธานี", "อำนาจเจริญ",
];

const TIER_LABELS: Record<RoleTier, { th: string; en: string; color: string }> = {
  HQ: { th: "กรมป่าไม้ (ส่วนกลาง)", en: "Royal Forest Dept. (HQ)", color: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300" },
  Regional: { th: "สจป. (ภูมิภาค)", en: "Regional Office (สจป.)", color: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300" },
  Province: { th: "จังหวัด", en: "Province", color: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300" },
  FieldCenter: { th: "ศูนย์ป่าไม้", en: "Forest Center", color: "bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300" },
  External: { th: "ประชาชน/นิติบุคคล", en: "Citizen/Business", color: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300" },
};

/** Build role options from ROLE_CATALOG */
const ROLE_OPTIONS = ALL_ROLE_IDS.map(id => {
  const def = ROLE_CATALOG[id];
  return { value: id, labelTh: def.labelTh, labelEn: def.labelEn, color: def.color, tier: def.tier };
});

/** Group roles by tier for the select dropdown */
const ROLE_GROUPS = (["HQ", "Regional", "FieldCenter", "Province", "External"] as RoleTier[]).map(tier => ({
  tier,
  roles: ROLE_OPTIONS.filter(r => r.tier === tier && !LEGACY_ROLE_IDS.includes(r.value)),
}));

export default function Admin() {
  const { t, language } = useI18n();
  const isTh = language === "th";
  const [activeTab, setActiveTab] = useState("users");

  // ─── User Management State ───
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [tierFilter, setTierFilter] = useState("all");
  const [provinceFilter, setProvinceFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [editDialog, setEditDialog] = useState<any>(null);
  const [deleteDialog, setDeleteDialog] = useState<any>(null);
  const [roleDetailDialog, setRoleDetailDialog] = useState<string | null>(null);
  const [sortField, setSortField] = useState<string>("name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [addUserDialog, setAddUserDialog] = useState(false);
  const [bulkImportDialog, setBulkImportDialog] = useState(false);
  const [newUser, setNewUser] = useState({ name: "", email: "", phone: "", citizenId: "", role: "citizen", department: "", position: "", province: "", isCentralOfficer: false, division: "", regionalOffice: "" });
  const resetNewUser = () => setNewUser({ name: "", email: "", phone: "", citizenId: "", role: "citizen", department: "", position: "", province: "", isCentralOfficer: false, division: "", regionalOffice: "" });

  // ─── Data ───
  const { data: users, isLoading: usersLoading, refetch: refetchUsers } = trpc.admin.users.useQuery();
  const { data: logs, isLoading: logsLoading } = trpc.admin.auditLogs.useQuery();
  const { data: orgUnits } = trpc.admin.orgUnits.useQuery();
  const { data: allPermissions } = trpc.admin.permissions.useQuery();
  const { data: rolePerms } = trpc.admin.rolePermissions.useQuery(
    { roleId: roleDetailDialog || "" },
    { enabled: !!roleDetailDialog }
  );

  // ─── Mutations ───
  const updateRole = trpc.admin.updateRole.useMutation({
    onSuccess: () => { toast.success(isTh ? "อัปเดตบทบาทสำเร็จ" : "Role updated"); refetchUsers(); },
    onError: (e: any) => toast.error(e.message),
  });
  const updateStatus = trpc.admin.updateStatus.useMutation({
    onSuccess: () => { toast.success(isTh ? "อัปเดตสถานะสำเร็จ" : "Status updated"); refetchUsers(); },
    onError: (e: any) => toast.error(e.message),
  });
  const updateCentral = trpc.admin.updateCentralOfficer.useMutation({
    onSuccess: () => { toast.success(isTh ? "อัปเดตสิทธิ์ส่วนกลางสำเร็จ" : "Central officer updated"); refetchUsers(); },
    onError: (e: any) => toast.error(e.message),
  });
  const updateProvince = trpc.admin.updateProvince.useMutation({
    onSuccess: () => { toast.success(isTh ? "อัปเดตจังหวัดสำเร็จ" : "Province updated"); refetchUsers(); },
    onError: (e: any) => toast.error(e.message),
  });
  const updateProfile = trpc.admin.updateProfile.useMutation({
    onSuccess: () => { toast.success(isTh ? "อัปเดตข้อมูลสำเร็จ" : "Profile updated"); refetchUsers(); },
    onError: (e: any) => toast.error(e.message),
  });
  const updateOrgUnit = trpc.admin.updateUserOrgUnit.useMutation({
    onSuccess: () => { toast.success(isTh ? "อัปเดตหน่วยงานสำเร็จ" : "Org unit updated"); refetchUsers(); },
    onError: (e: any) => toast.error(e.message),
  });
  const updateDivision = trpc.admin.updateDivision.useMutation({
    onSuccess: () => { toast.success(isTh ? "อัปเดตฝ่ายสำเร็จ" : "Division updated"); refetchUsers(); },
    onError: (e: any) => toast.error(e.message),
  });
  const updateRegionalOffice = trpc.admin.updateRegionalOffice.useMutation({
    onSuccess: () => { toast.success(isTh ? "อัปเดตสจป.สำเร็จ" : "Regional office updated"); refetchUsers(); },
    onError: (e: any) => toast.error(e.message),
  });
  const createUserMut = trpc.admin.createUser.useMutation({
    onSuccess: () => { toast.success(isTh ? "สร้างผู้ใช้สำเร็จ" : "User created"); refetchUsers(); setAddUserDialog(false); resetNewUser(); },
    onError: (e: any) => toast.error(e.message),
  });
  const bulkImportMut = trpc.admin.bulkImport.useMutation({
    onSuccess: (data) => {
      toast.success(isTh ? `นำเข้าสำเร็จ ${data.success}/${data.total} รายการ` : `Imported ${data.success}/${data.total} users`);
      if (data.failed > 0) toast.warning(isTh ? `ผิดพลาด ${data.failed} รายการ` : `Failed: ${data.failed} users`);
      refetchUsers();
      setBulkImportDialog(false);
    },
    onError: (e: any) => toast.error(e.message),
  });
  const softDelete = trpc.admin.deleteUser.useMutation({
    onSuccess: () => { toast.success(isTh ? "ปิดใช้งานผู้ใช้สำเร็จ" : "User deactivated"); refetchUsers(); setDeleteDialog(null); },
    onError: (e: any) => toast.error(e.message),
  });
  const hardDelete = trpc.admin.hardDeleteUser.useMutation({
    onSuccess: () => { toast.success(isTh ? "ลบผู้ใช้สำเร็จ" : "User deleted permanently"); refetchUsers(); setDeleteDialog(null); },
    onError: (e: any) => toast.error(e.message),
  });

  // ─── Computed ───
  const activeFilterCount = [roleFilter, tierFilter, provinceFilter, statusFilter].filter(f => f !== "all").length;

  const clearFilters = useCallback(() => {
    setRoleFilter("all"); setTierFilter("all"); setProvinceFilter("all"); setStatusFilter("all"); setSearch("");
  }, []);

  const filteredUsers = useMemo(() => {
    if (!users) return [];
    let result = users.filter((u: any) => {
      if (search) {
        const s = search.toLowerCase();
        if (!u.name?.toLowerCase().includes(s) && !u.email?.toLowerCase().includes(s) && !u.phone?.includes(s)) return false;
      }
      if (roleFilter !== "all" && u.role !== roleFilter) return false;
      if (tierFilter !== "all") {
        const roleDef = ROLE_CATALOG[u.role];
        if (!roleDef || roleDef.tier !== tierFilter) return false;
      }
      if (provinceFilter !== "all" && u.province !== provinceFilter) return false;
      if (statusFilter === "active" && u.isActive === false) return false;
      if (statusFilter === "inactive" && u.isActive !== false) return false;
      return true;
    });
    result.sort((a: any, b: any) => {
      let aVal = a[sortField] || "";
      let bVal = b[sortField] || "";
      if (typeof aVal === "string") aVal = aVal.toLowerCase();
      if (typeof bVal === "string") bVal = bVal.toLowerCase();
      if (aVal < bVal) return sortDir === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
    return result;
  }, [users, search, roleFilter, tierFilter, provinceFilter, statusFilter, sortField, sortDir]);

  const stats = useMemo(() => {
    if (!users) return { total: 0, active: 0, officers: 0, admins: 0, hq: 0, regional: 0, fieldCenter: 0, province: 0, external: 0 };
    return {
      total: users.length,
      active: users.filter((u: any) => u.isActive !== false).length,
      officers: users.filter((u: any) => isOfficerRole(u.role)).length,
      admins: users.filter((u: any) => isAdminRole(u.role)).length,
      hq: users.filter((u: any) => ROLE_CATALOG[u.role]?.tier === "HQ").length,
      regional: users.filter((u: any) => ROLE_CATALOG[u.role]?.tier === "Regional").length,
      fieldCenter: users.filter((u: any) => ROLE_CATALOG[u.role]?.tier === "FieldCenter").length,
      province: users.filter((u: any) => ROLE_CATALOG[u.role]?.tier === "Province").length,
      external: users.filter((u: any) => ROLE_CATALOG[u.role]?.tier === "External").length,
    };
  }, [users]);

  const toggleSort = (field: string) => {
    if (sortField === field) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortField(field); setSortDir("asc"); }
  };

  const SortIcon = ({ field }: { field: string }) => (
    sortField === field ? (sortDir === "asc" ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />) : null
  );

  const handleExportUsers = useCallback(() => {
    if (!filteredUsers.length) return;
    const headers = isTh
      ? ["ชื่อ", "อีเมล", "โทรศัพท์", "บทบาท", "ระดับ", "ฝ่าย", "สจป.", "จังหวัด", "สถานะ", "เข้าสู่ระบบล่าสุด"]
      : ["Name", "Email", "Phone", "Role", "Tier", "Division", "Regional Office", "Province", "Status", "Last Login"];
    const rows = filteredUsers.map((u: any) => [
      u.name || "", u.email || "", u.phone || "",
      getRoleLabel(u.role, isTh ? "th" : "en"),
      ROLE_CATALOG[u.role]?.tier || "",
      u.division || "", u.regionalOffice || "",
      u.province || "",
      u.isActive !== false ? (isTh ? "ใช้งาน" : "Active") : (isTh ? "ปิดใช้งาน" : "Inactive"),
      u.lastSignedIn ? new Date(u.lastSignedIn).toLocaleString(isTh ? "th-TH" : "en-US") : "",
    ]);
    const csv = [headers, ...rows].map(r => r.map(c => `"${c}"`).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `users_${new Date().toISOString().slice(0, 10)}.csv`; a.click();
    URL.revokeObjectURL(url);
    toast.success(isTh ? "ส่งออก CSV สำเร็จ" : "CSV exported");
  }, [filteredUsers, language]);

  // ─── Save Edit Handler ───
  const handleSaveEdit = async () => {
    if (!editDialog) return;
    const promises: Promise<any>[] = [];
    const profileUpdate: any = {};
    if ((editDialog.newName ?? "") !== (editDialog.name ?? "")) profileUpdate.name = editDialog.newName || "";
    if ((editDialog.newEmail ?? "") !== (editDialog.email ?? "")) profileUpdate.email = editDialog.newEmail || "";
    if ((editDialog.newPhone ?? "") !== (editDialog.phone ?? "")) profileUpdate.phone = editDialog.newPhone || "";
    if ((editDialog.newDepartment ?? "") !== (editDialog.department ?? "")) profileUpdate.department = editDialog.newDepartment || "";
    if ((editDialog.newPosition ?? "") !== (editDialog.position ?? "")) profileUpdate.position = editDialog.newPosition || "";
    if (Object.keys(profileUpdate).length > 0) {
      promises.push(updateProfile.mutateAsync({ userId: editDialog.id, ...profileUpdate }));
    }
    if (editDialog.newRole !== editDialog.role) {
      promises.push(updateRole.mutateAsync({ userId: editDialog.id, role: editDialog.newRole }));
    }
    if (editDialog.newProvince !== (editDialog.province || "")) {
      promises.push(updateProvince.mutateAsync({ userId: editDialog.id, province: editDialog.newProvince || null }));
    }
    if (editDialog.newIsCentral !== (editDialog.isCentralOfficer || false)) {
      promises.push(updateCentral.mutateAsync({ userId: editDialog.id, isCentralOfficer: editDialog.newIsCentral }));
    }
    if (editDialog.newIsActive !== (editDialog.isActive !== false)) {
      promises.push(updateStatus.mutateAsync({ userId: editDialog.id, isActive: editDialog.newIsActive }));
    }
    // Org unit
    const oldOrg = editDialog.orgUnitCode || "";
    const oldRegion = editDialog.regionCode || "";
    if (editDialog.newOrgUnit !== oldOrg || editDialog.newRegion !== oldRegion) {
      promises.push(updateOrgUnit.mutateAsync({
        userId: editDialog.id,
        orgUnitCode: editDialog.newOrgUnit || null,
        regionCode: editDialog.newRegion || null,
      }));
    }
    // Division
    if ((editDialog.newDivision || "") !== (editDialog.division || "")) {
      promises.push(updateDivision.mutateAsync({ userId: editDialog.id, division: editDialog.newDivision || null }));
    }
    // Regional Office
    if ((editDialog.newRegionalOffice || "") !== (editDialog.regionalOffice || "")) {
      promises.push(updateRegionalOffice.mutateAsync({ userId: editDialog.id, regionalOffice: editDialog.newRegionalOffice || null }));
    }
    if (promises.length === 0) { setEditDialog(null); return; }
    try {
      await Promise.all(promises);
      toast.success(isTh ? "บันทึกข้อมูลสำเร็จ" : "Changes saved");
      setEditDialog(null);
      refetchUsers();
    } catch { /* individual mutation error handlers show toast */ }
  };

  const isSaving = updateRole.isPending || updateProvince.isPending || updateCentral.isPending || updateStatus.isPending || updateProfile.isPending || updateOrgUnit.isPending || updateDivision.isPending || updateRegionalOffice.isPending;

  return (
    <div className="space-y-6">
      {/* ─── Header ─── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {isTh ? "การจัดการระบบ IAM" : "IAM System Administration"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isTh
              ? "จัดการผู้ใช้ บทบาท สิทธิ์ หน่วยงาน ตามมาตรฐาน ISO 27001 และ พ.ร.บ.คุ้มครองข้อมูลส่วนบุคคล"
              : "Manage users, roles, permissions, org units per ISO 27001 & PDPA"}
          </p>
        </div>
      </div>

      {/* ─── Stats Cards ─── */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-9 gap-3">
        {[
          { icon: Users, label: isTh ? "ผู้ใช้ทั้งหมด" : "Total", value: stats.total, color: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-950/30" },
          { icon: CheckCircle2, label: isTh ? "ใช้งานอยู่" : "Active", value: stats.active, color: "text-green-600", bg: "bg-green-50 dark:bg-green-950/30" },
          { icon: Shield, label: isTh ? "เจ้าหน้าที่" : "Officers", value: stats.officers, color: "text-purple-600", bg: "bg-purple-50 dark:bg-purple-950/30" },
          { icon: Key, label: isTh ? "ผู้ดูแลระบบ" : "Admins", value: stats.admins, color: "text-red-600", bg: "bg-red-50 dark:bg-red-950/30" },
          { icon: Building2, label: isTh ? "ส่วนกลาง" : "HQ", value: stats.hq, color: "text-red-600", bg: "bg-red-50 dark:bg-red-950/30" },
          { icon: Layers, label: isTh ? "ภูมิภาค" : "Regional", value: stats.regional, color: "text-purple-600", bg: "bg-purple-50 dark:bg-purple-950/30" },
          { icon: Building, label: isTh ? "ศูนย์ป่าไม้" : "Field Center", value: stats.fieldCenter, color: "text-teal-600", bg: "bg-teal-50 dark:bg-teal-950/30" },
          { icon: MapPin, label: isTh ? "จังหวัด" : "Province", value: stats.province, color: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-950/30" },
          { icon: Globe, label: isTh ? "ภายนอก" : "External", value: stats.external, color: "text-gray-600", bg: "bg-gray-50 dark:bg-gray-950/30" },
        ].map((s, i) => (
          <Card key={i}>
            <CardContent className="p-3 flex items-center gap-3">
              <div className={`h-9 w-9 rounded-lg ${s.bg} flex items-center justify-center shrink-0`}>
                <s.icon className={`h-4 w-4 ${s.color}`} />
              </div>
              <div className="min-w-0">
                <p className="text-xl font-bold leading-tight">{s.value}</p>
                <p className="text-[10px] text-muted-foreground truncate">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* ─── Tabs ─── */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:inline-grid">
          <TabsTrigger value="users" className="gap-1.5">
            <Users className="h-4 w-4" />
            <span className="hidden sm:inline">{isTh ? "ผู้ใช้" : "Users"}</span>
          </TabsTrigger>
          <TabsTrigger value="roles" className="gap-1.5">
            <ShieldCheck className="h-4 w-4" />
            <span className="hidden sm:inline">{isTh ? "บทบาท/สิทธิ์" : "Roles"}</span>
          </TabsTrigger>
          <TabsTrigger value="logs" className="gap-1.5">
            <Activity className="h-4 w-4" />
            <span className="hidden sm:inline">{isTh ? "บันทึก" : "Audit"}</span>
          </TabsTrigger>
          <TabsTrigger value="roleRequests" className="gap-1.5">
            <UserCog className="h-4 w-4" />
            <span className="hidden sm:inline">{isTh ? "คำขอเปลี่ยนสิทธิ์" : "Role Requests"}</span>
          </TabsTrigger>
          <TabsTrigger value="settings" className="gap-1.5">
            <Settings className="h-4 w-4" />
            <span className="hidden sm:inline">{isTh ? "ตั้งค่า" : "Settings"}</span>
          </TabsTrigger>
        </TabsList>

        {/* ═══ Users Tab ═══ */}
        <TabsContent value="users" className="space-y-4 mt-4">
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder={isTh ? "ค้นหาชื่อ อีเมล หรือเบอร์โทร..." : "Search name, email, or phone..."} value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)}
                className={activeFilterCount > 0 ? "border-green-500 text-green-700 bg-green-50" : ""}>
                <Filter className="h-4 w-4 mr-1.5" />
                {isTh ? "ตัวกรอง" : "Filters"}
                {activeFilterCount > 0 && (
                  <Badge className="ml-1.5 h-5 w-5 p-0 flex items-center justify-center bg-green-600 text-white text-[10px]">{activeFilterCount}</Badge>
                )}
              </Button>
              <Button variant="outline" size="sm" onClick={handleExportUsers}>
                <Download className="h-4 w-4 mr-1.5" />{isTh ? "ส่งออก" : "Export"}
              </Button>
            </div>
          </div>

          {/* Filters */}
          {showFilters && (
            <Card className="border-green-200 bg-green-50/30 dark:bg-green-950/10">
              <CardContent className="p-4">
                <div className="flex flex-wrap items-end gap-3">
                  <div className="flex-1 min-w-[140px]">
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">{isTh ? "ระดับ" : "Tier"}</label>
                    <Select value={tierFilter} onValueChange={setTierFilter}>
                      <SelectTrigger className="h-9 bg-background"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">{isTh ? "ทุกระดับ" : "All Tiers"}</SelectItem>
                        {(["HQ", "Regional", "FieldCenter", "Province", "External"] as RoleTier[]).map(t => (
                          <SelectItem key={t} value={t}>{isTh ? TIER_LABELS[t].th : TIER_LABELS[t].en}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex-1 min-w-[180px]">
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">{isTh ? "บทบาท" : "Role"}</label>
                    <Select value={roleFilter} onValueChange={setRoleFilter}>
                      <SelectTrigger className="h-9 bg-background"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">{isTh ? "ทุกบทบาท" : "All Roles"}</SelectItem>
                        {ROLE_GROUPS.map(g => (
                          <div key={g.tier}>
                            <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground bg-muted/50">
                              {isTh ? TIER_LABELS[g.tier].th : TIER_LABELS[g.tier].en}
                            </div>
                            {g.roles.map(r => (
                              <SelectItem key={r.value} value={r.value}>
                                <span className="text-xs">{isTh ? r.labelTh : r.labelEn}</span>
                              </SelectItem>
                            ))}
                          </div>
                        ))}
                        <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground bg-muted/50">Legacy</div>
                        {LEGACY_ROLE_IDS.map(id => (
                          <SelectItem key={id} value={id}>
                            <span className="text-xs">{getRoleLabel(id, isTh ? "th" : "en")}</span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex-1 min-w-[160px]">
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">{isTh ? "จังหวัด" : "Province"}</label>
                    <Select value={provinceFilter} onValueChange={setProvinceFilter}>
                      <SelectTrigger className="h-9 bg-background"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">{isTh ? "ทุกจังหวัด" : "All Provinces"}</SelectItem>
                        {PROVINCES.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex-1 min-w-[120px]">
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">{isTh ? "สถานะ" : "Status"}</label>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="h-9 bg-background"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">{isTh ? "ทั้งหมด" : "All"}</SelectItem>
                        <SelectItem value="active">{isTh ? "ใช้งานอยู่" : "Active"}</SelectItem>
                        <SelectItem value="inactive">{isTh ? "ปิดใช้งาน" : "Inactive"}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {activeFilterCount > 0 && (
                    <Button variant="ghost" size="sm" onClick={clearFilters} className="text-red-600 hover:text-red-700 hover:bg-red-50">
                      <X className="h-4 w-4 mr-1" /> {isTh ? "ล้าง" : "Clear"}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Users Table */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{isTh ? "รายชื่อผู้ใช้" : "Users"} ({filteredUsers.length})</CardTitle>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => setBulkImportDialog(true)} className="gap-1.5">
                    <Download className="h-4 w-4" />
                    {isTh ? "นำเข้าจาก CSV" : "Bulk Import"}
                  </Button>
                  <Button size="sm" onClick={() => setAddUserDialog(true)} className="bg-green-600 hover:bg-green-700 text-white gap-1.5">
                    <UserPlus className="h-4 w-4" />
                    {isTh ? "เพิ่มผู้ใช้" : "Add User"}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {usersLoading ? (
                <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-green-600" /></div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="cursor-pointer select-none" onClick={() => toggleSort("name")}>
                          <span className="flex items-center gap-1">{isTh ? "ชื่อ" : "Name"} <SortIcon field="name" /></span>
                        </TableHead>
                        <TableHead className="cursor-pointer select-none" onClick={() => toggleSort("email")}>
                          <span className="flex items-center gap-1">Email <SortIcon field="email" /></span>
                        </TableHead>
                        <TableHead className="cursor-pointer select-none" onClick={() => toggleSort("role")}>
                          <span className="flex items-center gap-1">{isTh ? "บทบาท" : "Role"} <SortIcon field="role" /></span>
                        </TableHead>
                        <TableHead>{isTh ? "ระดับ" : "Tier"}</TableHead>
                        <TableHead>{isTh ? "จังหวัด/หน่วยงาน" : "Province/Unit"}</TableHead>
                        <TableHead className="text-center">{isTh ? "สถานะ" : "Status"}</TableHead>
                        <TableHead className="cursor-pointer select-none" onClick={() => toggleSort("lastSignedIn")}>
                          <span className="flex items-center gap-1">{isTh ? "เข้าสู่ระบบ" : "Last Login"} <SortIcon field="lastSignedIn" /></span>
                        </TableHead>
                        <TableHead className="text-center">{isTh ? "จัดการ" : "Actions"}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredUsers.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={8} className="text-center py-10 text-muted-foreground">
                            {isTh ? "ไม่พบข้อมูลผู้ใช้" : "No users found"}
                          </TableCell>
                        </TableRow>
                      ) : filteredUsers.map((u: any) => {
                        const roleDef = ROLE_CATALOG[u.role];
                        const tierInfo = roleDef ? TIER_LABELS[roleDef.tier] : null;
                        return (
                          <TableRow key={u.id} className={u.isActive === false ? "opacity-50" : ""}>
                            <TableCell className="font-medium whitespace-nowrap">{u.name || "—"}</TableCell>
                            <TableCell className="text-sm text-muted-foreground">{u.email || "—"}</TableCell>
                            <TableCell>
                              <Badge className={`${getRoleColor(u.role)} border-0 text-[10px] leading-tight`}>
                                {getRoleLabel(u.role, isTh ? "th" : "en")}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {tierInfo && (
                                <Badge className={`${tierInfo.color} border-0 text-[10px]`}>
                                  {isTh ? tierInfo.th : tierInfo.en}
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-col gap-0.5">
                                {u.division && (
                                  <span className="text-xs flex items-center gap-1">
                                    <Building2 className="h-3 w-3 text-red-500 shrink-0" />
                                    <span className="truncate max-w-[120px]">{u.division}</span>
                                  </span>
                                )}
                                {u.regionalOffice && (
                                  <span className="text-xs flex items-center gap-1">
                                    <Layers className="h-3 w-3 text-purple-500 shrink-0" />
                                    <span className="truncate max-w-[120px]">{u.regionalOffice}</span>
                                  </span>
                                )}
                                {u.province && (
                                  <span className="text-xs flex items-center gap-1">
                                    <MapPin className="h-3 w-3 text-muted-foreground shrink-0" />
                                    <span className="truncate max-w-[100px]">{u.province}</span>
                                  </span>
                                )}
                                {!u.province && !u.division && !u.regionalOffice && <span className="text-muted-foreground text-sm">—</span>}
                              </div>
                            </TableCell>
                            <TableCell className="text-center">
                              {u.isActive !== false ? (
                                <Badge className="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300 border-0 text-[10px]">{isTh ? "ใช้งาน" : "Active"}</Badge>
                              ) : (
                                <Badge className="bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300 border-0 text-[10px]">{isTh ? "ปิดใช้งาน" : "Inactive"}</Badge>
                              )}
                            </TableCell>
                            <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                              {u.lastSignedIn ? (
                                <span className="flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {new Date(u.lastSignedIn).toLocaleString(isTh ? "th-TH" : "en-US", { dateStyle: "short", timeStyle: "short" })}
                                </span>
                              ) : "—"}
                            </TableCell>
                            <TableCell className="text-center">
                              <div className="flex items-center justify-center gap-1">
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Button variant="ghost" size="icon" className="h-7 w-7"
                                        onClick={() => setEditDialog({
                                          ...u,
                                          newRole: u.role,
                                          newProvince: u.province || "",
                                          newIsCentral: u.isCentralOfficer || false,
                                          newIsActive: u.isActive !== false,
                          newName: u.name || "",
                          newEmail: u.email || "",
                          newPhone: u.phone || "",
                          newDepartment: u.department || "",
                          newPosition: u.position || "",
                          newOrgUnit: u.orgUnitCode || "",
                          newRegion: u.regionCode || "",
                          newDivision: u.division || "",
                          newRegionalOffice: u.regionalOffice || "",
                        })}>
                                        <Pencil className="h-3.5 w-3.5" />
                                      </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>{isTh ? "แก้ไข" : "Edit"}</TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Button variant="ghost" size="icon" className="h-7 w-7"
                                        onClick={() => updateStatus.mutate({ userId: u.id, isActive: u.isActive === false })}>
                                        {u.isActive !== false ? <Ban className="h-3.5 w-3.5 text-red-500" /> : <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />}
                                      </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>{u.isActive !== false ? (isTh ? "ปิดใช้งาน" : "Deactivate") : (isTh ? "เปิดใช้งาน" : "Activate")}</TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setDeleteDialog(u)}>
                                        <Trash2 className="h-3.5 w-3.5 text-red-500" />
                                      </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>{isTh ? "ลบผู้ใช้" : "Delete"}</TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                              </div>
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
        </TabsContent>

        {/* ═══ Roles & Permissions Tab ═══ */}
        <TabsContent value="roles" className="space-y-4 mt-4">
          <div className="flex items-center gap-3 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
            <ShieldCheck className="h-5 w-5 text-green-600" />
            <div className="flex-1">
              <p className="text-sm font-semibold">{isTh ? "จัดการสิทธิ์แบบ Matrix" : "Permission Matrix"}</p>
              <p className="text-xs text-muted-foreground">{isTh ? "เปิด/ปิดสิทธิ์แต่ละรายการต่อบทบาท พร้อมประวัติการเปลี่ยนแปลง" : "Toggle permissions per role with audit trail"}</p>
            </div>
            <a href="/admin/permission-matrix">
              <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white gap-1.5">
                <Key className="h-4 w-4" />
                {isTh ? "เปิดตาราง Matrix" : "Open Matrix"}
              </Button>
            </a>
          </div>
          {(["HQ", "Regional", "FieldCenter", "Province", "External"] as RoleTier[]).map(tier => {
            const tierRoles = getRolesByTier(tier);
            const tierLabel = TIER_LABELS[tier];
            return (
              <Card key={tier}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Badge className={`${tierLabel.color} border-0 text-xs`}>
                      {isTh ? tierLabel.th : tierLabel.en}
                    </Badge>
                    <span className="text-muted-foreground text-sm">({tierRoles.length} {isTh ? "บทบาท" : "roles"})</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {tierRoles.map(role => (
                      <div key={role.id} className="border rounded-lg p-3 hover:bg-muted/30 transition-colors cursor-pointer"
                        onClick={() => setRoleDetailDialog(role.id)}>
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-medium text-sm truncate">{isTh ? role.labelTh : role.labelEn}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">{role.id}</p>
                          </div>
                          <Badge className={`${role.color} border-0 text-[10px] shrink-0`}>
                            {role.isAdmin ? (isTh ? "แอดมิน" : "Admin") : (role.isOfficer ? (isTh ? "เจ้าหน้าที่" : "Officer") : (isTh ? "ภายนอก" : "External"))}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                          {isTh ? role.descriptionTh : role.descriptionEn}
                        </p>
                        <div className="flex items-center gap-1 mt-2">
                          <Scale className="h-3 w-3 text-muted-foreground" />
                          <span className="text-[10px] text-muted-foreground truncate">{role.legalBasis}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}

          {/* Legacy Roles */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Badge variant="outline" className="text-xs">Legacy</Badge>
                <span className="text-muted-foreground text-sm">({LEGACY_ROLE_IDS.length} {isTh ? "บทบาท" : "roles"})</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {LEGACY_ROLE_IDS.map(id => {
                  const role = ROLE_CATALOG[id];
                  return (
                    <div key={id} className="border rounded-lg p-3 hover:bg-muted/30 transition-colors cursor-pointer opacity-70"
                      onClick={() => setRoleDetailDialog(id)}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-medium text-sm">{isTh ? role.labelTh : role.labelEn}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{id}</p>
                        </div>
                        <Badge variant="outline" className="text-[10px] shrink-0">Legacy</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-2">{isTh ? role.descriptionTh : role.descriptionEn}</p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ═══ Audit Logs Tab ═══ */}
        <TabsContent value="logs" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Activity className="h-4 w-4 text-green-600" />
                {isTh ? "บันทึกการใช้งานระบบ" : "System Audit Log"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {logsLoading ? (
                <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-green-600" /></div>
              ) : !logs?.length ? (
                <div className="text-center py-10">
                  <Activity className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-muted-foreground">{isTh ? "ยังไม่มีบันทึกการใช้งาน" : "No audit logs yet"}</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[160px]">{isTh ? "เวลา" : "Time"}</TableHead>
                        <TableHead>{isTh ? "ผู้ดำเนินการ" : "User"}</TableHead>
                        <TableHead>{isTh ? "การกระทำ" : "Action"}</TableHead>
                        <TableHead>{isTh ? "ทรัพยากร" : "Resource"}</TableHead>
                        <TableHead>{isTh ? "รายละเอียด" : "Details"}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {logs.map((log: any) => (
                        <TableRow key={log.id}>
                          <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                            {new Date(log.createdAt).toLocaleString(isTh ? "th-TH" : "en-US", { dateStyle: "short", timeStyle: "medium" })}
                          </TableCell>
                          <TableCell className="text-sm font-medium">{log.userName || "—"}</TableCell>
                          <TableCell><Badge variant="outline" className="text-xs">{log.action}</Badge></TableCell>
                          <TableCell className="text-sm">{log.resource}{log.resourceId ? ` #${log.resourceId}` : ""}</TableCell>
                          <TableCell className="text-xs text-muted-foreground max-w-[250px]">
                            <span className="truncate block">{log.details ? JSON.stringify(log.details) : "—"}</span>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ═══ Role Change Requests Tab (Maker-Checker) ═══ */}
        <TabsContent value="roleRequests" className="space-y-4 mt-4">
          <RoleChangeRequestsPanel isTh={isTh} />
        </TabsContent>

        {/* ═══ Settings Tab ═══ */}
        <TabsContent value="settings" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Settings className="h-4 w-4 text-green-600" />
                {isTh ? "ตั้งค่าระบบ" : "System Settings"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { key: "sla_days", label: isTh ? "จำนวนวัน SLA" : "SLA Days", value: "90", desc: isTh ? "ระยะเวลาสูงสุดในการดำเนินการคำขอ (พ.ร.บ.อำนวยความสะดวก มาตรา 7)" : "Maximum processing time per Facilitation Act §7" },
                  { key: "max_file_size_mb", label: isTh ? "ขนาดไฟล์สูงสุด (MB)" : "Max File Size (MB)", value: "10", desc: isTh ? "ขนาดไฟล์แนบสูงสุดที่อนุญาต" : "Maximum allowed attachment size" },
                  { key: "session_timeout_min", label: isTh ? "Session Timeout (นาที)" : "Session Timeout (min)", value: "30", desc: isTh ? "ระยะเวลา session ตาม NIST 800-63" : "Session timeout per NIST 800-63" },
                  { key: "mfa_required", label: isTh ? "บังคับ MFA สำหรับ Admin" : "MFA Required for Admin", value: "true", desc: isTh ? "บังคับ MFA สำหรับ role ที่มี sensitivity=Critical (ISO 27001 A.9)" : "Require MFA for Critical sensitivity roles" },
                  { key: "maintenance_mode", label: isTh ? "โหมดบำรุงรักษา" : "Maintenance Mode", value: "false", desc: isTh ? "เปิด/ปิดโหมดบำรุงรักษาระบบ" : "Enable/disable maintenance mode" },
                ].map((config) => (
                  <div key={config.key} className="flex items-center justify-between p-4 bg-muted/30 rounded-lg border">
                    <div>
                      <p className="font-medium text-sm">{config.label}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{config.desc}</p>
                    </div>
                    <Input className="w-48 h-9 text-sm" defaultValue={config.value}
                      onBlur={() => toast.info(isTh ? "ฟีเจอร์กำลังพัฒนา" : "Feature coming soon")} />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* ─── Edit User Dialog ─── */}
      <Dialog open={!!editDialog} onOpenChange={() => setEditDialog(null)}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserCheck className="h-5 w-5 text-green-600" />
              {isTh ? "แก้ไขข้อมูลผู้ใช้" : "Edit User"}
            </DialogTitle>
            <DialogDescription>ID: {editDialog?.id} — {editDialog?.openId?.slice(0, 12)}...</DialogDescription>
          </DialogHeader>
          {editDialog && (
            <div className="space-y-4 py-2">
              {/* Profile Fields */}
              <div className="space-y-3 p-4 bg-muted/30 rounded-lg border">
                <p className="text-sm font-semibold flex items-center gap-1.5">
                  <UserPlus className="h-4 w-4 text-green-600" />
                  {isTh ? "ข้อมูลส่วนตัว" : "Personal Information"}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">{isTh ? "ชื่อ" : "Name"}</label>
                    <Input value={editDialog.newName} onChange={(e) => setEditDialog({ ...editDialog, newName: e.target.value })} className="h-9" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">Email</label>
                    <Input value={editDialog.newEmail} onChange={(e) => setEditDialog({ ...editDialog, newEmail: e.target.value })} className="h-9" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">{isTh ? "โทรศัพท์" : "Phone"}</label>
                    <Input value={editDialog.newPhone} onChange={(e) => setEditDialog({ ...editDialog, newPhone: e.target.value })} className="h-9" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">{isTh ? "หน่วยงาน" : "Department"}</label>
                    <Input value={editDialog.newDepartment} onChange={(e) => setEditDialog({ ...editDialog, newDepartment: e.target.value })} className="h-9" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">{isTh ? "ตำแหน่ง" : "Position"}</label>
                    <Input value={editDialog.newPosition} onChange={(e) => setEditDialog({ ...editDialog, newPosition: e.target.value })} className="h-9" />
                  </div>
                </div>
              </div>

              {/* Role Selection - Grouped by Tier */}
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-1.5">
                  <Shield className="h-4 w-4 text-muted-foreground" />
                  {isTh ? "บทบาท (Role)" : "Role"}
                </label>
                <Select value={editDialog.newRole} onValueChange={(v) => setEditDialog({ ...editDialog, newRole: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {ROLE_GROUPS.map(g => (
                      <div key={g.tier}>
                        <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground bg-muted/50">
                          {isTh ? TIER_LABELS[g.tier].th : TIER_LABELS[g.tier].en}
                        </div>
                        {g.roles.map(r => (
                          <SelectItem key={r.value} value={r.value}>
                            <span className="text-xs">{isTh ? r.labelTh : r.labelEn}</span>
                          </SelectItem>
                        ))}
                      </div>
                    ))}
                    <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground bg-muted/50">Legacy</div>
                    {LEGACY_ROLE_IDS.map(id => (
                      <SelectItem key={id} value={id}>
                        <span className="text-xs">{getRoleLabel(id, isTh ? "th" : "en")}</span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {/* Legal basis info */}
                {ROLE_CATALOG[editDialog.newRole] && (
                  <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                    <Scale className="h-3 w-3" />
                    {ROLE_CATALOG[editDialog.newRole].legalBasis}
                  </div>
                )}
              </div>

              {/* Division (HQ) */}
              {ROLE_CATALOG[editDialog.newRole]?.tier === "HQ" && (
                <div>
                  <label className="text-sm font-medium mb-2 flex items-center gap-1.5">
                    <Building2 className="h-4 w-4 text-red-600" />
                    {isTh ? "ฝ่าย (ส่วนกลาง)" : "Division (HQ)"}
                  </label>
                  <Select value={editDialog.newDivision || "none"} onValueChange={(v) => setEditDialog({ ...editDialog, newDivision: v === "none" ? "" : v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">{isTh ? "ไม่ระบุ" : "Not assigned"}</SelectItem>
                      {HQ_DIVISIONS.map(d => <SelectItem key={d.id} value={d.id}>{isTh ? d.nameTh : d.nameEn}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Regional Office (สจป.) */}
              {(ROLE_CATALOG[editDialog.newRole]?.tier === "Regional" || ROLE_CATALOG[editDialog.newRole]?.tier === "FieldCenter") && (
                <div>
                  <label className="text-sm font-medium mb-2 flex items-center gap-1.5">
                    <Layers className="h-4 w-4 text-purple-600" />
                    {isTh ? "สำนักจัดการทรัพยากรป่าไม้ (สจป.)" : "Regional Office (สจป.)"}
                  </label>
                  <Select value={editDialog.newRegionalOffice || "none"} onValueChange={(v) => setEditDialog({ ...editDialog, newRegionalOffice: v === "none" ? "" : v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">{isTh ? "ไม่ระบุ" : "Not assigned"}</SelectItem>
                      {REGIONAL_OFFICES.map(r => <SelectItem key={r.id} value={r.id}>{isTh ? r.nameTh : r.nameEn}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Province */}
              <div>
                <label className="text-sm font-medium mb-2 flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  {isTh ? "จังหวัดประจำ" : "Assigned Province"}
                </label>
                <Select value={editDialog.newProvince || "none"} onValueChange={(v) => setEditDialog({ ...editDialog, newProvince: v === "none" ? "" : v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">{isTh ? "ไม่ระบุ" : "Not assigned"}</SelectItem>
                    {PROVINCES.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>



              {/* Central Officer Toggle */}
              {isOfficerRole(editDialog.newRole) && (
                <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium flex items-center gap-1.5">
                      <Globe className="h-4 w-4 text-purple-600" />
                      {isTh ? "เจ้าหน้าที่ส่วนกลาง" : "Central Officer"}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {isTh ? "สามารถเข้าถึงข้อมูลทุกจังหวัดได้" : "Can access data from all provinces"}
                    </p>
                  </div>
                  <Switch checked={editDialog.newIsCentral} onCheckedChange={(v) => setEditDialog({ ...editDialog, newIsCentral: v })} />
                </div>
              )}

              {/* Status Toggle */}
              <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                <div>
                  <p className="text-sm font-medium flex items-center gap-1.5">
                    {editDialog.newIsActive ? <CheckCircle2 className="h-4 w-4 text-green-600" /> : <Ban className="h-4 w-4 text-red-600" />}
                    {isTh ? "สถานะบัญชี" : "Account Status"}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {editDialog.newIsActive ? (isTh ? "บัญชีนี้เปิดใช้งานอยู่" : "Active") : (isTh ? "บัญชีนี้ถูกปิดใช้งาน" : "Deactivated")}
                  </p>
                </div>
                <Switch checked={editDialog.newIsActive} onCheckedChange={(v) => setEditDialog({ ...editDialog, newIsActive: v })} />
              </div>

              {/* Legal Info */}
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
                <p className="text-xs text-blue-700 dark:text-blue-400 flex items-start gap-1.5">
                  <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                  {isTh
                    ? "การเปลี่ยนบทบาทจะถูกบันทึกใน Audit Log ตาม ISO 27001 A.9 และ พ.ร.บ.คุ้มครองข้อมูลส่วนบุคคล มาตรา 37"
                    : "Role changes are logged per ISO 27001 A.9 and PDPA §37"}
                </p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialog(null)}>{isTh ? "ยกเลิก" : "Cancel"}</Button>
            <Button className="bg-green-600 hover:bg-green-700 text-white" disabled={isSaving} onClick={handleSaveEdit}>
              {isSaving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {isTh ? "บันทึก" : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ─── Delete User Dialog ─── */}
      <Dialog open={!!deleteDialog} onOpenChange={() => setDeleteDialog(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="h-5 w-5" />
              {isTh ? "ลบผู้ใช้" : "Delete User"}
            </DialogTitle>
            <DialogDescription>{deleteDialog?.name || deleteDialog?.email || "—"} (ID: {deleteDialog?.id})</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
              <p className="text-sm text-amber-800 dark:text-amber-300 font-medium mb-1">{isTh ? "เลือกวิธีการลบ:" : "Choose deletion method:"}</p>
              <ul className="text-xs text-amber-700 dark:text-amber-400 space-y-1">
                <li><strong>{isTh ? "ปิดใช้งาน (แนะนำ)" : "Deactivate (Recommended)"}</strong> — {isTh ? "ผู้ใช้จะไม่สามารถเข้าสู่ระบบได้ แต่ข้อมูลยังคงอยู่" : "User cannot login but data is preserved"}</li>
                <li><strong>{isTh ? "ลบถาวร" : "Permanent Delete"}</strong> — {isTh ? "ลบข้อมูลผู้ใช้ออกจากระบบอย่างถาวร (ไม่สามารถกู้คืนได้)" : "Permanently remove user data (cannot be undone)"}</li>
              </ul>
            </div>
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={() => setDeleteDialog(null)} className="sm:mr-auto">{isTh ? "ยกเลิก" : "Cancel"}</Button>
            <Button variant="outline" className="border-amber-500 text-amber-700 hover:bg-amber-50" disabled={softDelete.isPending}
              onClick={() => softDelete.mutate({ userId: deleteDialog.id })}>
              {softDelete.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              <Ban className="h-4 w-4 mr-1.5" />{isTh ? "ปิดใช้งาน" : "Deactivate"}
            </Button>
            <Button variant="destructive" disabled={hardDelete.isPending} onClick={() => hardDelete.mutate({ userId: deleteDialog.id })}>
              {hardDelete.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              <Trash2 className="h-4 w-4 mr-1.5" />{isTh ? "ลบถาวร" : "Delete Permanently"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ─── Role Detail Dialog ─── */}
      <Dialog open={!!roleDetailDialog} onOpenChange={() => setRoleDetailDialog(null)}>
        <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-green-600" />
              {roleDetailDialog && (isTh ? ROLE_CATALOG[roleDetailDialog]?.labelTh : ROLE_CATALOG[roleDetailDialog]?.labelEn)}
            </DialogTitle>
            <DialogDescription>
              {roleDetailDialog} — {roleDetailDialog && ROLE_CATALOG[roleDetailDialog]?.tier}
            </DialogDescription>
          </DialogHeader>
          {roleDetailDialog && ROLE_CATALOG[roleDetailDialog] && (
            <div className="space-y-4 py-2">
              {/* Role Info */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-muted/30 rounded-lg border">
                  <p className="text-xs font-medium text-muted-foreground">{isTh ? "คำอธิบาย" : "Description"}</p>
                  <p className="text-sm mt-1">{isTh ? ROLE_CATALOG[roleDetailDialog].descriptionTh : ROLE_CATALOG[roleDetailDialog].descriptionEn}</p>
                </div>
                <div className="p-3 bg-muted/30 rounded-lg border">
                  <p className="text-xs font-medium text-muted-foreground">{isTh ? "ฐานกฎหมาย" : "Legal Basis"}</p>
                  <p className="text-sm mt-1">{ROLE_CATALOG[roleDetailDialog].legalBasis}</p>
                </div>
              </div>

              {/* Permissions */}
              <div>
                <p className="text-sm font-semibold mb-2 flex items-center gap-1.5">
                  <Key className="h-4 w-4 text-green-600" />
                  {isTh ? "สิทธิ์ที่ได้รับ" : "Granted Permissions"}
                  {rolePerms && <Badge variant="outline" className="text-[10px] ml-1">{rolePerms.length}</Badge>}
                </p>
                {!rolePerms ? (
                  <div className="flex justify-center py-4"><Loader2 className="h-5 w-5 animate-spin text-green-600" /></div>
                ) : rolePerms.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4 text-center">{isTh ? "ไม่มีสิทธิ์ที่กำหนด" : "No permissions assigned"}</p>
                ) : (
                  <div className="border rounded-lg overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="text-xs">{isTh ? "สิทธิ์" : "Permission"}</TableHead>
                          <TableHead className="text-xs">{isTh ? "ทรัพยากร" : "Resource"}</TableHead>
                          <TableHead className="text-xs">{isTh ? "การกระทำ" : "Action"}</TableHead>
                          <TableHead className="text-xs">{isTh ? "ระดับ" : "Sensitivity"}</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {rolePerms.map((p: any) => (
                          <TableRow key={p.id}>
                            <TableCell className="text-xs font-mono">{p.permissionCode}</TableCell>
                            <TableCell className="text-xs">{p.resource || "—"}</TableCell>
                            <TableCell className="text-xs">{p.action || "—"}</TableCell>
                            <TableCell>
                              <Badge className={`text-[10px] border-0 ${
                                p.sensitivity === "Critical" ? "bg-red-100 text-red-700" :
                                p.sensitivity === "High" ? "bg-amber-100 text-amber-700" :
                                "bg-gray-100 text-gray-700"
                              }`}>{p.sensitivity || "Normal"}</Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </div>

              {/* Users with this role */}
              <div>
                <p className="text-sm font-semibold mb-2 flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-blue-600" />
                  {isTh ? "ผู้ใช้ที่มีบทบาทนี้" : "Users with this role"}
                </p>
                {users && (
                  <div className="flex flex-wrap gap-2">
                    {users.filter((u: any) => u.role === roleDetailDialog).map((u: any) => (
                      <Badge key={u.id} variant="outline" className="text-xs">
                        {u.name || u.email || `User #${u.id}`}
                      </Badge>
                    ))}
                    {users.filter((u: any) => u.role === roleDetailDialog).length === 0 && (
                      <p className="text-sm text-muted-foreground">{isTh ? "ไม่มีผู้ใช้" : "No users"}</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setRoleDetailDialog(null)}>{isTh ? "ปิด" : "Close"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ─── Add User Dialog ─── */}
      <Dialog open={addUserDialog} onOpenChange={setAddUserDialog}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-green-600" />
              {isTh ? "เพิ่มผู้ใช้ใหม่" : "Add New User"}
            </DialogTitle>
            <DialogDescription>{isTh ? "กรอกข้อมูลผู้ใช้ใหม่ที่ต้องการเพิ่มเข้าระบบ" : "Fill in the details for the new user"}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-3 p-4 bg-muted/30 rounded-lg border">
              <p className="text-sm font-semibold flex items-center gap-1.5">
                <Users className="h-4 w-4 text-green-600" />
                {isTh ? "ข้อมูลส่วนตัว" : "Personal Information"}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">{isTh ? "ชื่อ-นามสกุล *" : "Full Name *"}</label>
                  <Input value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} placeholder={isTh ? "ชื่อ-นามสกุล" : "Full name"} className="h-9" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Email</label>
                  <Input value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} placeholder="email@example.com" className="h-9" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">{isTh ? "โทรศัพท์" : "Phone"}</label>
                  <Input value={newUser.phone} onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })} placeholder="0812345678" className="h-9" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">{isTh ? "เลขบัตรประชาชน" : "Citizen ID"}</label>
                  <Input value={newUser.citizenId} onChange={(e) => setNewUser({ ...newUser, citizenId: e.target.value })} placeholder="1234567890123" maxLength={13} className="h-9" />
                </div>
              </div>
            </div>
            <div className="space-y-3 p-4 bg-muted/30 rounded-lg border">
              <p className="text-sm font-semibold flex items-center gap-1.5">
                <Shield className="h-4 w-4 text-green-600" />
                {isTh ? "บทบาทและสิทธิ์" : "Role & Permissions"}
              </p>
              <div className="grid grid-cols-1 gap-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">{isTh ? "บทบาท *" : "Role *"}</label>
                  <Select value={newUser.role} onValueChange={(v) => setNewUser({ ...newUser, role: v, division: "", regionalOffice: "", province: "" })}>
                    <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {ROLE_GROUPS.map(g => g.roles.length > 0 && (
                        <div key={g.tier}>
                          <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground bg-muted/50">
                            {isTh ? TIER_LABELS[g.tier].th : TIER_LABELS[g.tier].en}
                          </div>
                          {g.roles.map(r => (
                            <SelectItem key={r.value} value={r.value}>
                              <span className="flex items-center gap-2">
                                <span className={`w-2 h-2 rounded-full ${getRoleColor(r.value).split(" ")[0]}`} />
                                {isTh ? r.labelTh : r.labelEn}
                              </span>
                            </SelectItem>
                          ))}
                        </div>
                      ))}
                      <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground bg-muted/50">Legacy</div>
                      {LEGACY_ROLE_IDS.map(id => (
                        <SelectItem key={id} value={id}>
                          <span className="text-xs">{getRoleLabel(id, isTh ? "th" : "en")}</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {ROLE_CATALOG[newUser.role] && (
                    <p className="text-[10px] text-muted-foreground mt-1 flex items-center gap-1">
                      <Scale className="h-3 w-3" />
                      {ROLE_CATALOG[newUser.role].legalBasis}
                    </p>
                  )}
                </div>
                {/* Permission Preview */}
                {ROLE_CATALOG[newUser.role] && (
                  <PermissionPreview roleId={newUser.role} isTh={isTh} />
                )}
              </div>
            </div>

            <div className="space-y-3 p-4 bg-muted/30 rounded-lg border">
              <p className="text-sm font-semibold flex items-center gap-1.5">
                <Building2 className="h-4 w-4 text-green-600" />
                {isTh ? "หน่วยงานที่สังกัด" : "Organization"}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Division - show for HQ tier roles */}
                {ROLE_CATALOG[newUser.role]?.tier === "HQ" && (
                  <div className="sm:col-span-2">
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">{isTh ? "ฝ่าย/ส่วน (ส่วนกลาง)" : "Division (HQ)"}</label>
                    <Select value={newUser.division || "none"} onValueChange={(v) => setNewUser({ ...newUser, division: v === "none" ? "" : v })}>
                      <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">{isTh ? "-- ไม่ระบุ --" : "-- None --"}</SelectItem>
                        {HQ_DIVISIONS.map(d => <SelectItem key={d.id} value={d.id}>{isTh ? d.nameTh : d.nameEn}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                {/* Regional Office - show for Regional/FieldCenter tier roles */}
                {(ROLE_CATALOG[newUser.role]?.tier === "Regional" || ROLE_CATALOG[newUser.role]?.tier === "FieldCenter") && (
                  <div className="sm:col-span-2">
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">{isTh ? "สำนักจัดการทรัพยากรป่าไม้ (สจป.)" : "Regional Forest Office (สจป.)"}</label>
                    <Select value={newUser.regionalOffice || "none"} onValueChange={(v) => setNewUser({ ...newUser, regionalOffice: v === "none" ? "" : v })}>
                      <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">{isTh ? "-- ไม่ระบุ --" : "-- None --"}</SelectItem>
                        {REGIONAL_OFFICES.map(r => <SelectItem key={r.id} value={r.id}>{isTh ? r.nameTh : r.nameEn}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                {/* Province - show for Province tier or Regional/FieldCenter */}
                {(ROLE_CATALOG[newUser.role]?.tier === "Province" || ROLE_CATALOG[newUser.role]?.tier === "Regional" || ROLE_CATALOG[newUser.role]?.tier === "FieldCenter") && (
                  <div className="sm:col-span-2">
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">{isTh ? "จังหวัดประจำ" : "Assigned Province"}</label>
                    <Select value={newUser.province || "none"} onValueChange={(v) => setNewUser({ ...newUser, province: v === "none" ? "" : v })}>
                      <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">{isTh ? "-- ไม่ระบุ --" : "-- None --"}</SelectItem>
                        {PROVINCES.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">{isTh ? "หน่วยงาน/กลุ่มงาน" : "Department"}</label>
                  <Input value={newUser.department} onChange={(e) => setNewUser({ ...newUser, department: e.target.value })} placeholder={isTh ? "เช่น สำนักจัดการที่ดิน" : "e.g. Land Management"} className="h-9" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">{isTh ? "ตำแหน่ง" : "Position"}</label>
                  <Input value={newUser.position} onChange={(e) => setNewUser({ ...newUser, position: e.target.value })} placeholder={isTh ? "เช่น นักวิชาการป่าไม้" : "e.g. Forestry Officer"} className="h-9" />
                </div>
                {/* Central Officer toggle - only for officer roles */}
                {isOfficerRole(newUser.role) && (
                  <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg sm:col-span-2">
                    <div>
                      <p className="text-xs font-medium flex items-center gap-1.5">
                        <Globe className="h-3.5 w-3.5 text-purple-600" />
                        {isTh ? "เจ้าหน้าที่ส่วนกลาง" : "Central Officer"}
                      </p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{isTh ? "สามารถเข้าถึงข้อมูลทุกจังหวัดได้" : "Can access data from all provinces"}</p>
                    </div>
                    <Switch checked={newUser.isCentralOfficer} onCheckedChange={(v) => setNewUser({ ...newUser, isCentralOfficer: v })} />
                  </div>
                )}
                {/* Info for External/Citizen roles */}
                {ROLE_CATALOG[newUser.role]?.tier === "External" && (
                  <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3 sm:col-span-2">
                    <p className="text-xs text-blue-700 dark:text-blue-400 flex items-start gap-1.5">
                      <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                      {isTh ? "ผู้ใช้ประเภทประชาชน/นิติบุคคล ไม่จำเป็นต้องระบุหน่วยงาน" : "Citizen/Business users do not need organization assignment"}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => { setAddUserDialog(false); resetNewUser(); }}>{isTh ? "ยกเลิก" : "Cancel"}</Button>
            <Button
              onClick={() => createUserMut.mutate({
                name: newUser.name,
                email: newUser.email || undefined,
                phone: newUser.phone || undefined,
                citizenId: newUser.citizenId || undefined,
                role: newUser.role,
                department: newUser.department || undefined,
                position: newUser.position || undefined,
                province: newUser.province || undefined,

                division: newUser.division || undefined,
                regionalOffice: newUser.regionalOffice || undefined,
                isCentralOfficer: newUser.isCentralOfficer,
              })}
              disabled={!newUser.name || createUserMut.isPending}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              {createUserMut.isPending && <Loader2 className="h-4 w-4 animate-spin mr-1" />}
              {isTh ? "สร้างผู้ใช้" : "Create User"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ─── Bulk Import Dialog ─── */}
      <Dialog open={bulkImportDialog} onOpenChange={setBulkImportDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Download className="h-5 w-5 text-blue-600" />
              {isTh ? "นำเข้าผู้ใช้จาก CSV" : "Bulk Import Users from CSV"}
            </DialogTitle>
            <DialogDescription>
              {isTh
                ? "อัปโหลดไฟล์ CSV ที่มีคอลัมน์: name, email, phone, citizenId, role, department, position, province, division, regionalOffice"
                : "Upload a CSV file with columns: name, email, phone, citizenId, role, department, position, province, division, regionalOffice"}
            </DialogDescription>
          </DialogHeader>
          <BulkImportContent isTh={isTh} onImport={(users) => bulkImportMut.mutate({ users })} isPending={bulkImportMut.isPending} />
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// Permission Preview Component
// ═══════════════════════════════════════════════════════════════
function PermissionPreview({ roleId, isTh }: { roleId: string; isTh: boolean }) {
  const { data: perms, isLoading } = trpc.admin.rolePermissions.useQuery(
    { roleId },
    { enabled: !!roleId }
  );
  const [expanded, setExpanded] = useState(false);

  const roleDef = ROLE_CATALOG[roleId];
  if (!roleDef) return null;

  // Permission labels for Thai display
  const permLabelTh: Record<string, string> = {
    "service:read": "ดูรายการบริการ",
    "case:create": "สร้างคำขอ",
    "case:read": "ดูรายละเอียดคำขอ",
    "case:update": "แก้ไขคำขอ",
    "case:submit": "ยื่นคำขอ",
    "case:search": "ค้นหาคำขอ",
    "case:assign": "มอบหมายคำขอ",
    "case:comment": "แสดงความเห็น",
    "case:recommend": "เสนอความเห็น",
    "case:approve": "อนุมัติ/ปฏิเสธคำขอ",
    "case:reject": "ปฏิเสธคำขอ",
    "case:close": "ปิดคำขอ",
    "case:reopen": "เปิดคำขอใหม่",
    "document:upload": "อัปโหลดเอกสาร",
    "document:read": "ดูเอกสาร",
    "document:download": "ดาวน์โหลดเอกสาร",
    "document:verify": "ตรวจสอบเอกสาร",
    "permit:issue": "ออกใบอนุญาต",
    "permit:revoke": "เพิกถอนใบอนุญาต",
    "permit:reissue": "ออกใบอนุญาตใหม่",
    "payment:create": "สร้างรายการชำระ",
    "payment:verify": "ตรวจสอบการชำระ",
    "payment:read": "ดูข้อมูลการชำระ",
    "report:view": "ดูรายงาน",
    "report:export": "ส่งออกรายงาน",
    "audit:read": "ดู Audit Log",
    "user:manage": "จัดการผู้ใช้",
    "user:read": "ดูข้อมูลผู้ใช้",
    "role:manage": "จัดการบทบาท",
    "system:config": "ตั้งค่าระบบ",
    "vc:issue": "ออก Verifiable Credential",
    "vc:revoke": "เพิกถอน Credential",
    "inspection:create": "สร้างนัดตรวจพื้นที่",
    "inspection:read": "ดูข้อมูลตรวจพื้นที่",
    "inspection:update": "แก้ไขข้อมูลตรวจพื้นที่",
    "sla:monitor": "ติดตาม SLA",
    "sla:manage": "จัดการ SLA",
  };

  const getPermLabel = (p: any) => {
    if (isTh && permLabelTh[p.permissionCode]) return permLabelTh[p.permissionCode];
    return p.description || p.permissionCode;
  };

  return (
    <div className="border rounded-lg overflow-hidden mt-2">
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-2.5 bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors text-left"
      >
        <span className="text-xs font-medium flex items-center gap-1.5 text-green-700 dark:text-green-400">
          <ShieldCheck className="h-3.5 w-3.5" />
          {isTh ? "ดูสิทธิ์ที่จะได้รับ" : "Preview Permissions"}
        </span>
        {expanded ? <ChevronUp className="h-3.5 w-3.5 text-green-600" /> : <ChevronDown className="h-3.5 w-3.5 text-green-600" />}
      </button>
      {expanded && (
        <div className="p-3 space-y-2 bg-background">
          {/* Role summary */}
          <div className="flex items-center gap-2 text-xs">
            <Badge variant="outline" className="text-[10px]">
              {isTh ? `ระดับ: ${roleDef.tier}` : `Tier: ${roleDef.tier}`}
            </Badge>
            <Badge variant="outline" className="text-[10px]">
              {roleDef.legalBasis}
            </Badge>
          </div>
          {/* Description */}
          <p className="text-[11px] text-muted-foreground">{isTh ? roleDef.descriptionTh : roleDef.descriptionEn}</p>
          {/* DB Permissions */}
          {isLoading ? (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Loader2 className="h-3 w-3 animate-spin" />
              {isTh ? "กำลังโหลดสิทธิ์..." : "Loading permissions..."}
            </div>
          ) : perms && perms.length > 0 ? (
            <div className="space-y-1.5">
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                {isTh ? `สิทธิ์ในระบบ (${perms.length} รายการ)` : `System Permissions (${perms.length})`}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 max-h-[200px] overflow-y-auto">
                {perms.map((p: any) => (
                  <div key={p.id || p.permissionCode} className="flex items-center gap-1.5 text-[11px] text-foreground py-0.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-green-500 shrink-0" />
                    <span className="truncate" title={p.permissionCode}>{getPermLabel(p)}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-[10px] text-muted-foreground italic">
              {isTh ? "สิทธิ์จะถูกกำหนดตามบทบาทที่เลือก" : "Permissions will be assigned based on the selected role"}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// Bulk Import Content Component
// ═══════════════════════════════════════════════════════════════
type BulkUser = {
  name: string;
  email?: string;
  phone?: string;
  citizenId?: string;
  role: string;
  department?: string;
  position?: string;
  province?: string;
  division?: string;
  regionalOffice?: string;
  isCentralOfficer?: boolean;
};

function BulkImportContent({ isTh, onImport, isPending }: { isTh: boolean; onImport: (users: BulkUser[]) => void; isPending: boolean }) {
  const [parsedUsers, setParsedUsers] = useState<BulkUser[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [fileName, setFileName] = useState("");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      parseCSV(text);
    };
    reader.readAsText(file);
  };

  const parseCSV = (text: string) => {
    const lines = text.split("\n").map(l => l.trim()).filter(Boolean);
    if (lines.length < 2) {
      setErrors([isTh ? "ไฟล์ต้องมีอย่างน้อย 1 แถวข้อมูล (ไม่รวมหัวตาราง)" : "File must have at least 1 data row (excluding header)"]);
      return;
    }

    const header = lines[0].split(",").map(h => h.trim().toLowerCase().replace(/"/g, ""));
    const nameIdx = header.indexOf("name");
    if (nameIdx === -1) {
      setErrors([isTh ? "ไม่พบคอลัมน์ 'name' ในหัวตาราง" : "Column 'name' not found in header"]);
      return;
    }

    const users: BulkUser[] = [];
    const errs: string[] = [];

    for (let i = 1; i < lines.length; i++) {
      // Simple CSV parsing (handles basic quoted fields)
      const values = lines[i].match(/(".*?"|[^",]+)(?=\s*,|\s*$)/g)?.map(v => v.replace(/^"|"$/g, "").trim()) || [];
      const get = (col: string) => {
        const idx = header.indexOf(col);
        return idx >= 0 && idx < values.length ? values[idx] : undefined;
      };

      const name = get("name");
      if (!name) {
        errs.push(`${isTh ? "แถว" : "Row"} ${i + 1}: ${isTh ? "ไม่มีชื่อ" : "Missing name"}`);
        continue;
      }

      const role = get("role") || "citizen";
      // Validate role exists
      if (!ROLE_CATALOG[role] && !ALL_ROLE_IDS.includes(role)) {
        errs.push(`${isTh ? "แถว" : "Row"} ${i + 1}: ${isTh ? `บทบาท '${role}' ไม่ถูกต้อง` : `Invalid role '${role}'`}`);
        continue;
      }

      users.push({
        name,
        email: get("email") || undefined,
        phone: get("phone") || undefined,
        citizenId: get("citizenid") || get("citizen_id") || undefined,
        role,
        department: get("department") || undefined,
        position: get("position") || undefined,
        province: get("province") || undefined,
        division: get("division") || undefined,
        regionalOffice: get("regionaloffice") || get("regional_office") || undefined,
        isCentralOfficer: get("iscentralofficer") === "true" || get("is_central_officer") === "true",
      });
    }

    setParsedUsers(users);
    setErrors(errs);
  };

  const downloadTemplate = () => {
    const headers = "name,email,phone,citizenId,role,department,position,province,division,regionalOffice,isCentralOfficer";
    const example = "สมชาย ใจดี,somchai@example.com,0812345678,1234567890123,RFD-REG-FOREST-INSPECTOR,สจป.ที่ 1 (เชียงใหม่),นักวิชาการป่าไม้,เชียงใหม่,,REG-01,false";
    const blob = new Blob([headers + "\n" + example], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "user_import_template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* Download Template */}
      <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
        <div>
          <p className="text-sm font-medium text-blue-700 dark:text-blue-400">
            {isTh ? "ดาวน์โหลดเทมเพลต CSV" : "Download CSV Template"}
          </p>
          <p className="text-xs text-blue-600 dark:text-blue-500">
            {isTh ? "ใช้เทมเพลตนี้เพื่อกรอกข้อมูลผู้ใช้" : "Use this template to fill in user data"}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={downloadTemplate} className="border-blue-300 text-blue-700 hover:bg-blue-100">
          <Download className="h-4 w-4 mr-1" />
          {isTh ? "ดาวน์โหลด" : "Download"}
        </Button>
      </div>

      {/* File Upload */}
      <div className="space-y-2">
        <label className="text-sm font-medium">{isTh ? "เลือกไฟล์ CSV" : "Select CSV File"}</label>
        <Input type="file" accept=".csv" onChange={handleFileChange} />
        {fileName && (
          <p className="text-xs text-muted-foreground">{isTh ? "ไฟล์:" : "File:"} {fileName}</p>
        )}
      </div>

      {/* Errors */}
      {errors.length > 0 && (
        <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800 space-y-1">
          <p className="text-sm font-medium text-red-700 dark:text-red-400 flex items-center gap-1">
            <AlertTriangle className="h-4 w-4" />
            {isTh ? `พบข้อผิดพลาด ${errors.length} รายการ` : `Found ${errors.length} errors`}
          </p>
          <div className="max-h-[100px] overflow-y-auto space-y-0.5">
            {errors.map((err, i) => (
              <p key={i} className="text-xs text-red-600 dark:text-red-400">{err}</p>
            ))}
          </div>
        </div>
      )}

      {/* Preview */}
      {parsedUsers.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium flex items-center gap-1.5">
            <Users className="h-4 w-4 text-green-600" />
            {isTh ? `พร้อมนำเข้า ${parsedUsers.length} รายการ` : `Ready to import ${parsedUsers.length} users`}
          </p>
          <div className="overflow-x-auto max-h-[200px] border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs">#</TableHead>
                  <TableHead className="text-xs">{isTh ? "ชื่อ" : "Name"}</TableHead>
                  <TableHead className="text-xs">Email</TableHead>
                  <TableHead className="text-xs">{isTh ? "บทบาท" : "Role"}</TableHead>
                  <TableHead className="text-xs">{isTh ? "จังหวัด" : "Province"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {parsedUsers.slice(0, 10).map((u, i) => (
                  <TableRow key={i}>
                    <TableCell className="text-xs">{i + 1}</TableCell>
                    <TableCell className="text-xs font-medium">{u.name}</TableCell>
                    <TableCell className="text-xs">{u.email || "-"}</TableCell>
                    <TableCell className="text-xs">
                      <Badge variant="outline" className="text-[10px]">
                        {getRoleLabel(u.role, isTh ? "th" : "en")}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs">{u.province || "-"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {parsedUsers.length > 10 && (
              <p className="text-xs text-center text-muted-foreground py-2">
                {isTh ? `...และอีก ${parsedUsers.length - 10} รายการ` : `...and ${parsedUsers.length - 10} more`}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Import Button */}
      <DialogFooter>
        <Button
          onClick={() => onImport(parsedUsers)}
          disabled={parsedUsers.length === 0 || isPending}
          className="bg-green-600 hover:bg-green-700 text-white"
        >
          {isPending ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Download className="h-4 w-4 mr-1" />}
          {isTh ? `นำเข้า ${parsedUsers.length} รายการ` : `Import ${parsedUsers.length} Users`}
        </Button>
      </DialogFooter>
    </div>
  );
}
