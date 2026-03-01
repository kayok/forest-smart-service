import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  FileText, ClipboardCheck, AlertTriangle, CalendarDays,
  ArrowRight, MapPin, Clock, Users, BarChart3,
  CheckCircle2, Shield, Briefcase,
} from "lucide-react";
import { getRoleLabel } from "@shared/roles";

const ACTION_TYPE_LABELS: Record<string, { th: string; en: string }> = {
  submit: { th: "ยื่นคำขอ", en: "Submitted" },
  review: { th: "ตรวจสอบ", en: "Reviewed" },
  approve: { th: "อนุมัติ", en: "Approved" },
  reject: { th: "ปฏิเสธ", en: "Rejected" },
  request_docs: { th: "ขอเอกสารเพิ่ม", en: "Requested Docs" },
  verify: { th: "ยืนยัน", en: "Verified" },
  inspect: { th: "ตรวจพื้นที่", en: "Inspected" },
  assign: { th: "มอบหมาย", en: "Assigned" },
  payment: { th: "ชำระเงิน", en: "Payment" },
  issue_permit: { th: "ออกใบอนุญาต", en: "Issued Permit" },
  status_change: { th: "เปลี่ยนสถานะ", en: "Status Change" },
};

export default function OfficerDashboard({ userName, userRole }: { userName: string; userRole: string }) {
  const { language } = useI18n();
  const [, setLocation] = useLocation();
  const isTh = language === "th";

  const { data: stats, isLoading: statsLoading } = trpc.homeDashboard.officerStats.useQuery();
  const { data: recentActivities, isLoading: activitiesLoading } = trpc.homeDashboard.officerRecentActivities.useQuery();
  const { data: todayInspections, isLoading: inspectionsLoading } = trpc.homeDashboard.officerTodayInspections.useQuery();

  const roleLabel = getRoleLabel(userRole, isTh ? "th" : "en");

  const statCards = [
    {
      label: isTh ? "คำขอรอพิจารณา" : "Pending Review",
      value: stats?.pendingReview ?? 0,
      icon: FileText,
      color: "text-blue-600 dark:text-blue-400",
      bg: "bg-blue-50 dark:bg-blue-900/20",
      link: "/officer/applications",
    },
    {
      label: isTh ? "มอบหมายให้ฉัน" : "Assigned to Me",
      value: stats?.assignedToMe ?? 0,
      icon: Briefcase,
      color: "text-purple-600 dark:text-purple-400",
      bg: "bg-purple-50 dark:bg-purple-900/20",
      link: "/officer/applications",
    },
    {
      label: isTh ? "ตรวจพื้นที่วันนี้" : "Today's Inspections",
      value: stats?.todayInspections ?? 0,
      icon: MapPin,
      color: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-50 dark:bg-emerald-900/20",
      link: "/officer/inspections",
    },
    {
      label: isTh ? "SLA ใกล้ครบกำหนด" : "SLA Nearing Deadline",
      value: stats?.slaNearing ?? 0,
      icon: AlertTriangle,
      color: stats?.slaNearing && stats.slaNearing > 0 ? "text-red-600 dark:text-red-400" : "text-gray-400 dark:text-gray-500",
      bg: stats?.slaNearing && stats.slaNearing > 0 ? "bg-red-50 dark:bg-red-900/20" : "bg-gray-50 dark:bg-gray-800",
      link: "/officer/applications",
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Greeting */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100">
            {isTh ? `สวัสดี, ${userName}` : `Hello, ${userName}`}
          </h1>
          <Badge variant="outline" className="text-xs border-emerald-300 text-emerald-700 dark:text-emerald-400">
            {roleLabel}
          </Badge>
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {isTh ? "ภาพรวมงานของท่านวันนี้" : "Your work overview for today"}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {statCards.map((card, i) => (
          <Card
            key={i}
            className="cursor-pointer hover:shadow-md transition-shadow border-gray-200 dark:border-gray-700"
            onClick={() => setLocation(card.link)}
          >
            <CardContent className="p-4">
              {statsLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-8 w-12" />
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-gray-500 dark:text-gray-400">{card.label}</span>
                    <div className={`w-8 h-8 rounded-lg ${card.bg} flex items-center justify-center`}>
                      <card.icon className={`w-4 h-4 ${card.color}`} />
                    </div>
                  </div>
                  <p className={`text-2xl font-bold ${card.value > 0 ? card.color : "text-gray-400 dark:text-gray-500"}`}>
                    {card.value}
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Inspections */}
        <div className="lg:col-span-1">
          <Card className="border-gray-200 dark:border-gray-700 h-full">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-emerald-500" />
                {isTh ? "ตรวจพื้นที่วันนี้" : "Today's Inspections"}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              {inspectionsLoading ? (
                <div className="space-y-3">
                  {[1, 2].map(i => <Skeleton key={i} className="h-16 w-full" />)}
                </div>
              ) : !todayInspections || todayInspections.length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {isTh ? "ไม่มีนัดตรวจวันนี้" : "No inspections today"}
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {todayInspections.map((insp: any) => {
                    const inspStatusColor = insp.status === "in_progress"
                      ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                      : insp.status === "confirmed"
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                        : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400";
                    const inspStatusLabels: Record<string, string> = {
                      scheduled: isTh ? "นัดหมาย" : "Scheduled",
                      confirmed: isTh ? "ยืนยัน" : "Confirmed",
                      in_progress: isTh ? "กำลังตรวจ" : "In Progress",
                    };
                    const inspStatusLabel = inspStatusLabels[insp.status as string] || insp.status;
                    return (
                      <button
                        key={insp.id}
                        onClick={() => setLocation("/officer/inspections")}
                        className="w-full text-left p-3 rounded-lg border border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-gray-800 dark:text-gray-100 truncate">
                              {insp.applicationNumber}
                            </p>
                            <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                              <Clock className="w-3 h-3 inline mr-1" />
                              {new Date(insp.scheduledDate).toLocaleTimeString(isTh ? "th-TH" : "en-US", { hour: "2-digit", minute: "2-digit" })}
                            </p>
                            {insp.location && (
                              <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-0.5 truncate">
                                <MapPin className="w-3 h-3 inline mr-1" />
                                {insp.location}
                              </p>
                            )}
                          </div>
                          <Badge className={`text-[10px] px-1.5 py-0 ${inspStatusColor} border-0 shrink-0`}>
                            {inspStatusLabel}
                          </Badge>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Activities */}
        <div className="lg:col-span-2">
          <Card className="border-gray-200 dark:border-gray-700 h-full">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <Clock className="w-4 h-4 text-blue-500" />
                  {isTh ? "กิจกรรมล่าสุดของฉัน" : "My Recent Activities"}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              {activitiesLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-12 w-full" />)}
                </div>
              ) : !recentActivities || recentActivities.length === 0 ? (
                <div className="text-center py-10">
                  <Clock className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {isTh ? "ยังไม่มีกิจกรรม" : "No recent activities"}
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  {recentActivities.map((activity: any, i: number) => {
                    const actionLabel = ACTION_TYPE_LABELS[activity.actionType] || { th: activity.actionType, en: activity.actionType };
                    return (
                      <div
                        key={activity.id || i}
                        className="flex items-start gap-3 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                      >
                        <div className="w-2 h-2 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-gray-800 dark:text-gray-200">
                              {isTh ? actionLabel.th : actionLabel.en}
                            </span>
                            <Badge variant="outline" className="text-[10px] px-1 py-0">
                              {activity.toStatus?.replace(/_/g, " ")}
                            </Badge>
                          </div>
                          <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-0.5">
                            {activity.comments ? (
                              <span className="truncate block">{activity.comments}</span>
                            ) : null}
                            <span>{new Date(activity.createdAt).toLocaleDateString(isTh ? "th-TH" : "en-US", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">
          {isTh ? "ดำเนินการด่วน" : "Quick Actions"}
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Button
            variant="outline"
            onClick={() => setLocation("/officer/applications")}
            className="h-auto py-4 flex flex-col items-center gap-2 border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-blue-900/20"
          >
            <ClipboardCheck className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
              {isTh ? "พิจารณาคำขอ" : "Review Applications"}
            </span>
          </Button>
          <Button
            variant="outline"
            onClick={() => setLocation("/officer/document-verification")}
            className="h-auto py-4 flex flex-col items-center gap-2 border-purple-200 dark:border-purple-800 hover:bg-purple-50 dark:hover:bg-purple-900/20"
          >
            <Shield className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
              {isTh ? "ตรวจสอบเอกสาร" : "Verify Documents"}
            </span>
          </Button>
          <Button
            variant="outline"
            onClick={() => setLocation("/officer/inspections")}
            className="h-auto py-4 flex flex-col items-center gap-2 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-900/20"
          >
            <MapPin className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
              {isTh ? "ปฏิทินตรวจพื้นที่" : "Inspection Calendar"}
            </span>
          </Button>
          <Button
            variant="outline"
            onClick={() => setLocation("/officer/reports")}
            className="h-auto py-4 flex flex-col items-center gap-2 border-amber-200 dark:border-amber-800 hover:bg-amber-50 dark:hover:bg-amber-900/20"
          >
            <BarChart3 className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
              {isTh ? "รายงานและสถิติ" : "Reports & Analytics"}
            </span>
          </Button>
        </div>
      </div>
    </div>
  );
}
