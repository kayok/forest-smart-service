import { useAuth } from "@/_core/hooks/useAuth";
import { useI18n } from "@/lib/i18n";
import { useTheme } from "@/contexts/ThemeContext";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback } from "./ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "./ui/tooltip";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";
import {
  TreePine, FilePlus, FileText, CreditCard, Bell, Bot,
  Sun, Moon, LogOut, ChevronDown, Menu, X, Home, User, HelpCircle, MessageCircle,
} from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { NotificationBell } from "./NotificationBell";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import FloatingChatPopup from "./FloatingChatPopup";
import { HelpGuide } from "./HelpGuide";
import AppBreadcrumb from "@/components/AppBreadcrumb";
import MobileBottomNav from "./MobileBottomNav";
import { useIsMobile } from "@/hooks/useMobile";

type NavItem = {
  icon: React.ComponentType<{ className?: string }>;
  labelKey: string;
  path: string;
};

const citizenNavItems: NavItem[] = [
  { icon: Home, labelKey: "nav.home", path: "/" },
  { icon: FilePlus, labelKey: "nav.newApplication", path: "/apply" },
  { icon: FileText, labelKey: "nav.myDocuments", path: "/applications" },
  { icon: CreditCard, labelKey: "nav.paymentsAndLicense", path: "/payments" },
  { icon: Bell, labelKey: "nav.notifications", path: "/notifications" },
  { icon: Bot, labelKey: "nav.forestAI", path: "/forest-ai" },
  { icon: MessageCircle, labelKey: "nav.contactAndReport", path: "/chat" },
  { icon: HelpCircle, labelKey: "nav.helpCenter", path: "/faq" },
];

// Secondary nav items accessible from main pages via tabs/links
// Applications page: includes saved drafts tab
// Payments page: includes digital license tab
// Chat page: includes complaints & feedback tabs
// FAQ page: includes templates & queue booking tabs
const faqNavItem: NavItem = { icon: HelpCircle, labelKey: "nav.helpCenter", path: "/faq" };

export default function CitizenLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const { t, language } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const [location, setLocation] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [chatPopupOpen, setChatPopupOpen] = useState(false);
  const isMobile = useIsMobile();

  // Unread chat message count
  const { data: unreadCount } = trpc.chat.unreadCount.useQuery(undefined, {
    refetchInterval: 5000,
    enabled: !!user,
  });

  // Keyboard shortcuts: Alt+1 to Alt+9 for nav items, Alt+0 for FAQ
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const allItems = [...citizenNavItems, faqNavItem];
      const key = e.key;
      if (key >= '1' && key <= '9') {
        const idx = parseInt(key) - 1;
        if (idx < allItems.length) {
          e.preventDefault();
          setLocation(allItems[idx].path);
        }
      } else if (key === '0') {
        e.preventDefault();
        setLocation(faqNavItem.path);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setLocation]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <img
            src="https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/NNwaEiSxPEOKskHi.PNG"
            alt="กรมป่าไม้"
            className="h-12 w-12 rounded-full object-contain animate-pulse"
          />
          <p className="text-sm text-muted-foreground">{t("common.loading")}</p>
        </div>
      </div>
    );
  }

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
            <h1 className="text-2xl font-bold tracking-tight">{t("auth.signInTitle")}</h1>
            <p className="text-sm text-muted-foreground leading-relaxed">{t("auth.signInDesc")}</p>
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
            <Button variant="ghost" size="icon" onClick={toggleTheme} className="h-9 w-9">
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const allNavItems = citizenNavItems;

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top Navigation Bar */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800 shadow-sm">
        <div className="container flex items-center h-14 gap-2">
          {/* Logo + Title - fixed width, no shrink */}
          <div
            className="flex items-center gap-2.5 cursor-pointer shrink-0"
            onClick={() => setLocation("/")}
          >
            <img
              src="https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/NNwaEiSxPEOKskHi.PNG"
              alt="กรมป่าไม้"
              className="h-9 w-9 rounded-full object-contain shrink-0 shadow-md"
            />
            <div className="hidden sm:block">
              <p className="font-bold text-sm text-gray-800 dark:text-gray-100 leading-tight whitespace-nowrap">{language === "th" ? "กรมป่าไม้" : "Royal Forest Department"}</p>
              <p className="text-[10px] text-gray-500 dark:text-gray-400 whitespace-nowrap">{language === "th" ? "Royal Forest Department" : "กรมป่าไม้"}</p>
            </div>
          </div>

          {/* Desktop Nav - icon-only with active indicator dot + labels on wide screens */}
          <nav className="hidden lg:flex items-center gap-0.5 ml-auto">
            {allNavItems.map((item, idx) => {
              const isActive = location === item.path || (item.path !== "/" && location.startsWith(item.path));
              const showBadge = item.path === "/chat" && unreadCount && unreadCount > 0;
              const shortcutKey = idx < 9 ? `Alt+${idx + 1}` : (idx === allNavItems.length - 1 ? "Alt+0" : "");
              return (
                <Tooltip key={item.path}>
                  <TooltipTrigger asChild>
                    <Button
                      variant={isActive ? "secondary" : "ghost"}
                      size="icon"
                      onClick={() => setLocation(item.path)}
                      className={`h-9 w-9 relative ${isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"}`}
                    >
                      <item.icon className="h-4 w-4" />
                      {showBadge && (
                        <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[9px] font-bold rounded-full min-w-[16px] h-[16px] flex items-center justify-center px-0.5 shadow-sm">
                          {unreadCount > 99 ? "99+" : unreadCount}
                        </span>
                      )}
                      {/* Active indicator dot */}
                      {isActive && (
                        <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-primary shadow-sm" />
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="text-xs">
                    <span>{t(item.labelKey)}</span>
                    {shortcutKey && <span className="ml-1.5 text-muted-foreground/70">({shortcutKey})</span>}
                  </TooltipContent>
                </Tooltip>
              );
            })}
          </nav>

          {/* Right side utilities */}
          <div className="flex items-center gap-1 lg:ml-2 ml-auto shrink-0">
            <LanguageSwitcher compact />
            <Button variant="ghost" size="icon" onClick={toggleTheme} className="h-9 w-9 text-muted-foreground">
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            <HelpGuide />
            <NotificationBell />

            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="gap-1.5 h-9 px-2">
                  <Avatar className="h-7 w-7 border border-primary/20">
                    <AvatarFallback className="text-xs font-semibold bg-primary/10 text-primary">
                      {user?.name?.charAt(0).toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden xl:inline text-sm font-medium max-w-[100px] truncate">{user?.name}</span>
                  <ChevronDown className="h-3 w-3 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <div className="px-3 py-2 border-b">
                  <p className="text-sm font-medium">{user?.name}</p>
                  <p className="text-xs text-muted-foreground">{user?.email}</p>
                  <p className="text-xs text-primary mt-1">{t("role.citizen")}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => setLocation("/profile")}
                  className="cursor-pointer"
                >
                  <User className="mr-2 h-4 w-4" />
                  <span>{language === "th" ? "โปรไฟล์" : "Profile"}</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={logout}
                  className="cursor-pointer text-destructive focus:text-destructive"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>{t("auth.signOut")}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Mobile menu toggle */}
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden h-9 w-9"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Nav - full labels */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-border bg-background/95 backdrop-blur-xl">
            <nav className="container py-3 flex flex-col gap-1">
              {allNavItems.map((item) => {
                const isActive = location === item.path || (item.path !== "/" && location.startsWith(item.path));
                const showBadge = item.path === "/chat" && unreadCount && unreadCount > 0;
                return (
                  <Button
                    key={item.path}
                    variant={isActive ? "secondary" : "ghost"}
                    size="sm"
                    onClick={() => { setLocation(item.path); setMobileMenuOpen(false); }}
                    className={`justify-start gap-3 h-10 relative ${isActive ? "bg-primary/10 text-primary" : "text-muted-foreground"}`}
                  >
                    <item.icon className="h-4 w-4" />
                    {t(item.labelKey)}
                    {showBadge && (
                      <span className="ml-auto bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                        {unreadCount > 99 ? "99+" : unreadCount}
                      </span>
                    )}
                  </Button>
                );
              })}
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className={`pt-14 min-h-screen ${isMobile ? 'pb-20' : ''}`}>
        {location === "/" ? (
          /* Home page renders full-width without container padding */
          children
        ) : (
          <div className="container py-6">
            <AppBreadcrumb className="mb-4" />
            {children}
          </div>
        )}
      </main>

      {/* Floating Chat Popup */}
      <FloatingChatPopup open={chatPopupOpen} onClose={() => setChatPopupOpen(false)} />

      {/* Mobile Bottom Navigation */}
      {isMobile && <MobileBottomNav />}

      {/* Floating Chat Button - visible on all pages except /chat, hidden on mobile (bottom nav has chat) */}
      {!location.startsWith("/chat") && !chatPopupOpen && !isMobile && (
        <button
          onClick={() => setChatPopupOpen(true)}
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-gradient-to-r from-green-600 to-emerald-700 hover:from-green-700 hover:to-emerald-800 text-white rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105 px-5 py-3.5 group"
          title={language === "th" ? "แชทกับเจ้าหน้าที่" : "Chat with officer"}
        >
          <MessageCircle className="h-5 w-5" />
          <span className="text-sm font-medium hidden sm:inline">
            {language === "th" ? "แชทกับเจ้าหน้าที่" : "Chat with Officer"}
          </span>
          {unreadCount && unreadCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[20px] h-[20px] flex items-center justify-center px-1 shadow-md animate-pulse">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>
      )}
    </div>
  );
}
