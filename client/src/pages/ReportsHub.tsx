import { useState, useMemo, lazy, Suspense, useEffect } from "react";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import {
  BarChart3, Briefcase, MapPin, FileText, TrendingUp, CalendarClock,
} from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { REPORT_ROLES, INSPECTION_ROLES, SCHEDULED_REPORT_ROLES } from "@shared/roles";

// Lazy-load each sub-page for performance
const Dashboard = lazy(() => import("./Dashboard"));
const Reports = lazy(() => import("./Reports"));
const InspectionDashboard = lazy(() => import("./InspectionDashboard"));
const InspectionReport = lazy(() => import("./InspectionReport"));
const OfficerPerformance = lazy(() => import("./OfficerPerformance"));
const ScheduledReports = lazy(() => import("./ScheduledReports"));

type TabDef = {
  id: string;
  labelTh: string;
  labelEn: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: string[];
  component: React.LazyExoticComponent<React.ComponentType<any>>;
};

const allTabs: TabDef[] = [
  {
    id: "overview",
    labelTh: "ภาพรวม",
    labelEn: "Overview",
    icon: BarChart3,
    roles: REPORT_ROLES,
    component: Dashboard,
  },
  {
    id: "reports",
    labelTh: "ศูนย์รายงาน",
    labelEn: "Reports Center",
    icon: Briefcase,
    roles: REPORT_ROLES,
    component: Reports,
  },
  {
    id: "inspection-dashboard",
    labelTh: "สรุปผลตรวจพื้นที่",
    labelEn: "Inspection Summary",
    icon: MapPin,
    roles: INSPECTION_ROLES,
    component: InspectionDashboard,
  },
  {
    id: "inspection-report",
    labelTh: "รายงานตรวจพื้นที่",
    labelEn: "Inspection Report",
    icon: FileText,
    roles: INSPECTION_ROLES,
    component: InspectionReport,
  },
  {
    id: "performance",
    labelTh: "ผลงานเจ้าหน้าที่",
    labelEn: "Officer Performance",
    icon: TrendingUp,
    roles: REPORT_ROLES,
    component: OfficerPerformance,
  },
  {
    id: "scheduled",
    labelTh: "รายงานอัตโนมัติ",
    labelEn: "Scheduled Reports",
    icon: CalendarClock,
    roles: SCHEDULED_REPORT_ROLES,
    component: ScheduledReports,
  },
];

function TabSkeleton() {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        <span className="text-sm text-muted-foreground">กำลังโหลด...</span>
      </div>
    </div>
  );
}

// Map route paths to tab IDs
const routeToTab: Record<string, string> = {
  "/dashboard": "overview",
  "/reports": "reports",
  "/inspections/dashboard": "inspection-dashboard",
  "/inspections/report": "inspection-report",
  "/officer/performance": "performance",
  "/officer/scheduled-reports": "scheduled",
};

export default function ReportsHub() {
  const { language } = useI18n();
  const { user } = useAuth();
  const [location] = useLocation();
  const userRole = (user as any)?.role || "citizen";

  const visibleTabs = useMemo(
    () => allTabs.filter((tab) => tab.roles.includes(userRole)),
    [userRole]
  );

  // Determine initial tab from route
  const initialTab = useMemo(() => {
    const mapped = routeToTab[location];
    if (mapped && visibleTabs.some(t => t.id === mapped)) return mapped;
    return visibleTabs[0]?.id || "overview";
  }, []);

  const [activeTab, setActiveTab] = useState(initialTab);

  // Update active tab when route changes
  useEffect(() => {
    const mapped = routeToTab[location];
    if (mapped && visibleTabs.some(t => t.id === mapped)) {
      setActiveTab(mapped);
    }
  }, [location, visibleTabs]);

  if (visibleTabs.length === 0) {
    return (
      <div className="flex items-center justify-center py-20 text-muted-foreground">
        {language === "th" ? "ไม่มีสิทธิ์เข้าถึง" : "No access"}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-primary/10">
          <BarChart3 className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight">
            {language === "th" ? "แดชบอร์ดและรายงาน" : "Dashboard & Reports"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {language === "th"
              ? "ภาพรวม วิเคราะห์ และรายงานทั้งหมดในที่เดียว"
              : "All dashboards, analytics, and reports in one place"}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="border-b">
          <TabsList className="h-auto p-0 bg-transparent gap-0 flex-wrap">
            {visibleTabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <TabsTrigger
                  key={tab.id}
                  value={tab.id}
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-4 py-2.5 gap-2 text-sm font-medium"
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden sm:inline">
                    {language === "th" ? tab.labelTh : tab.labelEn}
                  </span>
                </TabsTrigger>
              );
            })}
          </TabsList>
        </div>

        {visibleTabs.map((tab) => {
          const Component = tab.component;
          return (
            <TabsContent key={tab.id} value={tab.id} className="mt-4">
              <Suspense fallback={<TabSkeleton />}>
                <Component />
              </Suspense>
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}
