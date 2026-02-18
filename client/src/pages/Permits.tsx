import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Award, Download, Loader2, FileText, Calendar, MapPin } from "lucide-react";
import { toast } from "sonner";

export default function Permits() {
  const { t, language } = useI18n();
  const { data: permits, isLoading } = trpc.permit.myPermits.useQuery();

  if (isLoading) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-green-600" /></div>;
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{t("nav.permits")}</h1>
        <p className="text-sm text-gray-500 mt-1">
          {language === "th" ? "ใบอนุญาตทั้งหมดของคุณ" : "All your permits"}
        </p>
      </div>

      {!permits?.length ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <Award className="h-12 w-12 text-gray-300 mb-4" />
            <h3 className="font-semibold text-gray-700">{t("common.noData")}</h3>
            <p className="text-sm text-gray-400">{language === "th" ? "ยังไม่มีใบอนุญาต" : "No permits yet"}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {permits.map((p: any) => {
            const isExpired = p.expiryDate && new Date(p.expiryDate) < new Date();
            return (
              <Card key={p.id} className={`overflow-hidden ${isExpired ? "border-red-200" : "border-green-200"}`}>
                <div className={`h-1.5 ${isExpired ? "bg-red-500" : "bg-gradient-to-r from-green-500 to-emerald-600"}`} />
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isExpired ? "bg-red-100" : "bg-green-100"}`}>
                        <Award className={`h-5 w-5 ${isExpired ? "text-red-600" : "text-green-600"}`} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-sm">{p.permitNumber}</h3>
                        <p className="text-xs text-gray-500">{t(`service.${p.serviceType}.short`)}</p>
                      </div>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${isExpired ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
                      {isExpired ? (language === "th" ? "หมดอายุ" : "Expired") : (language === "th" ? "ใช้งานได้" : "Active")}
                    </span>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-gray-500">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>{language === "th" ? "วันออก:" : "Issued:"} {p.issueDate ? new Date(p.issueDate).toLocaleDateString(language === "th" ? "th-TH" : "en-US") : "-"}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-500">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>{language === "th" ? "วันหมดอายุ:" : "Expires:"} {p.expiryDate ? new Date(p.expiryDate).toLocaleDateString(language === "th" ? "th-TH" : "en-US") : "-"}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Button size="sm" variant="outline" className="flex-1 border-green-300 text-green-700"
                      onClick={() => toast.info(language === "th" ? "ฟีเจอร์กำลังพัฒนา" : "Feature coming soon")}>
                      <Download className="h-3.5 w-3.5 mr-1" /> {language === "th" ? "ดาวน์โหลด" : "Download"}
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1"
                      onClick={() => toast.info(language === "th" ? "ฟีเจอร์กำลังพัฒนา" : "Feature coming soon")}>
                      <FileText className="h-3.5 w-3.5 mr-1" /> {language === "th" ? "พิมพ์" : "Print"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
