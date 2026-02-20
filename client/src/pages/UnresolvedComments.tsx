import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  MessageSquareWarning, AlertTriangle, FileText, CheckCircle2,
  ExternalLink, Clock, Filter, RefreshCw, ChevronLeft, ChevronRight,
  MessageCircle, XCircle, StickyNote, ThumbsDown,
} from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";

const COMMENT_TYPE_CONFIG: Record<string, { labelTh: string; labelEn: string; color: string; icon: any }> = {
  revision_request: { labelTh: "ขอแก้ไข", labelEn: "Revision Request", color: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300", icon: AlertTriangle },
  rejection_reason: { labelTh: "ปฏิเสธ", labelEn: "Rejection", color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300", icon: XCircle },
  note: { labelTh: "หมายเหตุ", labelEn: "Note", color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300", icon: StickyNote },
  approval_note: { labelTh: "บันทึกอนุมัติ", labelEn: "Approval Note", color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300", icon: CheckCircle2 },
};

const PAGE_SIZE = 20;

export default function UnresolvedComments() {
  const { t, language } = useI18n();
  const isTh = language === "th";
  const [, navigate] = useLocation();
  const [filterType, setFilterType] = useState<string>("all");
  const [page, setPage] = useState(0);

  const statsQuery = trpc.unresolvedComments.stats.useQuery();
  const listQuery = trpc.unresolvedComments.list.useQuery({
    commentType: filterType === "all" ? undefined : filterType,
    limit: PAGE_SIZE,
    offset: page * PAGE_SIZE,
  });

  const resolveMutation = trpc.unresolvedComments.resolve.useMutation({
    onSuccess: () => {
      listQuery.refetch();
      statsQuery.refetch();
      toast.success(isTh ? "แก้ไขแล้ว" : "Resolved", {
        description: isTh ? "ความคิดเห็นถูกทำเครื่องหมายว่าแก้ไขแล้ว" : "Comment marked as resolved",
      });
    },
  });

  const stats = statsQuery.data;
  const data = listQuery.data;
  const totalPages = data ? Math.ceil(data.total / PAGE_SIZE) : 0;

  const formatDate = (date: any) => {
    if (!date) return "-";
    const d = new Date(date);
    return d.toLocaleDateString(isTh ? "th-TH" : "en-US", {
      year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
    });
  };

  const getAge = (date: any) => {
    if (!date) return "";
    const now = Date.now();
    const created = new Date(date).getTime();
    const diffHours = Math.floor((now - created) / (1000 * 60 * 60));
    if (diffHours < 1) return isTh ? "เมื่อสักครู่" : "Just now";
    if (diffHours < 24) return `${diffHours} ${isTh ? "ชม." : "hr"}`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 30) return `${diffDays} ${isTh ? "วัน" : "days"}`;
    return `${Math.floor(diffDays / 30)} ${isTh ? "เดือน" : "months"}`;
  };

  return (
    <div className="container py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <MessageSquareWarning className="h-6 w-6 text-amber-500" />
            {isTh ? "ความคิดเห็นค้าง" : "Unresolved Comments"}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {isTh
              ? "ความคิดเห็นที่ยังไม่ได้แก้ไขจากทุกใบคำขอ"
              : "Unresolved comments across all applications"}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => { listQuery.refetch(); statsQuery.refetch(); }}>
          <RefreshCw className="h-4 w-4 mr-1" />
          {isTh ? "รีเฟรช" : "Refresh"}
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {statsQuery.isLoading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <Card key={i}><CardContent className="p-4"><Skeleton className="h-10 w-full" /></CardContent></Card>
          ))
        ) : (
          <>
            <Card className="border-amber-200 dark:border-amber-800">
              <CardContent className="p-4 text-center">
                <p className="text-3xl font-bold text-amber-600 dark:text-amber-400">{stats?.total || 0}</p>
                <p className="text-xs text-muted-foreground mt-1">{isTh ? "ทั้งหมด" : "Total"}</p>
              </CardContent>
            </Card>
            {stats?.byType?.map((item) => {
              const config = COMMENT_TYPE_CONFIG[item.type] || COMMENT_TYPE_CONFIG.note;
              const Icon = config.icon;
              return (
                <Card key={item.type}>
                  <CardContent className="p-4 text-center">
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <Icon className="h-4 w-4 text-muted-foreground" />
                      <p className="text-2xl font-bold">{item.count}</p>
                    </div>
                    <p className="text-xs text-muted-foreground">{isTh ? config.labelTh : config.labelEn}</p>
                  </CardContent>
                </Card>
              );
            })}
          </>
        )}
      </div>

      {/* Filter Bar */}
      <div className="flex items-center gap-3">
        <Filter className="h-4 w-4 text-muted-foreground" />
        <Select value={filterType} onValueChange={(v) => { setFilterType(v); setPage(0); }}>
          <SelectTrigger className="w-[200px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{isTh ? "ทั้งหมด" : "All Types"}</SelectItem>
            <SelectItem value="revision_request">{isTh ? "ขอแก้ไข" : "Revision Request"}</SelectItem>
            <SelectItem value="rejection_reason">{isTh ? "ปฏิเสธ" : "Rejection"}</SelectItem>
            <SelectItem value="note">{isTh ? "หมายเหตุ" : "Note"}</SelectItem>
            <SelectItem value="approval_note">{isTh ? "บันทึกอนุมัติ" : "Approval Note"}</SelectItem>
          </SelectContent>
        </Select>
        <span className="text-sm text-muted-foreground">
          {data ? `${data.total} ${isTh ? "รายการ" : "items"}` : ""}
        </span>
      </div>

      {/* Comments List */}
      <div className="space-y-3">
        {listQuery.isLoading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <Card key={i}><CardContent className="p-4"><Skeleton className="h-20 w-full" /></CardContent></Card>
          ))
        ) : data?.comments?.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <CheckCircle2 className="h-12 w-12 text-green-500 mx-auto mb-3" />
              <p className="text-lg font-medium">{isTh ? "ไม่มีความคิดเห็นค้าง" : "No Unresolved Comments"}</p>
              <p className="text-sm text-muted-foreground mt-1">
                {isTh ? "ความคิดเห็นทั้งหมดได้รับการแก้ไขแล้ว" : "All comments have been resolved"}
              </p>
            </CardContent>
          </Card>
        ) : (
          data?.comments?.map((comment) => {
            const config = COMMENT_TYPE_CONFIG[comment.commentType || "note"] || COMMENT_TYPE_CONFIG.note;
            const Icon = config.icon;
            const age = getAge(comment.createdAt);
            return (
              <Card key={comment.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex flex-col sm:flex-row sm:items-start gap-3">
                    {/* Left: Icon + Type Badge */}
                    <div className="flex items-center gap-2 sm:flex-col sm:items-center sm:w-24 shrink-0">
                      <div className={`p-2 rounded-lg ${config.color}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <Badge variant="outline" className={`text-[10px] ${config.color} border-0`}>
                        {isTh ? config.labelTh : config.labelEn}
                      </Badge>
                    </div>

                    {/* Center: Content */}
                    <div className="flex-1 min-w-0 space-y-2">
                      {/* Comment content */}
                      <p className="text-sm leading-relaxed">{comment.content}</p>

                      {/* Meta info */}
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <FileText className="h-3 w-3" />
                          {comment.documentFileName || (isTh ? "เอกสาร" : "Document")}
                          {comment.documentType && <span className="text-muted-foreground/60">({comment.documentType})</span>}
                        </span>
                        <span className="flex items-center gap-1">
                          <MessageCircle className="h-3 w-3" />
                          {comment.userName} ({comment.userRole})
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatDate(comment.createdAt)}
                          {age && <span className="text-amber-600 dark:text-amber-400 font-medium">({age})</span>}
                        </span>
                      </div>

                      {/* Application info bar */}
                      <div className="flex items-center gap-2 bg-muted/50 rounded-md px-3 py-1.5 text-xs">
                        <span className="font-medium">{comment.applicationNumber || `#${comment.applicationId}`}</span>
                        <span className="text-muted-foreground">•</span>
                        <span>{comment.applicantName || "-"}</span>
                        {comment.applicationStatus && (
                          <>
                            <span className="text-muted-foreground">•</span>
                            <Badge variant="outline" className="text-[10px] h-5">{comment.applicationStatus}</Badge>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Right: Actions */}
                    <div className="flex sm:flex-col gap-2 shrink-0">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => navigate(`/officer/applications/${comment.applicationId}`)}
                            >
                              <ExternalLink className="h-4 w-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>{isTh ? "ดูใบคำขอ" : "View Application"}</TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="default"
                              size="sm"
                              disabled={resolveMutation.isPending}
                              onClick={() => resolveMutation.mutate({ commentId: comment.id })}
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>{isTh ? "ทำเครื่องหมายแก้ไขแล้ว" : "Mark as Resolved"}</TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 pt-4">
          <Button
            variant="outline"
            size="sm"
            disabled={page === 0}
            onClick={() => setPage(p => p - 1)}
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            {isTh ? "ก่อนหน้า" : "Previous"}
          </Button>
          <span className="text-sm text-muted-foreground">
            {isTh ? `หน้า ${page + 1} จาก ${totalPages}` : `Page ${page + 1} of ${totalPages}`}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages - 1}
            onClick={() => setPage(p => p + 1)}
          >
            {isTh ? "ถัดไป" : "Next"}
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      )}
    </div>
  );
}
