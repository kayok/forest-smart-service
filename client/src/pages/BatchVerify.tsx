import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { CheckSquare, FileSearch, Loader2, RefreshCw, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import { useState } from "react";

type VerifyResult = {
  applicationId: number;
  applicationNumber: string;
  applicantName: string | null;
  passed: boolean;
  details: any;
};

export default function BatchVerify() {
  const { language } = useI18n();
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [results, setResults] = useState<VerifyResult[] | null>(null);

  const applications = trpc.application.list.useQuery(undefined, { refetchInterval: 30000 });
  const verifyMutation = trpc.batchVerify.verify.useMutation({
    onSuccess: (data) => {
      setResults(data.results);
      toast.success(
        language === "th"
          ? `ตรวจสอบแล้ว ${data.total} รายการ — ผ่าน ${data.passed}, ไม่ผ่าน ${data.total - data.passed}`
          : `Verified ${data.total} — Passed ${data.passed}, Failed ${data.total - data.passed}`
      );
      applications.refetch();
    },
    onError: (e) => toast.error(e.message),
  });

  // Filter to show only applications that haven't been verified yet
  const unverified = (applications.data || []).filter(
    (a: any) => !a.qualificationVerified && ["submitted", "under_review"].includes(a.status)
  );

  const toggleSelect = (id: number) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    if (selectedIds.length === unverified.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(unverified.map((a: any) => a.id));
    }
  };

  const handleVerify = () => {
    if (selectedIds.length === 0) {
      toast.warning(language === "th" ? "กรุณาเลือกคำขออย่างน้อย 1 รายการ" : "Please select at least 1 application");
      return;
    }
    setResults(null);
    verifyMutation.mutate({ applicationIds: selectedIds });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <CheckSquare className="h-6 w-6 text-indigo-500" />
            {language === "th" ? "ตรวจสอบเอกสารแบบกลุ่ม" : "Batch Document Verification"}
          </h1>
          <p className="text-muted-foreground mt-1">
            {language === "th"
              ? "เลือกคำขอหลายรายการเพื่อตรวจสอบคุณสมบัติพร้อมกัน (ThaID, ศาล, กรมบังคับคดี)"
              : "Select multiple applications to verify qualifications simultaneously (ThaID, Court, Legal Execution)"}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => { applications.refetch(); setResults(null); }}>
            <RefreshCw className="h-4 w-4 mr-1" />
            {language === "th" ? "รีเฟรช" : "Refresh"}
          </Button>
          <Button
            onClick={handleVerify}
            disabled={verifyMutation.isPending || selectedIds.length === 0}
            className="bg-indigo-600 hover:bg-indigo-700"
          >
            {verifyMutation.isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <FileSearch className="h-4 w-4 mr-1" />}
            {verifyMutation.isPending
              ? (language === "th" ? `กำลังตรวจสอบ...` : `Verifying...`)
              : (language === "th" ? `ตรวจสอบ ${selectedIds.length} รายการ` : `Verify ${selectedIds.length} items`)}
          </Button>
        </div>
      </div>

      {/* Results */}
      {results && (
        <Card className="border-2 border-indigo-200">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              {language === "th" ? "ผลการตรวจสอบ" : "Verification Results"}
            </CardTitle>
            <CardDescription>
              {language === "th"
                ? `ผ่าน ${results.filter(r => r.passed).length} / ${results.length} รายการ`
                : `Passed ${results.filter(r => r.passed).length} / ${results.length} items`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {results.map((r) => (
                <div key={r.applicationId} className={`flex items-center gap-3 p-3 rounded-lg border ${r.passed ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}`}>
                  {r.passed ? (
                    <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm">{r.applicationNumber}</p>
                    <p className="text-xs text-muted-foreground">{r.applicantName || "-"}</p>
                  </div>
                  <Badge variant={r.passed ? "default" : "destructive"} className="text-xs">
                    {r.passed ? (language === "th" ? "ผ่าน" : "Passed") : (language === "th" ? "ไม่ผ่าน" : "Failed")}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Application Selection */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">
                {language === "th" ? "เลือกคำขอที่ต้องการตรวจสอบ" : "Select Applications to Verify"}
              </CardTitle>
              <CardDescription>
                {language === "th"
                  ? `${unverified.length} รายการที่ยังไม่ได้ตรวจสอบ`
                  : `${unverified.length} unverified applications`}
              </CardDescription>
            </div>
            {unverified.length > 0 && (
              <Button variant="outline" size="sm" onClick={toggleAll}>
                {selectedIds.length === unverified.length
                  ? (language === "th" ? "ยกเลิกทั้งหมด" : "Deselect All")
                  : (language === "th" ? "เลือกทั้งหมด" : "Select All")}
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {applications.isLoading ? (
            <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
          ) : unverified.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <CheckSquare className="h-10 w-10 mx-auto mb-2 opacity-30" />
              <p>{language === "th" ? "ไม่มีคำขอที่รอตรวจสอบ" : "No applications pending verification"}</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-[500px] overflow-y-auto">
              {unverified.map((app: any) => (
                <label
                  key={app.id}
                  className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                    selectedIds.includes(app.id) ? "bg-indigo-50 border-indigo-300" : "hover:bg-accent/50"
                  }`}
                >
                  <Checkbox
                    checked={selectedIds.includes(app.id)}
                    onCheckedChange={() => toggleSelect(app.id)}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm">{app.applicationNumber}</p>
                    <p className="text-xs text-muted-foreground">{app.applicantName || "-"}</p>
                  </div>
                  <div className="flex gap-1">
                    {app.locationProvince && (
                      <Badge variant="outline" className="text-xs">{app.locationProvince}</Badge>
                    )}
                    <Badge variant="secondary" className="text-xs">{app.status}</Badge>
                  </div>
                </label>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
