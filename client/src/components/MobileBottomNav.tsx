import { useI18n } from "@/lib/i18n";
import { useLocation } from "wouter";
import { Home, FilePlus, FileText, CreditCard, Bell, MessageCircle } from "lucide-react";
import { trpc } from "@/lib/trpc";

interface BottomNavItem {
  icon: React.ComponentType<{ className?: string }>;
  labelKey: string;
  path: string;
  badge?: number;
}

export default function MobileBottomNav() {
  const { t } = useI18n();
  const [location, setLocation] = useLocation();

  const { data: unreadCount } = trpc.chat.unreadCount.useQuery(undefined, {
    refetchInterval: 5000,
  });

  const items: BottomNavItem[] = [
    { icon: Home, labelKey: "nav.home", path: "/" },
    { icon: FilePlus, labelKey: "nav.newApplication", path: "/apply" },
    { icon: FileText, labelKey: "nav.myDocuments", path: "/applications" },
    { icon: CreditCard, labelKey: "nav.payments", path: "/payments" },
    { icon: Bell, labelKey: "nav.notifications", path: "/notifications" },
    { icon: MessageCircle, labelKey: "nav.chat", path: "/chat", badge: unreadCount || 0 },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 lg:hidden bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border-t border-gray-200 dark:border-gray-800 shadow-[0_-2px_10px_rgba(0,0,0,0.06)] safe-area-bottom">
      <div className="flex items-stretch justify-around h-16 max-w-lg mx-auto px-1">
        {items.map((item) => {
          const isActive = location === item.path || (item.path !== "/" && location.startsWith(item.path));
          const showBadge = item.badge && item.badge > 0;

          return (
            <button
              key={item.path}
              onClick={() => setLocation(item.path)}
              className={`flex flex-col items-center justify-center gap-0.5 flex-1 min-w-0 py-1.5 px-1 rounded-lg transition-all duration-200 relative ${
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <div className="relative">
                <item.icon className={`h-5 w-5 transition-transform duration-200 ${isActive ? "scale-110" : ""}`} />
                {showBadge && (
                  <span className="absolute -top-1.5 -right-2.5 bg-red-500 text-white text-[8px] font-bold rounded-full min-w-[14px] h-[14px] flex items-center justify-center px-0.5 shadow-sm">
                    {item.badge! > 99 ? "99+" : item.badge}
                  </span>
                )}
              </div>
              <span className={`text-[10px] leading-tight truncate max-w-full ${isActive ? "font-semibold" : "font-medium"}`}>
                {t(item.labelKey)}
              </span>
              {/* Active indicator bar */}
              {isActive && (
                <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-primary" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
