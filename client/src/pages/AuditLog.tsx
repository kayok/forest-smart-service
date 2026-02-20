import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
// DashboardLayout is provided by OfficerRoute in App.tsx
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Search, Filter, ChevronLeft, ChevronRight, Shield, Clock, User,
  FileText, Settings, LogIn, Edit, Trash2, Eye, Download, RefreshCw,
} from "lucide-react";

const ACTION_ICONS: Record<string, any> = {
  login: LogIn, create: FileText, update: Edit, delete: Trash2,
  view: Eye, export: Download, status_change: RefreshCw, unauthorized_province_access: Shield, default: Settings,
};

const ACTION_COLORS: Record<string, string> = {
  login: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  create: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  update: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  delete: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  status_change: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  view: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400",
  export: "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400",
  unauthorized_province_access: "bg-red-200 text-red-800 dark:bg-red-900/50 dark:text-red-300",
};

const RESOURCE_LABELS: Record<string, { th: string; en: string }> = {
  application: { th: "คำขอ", en: "Application" },
  permit: { th: "ใบอนุญาต", en: "Permit" },
  user: { th: "ผู้ใช้", en: "User" },
  payment: { th: "การชำระเงิน", en: "Payment" },
  document: { th: "เอกสาร", en: "Document" },
  system: { th: "ระบบ", en: "System" },
  config: { th: "การตั้งค่า", en: "Config" },
  notification: { th: "การแจ้งเตือน", en: "Notification" },
  checklist: { th: "รายการตรวจสอบ", en: "Checklist" },
};

const ACTION_LABELS: Record<string, { th: string; en: string }> = {
  unauthorized_province_access: { th: "เข้าถึงข้ามจังหวัดโดยไม่มีสิทธิ์", en: "Unauthorized Province Access" },
};

export default function AuditLog() {
  const { t, language: lang } = useI18n();
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState<string>("all");
  const [resourceFilter, setResourceFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const pageSize = 30;

  const { data, isLoading, refetch } = trpc.admin.auditLogsFiltered.useQuery({
    search: search || undefined,
    action: actionFilter !== "all" ? actionFilter : undefined,
    resource: resourceFilter !== "all" ? resourceFilter : undefined,
    page,
    pageSize,
  });

  const logs = data?.logs || [];
  const total = data?.total || 0;
  const totalPages = Math.ceil(total / pageSize);

  // Extract unique actions and resources from logs for filter dropdowns
  const { data: allLogs } = trpc.admin.auditLogs.useQuery();
  const uniqueActions = useMemo(() => {
    if (!allLogs) return [];
    return Array.from(new Set(allLogs.map((l: any) => l.action))).sort();
  }, [allLogs]);
  const uniqueResources = useMemo(() => {
    if (!allLogs) return [];
    return Array.from(new Set(allLogs.map((l: any) => l.resource))).sort();
  }, [allLogs]);

  const formatDate = (date: any) => {
    if (!date) return "-";
    return new Date(date).toLocaleString(lang === "th" ? "th-TH" : "en-US", {
      year: "numeric", month: "short", day: "numeric",
      hour: "2-digit", minute: "2-digit", second: "2-digit",
    });
  };

  const getActionIcon = (action: string) => {
    const key = action.toLowerCase().replace(/\s+/g, "_");
    return ACTION_ICONS[key] || ACTION_ICONS.default;
  };

  const getActionColor = (action: string) => {
    const key = action.toLowerCase().replace(/\s+/g, "_");
    return ACTION_COLORS[key] || "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400";
  };

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Shield className="h-6 w-6 text-primary" />
              {t("admin.auditLog")}
            </h1>
            <p className="text-muted-foreground mt-1">
              {lang === "th" ? `ทั้งหมด ${total.toLocaleString()} รายการ` : `${total.toLocaleString()} total entries`}
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            <RefreshCw className="h-4 w-4 mr-2" />
            {lang === "th" ? "รีเฟรช" : "Refresh"}
          </Button>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={lang === "th" ? "ค้นหาชื่อผู้ใช้ หรือ Resource ID..." : "Search by user name or resource ID..."}
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                  className="pl-10"
                />
              </div>
              <Select value={actionFilter} onValueChange={(v) => { setActionFilter(v); setPage(1); }}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder={lang === "th" ? "ประเภทการกระทำ" : "Action Type"} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{lang === "th" ? "ทุกประเภท" : "All Actions"}</SelectItem>
                  {uniqueActions.map((action: string) => (
                    <SelectItem key={action} value={action}>{action}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={resourceFilter} onValueChange={(v) => { setResourceFilter(v); setPage(1); }}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder={lang === "th" ? "ทรัพยากร" : "Resource"} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{lang === "th" ? "ทุกทรัพยากร" : "All Resources"}</SelectItem>
                  {uniqueResources.map((resource: string) => (
                    <SelectItem key={resource} value={resource}>
                      {RESOURCE_LABELS[resource]?.[lang as keyof typeof RESOURCE_LABELS[string]] || resource}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Log Table */}
        <Card>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
              </div>
            ) : logs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
                <Shield className="h-12 w-12 mb-4 opacity-30" />
                <p>{lang === "th" ? "ไม่พบบันทึกการใช้งาน" : "No audit logs found"}</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="text-left px-4 py-3 font-medium">{lang === "th" ? "เวลา" : "Time"}</th>
                      <th className="text-left px-4 py-3 font-medium">{lang === "th" ? "ผู้ใช้" : "User"}</th>
                      <th className="text-left px-4 py-3 font-medium">{lang === "th" ? "การกระทำ" : "Action"}</th>
                      <th className="text-left px-4 py-3 font-medium">{lang === "th" ? "ทรัพยากร" : "Resource"}</th>
                      <th className="text-left px-4 py-3 font-medium">ID</th>
                      <th className="text-left px-4 py-3 font-medium">{lang === "th" ? "รายละเอียด" : "Details"}</th>
                      <th className="text-left px-4 py-3 font-medium">IP</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((log: any) => {
                      const Icon = getActionIcon(log.action);
                      return (
                        <tr key={log.id} className="border-b hover:bg-muted/30 transition-colors">
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="flex items-center gap-1.5 text-muted-foreground">
                              <Clock className="h-3.5 w-3.5" />
                              <span className="text-xs">{formatDate(log.createdAt)}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center">
                                <User className="h-3.5 w-3.5 text-primary" />
                              </div>
                              <div>
                                <p className="font-medium text-xs">{log.userName || "-"}</p>
                                <p className="text-[10px] text-muted-foreground">ID: {log.userId || "-"}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <Badge variant="secondary" className={`gap-1 text-xs ${getActionColor(log.action)}`}>
                              <Icon className="h-3 w-3" />
                              {log.action}
                            </Badge>
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-xs">
                              {RESOURCE_LABELS[log.resource]?.[lang as keyof typeof RESOURCE_LABELS[string]] || log.resource}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <code className="text-xs bg-muted px-1.5 py-0.5 rounded">{log.resourceId || "-"}</code>
                          </td>
                          <td className="px-4 py-3 max-w-[280px]">
                            {log.action === "unauthorized_province_access" && log.details ? (
                              <div className="text-xs space-y-0.5">
                                <div className="flex items-center gap-1">
                                  <span className="text-red-600 dark:text-red-400 font-medium">
                                    {lang === "th" ? "พยายาม" : "Attempted"}: {log.details.attemptedAction || "-"}
                                  </span>
                                </div>
                                <div className="text-muted-foreground">
                                  {lang === "th" ? "จังหวัดเจ้าหน้าที่" : "Officer province"}: <span className="font-medium">{log.details.officerProvince || "-"}</span>
                                </div>
                                <div className="text-muted-foreground">
                                  {lang === "th" ? "จังหวัดคำขอ" : "App province"}: <span className="font-medium">{log.details.applicationProvince || "-"}</span>
                                </div>
                                {log.details.applicationNumber && (
                                  <div className="text-muted-foreground">
                                    {lang === "th" ? "เลขคำขอ" : "App#"}: <code className="bg-muted px-1 rounded">{log.details.applicationNumber}</code>
                                  </div>
                                )}
                              </div>
                            ) : log.details ? (
                              <span className="text-xs text-muted-foreground truncate block" title={JSON.stringify(log.details)}>
                                {typeof log.details === "object" ? JSON.stringify(log.details).slice(0, 60) + (JSON.stringify(log.details).length > 60 ? "..." : "") : String(log.details)}
                              </span>
                            ) : (
                              <span className="text-xs text-muted-foreground">-</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-xs text-muted-foreground font-mono">{log.ipAddress || "-"}</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {lang === "th"
                ? `แสดง ${(page - 1) * pageSize + 1}-${Math.min(page * pageSize, total)} จาก ${total}`
                : `Showing ${(page - 1) * pageSize + 1}-${Math.min(page * pageSize, total)} of ${total}`}
            </p>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm font-medium px-2">{page} / {totalPages}</span>
              <Button variant="outline" size="sm" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
