import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/StatusBadge";
import { useLocation } from "wouter";
import { FileText, Plus, Search, Eye, CreditCard, Clock, Loader2, Upload, CloudOff } from "lucide-react";
import { useState } from "react";
import { SubNavTabs } from "@/components/SubNavTabs";

export default function Applications() {
  const { t, language } = useI18n();
  const [, setLocation] = useLocation();
  const [search, setSearch] = useState("");
  const { data: apps, isLoading } = trpc.application.myApplications.useQuery();

  const filtered = apps?.filter((a: any) =>
    !search || a.applicationNumber?.toLowerCase().includes(search.toLowerCase()) ||
    a.applicantName?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <SubNavTabs tabs={[
        { labelKey: "nav.myApplications", path: "/applications", icon: FileText },
        { labelKey: "nav.savedDrafts", path: "/saved-drafts", icon: CloudOff },
      ]} />
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t("nav.myApplications")}</h1>
          <p className="text-sm text-gray-500 mt-1">
            {language === "th" ? "ติดตามสถานะคำขอทั้งหมดของคุณ" : "Track all your application statuses"}
          </p>
        </div>
        <Button onClick={() => setLocation("/apply")} className="bg-gradient-to-r from-green-600 to-emerald-700 text-white">
          <Plus className="h-4 w-4 mr-2" /> {t("nav.newApplication")}
        </Button>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          placeholder={t("common.search")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-green-600" />
        </div>
      ) : !filtered?.length ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <FileText className="h-12 w-12 text-gray-300 mb-4" />
            <h3 className="font-semibold text-gray-700 mb-1">{t("common.noData")}</h3>
            <p className="text-sm text-gray-400 mb-4">
              {language === "th" ? "คุณยังไม่มีคำขอ เริ่มยื่นคำขอใหม่เลย" : "You have no applications yet. Start a new one."}
            </p>
            <Button variant="outline" onClick={() => setLocation("/apply")} className="border-green-300 text-green-700">
              <Plus className="h-4 w-4 mr-2" /> {t("nav.newApplication")}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((app: any) => (
            <Card key={app.id} className="hover:shadow-md transition-all cursor-pointer group" onClick={() => setLocation(`/applications/${app.id}`)}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-100 to-emerald-100 flex items-center justify-center shrink-0">
                      <FileText className="h-5 w-5 text-green-700" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm text-gray-900">{app.applicationNumber}</span>
                        <StatusBadge status={app.status} />
                      </div>
                      <p className="text-xs text-gray-500 mt-1 truncate">
                        {t(`service.${app.serviceType}.short`)} • {app.locationProvince || "-"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right hidden sm:block">
                      <div className="flex items-center gap-1 text-xs text-gray-400">
                        <Clock className="h-3 w-3" />
                        {new Date(app.createdAt).toLocaleDateString(language === "th" ? "th-TH" : "en-US")}
                      </div>
                    </div>
                    {(app.status === "pending_documents" || app.status === "additional_docs_required") && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-orange-700 border-orange-300 hover:bg-orange-50"
                        onClick={(e) => { e.stopPropagation(); setLocation("/continue-documents"); }}
                      >
                        <Upload className="h-3.5 w-3.5 mr-1" />
                        {language === "th" ? "ส่งเอกสาร" : "Upload Docs"}
                      </Button>
                    )}
                    <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
