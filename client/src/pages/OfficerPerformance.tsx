import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  TrendingUp, Users, CheckCircle, XCircle, Clock, Search,
  BarChart3, ChevronDown, ChevronUp, Activity,
} from "lucide-react";
import { useState, useMemo } from "react";
import { isAdminRole } from "../../../shared/roles";

const ACTION_LABELS: Record<string, { th: string; en: string; color: string }> = {
  approve: { th: "อนุมัติ", en: "Approve", color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" },
  officer_approve: { th: "เจ้าหน้าที่อนุมัติ", en: "Officer Approve", color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" },
  governor_approve: { th: "ผู้ว่าฯ อนุมัติ", en: "Governor Approve", color: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400" },
  committee_approve: { th: "คณะกรรมการอนุมัติ", en: "Committee Approve", color: "bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-400" },
  reject: { th: "ปฏิเสธ", en: "Reject", color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" },
  review: { th: "ตรวจสอบ", en: "Review", color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" },
  request_docs: { th: "ขอเอกสารเพิ่ม", en: "Request Docs", color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" },
  assign: { th: "มอบหมาย", en: "Assign", color: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400" },
  submit: { th: "ยื่นคำขอ", en: "Submit", color: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400" },
  payment: { th: "ชำระเงิน", en: "Payment", color: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400" },
  issue_permit: { th: "ออกใบอนุญาต", en: "Issue Permit", color: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-400" },
};

function getActionLabel(action: string, lang: string) {
  const label = ACTION_LABELS[action];
  if (label) return lang === "th" ? label.th : label.en;
  return action;
}

function getActionColor(action: string) {
  return ACTION_LABELS[action]?.color || "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
}

export default function OfficerPerformance() {
  const { language } = useI18n();
  const [search, setSearch] = useState("");
  const [expandedOfficer, setExpandedOfficer] = useState<number | null>(null);

  const { data: officers, isLoading } = trpc.performance.officers.useQuery();

  const filteredOfficers = useMemo(() => {
    if (!officers) return [];
    if (!search) return officers;
    const q = search.toLowerCase();
    return officers.filter((o: any) =>
      (o.officerName || "").toLowerCase().includes(q) ||
      (o.province || "").toLowerCase().includes(q)
    );
  }, [officers, search]);

  // Compute summary stats
  const summary = useMemo(() => {
    if (!officers || officers.length === 0) return { totalOfficers: 0, totalActions: 0, avgActions: 0, topPerformer: "-" };
    const totalActions = officers.reduce((s: number, o: any) => s + Number(o.totalActions || 0), 0);
    return {
      totalOfficers: officers.length,
      totalActions,
      avgActions: Math.round(totalActions / officers.length),
      topPerformer: officers[0]?.officerName || "-",
    };
  }, [officers]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <TrendingUp className="h-6 w-6 text-primary" />
          {language === "th" ? "ผลงานเจ้าหน้าที่" : "Officer Performance"}
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          {language === "th"
            ? "วิเคราะห์ผลงานเจ้าหน้าที่รายบุคคล จำนวนงาน อัตราอนุมัติ และประสิทธิภาพ"
            : "Analyze individual officer performance, workload, approval rates, and efficiency"}
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{language === "th" ? "เจ้าหน้าที่ทั้งหมด" : "Total Officers"}</p>
                <p className="text-xl font-bold">{summary.totalOfficers}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30">
                <Activity className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{language === "th" ? "การดำเนินการทั้งหมด" : "Total Actions"}</p>
                <p className="text-xl font-bold">{summary.totalActions}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/30">
                <BarChart3 className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{language === "th" ? "เฉลี่ยต่อคน" : "Avg per Officer"}</p>
                <p className="text-xl font-bold">{summary.avgActions}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-900/30">
                <TrendingUp className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{language === "th" ? "ผลงานสูงสุด" : "Top Performer"}</p>
                <p className="text-sm font-bold truncate max-w-[120px]">{summary.topPerformer}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder={language === "th" ? "ค้นหาชื่อเจ้าหน้าที่ / จังหวัด..." : "Search officer name / province..."}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Officer List */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      ) : filteredOfficers.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            {language === "th" ? "ไม่พบข้อมูลเจ้าหน้าที่" : "No officer data found"}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredOfficers.map((officer: any, idx: number) => {
            const totalActions = Number(officer.totalActions || 0);
            const approved = Number(officer.approvedCount || 0);
            const rejected = Number(officer.rejectedCount || 0);
            const reviewed = Number(officer.reviewedCount || 0);
            const approvalRate = (approved + rejected) > 0
              ? Math.round((approved / (approved + rejected)) * 100)
              : 0;
            const isExpanded = expandedOfficer === officer.officerId;

            return (
              <Card key={officer.officerId || idx} className="overflow-hidden">
                <button
                  className="w-full text-left"
                  onClick={() => setExpandedOfficer(isExpanded ? null : officer.officerId)}
                >
                  <CardContent className="py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        {/* Rank Badge */}
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
                          idx === 0 ? "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400" :
                          idx === 1 ? "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300" :
                          idx === 2 ? "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-400" :
                          "bg-muted text-muted-foreground"
                        }`}>
                          {idx + 1}
                        </div>
                        <div>
                          <p className="font-semibold text-sm">{officer.officerName || "Unknown"}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                              {isAdminRole(officer.role) ? (language === "th" ? "ผู้ดูแลระบบ" : "Admin") : (language === "th" ? "เจ้าหน้าที่" : "Officer")}
                            </Badge>
                            {officer.province && (
                              <span className="text-[11px] text-muted-foreground">{officer.province}</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-6">
                        {/* Stats */}
                        <div className="hidden md:flex items-center gap-6">
                          <div className="text-center">
                            <p className="text-lg font-bold">{totalActions}</p>
                            <p className="text-[10px] text-muted-foreground">{language === "th" ? "ทั้งหมด" : "Total"}</p>
                          </div>
                          <div className="text-center">
                            <p className="text-lg font-bold text-green-600 dark:text-green-400">{approved}</p>
                            <p className="text-[10px] text-muted-foreground">{language === "th" ? "อนุมัติ" : "Approved"}</p>
                          </div>
                          <div className="text-center">
                            <p className="text-lg font-bold text-red-600 dark:text-red-400">{rejected}</p>
                            <p className="text-[10px] text-muted-foreground">{language === "th" ? "ปฏิเสธ" : "Rejected"}</p>
                          </div>
                          <div className="text-center">
                            <p className="text-lg font-bold text-blue-600 dark:text-blue-400">{reviewed}</p>
                            <p className="text-[10px] text-muted-foreground">{language === "th" ? "ตรวจสอบ" : "Reviewed"}</p>
                          </div>
                          <div className="text-center">
                            <div className={`text-lg font-bold ${approvalRate >= 80 ? "text-green-600 dark:text-green-400" : approvalRate >= 50 ? "text-yellow-600 dark:text-yellow-400" : "text-red-600 dark:text-red-400"}`}>
                              {approvalRate}%
                            </div>
                            <p className="text-[10px] text-muted-foreground">{language === "th" ? "อัตราอนุมัติ" : "Rate"}</p>
                          </div>
                        </div>

                        {/* Mobile stats */}
                        <div className="md:hidden text-right">
                          <p className="text-lg font-bold">{totalActions}</p>
                          <p className="text-[10px] text-muted-foreground">{language === "th" ? "การดำเนินการ" : "actions"}</p>
                        </div>

                        {isExpanded ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div className="mt-3 flex gap-0.5 h-1.5 rounded-full overflow-hidden bg-muted">
                      {approved > 0 && (
                        <div className="bg-green-500 rounded-l-full" style={{ width: `${(approved / totalActions) * 100}%` }} />
                      )}
                      {reviewed > 0 && (
                        <div className="bg-blue-500" style={{ width: `${(reviewed / totalActions) * 100}%` }} />
                      )}
                      {rejected > 0 && (
                        <div className="bg-red-500 rounded-r-full" style={{ width: `${(rejected / totalActions) * 100}%` }} />
                      )}
                    </div>
                  </CardContent>
                </button>

                {/* Expanded Detail */}
                {isExpanded && (
                  <OfficerDetail officerId={officer.officerId} language={language} />
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function OfficerDetail({ officerId, language }: { officerId: number; language: string }) {
  const { data: breakdown, isLoading: loadingBreakdown } = trpc.performance.breakdown.useQuery({ officerId });
  const { data: timeline, isLoading: loadingTimeline } = trpc.performance.timeline.useQuery({ officerId });

  return (
    <div className="border-t bg-muted/30 px-6 py-4 space-y-4">
      {/* Action Breakdown */}
      <div>
        <h4 className="text-sm font-semibold mb-2">
          {language === "th" ? "สรุปการดำเนินการ" : "Action Breakdown"}
        </h4>
        {loadingBreakdown ? (
          <div className="flex gap-2">
            {[1, 2, 3].map(i => <div key={i} className="h-6 w-20 bg-muted animate-pulse rounded" />)}
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {(breakdown || []).map((b: any) => (
              <Badge key={b.action} variant="secondary" className={`${getActionColor(b.action)} text-xs`}>
                {getActionLabel(b.action, language)}: {b.count}
              </Badge>
            ))}
          </div>
        )}
      </div>

      {/* Activity Timeline (last 30 days) */}
      <div>
        <h4 className="text-sm font-semibold mb-2">
          {language === "th" ? "กิจกรรม 30 วันล่าสุด" : "Last 30 Days Activity"}
        </h4>
        {loadingTimeline ? (
          <div className="h-16 bg-muted animate-pulse rounded" />
        ) : timeline && timeline.length > 0 ? (
          <div className="flex items-end gap-1 h-16">
            {timeline.slice(0, 30).reverse().map((day: any, i: number) => {
              const maxCount = Math.max(...timeline.map((d: any) => Number(d.actionCount)));
              const height = maxCount > 0 ? Math.max(4, (Number(day.actionCount) / maxCount) * 56) : 4;
              return (
                <div
                  key={i}
                  className="flex-1 bg-primary/70 rounded-t hover:bg-primary transition-colors"
                  style={{ height: `${height}px` }}
                  title={`${day.actionDate}: ${day.actionCount} ${language === "th" ? "รายการ" : "actions"}`}
                />
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            {language === "th" ? "ไม่มีข้อมูลกิจกรรม" : "No activity data"}
          </p>
        )}
      </div>
    </div>
  );
}
