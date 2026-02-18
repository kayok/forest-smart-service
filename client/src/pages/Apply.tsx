import { useI18n } from "@/lib/i18n";
import { Card, CardContent } from "@/components/ui/card";
import { useLocation } from "wouter";
import { ArrowRight, TreePine, Building2, Mountain, Search, Leaf } from "lucide-react";
import { SERVICE_TYPES, type ServiceType } from "../../../shared/services";

const serviceIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  section_4_1_bangkok: Building2,
  section_4_1_regional: Mountain,
  section_13_1: Building2,
  section_16: TreePine,
  section_17: Search,
  section_18: Leaf,
  section_20: TreePine,
};

const serviceColors: Record<string, string> = {
  section_4_1_bangkok: "from-emerald-500 to-green-600",
  section_4_1_regional: "from-teal-500 to-emerald-600",
  section_13_1: "from-cyan-500 to-teal-600",
  section_16: "from-green-500 to-emerald-600",
  section_17: "from-blue-500 to-cyan-600",
  section_18: "from-lime-500 to-green-600",
  section_20: "from-emerald-600 to-green-700",
};

export default function Apply() {
  const { t, language } = useI18n();
  const [, setLocation] = useLocation();
  const params = new URLSearchParams(window.location.search);
  const preselected = params.get("service") as ServiceType | null;

  // If preselected service from query param, redirect directly to form
  if (preselected) {
    setLocation(`/apply/${preselected}`);
    return null;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{t("landing.services.title")}</h2>
        <p className="text-gray-500">
          {language === "th"
            ? "เลือกประเภทบริการที่ต้องการยื่นคำขอ คลิกเพื่อเข้าสู่แบบฟอร์มโดยตรง"
            : "Select the service type you want to apply for. Click to go directly to the form."}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {SERVICE_TYPES.map((svc) => {
          const Icon = serviceIcons[svc] || TreePine;
          return (
            <Card
              key={svc}
              className="cursor-pointer transition-all hover:shadow-md hover:border-green-200 hover:ring-1 hover:ring-green-300 active:scale-[0.98] group"
              onClick={() => setLocation(`/apply/${svc}`)}
            >
              <CardContent className="p-4 flex items-start gap-4">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${serviceColors[svc]} flex items-center justify-center shrink-0 shadow-sm`}>
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-sm text-gray-900">{t(`service.${svc}.short`)}</h3>
                  <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{t(`service.${svc}`)}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-green-500 shrink-0 mt-1 opacity-0 group-hover:opacity-100 transition-opacity" />
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
