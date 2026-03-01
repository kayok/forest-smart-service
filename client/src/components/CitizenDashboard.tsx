import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  FileText, CreditCard, Shield, Clock, ArrowRight, Plus,
  AlertTriangle, CalendarDays, MapPin, Upload, Eye,
  CheckCircle2, XCircle, Hourglass, FileSearch,
} from "lucide-react";
import { SERVICE_LAWS } from "@shared/services";
import type { ServiceType } from "@shared/services";

const STATUS_INFO: Record<string, { labelTh: string; labelEn: string; color: string; icon: React.ComponentType<{ className?: string }> }> = {
  draft: { labelTh: "ร่าง", labelEn: "Draft", color: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300", icon: FileText },
  pending_documents: { labelTh: "รอเอกสาร", labelEn: "Pending Docs", color: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400", icon: Upload },
  submitted: { labelTh: "ยื่นแล้ว", labelEn: "Submitted", color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400", icon: FileSearch },
  under_review: { labelTh: "อยู่ระหว่างพิจารณา", labelEn: "Under Review", color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400", icon: Eye },
  pending_verification: { labelTh: "รอตรวจสอบ", labelEn: "Pending Verification", color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400", icon: FileSearch },
  pending_inspection: { labelTh: "รอตรวจพื้นที่", labelEn: "Pending Inspection", color: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400", icon: MapPin },
  additional_docs_required: { labelTh: "ต้องส่งเอกสารเพิ่ม", labelEn: "Additional Docs Required", color: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400", icon: AlertTriangle },
  officer_approved: { labelTh: "เจ้าหน้าที่อนุมัติ", labelEn: "Officer Approved", color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400", icon: CheckCircle2 },
  governor_review: { labelTh: "ผู้ว่าฯ พิจารณา", labelEn: "Governor Review", color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400", icon: Eye },
  governor_approved: { labelTh: "ผู้ว่าฯ อนุมัติ", labelEn: "Governor Approved", color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400", icon: CheckCircle2 },
  committee_review: { labelTh: "คณะกรรมการพิจารณา", labelEn: "Committee Review", color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400", icon: Eye },
  committee_approved: { labelTh: "คณะกรรมการอนุมัติ", labelEn: "Committee Approved", color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400", icon: CheckCircle2 },
  payment_pending: { labelTh: "รอชำระเงิน", labelEn: "Payment Pending", color: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400", icon: CreditCard },
  payment_completed: { labelTh: "ชำระเงินแล้ว", labelEn: "Payment Completed", color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400", icon: CheckCircle2 },
  permit_issued: { labelTh: "ออกใบอนุญาตแล้ว", labelEn: "Permit Issued", color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400", icon: Shield },
  rejected: { labelTh: "ปฏิเสธ", labelEn: "Rejected", color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400", icon: XCircle },
  cancelled: { labelTh: "ยกเลิก", labelEn: "Cancelled", color: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400", icon: XCircle },
  expired: { labelTh: "หมดอายุ", labelEn: "Expired", color: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400", icon: Clock },
};

function getServiceShortLabel(serviceType: string, isTh: boolean): string {
  const law = SERVICE_LAWS[serviceType as ServiceType];
  if (!law) return serviceType;
  // Extract short label like "ม.4(1) กรุงเทพฯ"
  const thMatch = law.lawTh.match(/ม\.\d+(?:\/\d+)?(?:\(\d+\))?/);
  if (isTh && thMatch) return thMatch[0];
  const enMatch = law.lawEn.match(/Sec\.\d+(?:\/\d+)?(?:\(\d+\))?/);
  if (!isTh && enMatch) return enMatch[0];
  return serviceType;
}

export default function CitizenDashboard({ userName }: { userName: string }) {
  const { language } = useI18n();
  const [, setLocation] = useLocation();
  const isTh = language === "th";

  const { data: stats, isLoading: statsLoading } = trpc.homeDashboard.citizenStats.useQuery();
  const { data: recentApps, isLoading: appsLoading } = trpc.homeDashboard.citizenRecentApps.useQuery();
  const { data: pendingActions, isLoading: actionsLoading } = trpc.homeDashboard.citizenPendingActions.useQuery();

  const greeting = isTh
    ? `สวัสดี, ${userName}`
    : `Hello, ${userName}`;

  const statCards = [
    {
      label: isTh ? "คำขอทั้งหมด" : "Total Applications",
      value: stats?.totalApplications ?? 0,
      icon: FileText,
      color: "text-blue-600 dark:text-blue-400",
      bg: "bg-blue-50 dark:bg-blue-900/20",
      link: "/my-applications",
    },
    {
      label: isTh ? "รอดำเนินการ" : "Pending",
      value: stats?.pendingApplications ?? 0,
      icon: Hourglass,
      color: "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-50 dark:bg-amber-900/20",
      link: "/my-applications",
    },
    {
      label: isTh ? "ใบอนุญาตที่ใช้งาน" : "Active Permits",
      value: stats?.activePermits ?? 0,
      icon: Shield,
      color: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-50 dark:bg-emerald-900/20",
      link: "/my-permits",
    },
    {
      label: isTh ? "รอชำระเงิน" : "Pending Payments",
      value: stats?.pendingPayments ?? 0,
      icon: CreditCard,
      color: "text-rose-600 dark:text-rose-400",
      bg: "bg-rose-50 dark:bg-rose-900/20",
      link: "/my-payments",
    },
  ];

  const hasPendingActions = pendingActions && (
    pendingActions.documentsNeeded.length > 0 ||
    pendingActions.paymentsPending.length > 0 ||
    pendingActions.upcomingInspections.length > 0
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Greeting */}
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100">
          {greeting}
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {isTh ? "ภาพรวมคำขอและบริการของท่าน" : "Overview of your applications and services"}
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
                  <Skeleton className="h-4 w-20" />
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
        {/* Pending Actions */}
        <div className="lg:col-span-1">
          <Card className="border-gray-200 dark:border-gray-700 h-full">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                {isTh ? "รายการที่ต้องดำเนินการ" : "Action Required"}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              {actionsLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full" />)}
                </div>
              ) : !hasPendingActions ? (
                <div className="text-center py-8">
                  <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {isTh ? "ไม่มีรายการที่ต้องดำเนินการ" : "No pending actions"}
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {pendingActions?.documentsNeeded.map((item) => (
                    <button
                      key={`doc-${item.id}`}
                      onClick={() => setLocation(`/application/${item.id}`)}
                      className="w-full text-left p-3 rounded-lg bg-orange-50 dark:bg-orange-900/10 border border-orange-200 dark:border-orange-800/30 hover:bg-orange-100 dark:hover:bg-orange-900/20 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <Upload className="w-4 h-4 text-orange-500 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-orange-700 dark:text-orange-400 truncate">
                            {item.applicationNumber}
                          </p>
                          <p className="text-[11px] text-orange-600/70 dark:text-orange-400/60">
                            {isTh ? "ต้องส่งเอกสารเพิ่มเติม" : "Additional documents required"}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                  {pendingActions?.paymentsPending.map((item) => (
                    <button
                      key={`pay-${item.id}`}
                      onClick={() => setLocation(`/application/${item.id}`)}
                      className="w-full text-left p-3 rounded-lg bg-rose-50 dark:bg-rose-900/10 border border-rose-200 dark:border-rose-800/30 hover:bg-rose-100 dark:hover:bg-rose-900/20 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-rose-500 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-rose-700 dark:text-rose-400 truncate">
                            {item.applicationNumber}
                          </p>
                          <p className="text-[11px] text-rose-600/70 dark:text-rose-400/60">
                            {isTh ? "รอชำระเงิน" : "Payment pending"}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                  {pendingActions?.upcomingInspections.map((item) => (
                    <button
                      key={`insp-${item.id}`}
                      onClick={() => setLocation(`/my-applications`)}
                      className="w-full text-left p-3 rounded-lg bg-indigo-50 dark:bg-indigo-900/10 border border-indigo-200 dark:border-indigo-800/30 hover:bg-indigo-100 dark:hover:bg-indigo-900/20 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <CalendarDays className="w-4 h-4 text-indigo-500 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-indigo-700 dark:text-indigo-400 truncate">
                            {item.applicationNumber}
                          </p>
                          <p className="text-[11px] text-indigo-600/70 dark:text-indigo-400/60">
                            {isTh ? "นัดตรวจพื้นที่: " : "Inspection: "}
                            {new Date(item.scheduledDate).toLocaleDateString(isTh ? "th-TH" : "en-US", { day: "numeric", month: "short" })}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Applications */}
        <div className="lg:col-span-2">
          <Card className="border-gray-200 dark:border-gray-700 h-full">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-500" />
                  {isTh ? "คำขอล่าสุด" : "Recent Applications"}
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setLocation("/my-applications")}
                  className="text-xs text-emerald-600 hover:text-emerald-700"
                >
                  {isTh ? "ดูทั้งหมด" : "View All"}
                  <ArrowRight className="w-3 h-3 ml-1" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              {appsLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
                </div>
              ) : !recentApps || recentApps.length === 0 ? (
                <div className="text-center py-10">
                  <FileText className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                    {isTh ? "ยังไม่มีคำขอ" : "No applications yet"}
                  </p>
                  <Button
                    onClick={() => setLocation("/apply")}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    {isTh ? "ยื่นคำขอใหม่" : "New Application"}
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  {recentApps.map((app: any) => {
                    const statusInfo = STATUS_INFO[app.status] || STATUS_INFO.draft;
                    const StatusIcon = statusInfo.icon;
                    return (
                      <button
                        key={app.id}
                        onClick={() => setLocation(`/application/${app.id}`)}
                        className="w-full text-left p-3 rounded-lg border border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors group"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                                {app.applicationNumber}
                              </span>
                              <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-emerald-300 text-emerald-700 dark:text-emerald-400">
                                {getServiceShortLabel(app.serviceType, isTh)}
                              </Badge>
                            </div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                              {app.locationProvince && `${app.locationProvince} · `}
                              {new Date(app.updatedAt).toLocaleDateString(isTh ? "th-TH" : "en-US", { day: "numeric", month: "short", year: "numeric" })}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <Badge className={`text-[10px] px-2 py-0.5 ${statusInfo.color} border-0`}>
                              <StatusIcon className="w-3 h-3 mr-1" />
                              {isTh ? statusInfo.labelTh : statusInfo.labelEn}
                            </Badge>
                            <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-emerald-500 transition-colors" />
                          </div>
                        </div>
                      </button>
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
            onClick={() => setLocation("/apply")}
            className="h-auto py-4 flex flex-col items-center gap-2 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-900/20"
          >
            <Plus className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
              {isTh ? "ยื่นคำขอใหม่" : "New Application"}
            </span>
          </Button>
          <Button
            variant="outline"
            onClick={() => setLocation("/my-applications")}
            className="h-auto py-4 flex flex-col items-center gap-2 border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-blue-900/20"
          >
            <Eye className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
              {isTh ? "ติดตามสถานะ" : "Track Status"}
            </span>
          </Button>
          <Button
            variant="outline"
            onClick={() => setLocation("/my-permits")}
            className="h-auto py-4 flex flex-col items-center gap-2 border-purple-200 dark:border-purple-800 hover:bg-purple-50 dark:hover:bg-purple-900/20"
          >
            <Shield className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
              {isTh ? "ใบอนุญาตของฉัน" : "My Permits"}
            </span>
          </Button>
          <Button
            variant="outline"
            onClick={() => setLocation("/forest-ai")}
            className="h-auto py-4 flex flex-col items-center gap-2 border-teal-200 dark:border-teal-800 hover:bg-teal-50 dark:hover:bg-teal-900/20"
          >
            <FileSearch className="w-5 h-5 text-teal-600 dark:text-teal-400" />
            <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
              {isTh ? "ปรึกษา Forest AI" : "Ask Forest AI"}
            </span>
          </Button>
        </div>
      </div>
    </div>
  );
}
