import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Loader2, Search, Shield, MapPin, Building2, Users, Globe, UserCheck, Filter } from "lucide-react";
import { useState, useMemo } from "react";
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
  { value: "user", labelTh: "ประชาชน", labelEn: "Citizen", color: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300" },
  { value: "officer", labelTh: "เจ้าหน้าที่", labelEn: "Officer", color: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300" },
  { value: "governor", labelTh: "ผู้ว่าราชการ", labelEn: "Governor", color: "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300" },
  { value: "committee", labelTh: "คณะกรรมการ", labelEn: "Committee", color: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300" },
  { value: "admin", labelTh: "ผู้ดูแลระบบ", labelEn: "Admin", color: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300" },
];

export default function PermissionManagement() {
  const { language } = useI18n();
  const isTh = language === "th";
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [provinceFilter, setProvinceFilter] = useState("all");
  const [editDialog, setEditDialog] = useState<any>(null);

  const { data: users, isLoading, refetch } = trpc.admin.users.useQuery();

  const updateRole = trpc.admin.updateRole.useMutation({
    onSuccess: () => { toast.success(isTh ? "อัปเดตบทบาทสำเร็จ" : "Role updated"); refetch(); },
    onError: (e) => toast.error(e.message),
  });

  const updateCentral = trpc.admin.updateCentralOfficer.useMutation({
    onSuccess: () => { toast.success(isTh ? "อัปเดตสิทธิ์ส่วนกลางสำเร็จ" : "Central officer updated"); refetch(); },
    onError: (e) => toast.error(e.message),
  });

  const updateProvince = trpc.admin.updateProvince.useMutation({
    onSuccess: () => { toast.success(isTh ? "อัปเดตจังหวัดสำเร็จ" : "Province updated"); refetch(); },
    onError: (e) => toast.error(e.message),
  });

  const updateStatus = trpc.admin.updateStatus.useMutation({
    onSuccess: () => { toast.success(isTh ? "อัปเดตสถานะสำเร็จ" : "Status updated"); refetch(); },
    onError: (e) => toast.error(e.message),
  });

  const filteredUsers = useMemo(() => {
    if (!users) return [];
    return users.filter((u: any) => {
      if (search && !u.name?.toLowerCase().includes(search.toLowerCase()) && !u.email?.toLowerCase().includes(search.toLowerCase())) return false;
      if (roleFilter !== "all" && u.role !== roleFilter) return false;
      if (provinceFilter !== "all" && u.province !== provinceFilter) return false;
      return true;
    });
  }, [users, search, roleFilter, provinceFilter]);

  const stats = useMemo(() => {
    if (!users) return { total: 0, officers: 0, central: 0, provinces: 0 };
    const officerRoles = ["officer", "governor", "committee", "admin"];
    const officers = users.filter((u: any) => officerRoles.includes(u.role));
    const central = users.filter((u: any) => u.isCentralOfficer);
    const uniqueProvinces = new Set(users.filter((u: any) => u.province).map((u: any) => u.province));
    return { total: users.length, officers: officers.length, central: central.length, provinces: uniqueProvinces.size };
  }, [users]);

  const getRoleOption = (role: string) => ROLE_OPTIONS.find(r => r.value === role) || ROLE_OPTIONS[0];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Shield className="h-6 w-6 text-green-600" />
          {isTh ? "การกำหนดสิทธิ์" : "Permission Management"}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {isTh ? "จัดการบทบาท จังหวัด และสิทธิ์เจ้าหน้าที่ส่วนกลาง" : "Manage roles, provinces, and central officer permissions"}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
              <Users className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.total}</p>
              <p className="text-xs text-muted-foreground">{isTh ? "ผู้ใช้ทั้งหมด" : "Total Users"}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <Shield className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.officers}</p>
              <p className="text-xs text-muted-foreground">{isTh ? "เจ้าหน้าที่" : "Officers"}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
              <Globe className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.central}</p>
              <p className="text-xs text-muted-foreground">{isTh ? "ส่วนกลาง" : "Central"}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
              <MapPin className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.provinces}</p>
              <p className="text-xs text-muted-foreground">{isTh ? "จังหวัดที่มีผู้ใช้" : "Active Provinces"}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Filter className="h-4 w-4" />
            {isTh ? "ตัวกรอง" : "Filters"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={isTh ? "ค้นหาชื่อหรืออีเมล..." : "Search name or email..."}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder={isTh ? "บทบาท" : "Role"} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{isTh ? "ทุกบทบาท" : "All Roles"}</SelectItem>
                {ROLE_OPTIONS.map(r => (
                  <SelectItem key={r.value} value={r.value}>{isTh ? r.labelTh : r.labelEn}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={provinceFilter} onValueChange={setProvinceFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder={isTh ? "จังหวัด" : "Province"} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{isTh ? "ทุกจังหวัด" : "All Provinces"}</SelectItem>
                {PROVINCES.map(p => (
                  <SelectItem key={p} value={p}>{p}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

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
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{isTh ? "ชื่อ" : "Name"}</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>{isTh ? "บทบาท" : "Role"}</TableHead>
                  <TableHead>{isTh ? "จังหวัด" : "Province"}</TableHead>
                  <TableHead className="text-center">{isTh ? "ส่วนกลาง" : "Central"}</TableHead>
                  <TableHead className="text-center">{isTh ? "สถานะ" : "Status"}</TableHead>
                  <TableHead>{isTh ? "จัดการ" : "Actions"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                      {isTh ? "ไม่พบข้อมูล" : "No data found"}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredUsers.map((u: any) => {
                    const roleOpt = getRoleOption(u.role);
                    const isOfficerRole = ["officer", "governor", "committee", "admin"].includes(u.role);
                    return (
                      <TableRow key={u.id}>
                        <TableCell className="font-medium">{u.name || "—"}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{u.email || "—"}</TableCell>
                        <TableCell>
                          <Badge className={`${roleOpt.color} border-0`}>
                            {isTh ? roleOpt.labelTh : roleOpt.labelEn}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm flex items-center gap-1">
                            {u.province ? (
                              <><MapPin className="h-3 w-3 text-muted-foreground" />{u.province}</>
                            ) : (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </span>
                        </TableCell>
                        <TableCell className="text-center">
                          {isOfficerRole && (
                            <Switch
                              checked={u.isCentralOfficer || false}
                              onCheckedChange={(v) => updateCentral.mutate({ userId: u.id, isCentralOfficer: v })}
                              disabled={u.role === "admin"}
                            />
                          )}
                        </TableCell>
                        <TableCell className="text-center">
                          <Switch
                            checked={u.isActive !== false}
                            onCheckedChange={(v) => updateStatus.mutate({ userId: u.id, isActive: v })}
                          />
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 text-xs"
                            onClick={() => setEditDialog({
                              ...u,
                              newRole: u.role,
                              newProvince: u.province || "",
                              newIsCentral: u.isCentralOfficer || false,
                            })}
                          >
                            {isTh ? "แก้ไข" : "Edit"}
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={!!editDialog} onOpenChange={() => setEditDialog(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserCheck className="h-5 w-5 text-green-600" />
              {isTh ? "แก้ไขสิทธิ์ผู้ใช้" : "Edit User Permissions"}
            </DialogTitle>
            <DialogDescription>
              {editDialog?.name || editDialog?.email || "—"}
            </DialogDescription>
          </DialogHeader>
          {editDialog && (
            <div className="space-y-5 py-2">
              {/* Role */}
              <div>
                <label className="text-sm font-medium mb-2 block flex items-center gap-1.5">
                  <Shield className="h-4 w-4 text-muted-foreground" />
                  {isTh ? "บทบาท" : "Role"}
                </label>
                <Select
                  value={editDialog.newRole}
                  onValueChange={(v) => setEditDialog({ ...editDialog, newRole: v })}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {ROLE_OPTIONS.map(r => (
                      <SelectItem key={r.value} value={r.value}>
                        {isTh ? r.labelTh : r.labelEn}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Province */}
              <div>
                <label className="text-sm font-medium mb-2 block flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  {isTh ? "จังหวัดประจำ" : "Assigned Province"}
                </label>
                <Select
                  value={editDialog.newProvince || "none"}
                  onValueChange={(v) => setEditDialog({ ...editDialog, newProvince: v === "none" ? "" : v })}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">{isTh ? "ไม่ระบุ" : "Not assigned"}</SelectItem>
                    {PROVINCES.map(p => (
                      <SelectItem key={p} value={p}>{p}</SelectItem>
                    ))}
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
                      {isTh
                        ? "สามารถเข้าถึงข้อมูลทุกจังหวัดได้"
                        : "Can access data from all provinces"}
                    </p>
                  </div>
                  <Switch
                    checked={editDialog.newIsCentral}
                    onCheckedChange={(v) => setEditDialog({ ...editDialog, newIsCentral: v })}
                  />
                </div>
              )}

              {/* Info box */}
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
              disabled={updateRole.isPending || updateProvince.isPending || updateCentral.isPending}
              onClick={async () => {
                if (!editDialog) return;
                const promises: Promise<any>[] = [];
                if (editDialog.newRole !== editDialog.role) {
                  promises.push(updateRole.mutateAsync({ userId: editDialog.id, role: editDialog.newRole }));
                }
                if (editDialog.newProvince !== (editDialog.province || "")) {
                  promises.push(updateProvince.mutateAsync({ userId: editDialog.id, province: editDialog.newProvince || null }));
                }
                if (editDialog.newIsCentral !== (editDialog.isCentralOfficer || false)) {
                  promises.push(updateCentral.mutateAsync({ userId: editDialog.id, isCentralOfficer: editDialog.newIsCentral }));
                }
                if (promises.length === 0) {
                  setEditDialog(null);
                  return;
                }
                try {
                  await Promise.all(promises);
                  toast.success(isTh ? "บันทึกสิทธิ์สำเร็จ" : "Permissions saved");
                  setEditDialog(null);
                  refetch();
                } catch {
                  // individual mutation error handlers will show toast
                }
              }}
            >
              {(updateRole.isPending || updateProvince.isPending || updateCentral.isPending) && (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              )}
              {isTh ? "บันทึก" : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
