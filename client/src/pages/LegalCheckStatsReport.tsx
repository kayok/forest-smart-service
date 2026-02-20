import { useCallback, useMemo, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  CheckCircle2, XCircle, Clock, Shield, Loader2,
  Download, BarChart3, AlertTriangle, TrendingDown, ArrowLeft,
} from "lucide-react";
import { toast } from "sonner";
import { useLocation } from "wouter";
import { SERVICE_LAWS } from "@shared/services";
import type { ServiceType } from "@shared/services";

const SERVICE_SHORT_LABELS: Record<string, { th: string; en: string }> = {
  section_4_1_bangkok: { th: "ม.4(1) กรุงเทพฯ", en: "Sec.4(1) BKK" },
  section_4_1_regional: { th: "ม.4(1) ภูมิภาค", en: "Sec.4(1) Regional" },
  section_13_1: { th: "ม.13/1 ส่วนราชการ", en: "Sec.13/1 Gov" },
  section_16: { th: "ม.16 ทำประโยชน์", en: "Sec.16 Utilization" },
  section_17: { th: "ม.17 วิจัย", en: "Sec.17 Research" },
  section_18: { th: "ม.18 ใช้ประโยชน์", en: "Sec.18 Use" },
  section_20: { th: "ม.20 สวนป่า", en: "Sec.20 Plantation" },
};

export default function LegalCheckStatsReport() {
  const { language } = useI18n();
  const isTh = language === "th";
  const [, navigate] = useLocation();
  const [selectedService, setSelectedService] = useState<string>("all");

  const { data, isLoading } = trpc.legalCheckStats.byServiceType.useQuery();

  const filteredData = useMemo(() => {
    if (!data) return null;
    if (selectedService === "all") return data;
    return {
      ...data,
      byServiceType: data.byServiceType.filter(s => s.serviceType === selectedService),
    };
  }, [data, selectedService]);

  // Export CSV
  const exportCSV = useCallback(() => {
    if (!data) return;
    const BOM = "\uFEFF";
    const lines: string[] = [];
    lines.push(isTh ? "รายงานสถิติการตรวจสอบตามกฎหมาย แยกตามประเภทบริการ" : "Legal Check Statistics Report by Service Type");
    lines.push("");
    // Overall
    lines.push(isTh ? "สรุปภาพรวม" : "Overall Summary");
    lines.push(`${isTh ? "ทั้งหมด" : "Total"},${data.overall.total}`);
    lines.push(`${isTh ? "ผ่าน" : "Passed"},${data.overall.passed}`);
    lines.push(`${isTh ? "ไม่ผ่าน" : "Failed"},${data.overall.failed}`);
    lines.push(`${isTh ? "รอตรวจ" : "Pending"},${data.overall.pending}`);
    lines.push(`${isTh ? "อัตราผ่าน (%)" : "Pass Rate (%)"},${data.overall.passRate}`);
    lines.push("");
    // By service type
    lines.push(isTh ? "สถิติแยกตามประเภทบริการ" : "Statistics by Service Type");
    lines.push(`${isTh ? "ประเภทบริการ" : "Service Type"},${isTh ? "ทั้งหมด" : "Total"},${isTh ? "ผ่าน" : "Passed"},${isTh ? "ไม่ผ่าน" : "Failed"},${isTh ? "รอตรวจ" : "Pending"},${isTh ? "อัตราผ่าน (%)" : "Pass Rate (%)"}`);
    data.byServiceType.forEach(st => {
      const label = SERVICE_SHORT_LABELS[st.serviceType] || { th: st.serviceType, en: st.serviceType };
      lines.push(`"${isTh ? label.th : label.en}",${st.total},${st.passed},${st.failed},${st.pending},${st.passRate}`);
    });
    lines.push("");
    // Top failed items
    lines.push(isTh ? "รายการที่ไม่ผ่านบ่อยที่สุด" : "Most Frequently Failed Items");
    lines.push(`${isTh ? "รายการ" : "Item"},${isTh ? "ทั้งหมด" : "Total"},${isTh ? "ไม่ผ่าน" : "Failed"},${isTh ? "อัตราไม่ผ่าน (%)" : "Fail Rate (%)"}`);
    data.topFailedItems.forEach(item => {
      lines.push(`"${item.label}",${item.total},${item.failed},${item.failRate}`);
    });
    lines.push("");
    // Detailed by service type and item
    lines.push(isTh ? "รายละเอียดแยกตามประเภทบริการและรายการ" : "Detailed by Service Type and Item");
    lines.push(`${isTh ? "ประเภทบริการ" : "Service Type"},${isTh ? "รายการ" : "Item"},${isTh ? "ทั้งหมด" : "Total"},${isTh ? "ผ่าน" : "Passed"},${isTh ? "ไม่ผ่าน" : "Failed"},${isTh ? "รอตรวจ" : "Pending"},${isTh ? "อัตราไม่ผ่าน (%)" : "Fail Rate (%)"}`);
    data.byServiceType.forEach(st => {
      const stLabel = SERVICE_SHORT_LABELS[st.serviceType] || { th: st.serviceType, en: st.serviceType };
      st.byItem.forEach(item => {
        lines.push(`"${isTh ? stLabel.th : stLabel.en}","${item.label}",${item.total},${item.passed},${item.failed},${item.pending},${item.failRate}`);
      });
    });
    const csv = BOM + lines.join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `legal-check-stats-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(isTh ? "ดาวน์โหลด CSV สำเร็จ" : "CSV downloaded successfully");
  }, [data, isTh]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
      </div>
    );
  }

  if (!data || !filteredData) {
    return (
      <div className="container py-6">
        <div className="text-center py-12 text-gray-500">
          <Shield className="h-12 w-12 mx-auto mb-3 text-gray-300" />
          <p>{isTh ? "ยังไม่มีข้อมูลการตรวจสอบตามกฎหมาย" : "No legal check data available yet"}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-6 space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate("/officer/verification-stats")}>
            <ArrowLeft className="h-4 w-4 mr-1" />
            {isTh ? "กลับ" : "Back"}
          </Button>
          <div>
            <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <Shield className="h-5 w-5 text-indigo-600" />
              {isTh ? "รายงานสถิติการตรวจสอบตามกฎหมาย" : "Legal Check Statistics Report"}
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {isTh ? "วิเคราะห์ผลการตรวจสอบตามกฎหมายแยกตามประเภทบริการ" : "Analyze legal check results by service type"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Select value={selectedService} onValueChange={setSelectedService}>
            <SelectTrigger className="w-[200px] h-8 text-xs">
              <SelectValue placeholder={isTh ? "ทุกประเภทบริการ" : "All Service Types"} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{isTh ? "ทุกประเภทบริการ" : "All Service Types"}</SelectItem>
              {Object.entries(SERVICE_SHORT_LABELS).map(([key, label]) => (
                <SelectItem key={key} value={key}>{isTh ? label.th : label.en}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="h-8 text-xs" onClick={exportCSV} disabled={!data}>
            <Download className="h-3.5 w-3.5 mr-1" />
            CSV
          </Button>
        </div>
      </div>

      {/* Overall Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <BarChart3 className="h-4 w-4 text-blue-500" />
              <span className="text-xs text-gray-500">{isTh ? "ทั้งหมด" : "Total"}</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{data.overall.total}</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              <span className="text-xs text-gray-500">{isTh ? "ผ่าน" : "Passed"}</span>
            </div>
            <p className="text-2xl font-bold text-green-600">{data.overall.passed}</p>
            <p className="text-xs text-gray-400">{data.overall.passRate}%</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <XCircle className="h-4 w-4 text-red-500" />
              <span className="text-xs text-gray-500">{isTh ? "ไม่ผ่าน" : "Failed"}</span>
            </div>
            <p className="text-2xl font-bold text-red-600">{data.overall.failed}</p>
            <p className="text-xs text-gray-400">
              {data.overall.total > 0 ? Math.round((data.overall.failed / data.overall.total) * 100) : 0}%
            </p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <Clock className="h-4 w-4 text-amber-500" />
              <span className="text-xs text-gray-500">{isTh ? "รอตรวจ" : "Pending"}</span>
            </div>
            <p className="text-2xl font-bold text-amber-600">{data.overall.pending}</p>
          </CardContent>
        </Card>
      </div>

      {/* Top Failed Items */}
      {data.topFailedItems.length > 0 && (
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <TrendingDown className="h-4 w-4 text-red-500" />
              {isTh ? "รายการที่ไม่ผ่านบ่อยที่สุด" : "Most Frequently Failed Items"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {data.topFailedItems.map((item, idx) => (
                <div key={item.key} className="flex items-center justify-between py-2 px-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xs font-semibold text-gray-400 w-5">{idx + 1}</span>
                    <div className="min-w-0">
                      <p className="text-sm text-gray-700 truncate">{item.label}</p>
                      <p className="text-xs text-gray-400">{item.failed}/{item.total} {isTh ? "ไม่ผ่าน" : "failed"}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {/* Fail rate bar */}
                    <div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${item.failRate > 50 ? "bg-red-500" : item.failRate > 25 ? "bg-amber-500" : "bg-green-500"}`}
                        style={{ width: `${item.failRate}%` }}
                      />
                    </div>
                    <Badge variant={item.failRate > 50 ? "destructive" : item.failRate > 25 ? "secondary" : "outline"} className="text-xs px-1.5 py-0 h-5 min-w-[40px] justify-center">
                      {item.failRate}%
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* By Service Type */}
      <div className="space-y-4">
        <h2 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-indigo-500" />
          {isTh ? "สถิติแยกตามประเภทบริการ" : "Statistics by Service Type"}
        </h2>
        {filteredData.byServiceType.length === 0 ? (
          <div className="text-center py-8 text-gray-400 text-sm">
            {isTh ? "ไม่มีข้อมูลสำหรับประเภทบริการที่เลือก" : "No data for selected service type"}
          </div>
        ) : (
          filteredData.byServiceType.map(st => {
            const label = SERVICE_SHORT_LABELS[st.serviceType] || { th: st.serviceType, en: st.serviceType };
            const law = SERVICE_LAWS[st.serviceType as ServiceType];
            return (
              <Card key={st.serviceType} className="border-0 shadow-sm">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <CardTitle className="text-sm font-semibold">{isTh ? label.th : label.en}</CardTitle>
                      {law && (
                        <p className="text-[11px] text-gray-400 mt-0.5">{isTh ? law.lawTh : law.lawEn}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className="text-xs bg-green-100 text-green-700 border-green-200">
                        <CheckCircle2 className="h-3 w-3 mr-0.5" />{st.passed}
                      </Badge>
                      <Badge className="text-xs bg-red-100 text-red-700 border-red-200">
                        <XCircle className="h-3 w-3 mr-0.5" />{st.failed}
                      </Badge>
                      <Badge variant="secondary" className="text-xs">
                        <Clock className="h-3 w-3 mr-0.5" />{st.pending}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {isTh ? "อัตราผ่าน" : "Pass"}: {st.passRate}%
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {/* Progress bar */}
                  <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden flex mb-4">
                    {st.total > 0 && (
                      <>
                        <div className="h-full bg-green-500 transition-all" style={{ width: `${(st.passed / st.total) * 100}%` }} />
                        <div className="h-full bg-red-500 transition-all" style={{ width: `${(st.failed / st.total) * 100}%` }} />
                        <div className="h-full bg-amber-300 transition-all" style={{ width: `${(st.pending / st.total) * 100}%` }} />
                      </>
                    )}
                  </div>
                  {/* Items breakdown */}
                  <div className="border rounded-lg overflow-hidden divide-y">
                    {st.byItem.map(item => (
                      <div key={item.key} className="flex items-center justify-between px-3 py-2 text-sm hover:bg-gray-50 transition-colors">
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          {item.failRate > 50 ? (
                            <AlertTriangle className="h-3.5 w-3.5 text-red-500 shrink-0" />
                          ) : item.failRate > 0 ? (
                            <XCircle className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                          ) : item.passed > 0 ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-green-500 shrink-0" />
                          ) : (
                            <Clock className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                          )}
                          <span className="text-gray-700 truncate">{item.label}</span>
                        </div>
                        <div className="flex items-center gap-3 shrink-0 ml-2">
                          <div className="flex items-center gap-1 text-xs text-gray-500">
                            <span className="text-green-600">{item.passed}✓</span>
                            <span className="text-red-600">{item.failed}✗</span>
                            <span className="text-amber-600">{item.pending}⏳</span>
                          </div>
                          {item.failRate > 0 && (
                            <Badge variant={item.failRate > 50 ? "destructive" : "secondary"} className="text-[10px] px-1 py-0 h-4">
                              {isTh ? "ไม่ผ่าน" : "Fail"} {item.failRate}%
                            </Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
