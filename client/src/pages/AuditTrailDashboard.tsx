import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Shield, PenLine, KeyRound, Clock, Search, Filter, RefreshCw,
  ChevronLeft, ChevronRight, Download, FileText, ShieldCheck,
  ShieldAlert, AlertTriangle, CheckCircle2, XCircle, Settings,
  History, BarChart3, TrendingUp, Activity,
} from "lucide-react";
import { toast } from "sonner";

type AuditEntry = {
  id: number;
  action: string;
  resource: string;
  resourceId: string;
  userId: number | null;
  userName: string | null;
  details: any;
  ipAddress: string | null;
  createdAt: string;
};

const ACTION_CATEGORIES = {
  signing: ["sign_document", "document_signed", "sign", "verify_signature", "revoke_signature"],
  keys: ["generate_key", "request_key", "approve_key", "reject_key", "revoke_key", "key_request_approved", "key_request_rejected", "create_signing_key"],
  ca: ["create_ca_config", "update_ca_config", "delete_ca_config", "test_ca_connectivity", "request_certificate"],
  certificates: ["certificate_renewal", "certificate_expired", "mark_expired", "renew_certificate"],
};

const ALL_AUDIT_ACTIONS = [
  ...ACTION_CATEGORIES.signing,
  ...ACTION_CATEGORIES.keys,
  ...ACTION_CATEGORIES.ca,
  ...ACTION_CATEGORIES.certificates,
];

export default function AuditTrailDashboard() {
  const { language: lang } = useI18n();
  const isTh = lang === "th";
  const [activeTab, setActiveTab] = useState("timeline");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [dateRange, setDateRange] = useState<"7d" | "30d" | "90d" | "all">("30d");
  const [page, setPage] = useState(1);
  const pageSize = 30;

  // Fetch audit trail data
  const startDate = useMemo(() => {
    if (dateRange === "all") return undefined;
    const days = dateRange === "7d" ? 7 : dateRange === "30d" ? 30 : 90;
    return new Date(Date.now() - days * 86400000).toISOString();
  }, [dateRange]);

  const { data: auditData, isLoading, refetch } = trpc.auditTrail.list.useQuery({
    startDate,
    limit: 500,
    offset: 0,
  });

  const exportCsv = trpc.auditTrail.exportCsv.useMutation({
    onSuccess: (data) => {
      const blob = new Blob([data.csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `audit-trail-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(isTh ? "ส่งออก CSV สำเร็จ" : "CSV exported successfully");
    },
    onError: () => {
      toast.error(isTh ? "ส่งออก CSV ล้มเหลว" : "CSV export failed");
    },
  });

  // Filter logs to digital signature related actions
  const allLogs: AuditEntry[] = useMemo(() => {
    if (!auditData) return [];
    const items = Array.isArray(auditData) ? auditData : (auditData as any).items || [];
    return (items as AuditEntry[]).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [auditData]);

  const digitalSignatureLogs = useMemo(() => {
    return allLogs.filter((log) =>
      ALL_AUDIT_ACTIONS.some((a) => log.action.includes(a)) ||
      log.resource === "signing_key" ||
      log.resource === "ca_config" ||
      log.resource === "digital_signature" ||
      log.resource === "certificate"
    );
  }, [allLogs]);

  // Apply filters
  const filteredLogs = useMemo(() => {
    let result = digitalSignatureLogs;
    if (search) {
      const s = search.toLowerCase();
      result = result.filter(
        (l) =>
          l.userName?.toLowerCase().includes(s) ||
          l.action?.toLowerCase().includes(s) ||
          l.resource?.toLowerCase().includes(s) ||
          l.resourceId?.toLowerCase().includes(s)
      );
    }
    if (categoryFilter !== "all") {
      const actions = ACTION_CATEGORIES[categoryFilter as keyof typeof ACTION_CATEGORIES] || [];
      result = result.filter((l) => actions.some((a) => l.action.includes(a)));
    }
    return result;
  }, [digitalSignatureLogs, search, categoryFilter]);

  const pagedLogs = filteredLogs.slice((page - 1) * pageSize, page * pageSize);
  const totalPages = Math.ceil(filteredLogs.length / pageSize);

  // Analytics
  const analytics = useMemo(() => {
    const now = Date.now();
    const last7d = digitalSignatureLogs.filter(
      (l) => new Date(l.createdAt).getTime() > now - 7 * 86400000
    );

    const signingCount = digitalSignatureLogs.filter((l) =>
      ACTION_CATEGORIES.signing.some((a) => l.action.includes(a))
    ).length;
    const keyCount = digitalSignatureLogs.filter((l) =>
      ACTION_CATEGORIES.keys.some((a) => l.action.includes(a))
    ).length;
    const caCount = digitalSignatureLogs.filter((l) =>
      ACTION_CATEGORIES.ca.some((a) => l.action.includes(a))
    ).length;
    const certCount = digitalSignatureLogs.filter((l) =>
      ACTION_CATEGORIES.certificates.some((a) => l.action.includes(a))
    ).length;

    // Daily activity for last 7 days
    const dailyActivity: { date: string; signing: number; keys: number; ca: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now - i * 86400000);
      const dateStr = d.toLocaleDateString(isTh ? "th-TH" : "en-US", { month: "short", day: "numeric" });
      const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
      const dayEnd = dayStart + 86400000;
      const dayLogs = last7d.filter((l) => {
        const t = new Date(l.createdAt).getTime();
        return t >= dayStart && t < dayEnd;
      });
      dailyActivity.push({
        date: dateStr,
        signing: dayLogs.filter((l) => ACTION_CATEGORIES.signing.some((a) => l.action.includes(a))).length,
        keys: dayLogs.filter((l) => ACTION_CATEGORIES.keys.some((a) => l.action.includes(a))).length,
        ca: dayLogs.filter((l) => ACTION_CATEGORIES.ca.some((a) => l.action.includes(a))).length,
      });
    }

    return { signingCount, keyCount, caCount, certCount, total: digitalSignatureLogs.length, last7dCount: last7d.length, dailyActivity };
  }, [digitalSignatureLogs, isTh]);

  const maxDaily = Math.max(...analytics.dailyActivity.map((d) => d.signing + d.keys + d.ca), 1);

  const getActionIcon = (action: string) => {
    if (ACTION_CATEGORIES.signing.some((a) => action.includes(a))) return <PenLine className="h-4 w-4 text-green-600" />;
    if (ACTION_CATEGORIES.keys.some((a) => action.includes(a))) return <KeyRound className="h-4 w-4 text-blue-600" />;
    if (ACTION_CATEGORIES.ca.some((a) => action.includes(a))) return <Settings className="h-4 w-4 text-purple-600" />;
    if (ACTION_CATEGORIES.certificates.some((a) => action.includes(a))) return <ShieldCheck className="h-4 w-4 text-amber-600" />;
    return <Activity className="h-4 w-4 text-gray-500" />;
  };

  const getActionBadge = (action: string) => {
    if (action.includes("sign") || action.includes("signed")) return { color: "bg-green-100 text-green-800 border-green-200", label: isTh ? "ลงนาม" : "Signing" };
    if (action.includes("approve") || action.includes("approved")) return { color: "bg-emerald-100 text-emerald-800 border-emerald-200", label: isTh ? "อนุมัติ" : "Approved" };
    if (action.includes("reject") || action.includes("rejected")) return { color: "bg-red-100 text-red-800 border-red-200", label: isTh ? "ปฏิเสธ" : "Rejected" };
    if (action.includes("revoke")) return { color: "bg-red-100 text-red-800 border-red-200", label: isTh ? "เพิกถอน" : "Revoked" };
    if (action.includes("generate") || action.includes("create")) return { color: "bg-blue-100 text-blue-800 border-blue-200", label: isTh ? "สร้าง" : "Created" };
    if (action.includes("update")) return { color: "bg-amber-100 text-amber-800 border-amber-200", label: isTh ? "แก้ไข" : "Updated" };
    if (action.includes("delete")) return { color: "bg-red-100 text-red-800 border-red-200", label: isTh ? "ลบ" : "Deleted" };
    if (action.includes("expired")) return { color: "bg-orange-100 text-orange-800 border-orange-200", label: isTh ? "หมดอายุ" : "Expired" };
    if (action.includes("verify")) return { color: "bg-cyan-100 text-cyan-800 border-cyan-200", label: isTh ? "ตรวจสอบ" : "Verified" };
    if (action.includes("request")) return { color: "bg-indigo-100 text-indigo-800 border-indigo-200", label: isTh ? "ขอ" : "Requested" };
    if (action.includes("test")) return { color: "bg-gray-100 text-gray-800 border-gray-200", label: isTh ? "ทดสอบ" : "Tested" };
    return { color: "bg-gray-100 text-gray-700 border-gray-200", label: action };
  };

  const formatDetails = (details: any): string => {
    if (!details) return "-";
    try {
      const d = typeof details === "string" ? JSON.parse(details) : details;
      const parts: string[] = [];
      if (d.documentType) parts.push(`Doc: ${d.documentType}`);
      if (d.keyAlias) parts.push(`Key: ${d.keyAlias}`);
      if (d.algorithm) parts.push(`Algo: ${d.algorithm}`);
      if (d.provider) parts.push(`CA: ${d.provider}`);
      if (d.complianceLevel) parts.push(`Level: ${d.complianceLevel}`);
      if (d.verificationCode) parts.push(`Code: ${d.verificationCode}`);
      if (d.reason) parts.push(`Reason: ${d.reason}`);
      if (parts.length > 0) return parts.join(" | ");
      return JSON.stringify(d).slice(0, 100);
    } catch {
      return String(details).slice(0, 100);
    }
  };

  const handleExportCsv = () => {
    exportCsv.mutate({
      startDate,
      action: categoryFilter !== "all" ? categoryFilter : undefined,
    });
  };

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <History className="h-6 w-6 text-green-600" />
              {isTh ? "Audit Trail — ลายเซ็นดิจิทัล" : "Digital Signature Audit Trail"}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              {isTh
                ? "ติดตามการเซ็นเอกสาร, การจัดการ Key, การเปลี่ยนแปลง CA Config ตาม พ.ร.บ.ธุรกรรมอิเล็กทรอนิกส์ พ.ศ. 2544"
                : "Track document signing, key management, CA config changes per Electronic Transactions Act B.E. 2544"}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleExportCsv} disabled={exportCsv.isPending} className="gap-1.5">
              <Download className="h-4 w-4" />
              {isTh ? "ส่งออก CSV" : "Export CSV"}
            </Button>
            <Button variant="outline" size="sm" onClick={() => refetch()} className="gap-1.5">
              <RefreshCw className="h-4 w-4" />
              {isTh ? "รีเฟรช" : "Refresh"}
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {[
            { icon: PenLine, label: isTh ? "ลงนามเอกสาร" : "Signatures", value: analytics.signingCount, color: "text-green-600", bg: "bg-green-50 dark:bg-green-950/30" },
            { icon: KeyRound, label: isTh ? "จัดการ Key" : "Key Mgmt", value: analytics.keyCount, color: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-950/30" },
            { icon: Settings, label: isTh ? "CA Config" : "CA Config", value: analytics.caCount, color: "text-purple-600", bg: "bg-purple-50 dark:bg-purple-950/30" },
            { icon: ShieldCheck, label: isTh ? "ใบรับรอง" : "Certificates", value: analytics.certCount, color: "text-amber-600", bg: "bg-amber-50 dark:bg-amber-950/30" },
            { icon: Activity, label: isTh ? "7 วันล่าสุด" : "Last 7 Days", value: analytics.last7dCount, color: "text-cyan-600", bg: "bg-cyan-50 dark:bg-cyan-950/30" },
          ].map((s, i) => (
            <Card key={i}>
              <CardContent className="p-3 flex items-center gap-3">
                <div className={`h-9 w-9 rounded-lg ${s.bg} flex items-center justify-center shrink-0`}>
                  <s.icon className={`h-4 w-4 ${s.color}`} />
                </div>
                <div>
                  <p className="text-xl font-bold">{s.value}</p>
                  <p className="text-[10px] text-muted-foreground">{s.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3 lg:w-auto lg:inline-grid">
            <TabsTrigger value="timeline" className="gap-1.5">
              <History className="h-4 w-4" />
              <span className="hidden sm:inline">{isTh ? "Timeline" : "Timeline"}</span>
            </TabsTrigger>
            <TabsTrigger value="chart" className="gap-1.5">
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">{isTh ? "กราฟ" : "Charts"}</span>
            </TabsTrigger>
            <TabsTrigger value="table" className="gap-1.5">
              <FileText className="h-4 w-4" />
              <span className="hidden sm:inline">{isTh ? "ตาราง" : "Table"}</span>
            </TabsTrigger>
          </TabsList>

          {/* ═══ Timeline Tab ═══ */}
          <TabsContent value="timeline" className="space-y-4 mt-4">
            {/* Filters */}
            <div className="flex flex-wrap gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={isTh ? "ค้นหาผู้ใช้, action, resource..." : "Search user, action, resource..."}
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                  className="pl-9"
                />
              </div>
              <Select value={categoryFilter} onValueChange={(v) => { setCategoryFilter(v); setPage(1); }}>
                <SelectTrigger className="w-[160px]">
                  <Filter className="h-4 w-4 mr-1" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{isTh ? "ทั้งหมด" : "All"}</SelectItem>
                  <SelectItem value="signing">{isTh ? "ลงนามเอกสาร" : "Signing"}</SelectItem>
                  <SelectItem value="keys">{isTh ? "จัดการ Key" : "Key Mgmt"}</SelectItem>
                  <SelectItem value="ca">{isTh ? "CA Config" : "CA Config"}</SelectItem>
                  <SelectItem value="certificates">{isTh ? "ใบรับรอง" : "Certificates"}</SelectItem>
                </SelectContent>
              </Select>
              <Select value={dateRange} onValueChange={(v) => setDateRange(v as any)}>
                <SelectTrigger className="w-[130px]">
                  <Clock className="h-4 w-4 mr-1" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7d">{isTh ? "7 วัน" : "7 Days"}</SelectItem>
                  <SelectItem value="30d">{isTh ? "30 วัน" : "30 Days"}</SelectItem>
                  <SelectItem value="90d">{isTh ? "90 วัน" : "90 Days"}</SelectItem>
                  <SelectItem value="all">{isTh ? "ทั้งหมด" : "All"}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Timeline View */}
            {isLoading ? (
              <div className="flex justify-center py-10">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
              </div>
            ) : pagedLogs.length === 0 ? (
              <Card>
                <CardContent className="py-16 text-center">
                  <Shield className="h-12 w-12 mx-auto mb-3 text-muted-foreground/30" />
                  <p className="text-muted-foreground">{isTh ? "ไม่พบรายการ Audit Trail" : "No audit trail entries found"}</p>
                </CardContent>
              </Card>
            ) : (
              <div className="relative">
                {/* Timeline line */}
                <div className="absolute left-[23px] top-0 bottom-0 w-0.5 bg-border" />

                <div className="space-y-1">
                  {pagedLogs.map((log, idx) => {
                    const badge = getActionBadge(log.action);
                    const prevLog = idx > 0 ? pagedLogs[idx - 1] : null;
                    const currentDate = new Date(log.createdAt).toLocaleDateString(isTh ? "th-TH" : "en-US", { year: "numeric", month: "long", day: "numeric" });
                    const prevDate = prevLog ? new Date(prevLog.createdAt).toLocaleDateString(isTh ? "th-TH" : "en-US", { year: "numeric", month: "long", day: "numeric" }) : null;
                    const showDateHeader = currentDate !== prevDate;

                    return (
                      <div key={log.id}>
                        {showDateHeader && (
                          <div className="flex items-center gap-3 py-2 pl-12 mb-1">
                            <Badge variant="outline" className="text-xs font-medium bg-background">
                              {currentDate}
                            </Badge>
                          </div>
                        )}
                        <div className="flex items-start gap-3 pl-2 py-2 hover:bg-muted/30 rounded-lg transition-colors group">
                          {/* Timeline dot */}
                          <div className="relative z-10 mt-1 shrink-0">
                            <div className="w-[18px] h-[18px] rounded-full bg-background border-2 border-border flex items-center justify-center group-hover:border-primary transition-colors">
                              <div className="w-2 h-2 rounded-full bg-primary/60" />
                            </div>
                          </div>

                          {/* Content */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              {getActionIcon(log.action)}
                              <span className="font-medium text-sm">{log.userName || (isTh ? "ระบบ" : "System")}</span>
                              <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${badge.color}`}>
                                {badge.label}
                              </Badge>
                              <span className="text-xs text-muted-foreground">
                                {log.action.replace(/_/g, " ")}
                              </span>
                            </div>
                            <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {new Date(log.createdAt).toLocaleTimeString(isTh ? "th-TH" : "en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                              </span>
                              {log.resource && (
                                <span className="flex items-center gap-1">
                                  <FileText className="h-3 w-3" />
                                  {log.resource}{log.resourceId ? ` #${log.resourceId}` : ""}
                                </span>
                              )}
                              {log.ipAddress && (
                                <span className="font-mono">{log.ipAddress}</span>
                              )}
                            </div>
                            {log.details && (
                              <p className="text-xs text-muted-foreground mt-1 bg-muted/50 rounded px-2 py-1 max-w-full truncate">
                                {formatDetails(log.details)}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  {isTh ? `แสดง ${(page - 1) * pageSize + 1}-${Math.min(page * pageSize, filteredLogs.length)} จาก ${filteredLogs.length} รายการ` : `Showing ${(page - 1) * pageSize + 1}-${Math.min(page * pageSize, filteredLogs.length)} of ${filteredLogs.length}`}
                </p>
                <div className="flex gap-1">
                  <Button variant="outline" size="sm" onClick={() => setPage(page - 1)} disabled={page <= 1}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm" disabled className="min-w-[60px]">
                    {page} / {totalPages}
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setPage(page + 1)} disabled={page >= totalPages}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </TabsContent>

          {/* ═══ Charts Tab ═══ */}
          <TabsContent value="chart" className="space-y-4 mt-4">
            {/* 7-Day Activity Chart */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-green-600" />
                  {isTh ? "กิจกรรม 7 วันย้อนหลัง" : "7-Day Activity"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-end gap-2 h-40">
                  {analytics.dailyActivity.map((d, i) => {
                    const total = d.signing + d.keys + d.ca;
                    const sigPct = total > 0 ? (d.signing / total) * 100 : 0;
                    const keyPct = total > 0 ? (d.keys / total) * 100 : 0;
                    return (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1">
                        <span className="text-[10px] text-muted-foreground font-medium">{total}</span>
                        <div className="w-full flex flex-col rounded-t overflow-hidden" style={{ height: `${Math.max((total / maxDaily) * 100, 4)}%`, minHeight: "4px" }}>
                          <div className="bg-green-500" style={{ height: `${sigPct}%` }} />
                          <div className="bg-blue-500" style={{ height: `${keyPct}%` }} />
                          <div className="bg-purple-500 flex-1" />
                        </div>
                        <span className="text-[10px] text-muted-foreground">{d.date}</span>
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center justify-center gap-4 mt-3 text-xs">
                  <span className="flex items-center gap-1"><div className="w-3 h-3 rounded bg-green-500" />{isTh ? "ลงนาม" : "Signing"}</span>
                  <span className="flex items-center gap-1"><div className="w-3 h-3 rounded bg-blue-500" />{isTh ? "Key" : "Keys"}</span>
                  <span className="flex items-center gap-1"><div className="w-3 h-3 rounded bg-purple-500" />CA</span>
                </div>
              </CardContent>
            </Card>

            {/* Category Breakdown */}
            <div className="grid md:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">{isTh ? "สัดส่วนตามหมวดหมู่" : "Category Distribution"}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[
                      { label: isTh ? "ลงนามเอกสาร" : "Document Signing", count: analytics.signingCount, color: "bg-green-500", icon: PenLine },
                      { label: isTh ? "จัดการ Key" : "Key Management", count: analytics.keyCount, color: "bg-blue-500", icon: KeyRound },
                      { label: "CA Config", count: analytics.caCount, color: "bg-purple-500", icon: Settings },
                      { label: isTh ? "ใบรับรอง" : "Certificates", count: analytics.certCount, color: "bg-amber-500", icon: ShieldCheck },
                    ].map((cat) => (
                      <div key={cat.label} className="flex items-center gap-3">
                        <cat.icon className="h-4 w-4 text-muted-foreground shrink-0" />
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm">{cat.label}</span>
                            <span className="text-xs text-muted-foreground">{cat.count}</span>
                          </div>
                          <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                            <div className={`h-full ${cat.color} rounded-full transition-all`} style={{ width: `${analytics.total > 0 ? (cat.count / analytics.total) * 100 : 0}%` }} />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Compliance Summary */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Shield className="h-4 w-4 text-green-600" />
                    {isTh ? "สรุปการปฏิบัติตามกฎหมาย" : "Legal Compliance Summary"}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3 p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-900/30">
                      <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium text-sm text-green-800 dark:text-green-300">
                          {isTh ? "พ.ร.บ.ธุรกรรมอิเล็กทรอนิกส์ พ.ศ. 2544" : "Electronic Transactions Act B.E. 2544"}
                        </p>
                        <p className="text-xs text-green-600 dark:text-green-400 mt-0.5">
                          {isTh ? "มาตรา 9, 26, 28 — ลายเซ็นอิเล็กทรอนิกส์ Type 1-3 รองรับครบ" : "§9, 26, 28 — Type 1-3 e-signatures fully supported"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-900/30">
                      <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium text-sm text-green-800 dark:text-green-300">
                          {isTh ? "Audit Trail ครบถ้วน" : "Complete Audit Trail"}
                        </p>
                        <p className="text-xs text-green-600 dark:text-green-400 mt-0.5">
                          {isTh ? "บันทึกผู้ลงนาม, เวลา, IP, รายละเอียด, verification code ทุกครั้ง" : "Records signer, time, IP, details, verification code every time"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-900/30">
                      <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium text-sm text-green-800 dark:text-green-300">
                          {isTh ? "ส่งออก CSV ได้" : "CSV Export Available"}
                        </p>
                        <p className="text-xs text-green-600 dark:text-green-400 mt-0.5">
                          {isTh ? "สำหรับส่งรายงานให้หน่วยงานกำกับดูแลหรือผู้ตรวจสอบ" : "For regulatory reporting or auditor review"}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* ═══ Table Tab ═══ */}
          <TabsContent value="table" className="space-y-4 mt-4">
            {/* Filters */}
            <div className="flex flex-wrap gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={isTh ? "ค้นหา..." : "Search..."}
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                  className="pl-9"
                />
              </div>
              <Select value={categoryFilter} onValueChange={(v) => { setCategoryFilter(v); setPage(1); }}>
                <SelectTrigger className="w-[160px]">
                  <Filter className="h-4 w-4 mr-1" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{isTh ? "ทั้งหมด" : "All"}</SelectItem>
                  <SelectItem value="signing">{isTh ? "ลงนาม" : "Signing"}</SelectItem>
                  <SelectItem value="keys">{isTh ? "Key" : "Keys"}</SelectItem>
                  <SelectItem value="ca">CA</SelectItem>
                  <SelectItem value="certificates">{isTh ? "ใบรับรอง" : "Certs"}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="text-left px-3 py-2.5 font-medium">{isTh ? "เวลา" : "Time"}</th>
                        <th className="text-left px-3 py-2.5 font-medium">{isTh ? "ผู้ใช้" : "User"}</th>
                        <th className="text-left px-3 py-2.5 font-medium">{isTh ? "การกระทำ" : "Action"}</th>
                        <th className="text-left px-3 py-2.5 font-medium">{isTh ? "ทรัพยากร" : "Resource"}</th>
                        <th className="text-left px-3 py-2.5 font-medium">{isTh ? "รายละเอียด" : "Details"}</th>
                        <th className="text-left px-3 py-2.5 font-medium">IP</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pagedLogs.map((log) => {
                        const badge = getActionBadge(log.action);
                        return (
                          <tr key={log.id} className="border-b hover:bg-muted/30">
                            <td className="px-3 py-2 text-xs text-muted-foreground whitespace-nowrap">
                              <Clock className="h-3 w-3 inline mr-1" />
                              {new Date(log.createdAt).toLocaleString(isTh ? "th-TH" : "en-US")}
                            </td>
                            <td className="px-3 py-2 text-sm font-medium">{log.userName || (isTh ? "ระบบ" : "System")}</td>
                            <td className="px-3 py-2">
                              <Badge variant="outline" className={`text-[10px] ${badge.color}`}>
                                {getActionIcon(log.action)}
                                <span className="ml-1">{log.action.replace(/_/g, " ")}</span>
                              </Badge>
                            </td>
                            <td className="px-3 py-2 text-xs">
                              {log.resource && (
                                <span className="font-mono bg-muted px-1.5 py-0.5 rounded">
                                  {log.resource}{log.resourceId ? `#${log.resourceId}` : ""}
                                </span>
                              )}
                            </td>
                            <td className="px-3 py-2 text-xs text-muted-foreground max-w-[250px] truncate">
                              {formatDetails(log.details)}
                            </td>
                            <td className="px-3 py-2 text-xs font-mono text-muted-foreground">{log.ipAddress || "-"}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  {pagedLogs.length === 0 && (
                    <div className="text-center py-10 text-muted-foreground">
                      <Shield className="h-10 w-10 mx-auto mb-2 opacity-30" />
                      <p>{isTh ? "ไม่พบรายการ" : "No entries found"}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  {isTh ? `${(page - 1) * pageSize + 1}-${Math.min(page * pageSize, filteredLogs.length)} จาก ${filteredLogs.length}` : `${(page - 1) * pageSize + 1}-${Math.min(page * pageSize, filteredLogs.length)} of ${filteredLogs.length}`}
                </p>
                <div className="flex gap-1">
                  <Button variant="outline" size="sm" onClick={() => setPage(page - 1)} disabled={page <= 1}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm" disabled className="min-w-[60px]">
                    {page} / {totalPages}
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setPage(page + 1)} disabled={page >= totalPages}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
