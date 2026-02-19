import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Shield, ShieldAlert, Activity, Users, AlertTriangle, LogIn, Eye,
  Clock, Search, Filter, RefreshCw, ChevronLeft, ChevronRight,
  Lock, Unlock, UserX, FileWarning, TrendingUp, BarChart3,
} from "lucide-react";
import { getRoleLabel, ROLE_CATALOG } from "@shared/roles";

export default function SecurityAuditDashboard() {
  const { language: lang } = useI18n();
  const isTh = lang === "th";
  const [activeTab, setActiveTab] = useState("overview");
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [page, setPage] = useState(1);
  const pageSize = 30;

  const { data: allLogs, isLoading: logsLoading, refetch } = trpc.admin.auditLogs.useQuery();
  const { data: users } = trpc.admin.users.useQuery();
  const { data: roleRequests } = trpc.admin.roleChangeRequests.useQuery({});

  // Security analytics
  const analytics = useMemo(() => {
    if (!allLogs || !users) return null;
    const now = Date.now();
    const last24h = allLogs.filter((l: any) => new Date(l.createdAt).getTime() > now - 86400000);
    const last7d = allLogs.filter((l: any) => new Date(l.createdAt).getTime() > now - 7 * 86400000);

    // Login attempts
    const loginAttempts = allLogs.filter((l: any) => l.action === "login" || l.action === "logout");
    const failedLogins = allLogs.filter((l: any) => l.action === "login_failed");

    // Permission changes
    const permChanges = allLogs.filter((l: any) =>
      l.action.includes("permission") || l.action.includes("role_change") || l.action.includes("update_role")
    );

    // Suspicious: multiple failed logins from same user, or role changes
    const suspiciousActivities: any[] = [];

    // Users with multiple role changes
    const roleChangeUsers = new Map<number, number>();
    permChanges.forEach((l: any) => {
      const uid = l.userId || 0;
      roleChangeUsers.set(uid, (roleChangeUsers.get(uid) || 0) + 1);
    });
    roleChangeUsers.forEach((count, uid) => {
      if (count >= 3) {
        const user = users.find((u: any) => u.id === uid);
        suspiciousActivities.push({
          type: "multiple_role_changes",
          severity: "warning",
          user: user?.name || `User #${uid}`,
          count,
          message: isTh ? `เปลี่ยนสิทธิ์ ${count} ครั้ง` : `${count} role changes`,
        });
      }
    });

    // Inactive users (no login in 30 days)
    const inactiveUsers = users.filter((u: any) => {
      if (!u.lastSignedIn) return true;
      return new Date(u.lastSignedIn).getTime() < now - 30 * 86400000;
    });

    // Action breakdown for chart
    const actionBreakdown = new Map<string, number>();
    last7d.forEach((l: any) => {
      actionBreakdown.set(l.action, (actionBreakdown.get(l.action) || 0) + 1);
    });

    // Daily activity for last 7 days
    const dailyActivity: { date: string; count: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now - i * 86400000);
      const dateStr = d.toLocaleDateString(isTh ? "th-TH" : "en-US", { month: "short", day: "numeric" });
      const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
      const dayEnd = dayStart + 86400000;
      const count = allLogs.filter((l: any) => {
        const t = new Date(l.createdAt).getTime();
        return t >= dayStart && t < dayEnd;
      }).length;
      dailyActivity.push({ date: dateStr, count });
    }

    return {
      totalLogs: allLogs.length,
      last24h: last24h.length,
      last7d: last7d.length,
      loginAttempts: loginAttempts.length,
      failedLogins: failedLogins.length,
      permChanges: permChanges.length,
      suspiciousActivities,
      inactiveUsers: inactiveUsers.length,
      totalUsers: users.length,
      actionBreakdown: Array.from(actionBreakdown.entries()).sort((a, b) => b[1] - a[1]).slice(0, 10),
      dailyActivity,
      pendingRoleRequests: (roleRequests || []).filter((r: any) => r.status === "pending").length,
    };
  }, [allLogs, users, roleRequests, isTh]);

  // Filtered logs for the log viewer
  const filteredLogs = useMemo(() => {
    if (!allLogs) return [];
    let result = [...allLogs];
    if (search) {
      const s = search.toLowerCase();
      result = result.filter((l: any) =>
        l.userName?.toLowerCase().includes(s) || l.action?.toLowerCase().includes(s) ||
        l.resource?.toLowerCase().includes(s) || l.resourceId?.toLowerCase().includes(s)
      );
    }
    if (actionFilter !== "all") {
      result = result.filter((l: any) => l.action === actionFilter);
    }
    return result;
  }, [allLogs, search, actionFilter]);

  const pagedLogs = filteredLogs.slice((page - 1) * pageSize, page * pageSize);
  const totalPages = Math.ceil(filteredLogs.length / pageSize);

  const uniqueActions = useMemo(() => {
    if (!allLogs) return [];
    return Array.from(new Set(allLogs.map((l: any) => l.action))).sort();
  }, [allLogs]);

  const maxDaily = analytics ? Math.max(...analytics.dailyActivity.map(d => d.count), 1) : 1;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <ShieldAlert className="h-6 w-6 text-red-600" />
              {isTh ? "ศูนย์ตรวจสอบความปลอดภัย (SEC-ADMIN)" : "Security Audit Center (SEC-ADMIN)"}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              {isTh
                ? "ตรวจสอบ Login History, Permission Changes, Suspicious Activities ตาม ISO 27001 และ พ.ร.บ.คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562"
                : "Monitor login history, permission changes, suspicious activities per ISO 27001 & PDPA B.E. 2562"}
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => refetch()} className="gap-1.5">
            <RefreshCw className="h-4 w-4" />
            {isTh ? "รีเฟรช" : "Refresh"}
          </Button>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid">
            <TabsTrigger value="overview" className="gap-1.5">
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">{isTh ? "ภาพรวม" : "Overview"}</span>
            </TabsTrigger>
            <TabsTrigger value="logins" className="gap-1.5">
              <LogIn className="h-4 w-4" />
              <span className="hidden sm:inline">{isTh ? "การเข้าสู่ระบบ" : "Logins"}</span>
            </TabsTrigger>
            <TabsTrigger value="permissions" className="gap-1.5">
              <Lock className="h-4 w-4" />
              <span className="hidden sm:inline">{isTh ? "สิทธิ์" : "Permissions"}</span>
            </TabsTrigger>
            <TabsTrigger value="alerts" className="gap-1.5">
              <AlertTriangle className="h-4 w-4" />
              <span className="hidden sm:inline">{isTh ? "แจ้งเตือน" : "Alerts"}</span>
            </TabsTrigger>
          </TabsList>

          {/* ═══ Overview Tab ═══ */}
          <TabsContent value="overview" className="space-y-4 mt-4">
            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { icon: Activity, label: isTh ? "กิจกรรม 24 ชม." : "24h Activity", value: analytics?.last24h || 0, color: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-950/30" },
                { icon: LogIn, label: isTh ? "การเข้าสู่ระบบ" : "Login Attempts", value: analytics?.loginAttempts || 0, color: "text-green-600", bg: "bg-green-50 dark:bg-green-950/30" },
                { icon: Lock, label: isTh ? "เปลี่ยนสิทธิ์" : "Perm Changes", value: analytics?.permChanges || 0, color: "text-amber-600", bg: "bg-amber-50 dark:bg-amber-950/30" },
                { icon: AlertTriangle, label: isTh ? "น่าสงสัย" : "Suspicious", value: analytics?.suspiciousActivities.length || 0, color: "text-red-600", bg: "bg-red-50 dark:bg-red-950/30" },
              ].map((s, i) => (
                <Card key={i}>
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className={`h-10 w-10 rounded-lg ${s.bg} flex items-center justify-center shrink-0`}>
                      <s.icon className={`h-5 w-5 ${s.color}`} />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{s.value}</p>
                      <p className="text-xs text-muted-foreground">{s.label}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Activity Chart (Simple bar chart) */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-blue-600" />
                  {isTh ? "กิจกรรม 7 วันย้อนหลัง" : "7-Day Activity"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-end gap-2 h-32">
                  {analytics?.dailyActivity.map((d, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1">
                      <span className="text-[10px] text-muted-foreground font-medium">{d.count}</span>
                      <div
                        className="w-full bg-green-500/80 rounded-t transition-all hover:bg-green-600"
                        style={{ height: `${Math.max((d.count / maxDaily) * 100, 4)}%`, minHeight: "4px" }}
                      />
                      <span className="text-[10px] text-muted-foreground">{d.date}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Top Actions */}
            <div className="grid md:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">{isTh ? "กิจกรรมยอดนิยม (7 วัน)" : "Top Actions (7 Days)"}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {analytics?.actionBreakdown.map(([action, count]) => (
                      <div key={action} className="flex items-center justify-between">
                        <span className="text-sm">{action}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                            <div className="h-full bg-green-500 rounded-full" style={{ width: `${(count / (analytics.actionBreakdown[0]?.[1] || 1)) * 100}%` }} />
                          </div>
                          <span className="text-xs text-muted-foreground w-8 text-right">{count}</span>
                        </div>
                      </div>
                    ))}
                    {(!analytics?.actionBreakdown.length) && <p className="text-sm text-muted-foreground">{isTh ? "ไม่มีข้อมูล" : "No data"}</p>}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">{isTh ? "สรุปสถานะ" : "Status Summary"}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-2 bg-muted/30 rounded-lg">
                      <span className="text-sm flex items-center gap-2"><Users className="h-4 w-4 text-blue-500" />{isTh ? "ผู้ใช้ทั้งหมด" : "Total Users"}</span>
                      <Badge variant="secondary">{analytics?.totalUsers || 0}</Badge>
                    </div>
                    <div className="flex items-center justify-between p-2 bg-muted/30 rounded-lg">
                      <span className="text-sm flex items-center gap-2"><UserX className="h-4 w-4 text-amber-500" />{isTh ? "ไม่ใช้งาน >30 วัน" : "Inactive >30d"}</span>
                      <Badge variant="secondary" className={analytics?.inactiveUsers ? "bg-amber-100 text-amber-700" : ""}>{analytics?.inactiveUsers || 0}</Badge>
                    </div>
                    <div className="flex items-center justify-between p-2 bg-muted/30 rounded-lg">
                      <span className="text-sm flex items-center gap-2"><Shield className="h-4 w-4 text-green-500" />{isTh ? "คำขอเปลี่ยนสิทธิ์รอดำเนินการ" : "Pending Role Requests"}</span>
                      <Badge variant="secondary" className={analytics?.pendingRoleRequests ? "bg-yellow-100 text-yellow-700" : ""}>{analytics?.pendingRoleRequests || 0}</Badge>
                    </div>
                    <div className="flex items-center justify-between p-2 bg-muted/30 rounded-lg">
                      <span className="text-sm flex items-center gap-2"><Activity className="h-4 w-4 text-purple-500" />{isTh ? "บันทึกทั้งหมด" : "Total Logs"}</span>
                      <Badge variant="secondary">{analytics?.totalLogs || 0}</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* ═══ Logins Tab ═══ */}
          <TabsContent value="logins" className="space-y-4 mt-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <LogIn className="h-4 w-4 text-green-600" />
                  {isTh ? "ประวัติการเข้าสู่ระบบ" : "Login History"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {logsLoading ? (
                  <div className="flex justify-center py-10"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" /></div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b bg-muted/50">
                          <th className="text-left px-3 py-2 font-medium">{isTh ? "เวลา" : "Time"}</th>
                          <th className="text-left px-3 py-2 font-medium">{isTh ? "ผู้ใช้" : "User"}</th>
                          <th className="text-left px-3 py-2 font-medium">{isTh ? "บทบาท" : "Role"}</th>
                          <th className="text-left px-3 py-2 font-medium">{isTh ? "การกระทำ" : "Action"}</th>
                          <th className="text-left px-3 py-2 font-medium">IP</th>
                        </tr>
                      </thead>
                      <tbody>
                        {allLogs?.filter((l: any) => l.action === "login" || l.action === "logout" || l.action === "login_failed")
                          .slice(0, 50)
                          .map((log: any) => {
                            const user = users?.find((u: any) => u.id === log.userId);
                            return (
                              <tr key={log.id} className="border-b hover:bg-muted/30">
                                <td className="px-3 py-2 text-xs text-muted-foreground whitespace-nowrap">
                                  <Clock className="h-3 w-3 inline mr-1" />
                                  {new Date(log.createdAt).toLocaleString(isTh ? "th-TH" : "en-US")}
                                </td>
                                <td className="px-3 py-2 text-sm font-medium">{log.userName || "-"}</td>
                                <td className="px-3 py-2">
                                  {user?.role && (
                                    <Badge variant="outline" className="text-xs">
                                      {getRoleLabel(user.role, isTh ? "th" : "en")}
                                    </Badge>
                                  )}
                                </td>
                                <td className="px-3 py-2">
                                  <Badge variant={log.action === "login_failed" ? "destructive" : "secondary"} className="text-xs">
                                    {log.action === "login" ? (isTh ? "เข้าสู่ระบบ" : "Login") :
                                     log.action === "logout" ? (isTh ? "ออกจากระบบ" : "Logout") :
                                     (isTh ? "เข้าสู่ระบบล้มเหลว" : "Failed Login")}
                                  </Badge>
                                </td>
                                <td className="px-3 py-2 text-xs font-mono text-muted-foreground">{log.ipAddress || "-"}</td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                    {!allLogs?.some((l: any) => l.action === "login" || l.action === "logout") && (
                      <div className="text-center py-10 text-muted-foreground">
                        <LogIn className="h-10 w-10 mx-auto mb-2 opacity-30" />
                        <p>{isTh ? "ไม่มีบันทึกการเข้าสู่ระบบ" : "No login records"}</p>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ═══ Permissions Tab ═══ */}
          <TabsContent value="permissions" className="space-y-4 mt-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Lock className="h-4 w-4 text-amber-600" />
                  {isTh ? "ประวัติการเปลี่ยนแปลงสิทธิ์" : "Permission Change History"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="text-left px-3 py-2 font-medium">{isTh ? "เวลา" : "Time"}</th>
                        <th className="text-left px-3 py-2 font-medium">{isTh ? "ผู้ดำเนินการ" : "Performed By"}</th>
                        <th className="text-left px-3 py-2 font-medium">{isTh ? "การกระทำ" : "Action"}</th>
                        <th className="text-left px-3 py-2 font-medium">{isTh ? "รายละเอียด" : "Details"}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {allLogs?.filter((l: any) =>
                        l.action.includes("permission") || l.action.includes("role_change") ||
                        l.action.includes("update_role") || l.action.includes("grant") || l.action.includes("revoke")
                      ).slice(0, 50).map((log: any) => (
                        <tr key={log.id} className="border-b hover:bg-muted/30">
                          <td className="px-3 py-2 text-xs text-muted-foreground whitespace-nowrap">
                            {new Date(log.createdAt).toLocaleString(isTh ? "th-TH" : "en-US")}
                          </td>
                          <td className="px-3 py-2 text-sm font-medium">{log.userName || "-"}</td>
                          <td className="px-3 py-2">
                            <Badge variant="outline" className={
                              log.action.includes("grant") || log.action.includes("approved") ? "bg-green-50 text-green-700 border-green-300" :
                              log.action.includes("revoke") || log.action.includes("rejected") ? "bg-red-50 text-red-700 border-red-300" :
                              "bg-amber-50 text-amber-700 border-amber-300"
                            }>
                              {log.action.includes("grant") ? <Unlock className="h-3 w-3 mr-1" /> : <Lock className="h-3 w-3 mr-1" />}
                              {log.action}
                            </Badge>
                          </td>
                          <td className="px-3 py-2 text-xs text-muted-foreground max-w-[300px] truncate">
                            {log.details ? JSON.stringify(log.details).slice(0, 80) : "-"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {!allLogs?.some((l: any) => l.action.includes("permission") || l.action.includes("role")) && (
                    <div className="text-center py-10 text-muted-foreground">
                      <Lock className="h-10 w-10 mx-auto mb-2 opacity-30" />
                      <p>{isTh ? "ไม่มีบันทึกการเปลี่ยนแปลงสิทธิ์" : "No permission change records"}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ═══ Alerts Tab ═══ */}
          <TabsContent value="alerts" className="space-y-4 mt-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                  {isTh ? "กิจกรรมที่น่าสงสัย" : "Suspicious Activities"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {analytics?.suspiciousActivities.length ? (
                  <div className="space-y-3">
                    {analytics.suspiciousActivities.map((alert: any, i: number) => (
                      <div key={i} className="flex items-start gap-3 p-3 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-200 dark:border-red-900/30">
                        <AlertTriangle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-medium text-sm">{alert.user}</p>
                          <p className="text-xs text-muted-foreground">{alert.message}</p>
                          <Badge variant="outline" className="mt-1 text-xs bg-red-100 text-red-700 border-red-300">
                            {alert.severity === "critical" ? (isTh ? "วิกฤต" : "Critical") : (isTh ? "เตือน" : "Warning")}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-10 text-muted-foreground">
                    <Shield className="h-10 w-10 mx-auto mb-2 opacity-30 text-green-500" />
                    <p className="font-medium">{isTh ? "ไม่พบกิจกรรมที่น่าสงสัย" : "No suspicious activities detected"}</p>
                    <p className="text-xs mt-1">{isTh ? "ระบบปลอดภัยดี" : "System is secure"}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Inactive Users Alert */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <UserX className="h-4 w-4 text-amber-600" />
                  {isTh ? `ผู้ใช้ที่ไม่ใช้งานเกิน 30 วัน (${analytics?.inactiveUsers || 0} คน)` : `Inactive Users >30 Days (${analytics?.inactiveUsers || 0})`}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="text-left px-3 py-2 font-medium">{isTh ? "ชื่อ" : "Name"}</th>
                        <th className="text-left px-3 py-2 font-medium">{isTh ? "อีเมล" : "Email"}</th>
                        <th className="text-left px-3 py-2 font-medium">{isTh ? "บทบาท" : "Role"}</th>
                        <th className="text-left px-3 py-2 font-medium">{isTh ? "เข้าสู่ระบบล่าสุด" : "Last Login"}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users?.filter((u: any) => {
                        if (!u.lastSignedIn) return true;
                        return new Date(u.lastSignedIn).getTime() < Date.now() - 30 * 86400000;
                      }).slice(0, 20).map((u: any) => (
                        <tr key={u.id} className="border-b hover:bg-muted/30">
                          <td className="px-3 py-2 font-medium">{u.name || "-"}</td>
                          <td className="px-3 py-2 text-xs text-muted-foreground">{u.email || "-"}</td>
                          <td className="px-3 py-2">
                            <Badge variant="outline" className="text-xs">{getRoleLabel(u.role, isTh ? "th" : "en")}</Badge>
                          </td>
                          <td className="px-3 py-2 text-xs text-muted-foreground">
                            {u.lastSignedIn ? new Date(u.lastSignedIn).toLocaleDateString(isTh ? "th-TH" : "en-US") : (isTh ? "ไม่เคยเข้าสู่ระบบ" : "Never logged in")}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {/* Legal Compliance Note */}
            <Card className="border-green-200 dark:border-green-900/30">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <FileWarning className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-sm">{isTh ? "ข้อกำหนดทางกฎหมาย" : "Legal Compliance"}</p>
                    <ul className="text-xs text-muted-foreground mt-1 space-y-1 list-disc list-inside">
                      <li>{isTh ? "พ.ร.บ.คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (PDPA) - มาตรา 37: ต้องบันทึกกิจกรรมการเข้าถึงข้อมูลส่วนบุคคล" : "PDPA B.E. 2562 - Section 37: Must log personal data access activities"}</li>
                      <li>{isTh ? "ISO 27001:2022 - A.8.15: ต้องมีระบบ Audit Logging ที่ครบถ้วน" : "ISO 27001:2022 - A.8.15: Comprehensive audit logging required"}</li>
                      <li>{isTh ? "พ.ร.บ.ป่าไม้ พ.ศ. 2484 (แก้ไขเพิ่มเติม) - ต้องตรวจสอบย้อนกลับการอนุญาตได้" : "Forest Act B.E. 2484 (Amended) - Permit authorization must be traceable"}</li>
                      <li>{isTh ? "พ.ร.บ.อำนวยความสะดวก พ.ศ. 2558 - มาตรา 7: ต้องบันทึก SLA ของการให้บริการ" : "Facilitation Act B.E. 2558 - Section 7: Service SLA must be recorded"}</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
