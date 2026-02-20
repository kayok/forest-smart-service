import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle2, XCircle, Clock, BarChart3, TrendingUp,
  FileCheck, AlertTriangle, Loader2, PieChart, Activity
} from "lucide-react";

const CATEGORY_LABELS: Record<string, { th: string; en: string; icon: string }> = {
  identity_docs: { th: "เอกสารแสดงตน", en: "Identity Documents", icon: "👤" },
  service_docs: { th: "เอกสารประกอบคำขอ", en: "Service Documents", icon: "📋" },
  env_docs: { th: "เอกสารด้านสิ่งแวดล้อม", en: "Environmental Documents", icon: "🌿" },
  legal_checks: { th: "การตรวจสอบทางกฎหมาย", en: "Legal Checks", icon: "⚖️" },
};

export default function VerificationStatsDashboard() {
  const { language } = useI18n();
  const isTh = language === "th";
  const { data: stats, isLoading } = trpc.verificationStats.summary.useQuery();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
        <span className="ml-3 text-gray-500">{isTh ? "กำลังโหลดสถิติ..." : "Loading statistics..."}</span>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-20 text-gray-400">
        <BarChart3 className="h-12 w-12 mx-auto mb-3 opacity-30" />
        <p>{isTh ? "ไม่มีข้อมูลสถิติ" : "No statistics available"}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2 bg-green-100 rounded-lg">
          <BarChart3 className="h-6 w-6 text-green-700" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-800">
            {isTh ? "สถิติการตรวจสอบเอกสาร" : "Document Verification Statistics"}
          </h2>
          <p className="text-sm text-gray-500">
            {isTh ? "สรุปผลการตรวจสอบเอกสารทั้งหมดในระบบ" : "Summary of all document verification results"}
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-0 shadow-sm bg-gradient-to-br from-blue-50 to-blue-100/50">
          <CardContent className="pt-4 pb-3 px-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] text-blue-600 font-medium uppercase tracking-wide">
                  {isTh ? "ทั้งหมด" : "Total"}
                </p>
                <p className="text-2xl font-bold text-blue-800 mt-1">{stats.total}</p>
              </div>
              <div className="p-2 bg-blue-200/50 rounded-lg">
                <FileCheck className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-gradient-to-br from-green-50 to-green-100/50">
          <CardContent className="pt-4 pb-3 px-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] text-green-600 font-medium uppercase tracking-wide">
                  {isTh ? "ตรวจผ่าน" : "Passed"}
                </p>
                <p className="text-2xl font-bold text-green-800 mt-1">{stats.passed}</p>
              </div>
              <div className="p-2 bg-green-200/50 rounded-lg">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              </div>
            </div>
            <div className="mt-2">
              <div className="h-1.5 bg-green-200 rounded-full overflow-hidden">
                <div className="h-full bg-green-500 rounded-full transition-all" style={{ width: `${stats.passRate}%` }} />
              </div>
              <p className="text-[10px] text-green-600 mt-1">{stats.passRate}% {isTh ? "ผ่าน" : "pass rate"}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-gradient-to-br from-red-50 to-red-100/50">
          <CardContent className="pt-4 pb-3 px-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] text-red-600 font-medium uppercase tracking-wide">
                  {isTh ? "ไม่ผ่าน" : "Failed"}
                </p>
                <p className="text-2xl font-bold text-red-800 mt-1">{stats.failed}</p>
              </div>
              <div className="p-2 bg-red-200/50 rounded-lg">
                <XCircle className="h-5 w-5 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-gradient-to-br from-amber-50 to-amber-100/50">
          <CardContent className="pt-4 pb-3 px-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] text-amber-600 font-medium uppercase tracking-wide">
                  {isTh ? "รอตรวจ" : "Pending"}
                </p>
                <p className="text-2xl font-bold text-amber-800 mt-1">{stats.pending}</p>
              </div>
              <div className="p-2 bg-amber-200/50 rounded-lg">
                <Clock className="h-5 w-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Average Review Time */}
      <Card className="border-0 shadow-sm">
        <CardContent className="pt-4 pb-3 px-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Activity className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700">
                {isTh ? "เวลาเฉลี่ยในการตรวจสอบ" : "Average Review Time"}
              </p>
              <p className="text-lg font-bold text-purple-700">
                {stats.avgReviewTimeHours > 24
                  ? `${Math.round(stats.avgReviewTimeHours / 24 * 10) / 10} ${isTh ? "วัน" : "days"}`
                  : `${stats.avgReviewTimeHours} ${isTh ? "ชั่วโมง" : "hours"}`
                }
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Category Breakdown */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <PieChart className="h-5 w-5 text-indigo-600" />
            {isTh ? "สถิติตามหมวดหมู่เอกสาร" : "Statistics by Document Category"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {stats.categoryStats.map((cat) => {
              const label = CATEGORY_LABELS[cat.category] || { th: cat.category, en: cat.category, icon: "📄" };
              const passRate = cat.total > 0 ? Math.round((cat.passed / cat.total) * 100) : 0;
              return (
                <div key={cat.category} className="border rounded-lg p-3 hover:bg-gray-50/50 transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{label.icon}</span>
                      <span className="text-sm font-medium text-gray-700">
                        {isTh ? label.th : label.en}
                      </span>
                      <Badge variant="outline" className="text-[10px]">{cat.total} {isTh ? "รายการ" : "items"}</Badge>
                    </div>
                    <span className="text-sm font-bold text-gray-700">{passRate}%</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden flex">
                    {cat.passed > 0 && (
                      <div
                        className="h-full bg-green-500 transition-all"
                        style={{ width: `${(cat.passed / cat.total) * 100}%` }}
                        title={`${isTh ? "ผ่าน" : "Passed"}: ${cat.passed}`}
                      />
                    )}
                    {cat.failed > 0 && (
                      <div
                        className="h-full bg-red-500 transition-all"
                        style={{ width: `${(cat.failed / cat.total) * 100}%` }}
                        title={`${isTh ? "ไม่ผ่าน" : "Failed"}: ${cat.failed}`}
                      />
                    )}
                    {cat.pending > 0 && (
                      <div
                        className="h-full bg-amber-400 transition-all"
                        style={{ width: `${(cat.pending / cat.total) * 100}%` }}
                        title={`${isTh ? "รอตรวจ" : "Pending"}: ${cat.pending}`}
                      />
                    )}
                  </div>
                  <div className="flex gap-4 mt-1.5 text-[10px]">
                    <span className="text-green-600 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
                      {isTh ? "ผ่าน" : "Passed"}: {cat.passed}
                    </span>
                    <span className="text-red-600 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />
                      {isTh ? "ไม่ผ่าน" : "Failed"}: {cat.failed}
                    </span>
                    <span className="text-amber-600 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
                      {isTh ? "รอตรวจ" : "Pending"}: {cat.pending}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Monthly Trend */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-teal-600" />
            {isTh ? "แนวโน้มรายเดือน" : "Monthly Trend"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {stats.monthlyStats.length === 0 ? (
            <p className="text-center text-gray-400 py-4 text-sm">{isTh ? "ยังไม่มีข้อมูล" : "No data available"}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 px-3 text-xs font-semibold text-gray-500">{isTh ? "เดือน" : "Month"}</th>
                    <th className="text-center py-2 px-3 text-xs font-semibold text-gray-500">{isTh ? "ทั้งหมด" : "Total"}</th>
                    <th className="text-center py-2 px-3 text-xs font-semibold text-green-600">{isTh ? "ผ่าน" : "Passed"}</th>
                    <th className="text-center py-2 px-3 text-xs font-semibold text-red-600">{isTh ? "ไม่ผ่าน" : "Failed"}</th>
                    <th className="text-center py-2 px-3 text-xs font-semibold text-amber-600">{isTh ? "รอตรวจ" : "Pending"}</th>
                    <th className="text-center py-2 px-3 text-xs font-semibold text-gray-500">{isTh ? "อัตราผ่าน" : "Pass Rate"}</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.monthlyStats.map((month) => {
                    const monthPassRate = month.total > 0 ? Math.round((month.passed / month.total) * 100) : 0;
                    const monthLabel = new Date(month.month + "-01").toLocaleString(isTh ? "th-TH" : "en-US", {
                      year: "numeric", month: "long"
                    });
                    return (
                      <tr key={month.month} className="border-b hover:bg-gray-50/50 transition-colors">
                        <td className="py-2 px-3 text-sm font-medium text-gray-700">{monthLabel}</td>
                        <td className="py-2 px-3 text-center text-sm">{month.total}</td>
                        <td className="py-2 px-3 text-center">
                          <span className="text-sm font-medium text-green-700">{month.passed}</span>
                        </td>
                        <td className="py-2 px-3 text-center">
                          <span className="text-sm font-medium text-red-700">{month.failed}</span>
                        </td>
                        <td className="py-2 px-3 text-center">
                          <span className="text-sm font-medium text-amber-700">{month.pending}</span>
                        </td>
                        <td className="py-2 px-3 text-center">
                          <Badge
                            className={`text-[10px] ${
                              monthPassRate >= 80
                                ? "bg-green-100 text-green-700"
                                : monthPassRate >= 50
                                ? "bg-amber-100 text-amber-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {monthPassRate}%
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
