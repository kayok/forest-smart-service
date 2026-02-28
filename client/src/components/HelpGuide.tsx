import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { HelpCircle, X, ChevronRight, Lightbulb } from "lucide-react";
import { getHelpForPath, type PageHelp } from "@/lib/helpContent";
import { Button } from "@/components/ui/button";

export function HelpGuide() {
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [help, setHelp] = useState<PageHelp | null>(null);
  const [lang, setLang] = useState<"th" | "en">("th");

  useEffect(() => {
    const h = getHelpForPath(location);
    setHelp(h);
  }, [location]);

  // Detect language from localStorage or document
  useEffect(() => {
    const stored = localStorage.getItem("forest-lang");
    if (stored === "en") setLang("en");
    else setLang("th");
  }, [isOpen]);

  if (!help) return null;

  return (
    <>
      {/* Help Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="relative flex items-center justify-center w-8 h-8 rounded-full hover:bg-gray-100 transition-colors text-gray-600 hover:text-green-700"
        title={lang === "th" ? "คำแนะนำการใช้งาน" : "Help Guide"}
        aria-label="Help"
      >
        <HelpCircle className="w-5 h-5" />
      </button>

      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-[9998] transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Slide-out Panel */}
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-[9999] transform transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b bg-gradient-to-r from-green-700 to-green-600 text-white">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5" />
            <span className="font-semibold text-lg">
              {lang === "th" ? "คำแนะนำการใช้งาน" : "Help Guide"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setLang(lang === "th" ? "en" : "th")}
              className="text-xs px-2 py-1 rounded bg-white/20 hover:bg-white/30 transition-colors"
            >
              {lang === "th" ? "EN" : "TH"}
            </button>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded hover:bg-white/20 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto h-[calc(100%-64px)] p-5">
          {/* Page Title */}
          <div className="mb-5">
            <h2 className="text-xl font-bold text-gray-900 mb-1">
              {help.title[lang]}
            </h2>
            <p className="text-sm text-gray-600 leading-relaxed">
              {help.description[lang]}
            </p>
          </div>

          {/* Steps */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-green-700 uppercase tracking-wide mb-3 flex items-center gap-1.5">
              <ChevronRight className="w-4 h-4" />
              {lang === "th" ? "ขั้นตอนการใช้งาน" : "How to Use"}
            </h3>
            <div className="space-y-3">
              {help.steps.map((step, i) => (
                <div
                  key={i}
                  className="flex gap-3 p-3 rounded-lg bg-gray-50 border border-gray-100 hover:border-green-200 transition-colors"
                >
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-lg">
                    {step.icon || `${i + 1}`}
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-medium text-gray-900 text-sm">
                      {step.title[lang]}
                    </h4>
                    <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">
                      {step.description[lang]}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tips */}
          {help.tips && help.tips.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-amber-700 uppercase tracking-wide mb-3 flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4" />
                {lang === "th" ? "เคล็ดลับ" : "Tips"}
              </h3>
              <div className="space-y-2">
                {help.tips.map((tip, i) => (
                  <div
                    key={i}
                    className="flex gap-2 p-3 rounded-lg bg-amber-50 border border-amber-100"
                  >
                    <span className="text-amber-500 flex-shrink-0 mt-0.5">💡</span>
                    <p className="text-xs text-amber-900 leading-relaxed">
                      {tip[lang]}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="mt-8 p-4 rounded-lg bg-green-50 border border-green-100 text-center">
            <p className="text-xs text-green-700 mb-2">
              {lang === "th"
                ? "ต้องการความช่วยเหลือเพิ่มเติม?"
                : "Need more help?"}
            </p>
            <Button
              variant="outline"
              size="sm"
              className="text-green-700 border-green-300 hover:bg-green-100"
              onClick={() => {
                setIsOpen(false);
                window.location.href = "/forest-ai";
              }}
            >
              {lang === "th" ? "ถาม AI ผู้ช่วย" : "Ask AI Assistant"}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
