import { useAuth } from "@/_core/hooks/useAuth";
import { useI18n } from "@/lib/i18n";
import { useLocation } from "wouter";
import { Button } from "./ui/button";
import { ShieldAlert, ArrowLeft } from "lucide-react";

const OFFICER_ROLES = ["officer", "governor", "committee", "admin"];

export function useIsOfficer() {
  const { user } = useAuth();
  const role = (user as any)?.role || "citizen";
  return OFFICER_ROLES.includes(role);
}

export default function OfficerGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const { t, language } = useI18n();
  const [, setLocation] = useLocation();
  const role = (user as any)?.role || "citizen";

  if (loading) return null;

  if (!OFFICER_ROLES.includes(role)) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-6 text-center max-w-md p-8">
          <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center">
            <ShieldAlert className="h-8 w-8 text-destructive" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-foreground mb-2">
              {language === "th" ? "ไม่มีสิทธิ์เข้าถึง" : "Access Denied"}
            </h2>
            <p className="text-sm text-muted-foreground">
              {language === "th"
                ? "หน้านี้สำหรับเจ้าหน้าที่กรมป่าไม้เท่านั้น ประชาชนไม่สามารถเข้าถึงได้"
                : "This page is restricted to Royal Forest Department officers only. Citizens cannot access this area."}
            </p>
          </div>
          <Button
            onClick={() => setLocation("/")}
            className="bg-gradient-to-r from-green-600 to-emerald-700 text-white"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            {language === "th" ? "กลับหน้าหลัก" : "Back to Home"}
          </Button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
