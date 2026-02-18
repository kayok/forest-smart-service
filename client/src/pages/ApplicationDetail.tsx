import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/StatusBadge";
import { useLocation, useParams } from "wouter";
import { ArrowLeft, FileText, Clock, MapPin, User, Building2, Loader2, CheckCircle2 } from "lucide-react";
import { Separator } from "@/components/ui/separator";

export default function ApplicationDetail() {
  const { t, language } = useI18n();
  const [, setLocation] = useLocation();
  const params = useParams<{ id: string }>();
  const appId = parseInt(params.id || "0");

  const { data: app, isLoading } = trpc.application.getById.useQuery({ id: appId }, { enabled: appId > 0 });
  const { data: workflow } = trpc.application.workflow.useQuery({ applicationId: appId }, { enabled: appId > 0 });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
      </div>
    );
  }

  if (!app) {
    return (
      <div className="text-center py-20">
        <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500">{t("common.noData")}</p>
        <Button variant="outline" onClick={() => setLocation("/applications")} className="mt-4">
          <ArrowLeft className="h-4 w-4 mr-2" /> {t("common.back")}
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <Button variant="ghost" onClick={() => setLocation("/applications")} className="mb-4 text-gray-600">
        <ArrowLeft className="h-4 w-4 mr-2" /> {t("common.back")}
      </Button>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{app.applicationNumber}</h1>
          <p className="text-sm text-gray-500 mt-1">{t(`service.${app.serviceType}`)}</p>
        </div>
        <StatusBadge status={app.status} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <User className="h-4 w-4 text-green-600" /> {t("form.applicantInfo")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-y-3 text-sm">
                <span className="text-gray-500">{t("form.fullName")}</span>
                <span className="font-medium">{app.applicantName || "-"}</span>
                <span className="text-gray-500">{t("form.applicantType")}</span>
                <span className="font-medium">{app.applicantType === "juristic" ? t("form.juristic") : t("form.individual")}</span>
                {app.companyName && (
                  <>
                    <span className="text-gray-500">{t("form.companyName")}</span>
                    <span className="font-medium">{app.companyName}</span>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <MapPin className="h-4 w-4 text-green-600" /> {t("form.locationInfo")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-y-3 text-sm">
                <span className="text-gray-500">{t("form.province")}</span>
                <span className="font-medium">{app.locationProvince || "-"}</span>
                <span className="text-gray-500">{t("form.district")}</span>
                <span className="font-medium">{app.locationDistrict || "-"}</span>
                <span className="text-gray-500">{t("form.forestArea")}</span>
                <span className="font-medium">{app.forestAreaName || "-"}</span>
                <span className="text-gray-500">{t("form.areaSize")}</span>
                <span className="font-medium">{app.areaSize ? `${app.areaSize} ${language === "th" ? "ไร่" : "Rai"}` : "-"}</span>
                <span className="text-gray-500">{t("form.purpose")}</span>
                <span className="font-medium">{app.purpose || "-"}</span>
                <span className="text-gray-500">{t("form.duration")}</span>
                <span className="font-medium">{app.permitDuration ? `${app.permitDuration} ${language === "th" ? "ปี" : "years"}` : "-"}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Clock className="h-4 w-4 text-green-600" /> {language === "th" ? "ไทม์ไลน์" : "Timeline"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-2 h-2 rounded-full bg-green-500" />
                  <div>
                    <p className="font-medium">{language === "th" ? "ยื่นคำขอ" : "Submitted"}</p>
                    <p className="text-xs text-gray-400">
                      {app.submittedAt ? new Date(app.submittedAt).toLocaleDateString(language === "th" ? "th-TH" : "en-US") : "-"}
                    </p>
                  </div>
                </div>
                {workflow?.map((w: any, i: number) => (
                  <div key={i} className="flex items-start gap-3 text-sm">
                    <div className="w-2 h-2 rounded-full bg-blue-400 mt-1.5" />
                    <div>
                      <p className="font-medium">{t(`status.${w.toStatus}`)}</p>
                      {w.comments && <p className="text-xs text-gray-500 mt-0.5">{w.comments}</p>}
                      <p className="text-xs text-gray-400">
                        {new Date(w.createdAt).toLocaleDateString(language === "th" ? "th-TH" : "en-US")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {app.slaDeadline && (
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="h-4 w-4 text-amber-500" />
                  <span className="text-gray-500">SLA:</span>
                  <span className="font-medium">
                    {new Date(app.slaDeadline).toLocaleDateString(language === "th" ? "th-TH" : "en-US")}
                  </span>
                </div>
              </CardContent>
            </Card>
          )}

          {app.status === "payment_pending" && (
            <Button
              className="w-full bg-gradient-to-r from-green-600 to-emerald-700 text-white"
              onClick={() => setLocation(`/payments?app=${app.id}`)}
            >
              {t("payment.title")}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
