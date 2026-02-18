import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  FileText, CheckCircle2, XCircle, Clock, Send, UserCheck, AlertTriangle,
  CreditCard, Upload, Shield, ArrowRight, Loader2, History,
} from "lucide-react";

interface TimelineEvent {
  id: number;
  action: string;
  fromStatus?: string | null;
  toStatus?: string | null;
  comment?: string | null;
  actorName?: string | null;
  actorRole?: string | null;
  createdAt: string | Date;
}

const actionIcons: Record<string, typeof FileText> = {
  submit: Send,
  submitted: Send,
  assign: UserCheck,
  approve: CheckCircle2,
  officer_approved: CheckCircle2,
  governor_approved: CheckCircle2,
  committee_approved: CheckCircle2,
  reject: XCircle,
  rejected: XCircle,
  request_info: AlertTriangle,
  additional_docs_required: AlertTriangle,
  escalate: ArrowRight,
  governor_review: ArrowRight,
  committee_review: ArrowRight,
  payment: CreditCard,
  payment_pending: CreditCard,
  payment_completed: CreditCard,
  upload: Upload,
  verify: Shield,
  under_review: Clock,
  permit_issued: CheckCircle2,
  update_status: Clock,
};

const actionColors: Record<string, string> = {
  submit: "bg-blue-500",
  submitted: "bg-blue-500",
  assign: "bg-indigo-500",
  approve: "bg-emerald-500",
  officer_approved: "bg-emerald-500",
  governor_approved: "bg-emerald-600",
  committee_approved: "bg-emerald-700",
  reject: "bg-red-500",
  rejected: "bg-red-500",
  request_info: "bg-amber-500",
  additional_docs_required: "bg-amber-500",
  escalate: "bg-purple-500",
  governor_review: "bg-purple-500",
  committee_review: "bg-purple-600",
  payment: "bg-cyan-500",
  payment_pending: "bg-cyan-500",
  payment_completed: "bg-cyan-600",
  upload: "bg-teal-500",
  verify: "bg-green-500",
  under_review: "bg-slate-500",
  permit_issued: "bg-green-600",
  update_status: "bg-slate-500",
};

export function ActivityTimeline({ applicationId }: { applicationId: number }) {
  const { language } = useI18n();
  const { data: events, isLoading } = trpc.application.timeline.useQuery({ id: applicationId });

  const getActionLabel = (action: string): string => {
    const labels: Record<string, Record<string, string>> = {
      submit: { th: "ยื่นคำขอ", en: "Submitted" },
      submitted: { th: "ยื่นคำขอ", en: "Submitted" },
      assign: { th: "มอบหมายเจ้าหน้าที่", en: "Assigned to Officer" },
      approve: { th: "อนุมัติ", en: "Approved" },
      officer_approved: { th: "เจ้าหน้าที่อนุมัติ", en: "Officer Approved" },
      governor_approved: { th: "ผู้ว่าราชการจังหวัดอนุมัติ", en: "Governor Approved" },
      committee_approved: { th: "คณะกรรมการอนุมัติ", en: "Committee Approved" },
      reject: { th: "ปฏิเสธ", en: "Rejected" },
      rejected: { th: "ปฏิเสธ", en: "Rejected" },
      request_info: { th: "ขอข้อมูลเพิ่มเติม", en: "Additional Info Requested" },
      additional_docs_required: { th: "ขอเอกสารเพิ่มเติม", en: "Additional Documents Required" },
      escalate: { th: "ส่งต่อระดับถัดไป", en: "Escalated" },
      governor_review: { th: "ส่งต่อผู้ว่าราชการจังหวัด", en: "Sent to Governor" },
      committee_review: { th: "ส่งต่อคณะกรรมการ", en: "Sent to Committee" },
      payment: { th: "ชำระเงิน", en: "Payment" },
      payment_pending: { th: "รอชำระเงิน", en: "Payment Pending" },
      payment_completed: { th: "ชำระเงินสำเร็จ", en: "Payment Completed" },
      upload: { th: "อัปโหลดเอกสาร", en: "Document Uploaded" },
      verify: { th: "ตรวจสอบคุณสมบัติ", en: "Qualification Verified" },
      under_review: { th: "กำลังพิจารณา", en: "Under Review" },
      update_status: { th: "อัปเดตสถานะ", en: "Status Updated" },
      permit_issued: { th: "ออกใบอนุญาต", en: "Permit Issued" },
    };
    return labels[action]?.[language] || action;
  };

  const getStatusLabel = (status: string): string => {
    const labels: Record<string, Record<string, string>> = {
      draft: { th: "แบบร่าง", en: "Draft" },
      submitted: { th: "ยื่นแล้ว", en: "Submitted" },
      under_review: { th: "กำลังพิจารณา", en: "Under Review" },
      additional_docs_required: { th: "ขอเอกสารเพิ่ม", en: "Docs Required" },
      officer_approved: { th: "เจ้าหน้าที่อนุมัติ", en: "Officer Approved" },
      governor_review: { th: "รอผู้ว่าฯ", en: "Governor Review" },
      governor_approved: { th: "ผู้ว่าฯ อนุมัติ", en: "Governor Approved" },
      committee_review: { th: "รอคณะกรรมการ", en: "Committee Review" },
      committee_approved: { th: "กรรมการอนุมัติ", en: "Committee Approved" },
      payment_pending: { th: "รอชำระเงิน", en: "Payment Pending" },
      payment_completed: { th: "ชำระเงินแล้ว", en: "Payment Done" },
      permit_issued: { th: "ออกใบอนุญาต", en: "Permit Issued" },
      approved: { th: "อนุมัติ", en: "Approved" },
      rejected: { th: "ปฏิเสธ", en: "Rejected" },
      cancelled: { th: "ยกเลิก", en: "Cancelled" },
      expired: { th: "หมดอายุ", en: "Expired" },
    };
    return labels[status]?.[language] || status;
  };

  const getRoleLabel = (role: string): string => {
    const labels: Record<string, Record<string, string>> = {
      citizen: { th: "ประชาชน", en: "Citizen" },
      officer: { th: "เจ้าหน้าที่", en: "Officer" },
      governor: { th: "ผู้ว่าราชการจังหวัด", en: "Governor" },
      committee: { th: "คณะกรรมการ", en: "Committee" },
      admin: { th: "ผู้ดูแลระบบ", en: "Admin" },
    };
    return labels[role]?.[language] || role;
  };

  const formatDate = (date: string | Date) => {
    const d = new Date(date);
    if (language === "th") {
      return d.toLocaleDateString("th-TH", {
        year: "numeric", month: "short", day: "numeric",
        hour: "2-digit", minute: "2-digit",
      });
    }
    return d.toLocaleDateString("en-US", {
      year: "numeric", month: "short", day: "numeric",
      hour: "2-digit", minute: "2-digit",
    });
  };

  const getRelativeTime = (date: string | Date) => {
    const now = new Date();
    const d = new Date(date);
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return language === "th" ? "เมื่อสักครู่" : "Just now";
    if (diffMins < 60) return language === "th" ? `${diffMins} นาทีที่แล้ว` : `${diffMins}m ago`;
    if (diffHours < 24) return language === "th" ? `${diffHours} ชั่วโมงที่แล้ว` : `${diffHours}h ago`;
    if (diffDays < 7) return language === "th" ? `${diffDays} วันที่แล้ว` : `${diffDays}d ago`;
    return formatDate(date);
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  const timelineEvents = (events || []) as TimelineEvent[];

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <History className="h-5 w-5 text-green-600" />
          {language === "th" ? "ประวัติการดำเนินการ" : "Activity Timeline"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {timelineEvents.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Clock className="h-10 w-10 mx-auto mb-3 opacity-40" />
            <p className="text-sm">{language === "th" ? "ยังไม่มีประวัติการดำเนินการ" : "No activity history yet"}</p>
          </div>
        ) : (
          <ScrollArea className="max-h-[280px] sm:max-h-[350px] pr-1 sm:pr-2">
            <div className="relative overflow-hidden">
              {/* Timeline line */}
              <div className="absolute left-[15px] top-2 bottom-2 w-[2px] bg-border" />

              <div className="space-y-0.5">
                {timelineEvents.map((event) => {
                  const IconComp = actionIcons[event.action] || Clock;
                  const colorClass = actionColors[event.action] || "bg-slate-500";

                  return (
                    <div
                      key={event.id}
                      className="relative flex gap-3 pb-4 last:pb-0"
                    >
                      {/* Icon dot */}
                      <div className={`relative z-10 flex-shrink-0 w-8 h-8 rounded-full ${colorClass} flex items-center justify-center shadow-sm`}>
                        <IconComp className="h-3.5 w-3.5 text-white" />
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0 pt-0.5 overflow-hidden">
                        <div className="flex items-start justify-between gap-1">
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-xs text-foreground truncate max-w-[calc(100%-4rem)] sm:max-w-none">
                              {getActionLabel(event.action)}
                            </p>
                            {event.actorName && (
                              <p className="text-[11px] text-muted-foreground mt-0.5 truncate">
                                {language === "th" ? "โดย" : "by"} {event.actorName}
                                {event.actorRole && (
                                  <Badge variant="outline" className="ml-1 text-[9px] py-0 px-1">
                                    {getRoleLabel(event.actorRole)}
                                  </Badge>
                                )}
                              </p>
                            )}
                          </div>
                          <span className="text-[10px] text-muted-foreground whitespace-nowrap flex-shrink-0 hidden xs:inline sm:inline" title={formatDate(event.createdAt)}>
                            {getRelativeTime(event.createdAt)}
                          </span>
                        </div>

                        {/* Status change */}
                        {event.fromStatus && event.toStatus && event.fromStatus !== event.toStatus && (
                          <div className="flex items-center gap-1 mt-1 flex-wrap">
                            <Badge variant="outline" className="text-[9px] py-0 px-1">
                              {getStatusLabel(event.fromStatus)}
                            </Badge>
                            <ArrowRight className="h-2.5 w-2.5 text-muted-foreground flex-shrink-0" />
                            <Badge variant="secondary" className="text-[9px] py-0 px-1">
                              {getStatusLabel(event.toStatus)}
                            </Badge>
                          </div>
                        )}

                        {/* Comment */}
                        {event.comment && (
                          <div className="mt-1.5 p-2 rounded-md bg-muted/50 border border-border">
                            <p className="text-[11px] text-muted-foreground leading-relaxed line-clamp-3">{event.comment}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
