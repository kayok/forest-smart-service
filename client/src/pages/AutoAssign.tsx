import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Zap, Users, FileText, RefreshCw, UserPlus, Loader2 } from "lucide-react";
import { useState } from "react";

export default function AutoAssign() {
  const { t, language } = useI18n();
  const [selectedProvince, setSelectedProvince] = useState<string>("all");

  const unassigned = trpc.workflow.unassigned.useQuery(undefined, { refetchInterval: 15000 });
  const officers = trpc.workflow.getOfficers.useQuery(
    selectedProvince !== "all" ? { province: selectedProvince } : undefined
  );
  const assignMutation = trpc.workflow.assign.useMutation({
    onSuccess: () => {
      toast.success(language === "th" ? "มอบหมายงานสำเร็จ" : "Assignment successful");
      unassigned.refetch();
      officers.refetch();
    },
    onError: (e) => toast.error(e.message),
  });
  const autoAssignMutation = trpc.workflow.autoAssign.useMutation({
    onSuccess: (data) => {
      if (data.officerName) {
        toast.success(language === "th" ? `มอบหมายให้ ${data.officerName} แล้ว` : `Assigned to ${data.officerName}`);
      } else {
        toast.warning(language === "th" ? "ไม่พบเจ้าหน้าที่ว่าง" : "No available officers");
      }
      unassigned.refetch();
      officers.refetch();
    },
    onError: (e) => toast.error(e.message),
  });
  const bulkAutoAssignMutation = trpc.workflow.bulkAutoAssign.useMutation({
    onSuccess: (data) => {
      toast.success(
        language === "th"
          ? `จัดสรรงานอัตโนมัติ ${data.assigned}/${data.total} รายการ`
          : `Auto-assigned ${data.assigned}/${data.total} applications`
      );
      unassigned.refetch();
      officers.refetch();
    },
    onError: (e) => toast.error(e.message),
  });

  const provinces = Array.from(new Set((unassigned.data || []).map(a => a.locationProvince).filter(Boolean)));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Zap className="h-6 w-6 text-amber-500" />
            {language === "th" ? "จัดสรรงานอัตโนมัติ" : "Auto-Assign Applications"}
          </h1>
          <p className="text-muted-foreground mt-1">
            {language === "th"
              ? "กระจายคำขอให้เจ้าหน้าที่อัตโนมัติตาม workload และจังหวัด"
              : "Distribute applications to officers automatically by workload and province"}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => { unassigned.refetch(); officers.refetch(); }}>
            <RefreshCw className="h-4 w-4 mr-1" />
            {language === "th" ? "รีเฟรช" : "Refresh"}
          </Button>
          <Button
            onClick={() => bulkAutoAssignMutation.mutate()}
            disabled={bulkAutoAssignMutation.isPending || !unassigned.data?.length}
            className="bg-amber-600 hover:bg-amber-700"
          >
            {bulkAutoAssignMutation.isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Zap className="h-4 w-4 mr-1" />}
            {language === "th" ? "จัดสรรทั้งหมดอัตโนมัติ" : "Auto-Assign All"}
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-100 text-red-600">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">{unassigned.data?.length || 0}</p>
                <p className="text-sm text-muted-foreground">{language === "th" ? "คำขอรอจัดสรร" : "Unassigned"}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-100 text-blue-600">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">{officers.data?.length || 0}</p>
                <p className="text-sm text-muted-foreground">{language === "th" ? "เจ้าหน้าที่พร้อมรับงาน" : "Available Officers"}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-100 text-green-600">
                <UserPlus className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">{provinces.length}</p>
                <p className="text-sm text-muted-foreground">{language === "th" ? "จังหวัดที่มีคำขอ" : "Provinces with Apps"}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Unassigned Applications */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <FileText className="h-5 w-5" />
              {language === "th" ? "คำขอที่ยังไม่มอบหมาย" : "Unassigned Applications"}
            </CardTitle>
            <CardDescription>
              {language === "th" ? "เลือกเจ้าหน้าที่เพื่อมอบหมายงาน หรือใช้ระบบจัดสรรอัตโนมัติ" : "Assign officers manually or use auto-assign"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {unassigned.isLoading ? (
              <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
            ) : !unassigned.data?.length ? (
              <div className="text-center py-8 text-muted-foreground">
                <Zap className="h-10 w-10 mx-auto mb-2 opacity-30" />
                <p>{language === "th" ? "ไม่มีคำขอที่รอจัดสรร" : "No unassigned applications"}</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[500px] overflow-y-auto">
                {unassigned.data.map((app) => (
                  <div key={app.id} className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-sm">{app.applicationNumber}</p>
                      <p className="text-xs text-muted-foreground truncate">{app.applicantName || "-"}</p>
                      <div className="flex gap-1 mt-1">
                        {app.locationProvince && (
                          <Badge variant="outline" className="text-xs">{app.locationProvince}</Badge>
                        )}
                        <Badge variant="secondary" className="text-xs">{app.status}</Badge>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => autoAssignMutation.mutate({ applicationId: app.id })}
                      disabled={autoAssignMutation.isPending}
                    >
                      <Zap className="h-3 w-3 mr-1" />
                      {language === "th" ? "จัดสรร" : "Assign"}
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Officers Workload */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Users className="h-5 w-5" />
              {language === "th" ? "เจ้าหน้าที่และ Workload" : "Officers & Workload"}
            </CardTitle>
            <CardDescription>
              {language === "th" ? "เรียงตามจำนวนงานน้อยไปมาก (ระบบจะมอบหมายให้คนที่มีงานน้อยที่สุดก่อน)" : "Sorted by workload ascending (auto-assign picks the least busy officer)"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {officers.isLoading ? (
              <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
            ) : !officers.data?.length ? (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="h-10 w-10 mx-auto mb-2 opacity-30" />
                <p>{language === "th" ? "ไม่พบเจ้าหน้าที่" : "No officers found"}</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[500px] overflow-y-auto">
                {officers.data.map((officer) => (
                  <div key={officer.id} className="flex items-center justify-between p-3 rounded-lg border bg-card">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-sm">{officer.name || `Officer #${officer.id}`}</p>
                      <div className="flex gap-1 mt-1">
                        {officer.province && (
                          <Badge variant="outline" className="text-xs">{officer.province}</Badge>
                        )}
                        {officer.isCentralOfficer && (
                          <Badge className="text-xs bg-blue-100 text-blue-700 hover:bg-blue-100">
                            {language === "th" ? "ส่วนกลาง" : "Central"}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold">{officer.workload}</p>
                      <p className="text-xs text-muted-foreground">{language === "th" ? "งาน" : "tasks"}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
