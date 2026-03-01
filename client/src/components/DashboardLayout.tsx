import { useAuth } from "@/_core/hooks/useAuth";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  SidebarGroup,
  SidebarGroupContent,
  useSidebar,
} from "@/components/ui/sidebar";
import { getLoginUrl } from "@/const";
import { useIsMobile } from "@/hooks/useMobile";
import { useI18n } from "@/lib/i18n";
import { useTheme } from "@/contexts/ThemeContext";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { NotificationBell } from "./NotificationBell";
import { HelpGuide } from "./HelpGuide";
import AppBreadcrumb from "@/components/AppBreadcrumb";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import KeyboardShortcutsHelp from "@/components/KeyboardShortcutsHelp";
import {
  LayoutDashboard, FileText, CreditCard, Bell, Users, Shield,
  ScrollText, Settings, LogOut, TreePine, ClipboardCheck, Home,
  ChevronRight, ChevronDown, Briefcase, BarChart3, Bot, Sun, Moon, Map, MapPin,
  User as UserIcon, MessageCircle, Megaphone, Zap, Clock, CheckSquare,
  TrendingUp, CalendarClock, ShieldAlert, FileCheck, MessageSquareWarning, Plug, ShieldCheck,
  Calendar as CalendarIcon, RefreshCw, PenTool, Activity, KeyRound, Mail, History, FileSignature,
  ShieldX, Wifi,
} from "lucide-react";
import { CSSProperties, useEffect, useRef, useState, useMemo } from "react";
import { useLocation } from "wouter";
import { DashboardLayoutSkeleton } from "./DashboardLayoutSkeleton";
import { Button } from "./ui/button";
import { trpc } from "@/lib/trpc";

const SIDEBAR_WIDTH_KEY = "sidebar-width";
const DEFAULT_WIDTH = 272;
const MIN_WIDTH = 200;
const MAX_WIDTH = 400;

type MenuItem = {
  icon: React.ComponentType<{ className?: string }>;
  labelKey: string;
  path: string;
  roles?: string[];
  children?: MenuItem[];
};

type MenuGroup = {
  labelKey: string;
  items: MenuItem[];
};

// Role-based navigation with IAM SRS v2.1 bindings
import {
  USER_MANAGEMENT_ROLES, AUDIT_ROLES, REPORT_ROLES, INSPECTION_ROLES,
  PERMIT_ROLES, COMMUNICATION_ROLES, BATCH_VERIFY_ROLES, SLA_MONITOR_ROLES,
  AUTO_ASSIGN_ROLES, SCHEDULED_REPORT_ROLES, OFFICER_DASHBOARD_ROLES,
} from "@shared/roles";

// Consolidated: merge related roles for combined menu items
const WORKFLOW_ROLES = Array.from(new Set([...AUTO_ASSIGN_ROLES, ...SLA_MONITOR_ROLES, ...BATCH_VERIFY_ROLES]));
const ADMIN_SETTINGS_ROLES = USER_MANAGEMENT_ROLES;

const menuGroups: MenuGroup[] = [
  {
    labelKey: "",
    items: [
      { icon: Home, labelKey: "nav.home", path: "/" },
    ],
  },
  {
    labelKey: "nav.officerPanel",
    items: [
      { icon: ClipboardCheck, labelKey: "nav.pendingReview", path: "/officer", roles: OFFICER_DASHBOARD_ROLES },
      {
        icon: ScrollText, labelKey: "nav.permitsAndRenewal", path: "/permits", roles: PERMIT_ROLES,
        children: [
          { icon: ScrollText, labelKey: "nav.permits", path: "/permits", roles: PERMIT_ROLES },
          { icon: RefreshCw, labelKey: "nav.permitRenewal", path: "/permits/renewal", roles: PERMIT_ROLES },
        ],
      },
      {
        icon: MapPin, labelKey: "nav.inspectionsHub", path: "/inspections", roles: INSPECTION_ROLES,
        children: [
          { icon: MapPin, labelKey: "nav.inspections", path: "/inspections", roles: INSPECTION_ROLES },
          { icon: CalendarIcon, labelKey: "nav.inspectionCalendar", path: "/inspections/calendar", roles: INSPECTION_ROLES },
          { icon: CalendarClock, labelKey: "nav.recurringInspections", path: "/inspections/recurring", roles: INSPECTION_ROLES },
          { icon: Clock, labelKey: "nav.inspectorAvailability", path: "/inspections/availability", roles: INSPECTION_ROLES },
          { icon: Map, labelKey: "nav.inspectionMap", path: "/inspections/map", roles: INSPECTION_ROLES },
          { icon: TrendingUp, labelKey: "nav.inspectionAnalytics", path: "/inspections/analytics", roles: INSPECTION_ROLES },
        ],
      },
    ],
  },
  {
    labelKey: "nav.workflowHub",
    items: [
      { icon: Zap, labelKey: "nav.autoAssign", path: "/officer/auto-assign", roles: AUTO_ASSIGN_ROLES },
      { icon: Clock, labelKey: "nav.slaMonitor", path: "/officer/sla-monitor", roles: SLA_MONITOR_ROLES },
      { icon: CheckSquare, labelKey: "nav.batchVerify", path: "/officer/batch-verify", roles: BATCH_VERIFY_ROLES },
    ],
  },
  {
    labelKey: "nav.reportsHub",
    items: [
      { icon: BarChart3, labelKey: "nav.dashboardAndReports", path: "/dashboard", roles: REPORT_ROLES },
      { icon: Activity, labelKey: "nav.analyticsDashboard", path: "/analytics", roles: REPORT_ROLES },
    ],
  },
  {
    labelKey: "nav.communicationHub",
    items: [
      { icon: MessageCircle, labelKey: "nav.chat", path: "/officer/chat", roles: COMMUNICATION_ROLES },
      { icon: Megaphone, labelKey: "nav.announcements", path: "/officer/announcements", roles: COMMUNICATION_ROLES },
    ],
  },
  {
    labelKey: "nav.adminHub",
    items: [
      {
        icon: Users, labelKey: "nav.userManagement", path: "/admin", roles: USER_MANAGEMENT_ROLES,
        children: [
          { icon: Users, labelKey: "nav.userManagement", path: "/admin", roles: USER_MANAGEMENT_ROLES },
          { icon: Shield, labelKey: "nav.rolePermissions", path: "/admin/permissions", roles: USER_MANAGEMENT_ROLES },
        ],
      },
      {
        icon: ShieldAlert, labelKey: "nav.auditLog", path: "/admin/audit-log", roles: AUDIT_ROLES,
        children: [
          { icon: FileText, labelKey: "nav.auditLog", path: "/admin/audit-log", roles: AUDIT_ROLES },
          { icon: ShieldAlert, labelKey: "nav.securityAudit", path: "/admin/security-audit", roles: AUDIT_ROLES },
          { icon: History, labelKey: "nav.auditTrail", path: "/admin/audit-trail", roles: AUDIT_ROLES },
        ],
      },
      {
        icon: Settings, labelKey: "nav.settings", path: "/admin/faq", roles: ADMIN_SETTINGS_ROLES,
        children: [
          { icon: Bot, labelKey: "nav.faqManagement", path: "/admin/faq", roles: USER_MANAGEMENT_ROLES },
          { icon: Plug, labelKey: "nav.apiIntegrations", path: "/admin/api-integrations", roles: USER_MANAGEMENT_ROLES },
          { icon: KeyRound, labelKey: "nav.caConfig", path: "/admin/ca-config", roles: USER_MANAGEMENT_ROLES },
          { icon: Mail, labelKey: "nav.emailTemplates", path: "/admin/email-templates", roles: USER_MANAGEMENT_ROLES },
          { icon: ShieldCheck, labelKey: "nav.verificationDashboard", path: "/admin/verification-dashboard", roles: USER_MANAGEMENT_ROLES },
          { icon: FileText, labelKey: "nav.permitTemplates", path: "/officer/permit-templates", roles: USER_MANAGEMENT_ROLES },
          { icon: PenTool, labelKey: "nav.eSignature", path: "/officer/e-signature", roles: [...USER_MANAGEMENT_ROLES, ...OFFICER_DASHBOARD_ROLES] },
          { icon: FileSignature, labelKey: "nav.bulkSigning", path: "/officer/bulk-signing", roles: [...USER_MANAGEMENT_ROLES, ...OFFICER_DASHBOARD_ROLES] },
          { icon: ShieldX, labelKey: "nav.crlManagement", path: "/officer/crl-management", roles: USER_MANAGEMENT_ROLES },
          { icon: KeyRound, labelKey: "nav.bulkKeys", path: "/officer/bulk-keys", roles: USER_MANAGEMENT_ROLES },
          { icon: Wifi, labelKey: "nav.caHealth", path: "/officer/ca-health", roles: USER_MANAGEMENT_ROLES },
        ],
      },
    ],
  },
];

function ThemeSwitcher({ compact = false }: { compact?: boolean }) {
  const { theme, toggleTheme } = useTheme();
  return (
    <Button
      variant="ghost"
      size={compact ? "icon" : "sm"}
      onClick={toggleTheme}
      className="gap-1.5 text-muted-foreground hover:text-foreground"
    >
      {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      {!compact && (
        <span className="text-xs font-medium">
          {theme === "dark" ? "Light" : "Dark"}
        </span>
      )}
    </Button>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    const saved = localStorage.getItem(SIDEBAR_WIDTH_KEY);
    return saved ? parseInt(saved, 10) : DEFAULT_WIDTH;
  });
  const { loading, user } = useAuth();
  const { t, language } = useI18n();
  const { theme } = useTheme();

  useEffect(() => {
    localStorage.setItem(SIDEBAR_WIDTH_KEY, sidebarWidth.toString());
  }, [sidebarWidth]);

  if (loading) return <DashboardLayoutSkeleton />;

  if (!user) {
    return (
      <div className={`flex items-center justify-center min-h-screen ${theme === 'dark' ? 'bg-background' : 'bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50'}`}>
        <div className="flex flex-col items-center gap-8 p-10 max-w-md w-full bg-card text-card-foreground rounded-2xl shadow-xl border">
          <img
            src="https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/NNwaEiSxPEOKskHi.PNG"
            alt="กรมป่าไม้"
            className="w-16 h-16 rounded-full object-contain shadow-lg"
          />
          <div className="flex flex-col items-center gap-3 text-center">
            <h1 className="text-2xl font-bold tracking-tight">
              {language === "th" ? "เข้าสู่ระบบเจ้าหน้าที่" : "Officer Sign In"}
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {language === "th" ? "กรุณาเข้าสู่ระบบเพื่อเข้าถึงระบบเจ้าหน้าที่กรมป่าไม้" : "Please sign in to access the officer portal"}
            </p>
          </div>
          <Button
            onClick={() => { window.location.href = getLoginUrl(); }}
            size="lg"
            className="w-full bg-gradient-to-r from-green-600 to-emerald-700 hover:from-green-700 hover:to-emerald-800 shadow-lg hover:shadow-xl transition-all text-white"
          >
            {t("auth.signIn")}
          </Button>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <ThemeSwitcher />
          </div>
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider style={{ "--sidebar-width": `${sidebarWidth}px` } as CSSProperties}>
      <DashboardLayoutContent setSidebarWidth={setSidebarWidth}>
        {children}
      </DashboardLayoutContent>
    </SidebarProvider>
  );
}

function DashboardLayoutContent({
  children,
  setSidebarWidth,
}: {
  children: React.ReactNode;
  setSidebarWidth: (w: number) => void;
}) {
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const { state, toggleSidebar } = useSidebar();
  const isCollapsed = state === "collapsed";
  const [isResizing, setIsResizing] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();
  const { t, language } = useI18n();
  const { shortcuts, helpOpen, setHelpOpen } = useKeyboardShortcuts();

  // Collapsible groups state for mobile
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const toggleGroup = (key: string) => {
    setCollapsedGroups(prev => ({ ...prev, [key]: !prev[key] }));
  };

  // Unread chat message count
  const { data: unreadCount } = trpc.chat.unreadCount.useQuery(undefined, {
    refetchInterval: 5000,
    enabled: !!user,
  });

  const userRole = (user as any)?.role || "citizen";

  // Prevent scroll jumping on navigation - scroll main content to top
  const mainRef = useRef<HTMLElement>(null);
  useEffect(() => {
    // Scroll main content area to top on route change
    if (mainRef.current) {
      mainRef.current.scrollTop = 0;
    }
    // Also scroll window to top
    window.scrollTo(0, 0);
  }, [location]);

  const filteredGroups = useMemo(() => {
    return menuGroups
      .map((group) => ({
        ...group,
        items: group.items
          .filter((item) => !item.roles || item.roles.includes(userRole))
          .map((item) => ({
            ...item,
            children: item.children?.filter((child) => !child.roles || child.roles.includes(userRole)),
          })),
      }))
      .filter((group) => group.items.length > 0);
  }, [userRole]);

  useEffect(() => {
    if (isCollapsed) setIsResizing(false);
  }, [isCollapsed]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return;
      const sidebarLeft = sidebarRef.current?.getBoundingClientRect().left ?? 0;
      const newWidth = e.clientX - sidebarLeft;
      if (newWidth >= MIN_WIDTH && newWidth <= MAX_WIDTH) setSidebarWidth(newWidth);
    };
    const handleMouseUp = () => setIsResizing(false);
    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";
    }
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, [isResizing, setSidebarWidth]);

  const activeLabel = useMemo(() => {
    const reportPaths = ["/reports", "/inspections/dashboard", "/inspections/report", "/officer/performance", "/officer/scheduled-reports"];
    if (reportPaths.some(p => location === p || location.startsWith(p + "/"))) {
      return t("nav.dashboardAndReports");
    }
    for (const g of filteredGroups) {
      for (const item of g.items) {
        // Check children first for more specific match
        if (item.children) {
          for (const child of item.children) {
            if (location === child.path || location.startsWith(child.path + "/")) {
              return t(child.labelKey);
            }
          }
        }
        if (location === item.path || location.startsWith(item.path + "/")) {
          return t(item.labelKey);
        }
      }
    }
    return t("nav.home");
  }, [location, filteredGroups, t]);

  // Collapsible sub-menu state for items with children
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({});
  const toggleItemExpand = (key: string) => {
    setExpandedItems(prev => ({ ...prev, [key]: !prev[key] }));
  };

  // Auto-expand parent items when their children are active
  useEffect(() => {
    for (const g of filteredGroups) {
      for (const item of g.items) {
        if (item.children) {
          const isChildActive = item.children.some(c => location === c.path || location.startsWith(c.path + "/"));
          if (isChildActive) {
            setExpandedItems(prev => ({ ...prev, [item.path]: true }));
          }
        }
      }
    }
  }, [location, filteredGroups]);

  // Check if any item in a group is active
  const isGroupActive = (group: MenuGroup) => {
    return group.items.some(item => {
      if (item.children) {
        return item.children.some(c => location === c.path || (c.path !== "/" && location.startsWith(c.path)));
      }
      return location === item.path || (item.path !== "/" && location.startsWith(item.path));
    });
  };

  return (
    <>
      <div className="relative" ref={sidebarRef}>
        <Sidebar collapsible="icon" className="border-r-0" disableTransition={isResizing}>
          <SidebarHeader className="h-16 min-h-[64px] shrink-0 justify-center border-b border-sidebar-border">
            <div className="flex items-center gap-3 px-3 transition-all w-full">
              <img
                src="https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/NNwaEiSxPEOKskHi.PNG"
                alt="กรมป่าไม้"
                className="h-9 w-9 rounded-full object-contain shadow-md shrink-0 cursor-pointer"
                onClick={toggleSidebar}
              />
              {!isCollapsed && (
                <div className="flex flex-col min-w-0">
                  <span className="font-semibold text-sm tracking-tight truncate text-sidebar-foreground">
                    {t("app.title")}
                  </span>
                  <span className="text-[10px] text-muted-foreground truncate">
                    {t("app.version")}
                  </span>
                </div>
              )}
            </div>
          </SidebarHeader>

          <SidebarContent className="gap-0">
            {filteredGroups.map((group, gi) => {
              const hasLabel = !!group.labelKey;
              const groupKey = group.labelKey || `group-${gi}`;
              const isGroupCollapsed = collapsedGroups[groupKey] ?? false;

              return (
                <div key={gi} style={{ display: 'block', width: '100%', boxSizing: 'border-box' as const }}>
                  {hasLabel && (
                    <button
                      type="button"
                      onClick={() => toggleGroup(groupKey)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        width: '100%',
                        padding: '10px 16px 6px 16px',
                        fontSize: '10px',
                        lineHeight: '14px',
                        textTransform: 'uppercase' as const,
                        letterSpacing: '0.05em',
                        fontWeight: 700,
                        background: 'transparent',
                        border: 'none',
                        borderTop: '1px solid var(--sidebar-border, rgba(0,0,0,0.1))',
                        cursor: 'pointer',
                        color: 'var(--muted-foreground, #6b7280)',
                        margin: 0,
                        boxSizing: 'border-box' as const,
                      }}
                    >
                      <span>{t(group.labelKey)}</span>
                      <ChevronDown
                        style={{
                          width: 12,
                          height: 12,
                          flexShrink: 0,
                          transition: 'transform 0.2s',
                          transform: isGroupCollapsed ? 'rotate(-90deg)' : 'rotate(0deg)',
                        }}
                      />
                    </button>
                  )}
                  {(!hasLabel || !isGroupCollapsed) && (
                    <div style={{ display: 'block', width: '100%', padding: '2px 8px 4px 8px', boxSizing: 'border-box' as const }}>
                      {group.items.map((item) => {
                        const hasChildren = item.children && item.children.length > 0;
                        const isExpanded = expandedItems[item.path] ?? false;
                        const isChildActive = hasChildren && item.children!.some(c => location === c.path || location.startsWith(c.path + "/"));
                        const isDirectActive = location === item.path || (item.path !== "/" && location.startsWith(item.path)) || (item.path === "/dashboard" && ["/reports", "/inspections/dashboard", "/inspections/report", "/officer/performance", "/officer/scheduled-reports"].some(p => location === p || location.startsWith(p + "/")));
                        const isActive = hasChildren ? isChildActive : isDirectActive;

                        if (hasChildren) {
                          return (
                            <div key={item.path}>
                              <button
                                onClick={() => toggleItemExpand(item.path)}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '8px',
                                  width: '100%',
                                  minHeight: '36px',
                                  padding: '6px 8px',
                                  borderRadius: '6px',
                                  fontSize: '13px',
                                  lineHeight: '18px',
                                  fontWeight: isActive ? 500 : 400,
                                  background: isActive ? 'var(--sidebar-accent, rgba(0,0,0,0.05))' : 'transparent',
                                  color: isActive ? 'var(--sidebar-accent-foreground, inherit)' : 'inherit',
                                  border: 'none',
                                  cursor: 'pointer',
                                  textAlign: 'left' as const,
                                  boxSizing: 'border-box' as const,
                                }}
                              >
                                <span style={{ display: 'inline-flex', width: 16, height: 16, flexShrink: 0, color: isActive ? 'var(--primary, #16a34a)' : 'currentColor' }}>
                                  <item.icon className="h-4 w-4" />
                                </span>
                                <span title={t(item.labelKey)} style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' as const, flex: 1, minWidth: 0 }}>{t(item.labelKey)}</span>
                                <ChevronRight style={{ width: 14, height: 14, flexShrink: 0, transition: 'transform 0.2s', transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)', opacity: 0.5 }} />
                              </button>
                              {isExpanded && (
                                <div style={{ paddingLeft: '16px' }}>
                                  {item.children!.map((child) => {
                                    const isChildItemActive = location === child.path || location.startsWith(child.path + "/");
                                    return (
                                      <button
                                        key={child.path}
                                        onClick={() => { setLocation(child.path); if (isMobile) toggleSidebar(); }}
                                        style={{
                                          display: 'flex',
                                          alignItems: 'center',
                                          gap: '8px',
                                          width: '100%',
                                          minHeight: '32px',
                                          padding: '4px 8px',
                                          borderRadius: '6px',
                                          fontSize: '12px',
                                          lineHeight: '16px',
                                          fontWeight: isChildItemActive ? 500 : 400,
                                          background: isChildItemActive ? 'var(--sidebar-accent, rgba(0,0,0,0.05))' : 'transparent',
                                          color: isChildItemActive ? 'var(--sidebar-accent-foreground, inherit)' : 'inherit',
                                          border: 'none',
                                          cursor: 'pointer',
                                          textAlign: 'left' as const,
                                          boxSizing: 'border-box' as const,
                                        }}
                                      >
                                        <span style={{ display: 'inline-flex', width: 14, height: 14, flexShrink: 0, color: isChildItemActive ? 'var(--primary, #16a34a)' : 'currentColor' }}>
                                          <child.icon className="h-3.5 w-3.5" />
                                        </span>
                                        <span title={t(child.labelKey)} style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' as const, flex: 1, minWidth: 0 }}>{t(child.labelKey)}</span>
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        }

                        return (
                          <button
                            key={item.path}
                            onClick={() => { setLocation(item.path); if (isMobile) toggleSidebar(); }}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              width: '100%',
                              minHeight: '36px',
                              height: 'auto',
                              padding: '6px 8px',
                              borderRadius: '6px',
                              fontSize: '13px',
                              lineHeight: '18px',
                              fontWeight: isActive ? 500 : 400,
                              background: isActive ? 'var(--sidebar-accent, rgba(0,0,0,0.05))' : 'transparent',
                              color: isActive ? 'var(--sidebar-accent-foreground, inherit)' : 'inherit',
                              border: 'none',
                              cursor: 'pointer',
                              textAlign: 'left' as const,
                              boxSizing: 'border-box' as const,
                              WebkitTapHighlightColor: 'transparent',
                            }}
                          >
                            <span style={{ display: 'inline-flex', width: 16, height: 16, flexShrink: 0, color: isActive ? 'var(--primary, #16a34a)' : 'currentColor' }}>
                              <item.icon className="h-4 w-4" />
                            </span>
                            <span title={t(item.labelKey)} style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' as const, flex: 1, minWidth: 0 }}>{t(item.labelKey)}</span>
                            {item.path.includes("/chat") && unreadCount && unreadCount > 0 && (
                              <span style={{
                                marginLeft: 'auto',
                                backgroundColor: '#ef4444',
                                color: 'white',
                                fontSize: '10px',
                                fontWeight: 700,
                                borderRadius: '9999px',
                                minWidth: '18px',
                                height: '18px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                padding: '0 4px',
                                flexShrink: 0,
                              }}>
                                {unreadCount > 99 ? "99+" : unreadCount}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </SidebarContent>

          <SidebarFooter className="p-2 border-t border-sidebar-border shrink-0">
            {!isCollapsed && (
              <div className="flex items-center justify-between px-1 mb-1">
                <LanguageSwitcher />
                <ThemeSwitcher />
              </div>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-3 w-full rounded-lg p-2 hover:bg-sidebar-accent transition-colors text-left">
                  <Avatar className="h-8 w-8 border border-primary/20 shrink-0">
                    <AvatarFallback className="text-xs font-semibold bg-primary/10 text-primary">
                      {user?.name?.charAt(0).toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0 group-data-[collapsible=icon]:hidden">
                    <p className="text-sm font-medium truncate leading-none text-sidebar-foreground">
                      {user?.name || "-"}
                    </p>
                    <p className="text-[11px] text-muted-foreground truncate mt-1">
                      {t(`role.${userRole}`)}
                    </p>
                  </div>
                  <ChevronRight className="h-3.5 w-3.5 text-muted-foreground group-data-[collapsible=icon]:hidden" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <div className="px-3 py-2 border-b">
                  <p className="text-sm font-medium">{user?.name}</p>
                  <p className="text-xs text-muted-foreground">{user?.email}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => setLocation("/profile")}
                  className="cursor-pointer"
                >
                  <UserIcon className="mr-2 h-4 w-4" />
                  <span>{language === "th" ? "โปรไฟล์" : "Profile"}</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                {isCollapsed && (
                  <>
                    <DropdownMenuItem className="cursor-pointer" onSelect={(e) => e.preventDefault()}>
                      <LanguageSwitcher compact />
                    </DropdownMenuItem>
                    <DropdownMenuItem className="cursor-pointer" onSelect={(e) => e.preventDefault()}>
                      <ThemeSwitcher compact />
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                  </>
                )}
                <DropdownMenuItem
                  onClick={logout}
                  className="cursor-pointer text-destructive focus:text-destructive"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>{t("auth.signOut")}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarFooter>
        </Sidebar>
        <div
          className={`absolute top-0 right-0 w-1 h-full cursor-col-resize hover:bg-primary/20 transition-colors ${isCollapsed ? "hidden" : ""}`}
          onMouseDown={() => { if (!isCollapsed) setIsResizing(true); }}
          style={{ zIndex: 50 }}
        />
      </div>

      <SidebarInset>
        {isMobile && (
          <div className="flex border-b h-14 items-center justify-between bg-background/95 px-3 backdrop-blur sticky top-0 z-40 overflow-hidden">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <SidebarTrigger className="h-9 w-9 rounded-lg shrink-0" />
              <span className="font-medium text-sm truncate">{activeLabel}</span>
            </div>
            <div className="flex items-center gap-0.5 shrink-0">
              <HelpGuide />
              <NotificationBell />
              <ThemeSwitcher compact />
              <LanguageSwitcher compact />
            </div>
          </div>
        )}
        <main ref={mainRef} className="flex-1 overflow-y-auto p-4 md:p-6">
          <AppBreadcrumb className="mb-4" />
          {children}
        </main>
      </SidebarInset>
      <KeyboardShortcutsHelp open={helpOpen} onOpenChange={setHelpOpen} shortcuts={shortcuts} />
    </>
  );
}
