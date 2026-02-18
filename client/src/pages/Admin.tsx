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
import { Loader2, Users, Shield, FileText, Settings, Search, UserCheck, UserX } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function Admin() {
  const { t, language } = useI18n();
  const [search, setSearch] = useState("");

  const { data: users, isLoading: usersLoading, refetch: refetchUsers } = trpc.admin.users.useQuery();
  const { data: logs, isLoading: logsLoading } = trpc.admin.auditLogs.useQuery();
  const { data: configs, refetch: refetchConfigs } = trpc.admin.configs.useQuery();

  const updateRole = trpc.admin.updateRole.useMutation({
    onSuccess: () => { toast.success(language === "th" ? "อัปเดตสำเร็จ" : "Updated successfully"); refetchUsers(); },
    onError: (e) => toast.error(e.message),
  });

  const updateStatus = trpc.admin.updateStatus.useMutation({
    onSuccess: () => { toast.success(language === "th" ? "อัปเดตสำเร็จ" : "Updated successfully"); refetchUsers(); },
    onError: (e) => toast.error(e.message),
  });

  const filteredUsers = users?.filter((u: any) =>
    !search || u.name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const roleColors: Record<string, string> = {
    admin: "bg-red-100 text-red-700",
    officer: "bg-blue-100 text-blue-700",
    governor: "bg-purple-100 text-purple-700",
    committee: "bg-indigo-100 text-indigo-700",
    user: "bg-gray-100 text-gray-700",
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{t("admin.title")}</h1>
        <p className="text-sm text-gray-500 mt-1">
          {language === "th" ? "จัดการผู้ใช้ สิทธิ์ และการตั้งค่าระบบ" : "Manage users, permissions, and system settings"}
        </p>
      </div>

      <Tabs defaultValue="users" className="space-y-4">
        <TabsList className="bg-green-50 border border-green-200">
          <TabsTrigger value="users" className="data-[state=active]:bg-green-600 data-[state=active]:text-white">
            <Users className="h-4 w-4 mr-2" /> {t("admin.users")}
          </TabsTrigger>
          <TabsTrigger value="logs" className="data-[state=active]:bg-green-600 data-[state=active]:text-white">
            <FileText className="h-4 w-4 mr-2" /> {t("admin.auditLog")}
          </TabsTrigger>
          <TabsTrigger value="settings" className="data-[state=active]:bg-green-600 data-[state=active]:text-white">
            <Settings className="h-4 w-4 mr-2" /> {t("admin.systemConfig")}
          </TabsTrigger>
        </TabsList>

        {/* Users Tab */}
        <TabsContent value="users">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{t("admin.users")}</CardTitle>
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input placeholder={t("common.search")} value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 h-9" />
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
                        <TableHead>{t("form.fullName")}</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>{t("admin.role")}</TableHead>
                        <TableHead>{t("common.status")}</TableHead>
                        <TableHead>{language === "th" ? "เข้าสู่ระบบล่าสุด" : "Last Login"}</TableHead>
                        <TableHead>{t("admin.actions")}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredUsers?.map((u: any) => (
                        <TableRow key={u.id}>
                          <TableCell className="font-medium">{u.name || "-"}</TableCell>
                          <TableCell className="text-sm text-gray-500">{u.email || "-"}</TableCell>
                          <TableCell>
                            <Select value={u.role} onValueChange={(v) => updateRole.mutate({ userId: u.id, role: v })}>
                              <SelectTrigger className="h-8 w-32">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="user">{language === "th" ? "ประชาชน" : "Citizen"}</SelectItem>
                                <SelectItem value="officer">{language === "th" ? "เจ้าหน้าที่" : "Officer"}</SelectItem>
                                <SelectItem value="governor">{language === "th" ? "ผู้ว่าฯ" : "Governor"}</SelectItem>
                                <SelectItem value="committee">{language === "th" ? "คณะกรรมการ" : "Committee"}</SelectItem>
                                <SelectItem value="admin">{language === "th" ? "ผู้ดูแลระบบ" : "Admin"}</SelectItem>
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell>
                            <Switch
                              checked={u.isActive !== false}
                              onCheckedChange={(v) => updateStatus.mutate({ userId: u.id, isActive: v })}
                            />
                          </TableCell>
                          <TableCell className="text-xs text-gray-400">
                            {u.lastSignedIn ? new Date(u.lastSignedIn).toLocaleString(language === "th" ? "th-TH" : "en-US") : "-"}
                          </TableCell>
                          <TableCell>
                            <Badge className={roleColors[u.role] || roleColors.user}>{u.role}</Badge>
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

        {/* Audit Logs Tab */}
        <TabsContent value="logs">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t("admin.auditLog")}</CardTitle>
            </CardHeader>
            <CardContent>
              {logsLoading ? (
                <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-green-600" /></div>
              ) : !logs?.length ? (
                <p className="text-center text-gray-400 py-10">{t("common.noData")}</p>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{language === "th" ? "เวลา" : "Time"}</TableHead>
                        <TableHead>{language === "th" ? "ผู้ดำเนินการ" : "User"}</TableHead>
                        <TableHead>{language === "th" ? "การกระทำ" : "Action"}</TableHead>
                        <TableHead>{language === "th" ? "ทรัพยากร" : "Resource"}</TableHead>
                        <TableHead>{language === "th" ? "รายละเอียด" : "Details"}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {logs.map((log: any) => (
                        <TableRow key={log.id}>
                          <TableCell className="text-xs text-gray-500 whitespace-nowrap">
                            {new Date(log.createdAt).toLocaleString(language === "th" ? "th-TH" : "en-US")}
                          </TableCell>
                          <TableCell className="text-sm">{log.userName || "-"}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-xs">{log.action}</Badge>
                          </TableCell>
                          <TableCell className="text-sm">{log.resource} {log.resourceId ? `#${log.resourceId}` : ""}</TableCell>
                          <TableCell className="text-xs text-gray-500 max-w-[200px] truncate">
                            {log.details ? JSON.stringify(log.details) : "-"}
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

        {/* Settings Tab */}
        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t("admin.systemConfig")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { key: "sla_days", label: language === "th" ? "จำนวนวัน SLA" : "SLA Days", value: "90" },
                  { key: "max_file_size_mb", label: language === "th" ? "ขนาดไฟล์สูงสุด (MB)" : "Max File Size (MB)", value: "10" },
                  { key: "notification_email", label: language === "th" ? "อีเมลแจ้งเตือน" : "Notification Email", value: "admin@forest.go.th" },
                  { key: "maintenance_mode", label: language === "th" ? "โหมดบำรุงรักษา" : "Maintenance Mode", value: "false" },
                ].map((config) => (
                  <div key={config.key} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-sm">{config.label}</p>
                      <p className="text-xs text-gray-400">{config.key}</p>
                    </div>
                    <Input className="w-48 h-9 text-sm" defaultValue={config.value}
                      onBlur={(e) => {
                        toast.info(language === "th" ? "ฟีเจอร์กำลังพัฒนา" : "Feature coming soon");
                      }}
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
