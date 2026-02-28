import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import {
  ShieldCheck, ShieldAlert, Clock, AlertTriangle, CheckCircle2, XCircle,
  RefreshCw, ArrowUpRight, BarChart3, TrendingUp, Filter, ChevronLeft, ChevronRight,
} from "lucide-react";

const AGENCY_LABELS: Record<string, { th: string; en: string; color: string }> = {
  thaid: { th: "ThaID (ยืนยันตัวตน)", en: "ThaID (Identity)", color: "bg-blue-500" },
  dbd: { th: "กรมพัฒนาธุรกิจการค้า", en: "DBD (Business)", color: "bg-green-500" },
  court: { th: "ศาลยุติธรรม", en: "Court of Justice", color: "bg-purple-500" },
  led: { th: "กรมบังคับคดี", en: "Legal Execution Dept", color: "bg-orange-500" },
};

const STATUS_LABELS: Record<string, { th: string; en: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  pending: { th: "รอดำเนินการ", en: "Pending", variant: "secondary" },
  in_progress: { th: "กำลังตรวจสอบ", en: "In Progress", variant: "default" },
  passed: { th: "ผ่าน", en: "Passed", variant: "default" },
  failed: { th: "ไม่ผ่าน", en: "Failed", variant: "destructive" },
  error: { th: "ข้อผิดพลาด", en: "Error", variant: "destructive" },
  expired: { th: "หมดอายุ", en: "Expired", variant: "outline" },
  not_required: { th: "ไม่จำเป็น", en: "Not Required", variant: "outline" },
};

const GATE_TYPE_LABELS: Record<string, { th: string; en: string }> = {
  external_verification: { th: "ตรวจสอบหน่วยงานภายนอก", en: "External Verification" },
  field_inspection: { th: "ตรวจสอบพื้นที่", en: "Field Inspection" },
  governor_approval: { th: "ผู้ว่าราชการจังหวัดอนุมัติ", en: "Governor Approval" },
  committee_approval: { th: "คณะกรรมการอนุมัติ", en: "Committee Approval" },
};

export default function VerificationDashboard() {
  const { t, language: lang } = useI18n();
  const [agencyFilter, setAgencyFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const pageSize = 15;

  const { data: stats, isLoading: statsLoading } = trpc.verificationDashboard.stats.useQuery();
  const { data: trend } = trpc.verificationDashboard.trend.useQuery({ days: 30 });
  const { data: overdue, refetch: refetchOverdue } = trpc.verificationDashboard.overdue.useQuery();
  const { data: records, isLoading: recordsLoading } = trpc.verificationDashboard.records.useQuery({
    agencyCode: agencyFilter !== "all" ? agencyFilter : undefined,
    status: statusFilter !== "all" ? statusFilter : undefined,
    page,
    pageSize,
  });

  const escalateMut = trpc.verificationDashboard.escalate.useMutation({
    onSuccess: () => {
      toast.success(lang === "th" ? "ส่งต่อผู้บังคับบัญชาแล้ว" : "Escalated to supervisor");
      refetchOverdue();
    },
  });

  const autoEscalateMut = trpc.verificationDashboard.autoEscalate.useMutation({
    onSuccess: (data) => {
      toast.success(
        lang === "th"
          ? `ส่งต่อ ${data.escalated} รายการจากทั้งหมด ${data.totalOverdue} รายการที่เกินกำหนด`
          : `Escalated ${data.escalated} of ${data.totalOverdue} overdue items`
      );
      refetchOverdue();
    },
  });

  const totalPages = records ? Math.ceil(records.total / pageSize) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <ShieldCheck className="h-7 w-7 text-primary" />
            {lang === "th" ? "แดชบอร์ดการตรวจสอบ" : "Verification Dashboard"}
          </h1>
          <p className="text-muted-foreground mt-1">
            {lang === "th"
              ? "ภาพรวมสถานะการตรวจสอบคุณสมบัติจากหน่วยงานภายนอกทั้งหมด"
              : "Overview of all external agency verification statuses"}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => autoEscalateMut.mutate()}
          disabled={autoEscalateMut.isPending || !overdue?.length}
        >
          <AlertTriangle className="h-4 w-4 mr-2" />
          {lang === "th" ? "ส่งต่อรายการเกินกำหนดทั้งหมด" : "Escalate All Overdue"}
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                <BarChart3 className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{lang === "th" ? "ทั้งหมด" : "Total"}</p>
                <p className="text-2xl font-bold">{stats?.total || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-yellow-100 dark:bg-yellow-900/30">
                <Clock className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{lang === "th" ? "รอดำเนินการ" : "Pending"}</p>
                <p className="text-2xl font-bold">{stats?.pending || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{lang === "th" ? "ผ่าน" : "Passed"}</p>
                <p className="text-2xl font-bold">{stats?.passed || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900/30">
                <XCircle className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{lang === "th" ? "ไม่ผ่าน" : "Failed"}</p>
                <p className="text-2xl font-bold">{stats?.failed || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-orange-100 dark:bg-orange-900/30">
                <AlertTriangle className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{lang === "th" ? "เกินกำหนด" : "Overdue"}</p>
                <p className="text-2xl font-bold text-orange-600">{stats?.overdue || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="byAgency" className="space-y-4">
        <TabsList>
          <TabsTrigger value="byAgency">
            {lang === "th" ? "ตามหน่วยงาน" : "By Agency"}
          </TabsTrigger>
          <TabsTrigger value="byGate">
            {lang === "th" ? "ตาม Gate" : "By Gate Type"}
          </TabsTrigger>
          <TabsTrigger value="overdue">
            {lang === "th" ? `เกินกำหนด (${overdue?.length || 0})` : `Overdue (${overdue?.length || 0})`}
          </TabsTrigger>
          <TabsTrigger value="records">
            {lang === "th" ? "รายการทั้งหมด" : "All Records"}
          </TabsTrigger>
        </TabsList>

        {/* By Agency Tab */}
        <TabsContent value="byAgency">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                {lang === "th" ? "สถิติตามหน่วยงาน" : "Statistics by Agency"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <div className="text-center py-8 text-muted-foreground">{lang === "th" ? "กำลังโหลด..." : "Loading..."}</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {stats?.byAgency.map((agency) => {
                    const label = AGENCY_LABELS[agency.agencyCode] || { th: agency.agencyName, en: agency.agencyCode, color: "bg-gray-500" };
                    const total = Number(agency.total);
                    const passed = Number(agency.passed);
                    const failed = Number(agency.failed);
                    const pending = Number(agency.pending);
                    const error = Number(agency.error);
                    const passRate = total > 0 ? Math.round((passed / total) * 100) : 0;
                    return (
                      <Card key={agency.agencyCode} className="border">
                        <CardContent className="pt-4">
                          <div className="flex items-center gap-3 mb-3">
                            <div className={`w-3 h-3 rounded-full ${label.color}`} />
                            <h3 className="font-semibold">{lang === "th" ? label.th : label.en}</h3>
                            <Badge variant="outline" className="ml-auto">{total} {lang === "th" ? "รายการ" : "items"}</Badge>
                          </div>
                          <div className="grid grid-cols-4 gap-2 text-center text-sm">
                            <div>
                              <p className="text-yellow-600 font-semibold">{pending}</p>
                              <p className="text-muted-foreground text-xs">{lang === "th" ? "รอ" : "Pending"}</p>
                            </div>
                            <div>
                              <p className="text-green-600 font-semibold">{passed}</p>
                              <p className="text-muted-foreground text-xs">{lang === "th" ? "ผ่าน" : "Passed"}</p>
                            </div>
                            <div>
                              <p className="text-red-600 font-semibold">{failed}</p>
                              <p className="text-muted-foreground text-xs">{lang === "th" ? "ไม่ผ่าน" : "Failed"}</p>
                            </div>
                            <div>
                              <p className="text-orange-600 font-semibold">{error}</p>
                              <p className="text-muted-foreground text-xs">{lang === "th" ? "ผิดพลาด" : "Error"}</p>
                            </div>
                          </div>
                          {/* Pass rate bar */}
                          <div className="mt-3">
                            <div className="flex justify-between text-xs text-muted-foreground mb-1">
                              <span>{lang === "th" ? "อัตราผ่าน" : "Pass Rate"}</span>
                              <span>{passRate}%</span>
                            </div>
                            <div className="h-2 bg-muted rounded-full overflow-hidden">
                              <div className="h-full bg-green-500 rounded-full transition-all" style={{ width: `${passRate}%` }} />
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                  {(!stats?.byAgency || stats.byAgency.length === 0) && (
                    <div className="col-span-2 text-center py-8 text-muted-foreground">
                      {lang === "th" ? "ยังไม่มีข้อมูลการตรวจสอบ" : "No verification data yet"}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Trend Chart (simple text-based) */}
          {trend && trend.length > 0 && (
            <Card className="mt-4">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  {lang === "th" ? "แนวโน้มผลตรวจสอบ (30 วัน)" : "Verification Trend (30 days)"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{lang === "th" ? "วันที่" : "Date"}</TableHead>
                      <TableHead className="text-center text-green-600">{lang === "th" ? "ผ่าน" : "Passed"}</TableHead>
                      <TableHead className="text-center text-red-600">{lang === "th" ? "ไม่ผ่าน" : "Failed"}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {trend.map((row) => (
                      <TableRow key={row.date}>
                        <TableCell>{row.date ? new Date(row.date).toLocaleDateString(lang === "th" ? "th-TH" : "en-US") : "-"}</TableCell>
                        <TableCell className="text-center">
                          <Badge variant="outline" className="text-green-600 border-green-300">{Number(row.passed)}</Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge variant="outline" className="text-red-600 border-red-300">{Number(row.failed)}</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* By Gate Type Tab */}
        <TabsContent value="byGate">
          <Card>
            <CardHeader>
              <CardTitle>{lang === "th" ? "สถิติตามประเภท Gate" : "Statistics by Gate Type"}</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{lang === "th" ? "ประเภท" : "Type"}</TableHead>
                    <TableHead className="text-center">{lang === "th" ? "ทั้งหมด" : "Total"}</TableHead>
                    <TableHead className="text-center">{lang === "th" ? "รอ" : "Pending"}</TableHead>
                    <TableHead className="text-center">{lang === "th" ? "ผ่าน" : "Passed"}</TableHead>
                    <TableHead className="text-center">{lang === "th" ? "ไม่ผ่าน" : "Failed"}</TableHead>
                    <TableHead className="text-center">{lang === "th" ? "ยกเว้น" : "Waived"}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stats?.byGateType.map((gate) => {
                    const label = GATE_TYPE_LABELS[gate.gateType] || { th: gate.gateType, en: gate.gateType };
                    return (
                      <TableRow key={gate.gateType}>
                        <TableCell className="font-medium">{lang === "th" ? label.th : label.en}</TableCell>
                        <TableCell className="text-center">{Number(gate.total)}</TableCell>
                        <TableCell className="text-center text-yellow-600">{Number(gate.pending)}</TableCell>
                        <TableCell className="text-center text-green-600">{Number(gate.passed)}</TableCell>
                        <TableCell className="text-center text-red-600">{Number(gate.failed)}</TableCell>
                        <TableCell className="text-center text-blue-600">{Number(gate.waived)}</TableCell>
                      </TableRow>
                    );
                  })}
                  {(!stats?.byGateType || stats.byGateType.length === 0) && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        {lang === "th" ? "ยังไม่มีข้อมูล Gate" : "No gate data yet"}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Overdue Tab */}
        <TabsContent value="overdue">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-orange-500" />
                {lang === "th" ? "รายการเกินกำหนด SLA" : "SLA Overdue Items"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{lang === "th" ? "คำขอ" : "Application"}</TableHead>
                    <TableHead>{lang === "th" ? "หน่วยงาน" : "Agency"}</TableHead>
                    <TableHead>{lang === "th" ? "กำหนด SLA" : "SLA Deadline"}</TableHead>
                    <TableHead>{lang === "th" ? "เกินกำหนด" : "Overdue By"}</TableHead>
                    <TableHead>{lang === "th" ? "สถานะ" : "Status"}</TableHead>
                    <TableHead>{lang === "th" ? "ดำเนินการ" : "Action"}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {overdue?.map((v) => {
                    const label = AGENCY_LABELS[v.agencyCode] || { th: v.agencyName, en: v.agencyCode, color: "bg-gray-500" };
                    const deadline = v.slaDeadline ? new Date(v.slaDeadline) : null;
                    const overdueDays = deadline ? Math.ceil((Date.now() - deadline.getTime()) / (1000 * 60 * 60 * 24)) : 0;
                    return (
                      <TableRow key={v.id}>
                        <TableCell className="font-mono">#{v.applicationId}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${label.color}`} />
                            {lang === "th" ? label.th : label.en}
                          </div>
                        </TableCell>
                        <TableCell>
                          {deadline ? deadline.toLocaleDateString(lang === "th" ? "th-TH" : "en-US") : "-"}
                        </TableCell>
                        <TableCell>
                          <Badge variant="destructive">{overdueDays} {lang === "th" ? "วัน" : "days"}</Badge>
                        </TableCell>
                        <TableCell>
                          {v.escalated ? (
                            <Badge variant="outline" className="text-orange-600 border-orange-300">
                              {lang === "th" ? "ส่งต่อแล้ว" : "Escalated"}
                            </Badge>
                          ) : (
                            <Badge variant="secondary">{lang === "th" ? "รอดำเนินการ" : "Pending"}</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          {!v.escalated && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => escalateMut.mutate({ verificationId: v.id, escalatedTo: "ผู้บังคับบัญชา" })}
                              disabled={escalateMut.isPending}
                            >
                              <ArrowUpRight className="h-3 w-3 mr-1" />
                              {lang === "th" ? "ส่งต่อ" : "Escalate"}
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  {(!overdue || overdue.length === 0) && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        <CheckCircle2 className="h-8 w-8 mx-auto mb-2 text-green-500" />
                        {lang === "th" ? "ไม่มีรายการเกินกำหนด" : "No overdue items"}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* All Records Tab */}
        <TabsContent value="records">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Filter className="h-5 w-5" />
                  {lang === "th" ? "รายการตรวจสอบทั้งหมด" : "All Verification Records"}
                </span>
                <div className="flex gap-2">
                  <Select value={agencyFilter} onValueChange={(v) => { setAgencyFilter(v); setPage(1); }}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{lang === "th" ? "ทุกหน่วยงาน" : "All Agencies"}</SelectItem>
                      <SelectItem value="thaid">ThaID</SelectItem>
                      <SelectItem value="dbd">{lang === "th" ? "กรมพัฒนาธุรกิจการค้า" : "DBD"}</SelectItem>
                      <SelectItem value="court">{lang === "th" ? "ศาลยุติธรรม" : "Court"}</SelectItem>
                      <SelectItem value="led">{lang === "th" ? "กรมบังคับคดี" : "LED"}</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}>
                    <SelectTrigger className="w-[160px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{lang === "th" ? "ทุกสถานะ" : "All Status"}</SelectItem>
                      <SelectItem value="pending">{lang === "th" ? "รอดำเนินการ" : "Pending"}</SelectItem>
                      <SelectItem value="in_progress">{lang === "th" ? "กำลังตรวจสอบ" : "In Progress"}</SelectItem>
                      <SelectItem value="passed">{lang === "th" ? "ผ่าน" : "Passed"}</SelectItem>
                      <SelectItem value="failed">{lang === "th" ? "ไม่ผ่าน" : "Failed"}</SelectItem>
                      <SelectItem value="error">{lang === "th" ? "ข้อผิดพลาด" : "Error"}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recordsLoading ? (
                <div className="text-center py-8 text-muted-foreground">{lang === "th" ? "กำลังโหลด..." : "Loading..."}</div>
              ) : (
                <>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>#</TableHead>
                        <TableHead>{lang === "th" ? "คำขอ" : "Application"}</TableHead>
                        <TableHead>{lang === "th" ? "หน่วยงาน" : "Agency"}</TableHead>
                        <TableHead>{lang === "th" ? "สถานะ" : "Status"}</TableHead>
                        <TableHead>{lang === "th" ? "ส่งคำขอ" : "Requested"}</TableHead>
                        <TableHead>{lang === "th" ? "ตอบกลับ" : "Responded"}</TableHead>
                        <TableHead>SLA</TableHead>
                        <TableHead>{lang === "th" ? "หมายเหตุ" : "Notes"}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {records?.records.map((r) => {
                        const label = AGENCY_LABELS[r.agencyCode] || { th: r.agencyName, en: r.agencyCode, color: "bg-gray-500" };
                        const statusLabel = STATUS_LABELS[r.status] || { th: r.status, en: r.status, variant: "outline" as const };
                        const isOverdue = r.slaDeadline && new Date(r.slaDeadline) < new Date() && ["pending", "in_progress"].includes(r.status);
                        return (
                          <TableRow key={r.id} className={isOverdue ? "bg-orange-50 dark:bg-orange-950/20" : ""}>
                            <TableCell className="font-mono text-xs">{r.id}</TableCell>
                            <TableCell className="font-mono">#{r.applicationId}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <div className={`w-2 h-2 rounded-full ${label.color}`} />
                                <span className="text-sm">{lang === "th" ? label.th : label.en}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant={statusLabel.variant}>
                                {lang === "th" ? statusLabel.th : statusLabel.en}
                              </Badge>
                              {r.escalated && (
                                <Badge variant="outline" className="ml-1 text-orange-600 border-orange-300 text-xs">
                                  <ArrowUpRight className="h-3 w-3" />
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell className="text-xs">
                              {r.requestedAt ? new Date(r.requestedAt).toLocaleDateString(lang === "th" ? "th-TH" : "en-US") : "-"}
                            </TableCell>
                            <TableCell className="text-xs">
                              {r.respondedAt ? new Date(r.respondedAt).toLocaleDateString(lang === "th" ? "th-TH" : "en-US") : "-"}
                            </TableCell>
                            <TableCell>
                              {r.slaDeadline ? (
                                <span className={isOverdue ? "text-red-600 font-semibold" : "text-muted-foreground"}>
                                  {new Date(r.slaDeadline).toLocaleDateString(lang === "th" ? "th-TH" : "en-US")}
                                </span>
                              ) : "-"}
                            </TableCell>
                            <TableCell className="text-xs max-w-[200px] truncate">{r.notes || r.errorMessage || "-"}</TableCell>
                          </TableRow>
                        );
                      })}
                      {(!records?.records || records.records.length === 0) && (
                        <TableRow>
                          <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                            {lang === "th" ? "ไม่พบรายการ" : "No records found"}
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-between mt-4">
                      <p className="text-sm text-muted-foreground">
                        {lang === "th"
                          ? `แสดง ${(page - 1) * pageSize + 1}-${Math.min(page * pageSize, records?.total || 0)} จาก ${records?.total || 0} รายการ`
                          : `Showing ${(page - 1) * pageSize + 1}-${Math.min(page * pageSize, records?.total || 0)} of ${records?.total || 0}`}
                      </p>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
                          <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
