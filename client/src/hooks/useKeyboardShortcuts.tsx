import { useEffect, useState, useCallback, useMemo } from "react";
import { useLocation } from "wouter";

export interface Shortcut {
  key: string;
  ctrl?: boolean;
  alt?: boolean;
  shift?: boolean;
  meta?: boolean;
  label: { th: string; en: string };
  description: { th: string; en: string };
  action: () => void;
  category: "navigation" | "action" | "general";
}

export function useKeyboardShortcuts() {
  const [, setLocation] = useLocation();
  const [helpOpen, setHelpOpen] = useState(false);

  const shortcuts: Shortcut[] = useMemo(() => [
    // Navigation shortcuts
    {
      key: "h",
      alt: true,
      label: { th: "Alt+H", en: "Alt+H" },
      description: { th: "ไปหน้าหลัก", en: "Go to Home" },
      action: () => setLocation("/"),
      category: "navigation" as const,
    },
    {
      key: "p",
      alt: true,
      label: { th: "Alt+P", en: "Alt+P" },
      description: { th: "ไปหน้ารอพิจารณา", en: "Go to Pending Review" },
      action: () => setLocation("/officer"),
      category: "navigation" as const,
    },
    {
      key: "l",
      alt: true,
      label: { th: "Alt+L", en: "Alt+L" },
      description: { th: "ไปหน้าใบอนุญาต", en: "Go to Permits" },
      action: () => setLocation("/permits"),
      category: "navigation" as const,
    },
    {
      key: "i",
      alt: true,
      label: { th: "Alt+I", en: "Alt+I" },
      description: { th: "ไปหน้าตรวจสอบ", en: "Go to Inspections" },
      action: () => setLocation("/inspections"),
      category: "navigation" as const,
    },
    {
      key: "d",
      alt: true,
      label: { th: "Alt+D", en: "Alt+D" },
      description: { th: "ไปหน้าแดชบอร์ด", en: "Go to Dashboard" },
      action: () => setLocation("/dashboard"),
      category: "navigation" as const,
    },
    {
      key: "a",
      alt: true,
      label: { th: "Alt+A", en: "Alt+A" },
      description: { th: "ไปหน้า Analytics", en: "Go to Analytics" },
      action: () => setLocation("/analytics"),
      category: "navigation" as const,
    },
    // Action shortcuts
    {
      key: "n",
      ctrl: true,
      label: { th: "Ctrl+N", en: "Ctrl+N" },
      description: { th: "สร้างคำขอใหม่", en: "New Application" },
      action: () => setLocation("/apply"),
      category: "action" as const,
    },
    {
      key: "/",
      ctrl: true,
      label: { th: "Ctrl+/", en: "Ctrl+/" },
      description: { th: "ค้นหา", en: "Search" },
      action: () => {
        const searchInput = document.querySelector<HTMLInputElement>(
          'input[type="search"], input[placeholder*="ค้นหา"], input[placeholder*="Search"]'
        );
        if (searchInput) {
          searchInput.focus();
          searchInput.select();
        }
      },
      category: "action" as const,
    },
    // General shortcuts
    {
      key: "Escape",
      label: { th: "Esc", en: "Esc" },
      description: { th: "กลับ / ปิด dialog", en: "Go back / Close dialog" },
      action: () => {
        const closeBtn = document.querySelector<HTMLButtonElement>(
          '[data-state="open"] [data-dismiss], [role="dialog"] button[aria-label="Close"]'
        );
        if (closeBtn) {
          closeBtn.click();
        } else {
          window.history.back();
        }
      },
      category: "general" as const,
    },
    {
      key: "?",
      shift: true,
      label: { th: "Shift+?", en: "Shift+?" },
      description: { th: "แสดงคีย์ลัด", en: "Show shortcuts" },
      action: () => setHelpOpen((prev) => !prev),
      category: "general" as const,
    },
  ], [setLocation]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in inputs
      const target = e.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT" ||
        target.isContentEditable
      ) {
        // Only allow Escape in inputs
        if (e.key !== "Escape") return;
      }

      for (const shortcut of shortcuts) {
        const ctrlMatch = shortcut.ctrl ? e.ctrlKey || e.metaKey : !e.ctrlKey && !e.metaKey;
        const altMatch = shortcut.alt ? e.altKey : !e.altKey;
        const shiftMatch = shortcut.shift ? e.shiftKey : true;
        const keyMatch = e.key === shortcut.key || e.key.toLowerCase() === shortcut.key.toLowerCase();

        if (ctrlMatch && altMatch && shiftMatch && keyMatch) {
          e.preventDefault();
          shortcut.action();
          return;
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [shortcuts]);

  return { shortcuts, helpOpen, setHelpOpen };
}
