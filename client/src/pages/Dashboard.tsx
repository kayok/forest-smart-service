import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, CheckCircle2, Clock, Award, Banknote, Loader2, TrendingUp } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from "recharts";

const COLORS = ["#059669", "#0d9488", "#0891b2", "#2563eb", "#7c3aed", "#c026d3", "#e11d48"];

export default function Dashboard() {
  const { t, language } = useI18n();
  const { data: stats, isLoading: statsLoading } = trpc.dashboard.stats.useQuery();
  const { data: byService } = trpc.dashboard.byServiceType.useQuery();
  const { data: trend } = trpc.dashboard.monthlyTrend.useQuery();

  const statCards = [
    { icon: FileText, label: t("dashboard.totalApplications"), value: stats?.total || 0, color: "from-blue-500 to-blue-600" },
    { icon: Clock, label: t("dashboard.pendingReview"), value: stats?.pending || 0, color: "from-amber-500 to-amber-600" },
    { icon: CheckCircle2, label: t("dashboard.approved"), value: stats?.approved || 0, color: "from-green-500 to-green-600" },
    { icon: Award, label: t("dashboard.activePermits"), value: stats?.permits || 0, color: "from-purple-500 to-purple-600" },
    { icon: Banknote, label: t("dashboard.revenueCollected"), value: `฿${(stats?.revenue || 0).toLocaleString()}`, color: "from-teal-500 to-teal-600" },
  ];

  const pieData = byService?.map((s: any) => ({
    name: t(`service.${s.serviceType}.short`),
    value: s.count,
  })) || [];

  const trendData = trend?.map((t: any) => ({
    month: t.month,
    count: t.count,
  })) || [];

  if (statsLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{t("dashboard.title")}</h1>
        <p className="text-sm text-gray-500 mt-1">
          {language === "th" ? "ภาพรวมการดำเนินงานของระบบ" : "System operations overview"}
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        {statCards.map((card, i) => (
          <Card key={i} className="overflow-hidden">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center shadow-sm`}>
                  <card.icon className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">{card.label}</p>
                  <p className="text-xl font-bold text-gray-900">{card.value}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-green-600" />
              {t("dashboard.applicationTrend")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {trendData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke="#059669" strokeWidth={2} dot={{ fill: "#059669" }}
                    name={language === "th" ? "จำนวนคำขอ" : "Applications"} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[280px] flex items-center justify-center text-gray-400 text-sm">{t("common.noData")}</div>
            )}
          </CardContent>
        </Card>

        {/* By Service Type */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("dashboard.byServiceType")}</CardTitle>
          </CardHeader>
          <CardContent>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={3} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                    {pieData.map((_: any, i: number) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[280px] flex items-center justify-center text-gray-400 text-sm">{t("common.noData")}</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
