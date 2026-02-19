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
import {
  Loader2, Users, Shield, Settings, Search, UserCheck, Globe,
  MapPin, Filter, X, ChevronDown, ChevronUp, Pencil, Ban, CheckCircle2,
  Download, Building2, Activity, Clock, Trash2, AlertTriangle, UserPlus,
} from "lucide-react";
import { useState, useMemo, useCallback } from "react";
import { toast } from "sonner";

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

const ROLE_OPTIONS = [
  { value: "citizen", labelTh: "ประชาชน", labelEn: "Citizen", color: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300", icon: Users },
  { value: "officer", labelTh: "เจ้าหน้าที่", labelEn: "Officer", color: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300", icon: Shield },
  { value: "governor", labelTh: "ผู้ว่าราชการ", labelEn: "Governor", color: "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300", icon: Building2 },
  { value: "committee", labelTh: "คณะกรรมการ", labelEn: "Committee", color: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300", icon: Users },
  { value: "admin", labelTh: "ผู้ดูแลระบบ", labelEn: "Admin", color: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300", icon: Shield },
];

export default function Admin() {
  const { t, language } = useI18n();
  const isTh = language === "th";
  const [activeTab, setActiveTab] = useState("users");

  // ─── User Management State ───
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [provinceFilter, setProvinceFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [editDialog, setEditDialog] = useState<any>(null);
  const [deleteDialog, setDeleteDialog] = useState<any>(null);
  const [sortField, setSortField] = useState<string>("name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  // ─── Data ───
  const { data: users, isLoading: usersLoading, refetch: refetchUsers } = trpc.admin.users.useQuery();
  const { data: logs, isLoading: logsLoading } = trpc.admin.auditLogs.useQuery();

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
  const softDelete = trpc.admin.deleteUser.useMutation({
    onSuccess: () => { toast.success(isTh ? "ปิดใช้งานผู้ใช้สำเร็จ" : "User deactivated"); refetchUsers(); setDeleteDialog(null); },
    onError: (e: any) => toast.error(e.message),
  });
  const hardDelete = trpc.admin.hardDeleteUser.useMutation({
    onSuccess: () => { toast.success(isTh ? "ลบผู้ใช้สำเร็จ" : "User deleted permanently"); refetchUsers(); setDeleteDialog(null); },
    onError: (e: any) => toast.error(e.message),
  });

  // ─── Computed ───
  const activeFilterCount = [roleFilter, provinceFilter, statusFilter].filter(f => f !== "all").length;

  const clearFilters = useCallback(() => {
    setRoleFilter("all");
    setProvinceFilter("all");
    setStatusFilter("all");
    setSearch("");
  }, []);

  const filteredUsers = useMemo(() => {
    if (!users) return [];
    let result = users.filter((u: any) => {
      if (search) {
        const s = search.toLowerCase();
        if (!u.name?.toLowerCase().includes(s) && !u.email?.toLowerCase().includes(s) && !u.phone?.includes(s)) return false;
      }
      if (roleFilter !== "all" && u.role !== roleFilter) return false;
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
  }, [users, search, roleFilter, provinceFilter, statusFilter, sortField, sortDir]);

  const stats = useMemo(() => {
    if (!users) return { total: 0, active: 0, officers: 0, central: 0, provinces: 0, admins: 0 };
    const officerRoles = ["officer", "governor", "committee", "admin"];
    return {
      total: users.length,
      active: users.filter((u: any) => u.isActive !== false).length,
      officers: users.filter((u: any) => officerRoles.includes(u.role)).length,
      central: users.filter((u: any) => u.isCentralOfficer).length,
      provinces: new Set(users.filter((u: any) => u.province).map((u: any) => u.province)).size,
      admins: users.filter((u: any) => u.role === "admin").length,
    };
  }, [users]);

  const getRoleOption = (role: string) => ROLE_OPTIONS.find(r => r.value === role) || ROLE_OPTIONS[0];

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
      ? ["ชื่อ", "อีเมล", "โทรศัพท์", "บทบาท", "จังหวัด", "ส่วนกลาง", "สถานะ", "เข้าสู่ระบบล่าสุด"]
      : ["Name", "Email", "Phone", "Role", "Province", "Central", "Status", "Last Login"];
    const rows = filteredUsers.map((u: any) => [
      u.name || "", u.email || "", u.phone || "",
      isTh ? getRoleOption(u.role).labelTh : getRoleOption(u.role).labelEn,
      u.province || "", u.isCentralOfficer ? (isTh ? "ใช่" : "Yes") : (isTh ? "ไม่" : "No"),
      u.isActive !== false ? (isTh ? "ใช้งาน" : "Active") : (isTh ? "ปิดใช้งาน" : "Inactive"),
      u.lastSignedIn ? new Date(u.lastSignedIn).toLocaleString(isTh ? "th-TH" : "en-US") : "",
    ]);
    const csv = [headers, ...rows].map(r => r.map(c => `"${c}"`).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `users_${new Date().toISOString().slice(0, 10)}.csv`; a.click();
    URL.revokeObjectURL(url);
    toast.success(isTh ? "ส่งออก CSV สำเร็จ" : "CSV exported");
  }, [filteredUsers, language]);

  // ─── Save Edit Handler ───
  const handleSaveEdit = async () => {
    if (!editDialog) return;
    const promises: Promise<any>[] = [];
    // Profile fields
    const profileUpdate: any = {};
    if ((editDialog.newName ?? "") !== (editDialog.name ?? "")) profileUpdate.name = editDialog.newName || "";
    if ((editDialog.newEmail ?? "") !== (editDialog.email ?? "")) profileUpdate.email = editDialog.newEmail || "";
    if ((editDialog.newPhone ?? "") !== (editDialog.phone ?? "")) profileUpdate.phone = editDialog.newPhone || "";
    if ((editDialog.newDepartment ?? "") !== (editDialog.department ?? "")) profileUpdate.department = editDialog.newDepartment || "";
    if ((editDialog.newPosition ?? "") !== (editDialog.position ?? "")) profileUpdate.position = editDialog.newPosition || "";
    if (Object.keys(profileUpdate).length > 0) {
      promises.push(updateProfile.mutateAsync({ userId: editDialog.id, ...profileUpdate }));
    }
    // Role
    if (editDialog.newRole !== editDialog.role) {
      promises.push(updateRole.mutateAsync({ userId: editDialog.id, role: editDialog.newRole }));
    }
    // Province
    if (editDialog.newProvince !== (editDialog.province || "")) {
      promises.push(updateProvince.mutateAsync({ userId: editDialog.id, province: editDialog.newProvince || null }));
    }
    // Central
    if (editDialog.newIsCentral !== (editDialog.isCentralOfficer || false)) {
      promises.push(updateCentral.mutateAsync({ userId: editDialog.id, isCentralOfficer: editDialog.newIsCentral }));
    }
    // Status
    if (editDialog.newIsActive !== (editDialog.isActive !== false)) {
      promises.push(updateStatus.mutateAsync({ userId: editDialog.id, isActive: editDialog.newIsActive }));
    }
    if (promises.length === 0) { setEditDialog(null); return; }
    try {
      await Promise.all(promises);
      toast.success(isTh ? "บันทึกข้อมูลสำเร็จ" : "Changes saved");
      setEditDialog(null);
      refetchUsers();
    } catch { /* individual mutation error handlers show toast */ }
  };

  const isSaving = updateRole.isPending || updateProvince.isPending || updateCentral.isPending || updateStatus.isPending || updateProfile.isPending;

  return (
    <div className="space-y-6">
      {/* ─── Header ─── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {isTh ? "การจัดการระบบ" : "System Administration"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isTh ? "จัดการผู้ใช้ สิทธิ์ บทบาท และการตั้งค่าระบบ" : "Manage users, permissions, roles, and system settings"}
          </p>
        </div>
      </div>

      {/* ─── Stats Cards ─── */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { icon: Users, label: isTh ? "ผู้ใช้ทั้งหมด" : "Total Users", value: stats.total, color: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-950/30" },
          { icon: CheckCircle2, label: isTh ? "ใช้งานอยู่" : "Active", value: stats.active, color: "text-green-600", bg: "bg-green-50 dark:bg-green-950/30" },
          { icon: Shield, label: isTh ? "เจ้าหน้าที่" : "Officers", value: stats.officers, color: "text-purple-600", bg: "bg-purple-50 dark:bg-purple-950/30" },
          { icon: Globe, label: isTh ? "ส่วนกลาง" : "Central", value: stats.central, color: "text-indigo-600", bg: "bg-indigo-50 dark:bg-indigo-950/30" },
          { icon: MapPin, label: isTh ? "จังหวัดที่มีผู้ใช้" : "Provinces", value: stats.provinces, color: "text-amber-600", bg: "bg-amber-50 dark:bg-amber-950/30" },
          { icon: Shield, label: isTh ? "ผู้ดูแลระบบ" : "Admins", value: stats.admins, color: "text-red-600", bg: "bg-red-50 dark:bg-red-950/30" },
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
        <TabsList className="grid w-full grid-cols-3 lg:w-auto lg:inline-grid">
          <TabsTrigger value="users" className="gap-1.5">
            <Users className="h-4 w-4" />
            <span className="hidden sm:inline">{isTh ? "จัดการผู้ใช้" : "User Management"}</span>
          </TabsTrigger>
          <TabsTrigger value="logs" className="gap-1.5">
            <Activity className="h-4 w-4" />
            <span className="hidden sm:inline">{isTh ? "บันทึกการใช้งาน" : "Audit Log"}</span>
          </TabsTrigger>
          <TabsTrigger value="settings" className="gap-1.5">
            <Settings className="h-4 w-4" />
            <span className="hidden sm:inline">{isTh ? "ตั้งค่าระบบ" : "Settings"}</span>
          </TabsTrigger>
        </TabsList>

        {/* ═══ Users Tab ═══ */}
        <TabsContent value="users" className="space-y-4 mt-4">
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={isTh ? "ค้นหาชื่อ อีเมล หรือเบอร์โทร..." : "Search name, email, or phone..."}
                value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10"
              />
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)}
                className={activeFilterCount > 0 ? "border-green-500 text-green-700 bg-green-50" : ""}>
                <Filter className="h-4 w-4 mr-1.5" />
                {isTh ? "ตัวกรอง" : "Filters"}
                {activeFilterCount > 0 && (
                  <Badge className="ml-1.5 h-5 w-5 p-0 flex items-center justify-center bg-green-600 text-white text-[10px]">
                    {activeFilterCount}
                  </Badge>
                )}
              </Button>
              <Button variant="outline" size="sm" onClick={handleExportUsers}>
                <Download className="h-4 w-4 mr-1.5" />
                {isTh ? "ส่งออก" : "Export"}
              </Button>
            </div>
          </div>

          {/* Filters */}
          {showFilters && (
            <Card className="border-green-200 bg-green-50/30 dark:bg-green-950/10">
              <CardContent className="p-4">
                <div className="flex flex-wrap items-end gap-3">
                  <div className="flex-1 min-w-[160px]">
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">{isTh ? "บทบาท" : "Role"}</label>
                    <Select value={roleFilter} onValueChange={setRoleFilter}>
                      <SelectTrigger className="h-9 bg-background"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">{isTh ? "ทุกบทบาท" : "All Roles"}</SelectItem>
                        {ROLE_OPTIONS.map(r => <SelectItem key={r.value} value={r.value}>{isTh ? r.labelTh : r.labelEn}</SelectItem>)}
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
                  <div className="flex-1 min-w-[140px]">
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
                <CardTitle className="text-base">
                  {isTh ? "รายชื่อผู้ใช้" : "Users"} ({filteredUsers.length})
                </CardTitle>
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
                        <TableHead>{isTh ? "โทรศัพท์" : "Phone"}</TableHead>
                        <TableHead className="cursor-pointer select-none" onClick={() => toggleSort("role")}>
                          <span className="flex items-center gap-1">{isTh ? "บทบาท" : "Role"} <SortIcon field="role" /></span>
                        </TableHead>
                        <TableHead>{isTh ? "จังหวัด" : "Province"}</TableHead>
                        <TableHead className="text-center">{isTh ? "ส่วนกลาง" : "Central"}</TableHead>
                        <TableHead className="text-center">{isTh ? "สถานะ" : "Status"}</TableHead>
                        <TableHead className="cursor-pointer select-none" onClick={() => toggleSort("lastSignedIn")}>
                          <span className="flex items-center gap-1">{isTh ? "เข้าสู่ระบบล่าสุด" : "Last Login"} <SortIcon field="lastSignedIn" /></span>
                        </TableHead>
                        <TableHead className="text-center">{isTh ? "จัดการ" : "Actions"}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredUsers.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={9} className="text-center py-10 text-muted-foreground">
                            {isTh ? "ไม่พบข้อมูลผู้ใช้" : "No users found"}
                          </TableCell>
                        </TableRow>
                      ) : filteredUsers.map((u: any) => {
                        const roleOpt = getRoleOption(u.role);
                        const isOfficerRole = ["officer", "governor", "committee", "admin"].includes(u.role);
                        return (
                          <TableRow key={u.id} className={u.isActive === false ? "opacity-50" : ""}>
                            <TableCell className="font-medium whitespace-nowrap">{u.name || "—"}</TableCell>
                            <TableCell className="text-sm text-muted-foreground">{u.email || "—"}</TableCell>
                            <TableCell className="text-sm text-muted-foreground">{u.phone || "—"}</TableCell>
                            <TableCell>
                              <Badge className={`${roleOpt.color} border-0 text-xs`}>
                                {isTh ? roleOpt.labelTh : roleOpt.labelEn}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {u.province ? (
                                <span className="text-sm flex items-center gap-1">
                                  <MapPin className="h-3 w-3 text-muted-foreground shrink-0" />
                                  <span className="truncate max-w-[100px]">{u.province}</span>
                                </span>
                              ) : <span className="text-muted-foreground text-sm">—</span>}
                            </TableCell>
                            <TableCell className="text-center">
                              {isOfficerRole ? (
                                u.isCentralOfficer ? (
                                  <Badge className="bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300 border-0 text-[10px]">
                                    <Globe className="h-3 w-3 mr-0.5" /> {isTh ? "ส่วนกลาง" : "Central"}
                                  </Badge>
                                ) : <span className="text-muted-foreground text-xs">—</span>
                              ) : <span className="text-muted-foreground text-xs">—</span>}
                            </TableCell>
                            <TableCell className="text-center">
                              {u.isActive !== false ? (
                                <Badge className="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300 border-0 text-[10px]">
                                  {isTh ? "ใช้งาน" : "Active"}
                                </Badge>
                              ) : (
                                <Badge className="bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300 border-0 text-[10px]">
                                  {isTh ? "ปิดใช้งาน" : "Inactive"}
                                </Badge>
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
                                        onClick={() => {
                                          const newActive = u.isActive === false;
                                          updateStatus.mutate({ userId: u.id, isActive: newActive });
                                        }}>
                                        {u.isActive !== false
                                          ? <Ban className="h-3.5 w-3.5 text-red-500" />
                                          : <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />}
                                      </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                      {u.isActive !== false ? (isTh ? "ปิดใช้งาน" : "Deactivate") : (isTh ? "เปิดใช้งาน" : "Activate")}
                                    </TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Button variant="ghost" size="icon" className="h-7 w-7"
                                        onClick={() => setDeleteDialog(u)}>
                                        <Trash2 className="h-3.5 w-3.5 text-red-500" />
                                      </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>{isTh ? "ลบผู้ใช้" : "Delete User"}</TooltipContent>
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
                          <TableCell>
                            <Badge variant="outline" className="text-xs">{log.action}</Badge>
                          </TableCell>
                          <TableCell className="text-sm">
                            {log.resource}{log.resourceId ? ` #${log.resourceId}` : ""}
                          </TableCell>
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
                  { key: "sla_days", label: isTh ? "จำนวนวัน SLA" : "SLA Days", value: "90", desc: isTh ? "ระยะเวลาสูงสุดในการดำเนินการคำขอ" : "Maximum processing time for applications" },
                  { key: "max_file_size_mb", label: isTh ? "ขนาดไฟล์สูงสุด (MB)" : "Max File Size (MB)", value: "10", desc: isTh ? "ขนาดไฟล์แนบสูงสุดที่อนุญาต" : "Maximum allowed attachment size" },
                  { key: "notification_email", label: isTh ? "อีเมลแจ้งเตือน" : "Notification Email", value: "admin@forest.go.th", desc: isTh ? "อีเมลรับการแจ้งเตือนระบบ" : "Email for system notifications" },
                  { key: "maintenance_mode", label: isTh ? "โหมดบำรุงรักษา" : "Maintenance Mode", value: "false", desc: isTh ? "เปิด/ปิดโหมดบำรุงรักษาระบบ" : "Enable/disable system maintenance mode" },
                ].map((config) => (
                  <div key={config.key} className="flex items-center justify-between p-4 bg-muted/30 rounded-lg border">
                    <div>
                      <p className="font-medium text-sm">{config.label}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{config.desc}</p>
                    </div>
                    <Input className="w-48 h-9 text-sm" defaultValue={config.value}
                      onBlur={() => toast.info(isTh ? "ฟีเจอร์กำลังพัฒนา" : "Feature coming soon")}
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* ─── Edit User Dialog (Enhanced with Profile Fields) ─── */}
      <Dialog open={!!editDialog} onOpenChange={() => setEditDialog(null)}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserCheck className="h-5 w-5 text-green-600" />
              {isTh ? "แก้ไขข้อมูลผู้ใช้" : "Edit User"}
            </DialogTitle>
            <DialogDescription>
              ID: {editDialog?.id} — {editDialog?.openId?.slice(0, 12)}...
            </DialogDescription>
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

              {/* Role */}
              <div>
                <label className="text-sm font-medium mb-2 flex items-center gap-1.5">
                  <Shield className="h-4 w-4 text-muted-foreground" />
                  {isTh ? "บทบาท" : "Role"}
                </label>
                <Select value={editDialog.newRole} onValueChange={(v) => setEditDialog({ ...editDialog, newRole: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {ROLE_OPTIONS.map(r => (
                      <SelectItem key={r.value} value={r.value}>{isTh ? r.labelTh : r.labelEn}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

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
              {["officer", "governor", "committee"].includes(editDialog.newRole) && (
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
                    {editDialog.newIsActive
                      ? (isTh ? "บัญชีนี้เปิดใช้งานอยู่" : "This account is active")
                      : (isTh ? "บัญชีนี้ถูกปิดใช้งาน" : "This account is deactivated")}
                  </p>
                </div>
                <Switch checked={editDialog.newIsActive} onCheckedChange={(v) => setEditDialog({ ...editDialog, newIsActive: v })} />
              </div>

              {/* Info */}
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
                <p className="text-xs text-blue-700 dark:text-blue-400">
                  {isTh
                    ? "เจ้าหน้าที่ที่ไม่ได้เป็นส่วนกลาง จะเห็นเฉพาะคำขอในจังหวัดที่กำหนดเท่านั้น ส่วน Admin จะเห็นข้อมูลทุกจังหวัดเสมอ"
                    : "Non-central officers can only see applications from their assigned province. Admins always have access to all provinces."}
                </p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialog(null)}>
              {isTh ? "ยกเลิก" : "Cancel"}
            </Button>
            <Button
              className="bg-green-600 hover:bg-green-700 text-white"
              disabled={isSaving}
              onClick={handleSaveEdit}
            >
              {isSaving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {isTh ? "บันทึก" : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ─── Delete User Confirmation Dialog ─── */}
      <Dialog open={!!deleteDialog} onOpenChange={() => setDeleteDialog(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="h-5 w-5" />
              {isTh ? "ลบผู้ใช้" : "Delete User"}
            </DialogTitle>
            <DialogDescription>
              {deleteDialog?.name || deleteDialog?.email || "—"} (ID: {deleteDialog?.id})
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
              <p className="text-sm text-amber-800 dark:text-amber-300 font-medium mb-1">
                {isTh ? "เลือกวิธีการลบ:" : "Choose deletion method:"}
              </p>
              <ul className="text-xs text-amber-700 dark:text-amber-400 space-y-1">
                <li><strong>{isTh ? "ปิดใช้งาน (แนะนำ)" : "Deactivate (Recommended)"}</strong> — {isTh ? "ผู้ใช้จะไม่สามารถเข้าสู่ระบบได้ แต่ข้อมูลยังคงอยู่" : "User cannot login but data is preserved"}</li>
                <li><strong>{isTh ? "ลบถาวร" : "Permanent Delete"}</strong> — {isTh ? "ลบข้อมูลผู้ใช้ออกจากระบบอย่างถาวร (ไม่สามารถกู้คืนได้)" : "Permanently remove user data (cannot be undone)"}</li>
              </ul>
            </div>
            {deleteDialog?.isActive !== false && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
                <p className="text-xs text-red-700 dark:text-red-400">
                  {isTh
                    ? "⚠️ ผู้ใช้นี้ยังเปิดใช้งานอยู่ การลบถาวรจะไม่สามารถกู้คืนได้"
                    : "⚠️ This user is still active. Permanent deletion cannot be undone."}
                </p>
              </div>
            )}
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={() => setDeleteDialog(null)} className="sm:mr-auto">
              {isTh ? "ยกเลิก" : "Cancel"}
            </Button>
            <Button
              variant="outline"
              className="border-amber-500 text-amber-700 hover:bg-amber-50"
              disabled={softDelete.isPending}
              onClick={() => softDelete.mutate({ userId: deleteDialog.id })}
            >
              {softDelete.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              <Ban className="h-4 w-4 mr-1.5" />
              {isTh ? "ปิดใช้งาน" : "Deactivate"}
            </Button>
            <Button
              variant="destructive"
              disabled={hardDelete.isPending}
              onClick={() => hardDelete.mutate({ userId: deleteDialog.id })}
            >
              {hardDelete.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              <Trash2 className="h-4 w-4 mr-1.5" />
              {isTh ? "ลบถาวร" : "Delete Permanently"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
