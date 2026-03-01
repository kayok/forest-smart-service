/**
 * SubNavTabs - Reusable sub-navigation tabs for consolidated citizen pages.
 * Shows tab-style links at the top of a page to navigate between related pages.
 */
import { useLocation } from "wouter";
import { useI18n } from "@/lib/i18n";
import type { LucideIcon } from "lucide-react";

export type SubNavTab = {
  labelKey: string;
  path: string;
  icon: LucideIcon;
};

interface SubNavTabsProps {
  tabs: SubNavTab[];
}

export function SubNavTabs({ tabs }: SubNavTabsProps) {
  const [location, setLocation] = useLocation();
  const { t } = useI18n();

  return (
    <div className="flex items-center gap-1 mb-4 p-1 bg-muted/50 rounded-lg border border-border/50 overflow-x-auto">
      {tabs.map((tab) => {
        const isActive = location === tab.path || location.startsWith(tab.path + "/");
        return (
          <button
            key={tab.path}
            onClick={() => setLocation(tab.path)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium whitespace-nowrap transition-all ${
              isActive
                ? "bg-background text-primary shadow-sm border border-border/80"
                : "text-muted-foreground hover:text-foreground hover:bg-background/50"
            }`}
          >
            <tab.icon className="h-3.5 w-3.5" />
            <span>{t(tab.labelKey)}</span>
          </button>
        );
      })}
    </div>
  );
}
