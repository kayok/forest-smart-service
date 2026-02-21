import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Clock, AlertTriangle, AlertCircle, CheckCircle, RefreshCw, Bell, Loader2,
  Pause, Play, Settings, BarChart3, Timer, Shield, ChevronDown, ChevronUp,
  Search, Filter
} from "lucide-react";
import { useState, useMemo } from "react";
import { getRoleLabel, ROLE_CATALOG } from "@shared/roles";
import { useAuth } from "@/_core/hooks/useAuth";

const STATUS_COLORS = {
  on_track: { bg: "bg-green-100", text: "text-green-700", border: "border-green-200", label: { th: "ปกติ", en: "On Track" } },
  warning: { bg: "bg-yellow-100", text: "text-yellow-700", border: "border-yellow-200", label: { th: "ใกล้ครบกำหนด", en: "Warning" } },
  overdue: { bg: "bg-red-100", text: "text-red-700", border: "border-red-200", label: { th: "เกินกำหนด", en: "Overdue" } },
  completed: { bg: "bg-blue-100", text: "text-blue-700", border: "border-blue-200", label: { th: "เสร็จสิ้น", en: "Completed" } },
  paused: { bg: "bg-gray-100", text: "text-gray-700", border: "border-gray-200", label: { th: "หยุดชั่วคราว", en: "Paused" } },
};

const STATUS_ICONS = {
  on_track: CheckCircle,
  warning: AlertTriangle,
  overdue: AlertCircle,
  completed: CheckCircle,
  paused: Pause,
};

function formatDate(date: string | Date, lang: string) {
  return new Date(date).toLocaleDateString(lang === "th" ? "th-TH" : "en-US", {
    year: "2-digit", month: "short", day: "numeric",
  });
}

export default function SLAMonitor() {
  const { language } = useI18n();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin" || user?.role === "RFD-SYS-ADMIN" || user?.role === "RFD-HQ-PERMIT-APPROVER";

  const [activeTab, setActiveTab] = useState("alerts");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [pauseDialog, setPauseDialog] = useState<{ open: boolean; id: number | null }>({ open: false, id: null });
  const [pauseReason, setPauseReason] = useState("");
  const [configDialog, setConfigDialog] = useState<{ open: boolean; config: any | null }>({ open: false, config: null });
  const [editConfig, setEditConfig] = useState({ slaDays: 0, warningDays: 0, criticalDays: 0 });

  // Queries
  const alertsQuery = trpc.sla.getAlerts.useQuery(undefined, { refetchInterval: 30000 });
  const configsQuery = trpc.sla.getConfigs.useQuery();
  const overviewQuery = trpc.sla.getOverview.useQuery();

  // Mutations
  const refreshMutation = trpc.sla.refreshStatuses.useMutation({
    onSuccess: (data) => {
      toast.success(language === "th"
        ? `อัปเดต ${data.updated} รายการ, ส่งแจ้งเตือน ${data.notificationsSent} รายการ`
        : `Updated ${data.updated} items, sent ${data.notificationsSent} notifications`);
      alertsQuery.refetch();
      overviewQuery.refetch();
    },
    onError: (e) => toast.error(e.message),
  });

  const pauseMutation = trpc.sla.pause.useMutation({
    onSuccess: () => {
      toast.success(language === "th" ? "หยุด SLA ชั่วคราวแล้ว" : "SLA paused");
      setPauseDialog({ open: false, id: null });
      setPauseReason("");
      alertsQuery.refetch();
    },
    onError: (e) => toast.error(e.message),
  });

  const resumeMutation = trpc.sla.resume.useMutation({
    onSuccess: () => {
      toast.success(language === "th" ? "เริ่ม SLA ต่อแล้ว" : "SLA resumed");
      alertsQuery.refetch();
    },
    onError: (e) => toast.error(e.message),
  });

  const updateConfigMutation = trpc.sla.updateConfig.useMutation({
    onSuccess: () => {
      toast.success(language === "th" ? "อัปเดตค่า SLA แล้ว" : "SLA config updated");
      setConfigDialog({ open: false, config: null });
      configsQuery.refetch();
    },
    onError: (e) => toast.error(e.message),
  });

  // Computed data
  const alerts = alertsQuery.data || [];
  const configs = configsQuery.data || [];
  const overview = overviewQuery.data || [];

  const filteredAlerts = useMemo(() => {
    let result = alerts;
    if (statusFilter !== "all") result = result.filter(a => a.computedStatus === statusFilter);
    if (roleFilter !== "all") result = result.filter(a => a.responsibleRole === roleFilter);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(a =>
        String(a.applicationId).includes(q) ||
        a.workflowStep.toLowerCase().includes(q) ||
        a.responsibleRole.toLowerCase().includes(q)
      );
    }
    return result;
  }, [alerts, statusFilter, roleFilter, searchQuery]);

  const alertCounts = useMemo(() => ({
    total: alerts.length,
    on_track: alerts.filter(a => a.computedStatus === "on_track").length,
    warning: alerts.filter(a => a.computedStatus === "warning").length,
    overdue: alerts.filter(a => a.computedStatus === "overdue").length,
  }), [alerts]);

  // Overview aggregation by role
  const roleOverview = useMemo(() => {
    const map = new Map<string, { onTrack: number; warning: number; overdue: number; completed: number; avgDays: number }>();
    for (const row of overview) {
      const role = row.responsibleRole;
      if (!map.has(role)) map.set(role, { onTrack: 0, warning: 0, overdue: 0, completed: 0, avgDays: 0 });
      const entry = map.get(role)!;
      const count = Number(row.count);
      if (row.status === "on_track") entry.onTrack += count;
      else if (row.status === "warning") entry.warning += count;
      else if (row.status === "overdue") entry.overdue += count;
      else if (row.status === "completed") entry.completed += count;
      entry.avgDays = Number(row.avgDaysElapsed) || 0;
    }
    return Array.from(map.entries()).map(([role, stats]) => ({ role, ...stats }));
  }, [overview]);

  const uniqueRoles = useMemo(() => {
    const roles = new Set(alerts.map(a => a.responsibleRole));
    return Array.from(roles);
  }, [alerts]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Timer className="h-6 w-6 text-blue-500" />
            {language === "th" ? "ระบบควบคุม SLA" : "SLA Control System"}
          </h1>
          <p className="text-muted-foreground mt-1">
            {language === "th"
              ? "ติดตามและควบคุม SLA ของทุกขั้นตอน แจ้งเตือนอัตโนมัติเมื่อใกล้ครบกำหนด"
              : "Monitor and control SLA for all workflow steps with automatic notifications"}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => alertsQuery.refetch()}>
            <RefreshCw className="h-4 w-4 mr-1" />
            {language === "th" ? "รีเฟรช" : "Refresh"}
          </Button>
          {isAdmin && (
            <Button
              onClick={() => refreshMutation.mutate()}
              disabled={refreshMutation.isPending}
              variant="default"
              size="sm"
            >
              {refreshMutation.isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Bell className="h-4 w-4 mr-1" />}
              {language === "th" ? "อัปเดต & แจ้งเตือน" : "Update & Notify"}
            </Button>
          )}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {([
          { key: "total", icon: Clock, color: "bg-blue-100 text-blue-700", label: { th: "ทั้งหมด", en: "Total Active" } },
          { key: "on_track", icon: CheckCircle, color: "bg-green-100 text-green-700", label: { th: "ปกติ", en: "On Track" } },
          { key: "warning", icon: AlertTriangle, color: "bg-yellow-100 text-yellow-700", label: { th: "ใกล้ครบกำหนด", en: "Warning" } },
          { key: "overdue", icon: AlertCircle, color: "bg-red-100 text-red-700", label: { th: "เกินกำหนด", en: "Overdue" } },
        ] as const).map(({ key, icon: Icon, color, label }) => (
          <Card
            key={key}
            className={`cursor-pointer transition-all ${statusFilter === key || (key === "total" && statusFilter === "all") ? "ring-2 ring-primary" : ""}`}
            onClick={() => setStatusFilter(key === "total" ? "all" : (statusFilter === key ? "all" : key))}
          >
            <CardContent className="pt-4 pb-3">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${color.split(" ")[0]}`}>
                  <Icon className={`h-5 w-5 ${color.split(" ")[1]}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold">{alertCounts[key as keyof typeof alertCounts]}</p>
                  <p className="text-xs text-muted-foreground">{label[language]}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="alerts" className="gap-1">
            <AlertTriangle className="h-4 w-4" />
            {language === "th" ? "แจ้งเตือน SLA" : "SLA Alerts"}
            {alertCounts.warning + alertCounts.overdue > 0 && (
              <Badge variant="destructive" className="ml-1 text-xs px-1.5">{alertCounts.warning + alertCounts.overdue}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="overview" className="gap-1">
            <BarChart3 className="h-4 w-4" />
            {language === "th" ? "ภาพรวมตาม Role" : "Role Overview"}
          </TabsTrigger>
          {isAdmin && (
            <TabsTrigger value="config" className="gap-1">
              <Settings className="h-4 w-4" />
              {language === "th" ? "ตั้งค่า SLA" : "SLA Config"}
            </TabsTrigger>
          )}
        </TabsList>

        {/* Alerts Tab */}
        <TabsContent value="alerts" className="space-y-4">
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={language === "th" ? "ค้นหาด้วยเลขคำขอ, ขั้นตอน, หรือ role..." : "Search by app ID, step, or role..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-[200px]">
                <Filter className="h-4 w-4 mr-1" />
                <SelectValue placeholder={language === "th" ? "กรอง Role" : "Filter Role"} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{language === "th" ? "ทุก Role" : "All Roles"}</SelectItem>
                {uniqueRoles.map(role => (
                  <SelectItem key={role} value={role}>{getRoleLabel(role, language)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Alert Items */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">
                {language === "th" ? "รายการ SLA ที่ต้องดำเนินการ" : "Active SLA Items"}
              </CardTitle>
              <CardDescription>
                {language === "th"
                  ? `แสดง ${filteredAlerts.length} จาก ${alerts.length} รายการ`
                  : `Showing ${filteredAlerts.length} of ${alerts.length} items`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {alertsQuery.isLoading ? (
                <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
              ) : filteredAlerts.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <CheckCircle className="h-10 w-10 mx-auto mb-2 opacity-30" />
                  <p>{language === "th" ? "ไม่มีรายการ SLA ที่ต้องดำเนินการ" : "No active SLA items"}</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[600px] overflow-y-auto">
                  {filteredAlerts.map((item) => {
                    const status = item.computedStatus as keyof typeof STATUS_COLORS;
                    const colors = STATUS_COLORS[status] || STATUS_COLORS.on_track;
                    const Icon = STATUS_ICONS[status] || CheckCircle;
                    const totalDays = item.config?.slaDays || 30;
                    const percentUsed = Math.min(100, Math.round((item.daysElapsed / totalDays) * 100));

                    return (
                      <div key={item.id} className={`p-4 rounded-lg border ${colors.border} ${colors.bg}/30`}>
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <Icon className={`h-4 w-4 ${colors.text} flex-shrink-0`} />
                              <span className="font-medium text-sm">
                                {language === "th" ? "คำขอ" : "App"} #{item.applicationId}
                              </span>
                              <Badge variant="outline" className={`text-xs ${colors.text} ${colors.border}`}>
                                {colors.label[language]}
                              </Badge>
                              <Badge variant="secondary" className="text-xs">
                                {item.config?.stepNameTh && language === "th" ? item.config.stepNameTh : item.workflowStep}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">
                              {language === "th" ? "ผู้รับผิดชอบ: " : "Responsible: "}
                              {getRoleLabel(item.responsibleRole, language)}
                            </p>
                            <div className="flex items-center gap-4 mt-2">
                              <div className="flex-1 max-w-xs">
                                <Progress value={percentUsed} className="h-2" />
                              </div>
                              <span className={`text-xs font-medium ${colors.text}`}>{percentUsed}%</span>
                              <span className="text-xs text-muted-foreground">
                                {item.daysRemaining > 0
                                  ? (language === "th" ? `เหลือ ${item.daysRemaining} วัน` : `${item.daysRemaining} days left`)
                                  : (language === "th" ? `เกิน ${Math.abs(item.daysRemaining)} วัน` : `${Math.abs(item.daysRemaining)} days overdue`)}
                              </span>
                            </div>
                            <div className="flex gap-4 mt-1 text-xs text-muted-foreground">
                              <span>{language === "th" ? "เริ่ม: " : "Started: "}{formatDate(item.startedAt, language)}</span>
                              <span>{language === "th" ? "กำหนด: " : "Due: "}{formatDate(item.dueAt, language)}</span>
                              <span>{language === "th" ? `SLA: ${totalDays} วัน` : `SLA: ${totalDays} days`}</span>
                            </div>
                          </div>
                          {isAdmin && (
                            <div className="flex gap-1">
                              {item.status !== "paused" ? (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setPauseDialog({ open: true, id: item.id })}
                                  title={language === "th" ? "หยุดชั่วคราว" : "Pause"}
                                >
                                  <Pause className="h-3 w-3" />
                                </Button>
                              ) : (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => resumeMutation.mutate({ id: item.id })}
                                  disabled={resumeMutation.isPending}
                                  title={language === "th" ? "เริ่มต่อ" : "Resume"}
                                >
                                  <Play className="h-3 w-3" />
                                </Button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Role Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                {language === "th" ? "ภาพรวม SLA ตาม Role" : "SLA Overview by Role"}
              </CardTitle>
              <CardDescription>
                {language === "th" ? "สรุปสถานะ SLA ของแต่ละ Role ที่รับผิดชอบ" : "Summary of SLA status by responsible role"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {overviewQuery.isLoading ? (
                <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin" /></div>
              ) : roleOverview.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <BarChart3 className="h-10 w-10 mx-auto mb-2 opacity-30" />
                  <p>{language === "th" ? "ยังไม่มีข้อมูล SLA" : "No SLA data yet"}</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{language === "th" ? "Role ผู้รับผิดชอบ" : "Responsible Role"}</TableHead>
                      <TableHead className="text-center">{language === "th" ? "ปกติ" : "On Track"}</TableHead>
                      <TableHead className="text-center">{language === "th" ? "เตือน" : "Warning"}</TableHead>
                      <TableHead className="text-center">{language === "th" ? "เกินกำหนด" : "Overdue"}</TableHead>
                      <TableHead className="text-center">{language === "th" ? "เสร็จสิ้น" : "Completed"}</TableHead>
                      <TableHead className="text-center">{language === "th" ? "เฉลี่ย (วัน)" : "Avg (days)"}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {roleOverview.map((row) => {
                      const total = row.onTrack + row.warning + row.overdue + row.completed;
                      const overdueRate = total > 0 ? Math.round((row.overdue / (total - row.completed || 1)) * 100) : 0;
                      return (
                        <TableRow key={row.role}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Shield className="h-4 w-4 text-muted-foreground" />
                              <div>
                                <p className="font-medium text-sm">{getRoleLabel(row.role, language)}</p>
                                <p className="text-xs text-muted-foreground">{row.role}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge variant="outline" className="bg-green-50 text-green-700">{row.onTrack}</Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge variant="outline" className="bg-yellow-50 text-yellow-700">{row.warning}</Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge variant="outline" className={row.overdue > 0 ? "bg-red-50 text-red-700" : ""}>{row.overdue}</Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge variant="outline" className="bg-blue-50 text-blue-700">{row.completed}</Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <span className="text-sm">{row.avgDays.toFixed(1)}</span>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Config Tab (Admin only) */}
        {isAdmin && (
          <TabsContent value="config" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  {language === "th" ? "ตั้งค่า SLA ตามขั้นตอน" : "SLA Configuration by Step"}
                </CardTitle>
                <CardDescription>
                  {language === "th" ? "กำหนดจำนวนวัน SLA, วันเตือน, และวันวิกฤตสำหรับแต่ละขั้นตอน" : "Set SLA days, warning days, and critical days for each workflow step"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {configsQuery.isLoading ? (
                  <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin" /></div>
                ) : configs.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Settings className="h-10 w-10 mx-auto mb-2 opacity-30" />
                    <p>{language === "th" ? "ยังไม่มีค่า SLA" : "No SLA configurations"}</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{language === "th" ? "ขั้นตอน" : "Step"}</TableHead>
                        <TableHead>{language === "th" ? "ผู้รับผิดชอบ" : "Responsible"}</TableHead>
                        <TableHead className="text-center">{language === "th" ? "SLA (วัน)" : "SLA (days)"}</TableHead>
                        <TableHead className="text-center">{language === "th" ? "เตือน (วัน)" : "Warning"}</TableHead>
                        <TableHead className="text-center">{language === "th" ? "วิกฤต (วัน)" : "Critical"}</TableHead>
                        <TableHead className="text-center">{language === "th" ? "Escalate ไปยัง" : "Escalate To"}</TableHead>
                        <TableHead></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {configs.map((config) => (
                        <TableRow key={config.id}>
                          <TableCell>
                            <div>
                              <p className="font-medium text-sm">{language === "th" ? config.stepNameTh : config.stepNameEn}</p>
                              <p className="text-xs text-muted-foreground">{config.workflowStep}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary" className="text-xs">
                              {getRoleLabel(config.responsibleRole, language)}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center font-medium">{config.slaDays}</TableCell>
                          <TableCell className="text-center">
                            <span className="text-yellow-600">{config.warningDays}</span>
                          </TableCell>
                          <TableCell className="text-center">
                            <span className="text-red-600">{config.criticalDays}</span>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge variant="outline" className="text-xs">
                              {getRoleLabel(config.escalationRole || "", language)}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                setConfigDialog({ open: true, config });
                                setEditConfig({
                                  slaDays: config.slaDays,
                                  warningDays: config.warningDays,
                                  criticalDays: config.criticalDays,
                                });
                              }}
                            >
                              <Settings className="h-3 w-3" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>

      {/* Pause Dialog */}
      <Dialog open={pauseDialog.open} onOpenChange={(open) => { if (!open) setPauseDialog({ open: false, id: null }); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{language === "th" ? "หยุด SLA ชั่วคราว" : "Pause SLA Tracking"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              {language === "th" ? "กรุณาระบุเหตุผลในการหยุด SLA ชั่วคราว" : "Please provide a reason for pausing SLA tracking"}
            </p>
            <Textarea
              value={pauseReason}
              onChange={(e) => setPauseReason(e.target.value)}
              placeholder={language === "th" ? "เหตุผล..." : "Reason..."}
              rows={3}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPauseDialog({ open: false, id: null })}>
              {language === "th" ? "ยกเลิก" : "Cancel"}
            </Button>
            <Button
              onClick={() => pauseDialog.id && pauseMutation.mutate({ id: pauseDialog.id, reason: pauseReason })}
              disabled={!pauseReason.trim() || pauseMutation.isPending}
            >
              {pauseMutation.isPending && <Loader2 className="h-4 w-4 mr-1 animate-spin" />}
              {language === "th" ? "หยุดชั่วคราว" : "Pause"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Config Edit Dialog */}
      <Dialog open={configDialog.open} onOpenChange={(open) => { if (!open) setConfigDialog({ open: false, config: null }); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {language === "th" ? "แก้ไขค่า SLA" : "Edit SLA Config"}
              {configDialog.config && (
                <span className="text-sm font-normal text-muted-foreground ml-2">
                  {language === "th" ? configDialog.config.stepNameTh : configDialog.config.stepNameEn}
                </span>
              )}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">{language === "th" ? "จำนวนวัน SLA" : "SLA Days"}</label>
              <Input
                type="number"
                min={1}
                value={editConfig.slaDays}
                onChange={(e) => setEditConfig(prev => ({ ...prev, slaDays: parseInt(e.target.value) || 1 }))}
              />
            </div>
            <div>
              <label className="text-sm font-medium">{language === "th" ? "วันเตือน (เตือนหลังผ่านไปกี่วัน)" : "Warning Days (warn after N days)"}</label>
              <Input
                type="number"
                min={1}
                value={editConfig.warningDays}
                onChange={(e) => setEditConfig(prev => ({ ...prev, warningDays: parseInt(e.target.value) || 1 }))}
              />
            </div>
            <div>
              <label className="text-sm font-medium">{language === "th" ? "วันวิกฤต (วิกฤตหลังผ่านไปกี่วัน)" : "Critical Days (critical after N days)"}</label>
              <Input
                type="number"
                min={1}
                value={editConfig.criticalDays}
                onChange={(e) => setEditConfig(prev => ({ ...prev, criticalDays: parseInt(e.target.value) || 1 }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfigDialog({ open: false, config: null })}>
              {language === "th" ? "ยกเลิก" : "Cancel"}
            </Button>
            <Button
              onClick={() => configDialog.config && updateConfigMutation.mutate({
                id: configDialog.config.id,
                ...editConfig,
              })}
              disabled={updateConfigMutation.isPending}
            >
              {updateConfigMutation.isPending && <Loader2 className="h-4 w-4 mr-1 animate-spin" />}
              {language === "th" ? "บันทึก" : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
