import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useI18n } from "@/lib/i18n";
import { Keyboard } from "lucide-react";
import type { Shortcut } from "@/hooks/useKeyboardShortcuts";

interface KeyboardShortcutsHelpProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  shortcuts: Shortcut[];
}

export default function KeyboardShortcutsHelp({
  open,
  onOpenChange,
  shortcuts,
}: KeyboardShortcutsHelpProps) {
  const { language } = useI18n();

  const categories = [
    { key: "navigation" as const, label: { th: "นำทาง", en: "Navigation" } },
    { key: "action" as const, label: { th: "การดำเนินการ", en: "Actions" } },
    { key: "general" as const, label: { th: "ทั่วไป", en: "General" } },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Keyboard className="h-5 w-5" />
            {language === "th" ? "คีย์ลัด" : "Keyboard Shortcuts"}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-5 max-h-[60vh] overflow-y-auto pr-1">
          {categories.map((cat) => {
            const catShortcuts = shortcuts.filter((s) => s.category === cat.key);
            if (catShortcuts.length === 0) return null;
            return (
              <div key={cat.key}>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2.5">
                  {cat.label[language]}
                </h4>
                <div className="space-y-1.5">
                  {catShortcuts.map((shortcut, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between py-1.5 px-2 rounded-md hover:bg-muted/50 transition-colors"
                    >
                      <span className="text-sm text-foreground">
                        {shortcut.description[language]}
                      </span>
                      <kbd className="inline-flex items-center gap-0.5 rounded-md border bg-muted px-2 py-0.5 text-xs font-mono font-medium text-muted-foreground shadow-sm">
                        {shortcut.label[language]}
                      </kbd>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <p className="text-xs text-muted-foreground text-center pt-2 border-t">
          {language === "th"
            ? "กด Shift+? เพื่อเปิด/ปิดหน้าต่างนี้"
            : "Press Shift+? to toggle this dialog"}
        </p>
      </DialogContent>
    </Dialog>
  );
}
