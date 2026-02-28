import { useAuth } from "@/_core/hooks/useAuth";
import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLocation } from "wouter";
import {
  Award, QrCode, Download, Shield, Calendar, MapPin, User, FileText,
  CheckCircle2, Clock, ArrowLeft, Smartphone, Share2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function DigitalLicense() {
  const { user } = useAuth();
  const { language } = useI18n();
  const [, setLocation] = useLocation();
  const isEn = language === "en";

  const { data: permits, isLoading } = trpc.permit.myPermits.useQuery();

  const [selectedPermit, setSelectedPermit] = useState<any>(null);

  if (isLoading) {
    return (
      <div className="max-w-lg mx-auto py-12 space-y-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-24 bg-muted animate-pulse rounded-xl" />
        ))}
      </div>
    );
  }

  if (selectedPermit) {
    return (
      <div className="max-w-md mx-auto space-y-4">
        <Button variant="ghost" size="sm" onClick={() => setSelectedPermit(null)} className="mb-2">
          <ArrowLeft className="h-4 w-4 mr-2" /> {isEn ? "Back" : "กลับ"}
        </Button>

        {/* Digital License Card */}
        <div className="bg-gradient-to-br from-green-600 to-emerald-700 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />

          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                <span className="text-xs font-medium opacity-80">
                  {isEn ? "DIGITAL PERMIT" : "ใบอนุญาตดิจิทัล"}
                </span>
              </div>
              <div className="flex items-center gap-1 bg-white/20 px-2 py-1 rounded-full">
                <CheckCircle2 className="h-3 w-3" />
                <span className="text-[10px] font-medium">{isEn ? "VERIFIED" : "ตรวจสอบแล้ว"}</span>
              </div>
            </div>

            <h2 className="text-lg font-bold mb-1">{selectedPermit.permitNumber}</h2>
            <p className="text-green-100 text-sm mb-4">{selectedPermit.serviceType}</p>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-green-200 text-[10px]">{isEn ? "HOLDER" : "ผู้ถือใบอนุญาต"}</p>
                <p className="font-medium">{selectedPermit.applicantName || user?.name}</p>
              </div>
              <div>
                <p className="text-green-200 text-[10px]">{isEn ? "ISSUED" : "วันที่ออก"}</p>
                <p className="font-medium">{new Date(selectedPermit.issuedAt).toLocaleDateString(isEn ? "en" : "th")}</p>
              </div>
              <div>
                <p className="text-green-200 text-[10px]">{isEn ? "EXPIRES" : "วันหมดอายุ"}</p>
                <p className="font-medium">{selectedPermit.expiresAt ? new Date(selectedPermit.expiresAt).toLocaleDateString(isEn ? "en" : "th") : (isEn ? "N/A" : "ไม่ระบุ")}</p>
              </div>
              <div>
                <p className="text-green-200 text-[10px]">{isEn ? "PROVINCE" : "จังหวัด"}</p>
                <p className="font-medium">{selectedPermit.locationProvince || "-"}</p>
              </div>
            </div>

            {/* QR Code placeholder */}
            <div className="mt-5 bg-white rounded-xl p-4 text-center">
              <QrCode className="h-24 w-24 mx-auto text-gray-800" />
              <p className="text-[10px] text-gray-500 mt-1">
                {isEn ? "Scan to verify" : "สแกนเพื่อตรวจสอบ"}
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="outline"
            className="h-12"
            onClick={() => {
              if (navigator.share) {
                navigator.share({ title: selectedPermit.permitNumber, text: `${isEn ? "Digital Permit" : "ใบอนุญาตดิจิทัล"}: ${selectedPermit.permitNumber}` });
              } else {
                toast.info(isEn ? "Share not supported on this device" : "อุปกรณ์นี้ไม่รองรับการแชร์");
              }
            }}
          >
            <Share2 className="h-4 w-4 mr-2" /> {isEn ? "Share" : "แชร์"}
          </Button>
          <Button
            variant="outline"
            className="h-12"
            onClick={() => toast.info(isEn ? "Download feature coming soon" : "ฟีเจอร์ดาวน์โหลดเร็วๆ นี้")}
          >
            <Download className="h-4 w-4 mr-2" /> {isEn ? "Download" : "ดาวน์โหลด"}
          </Button>
        </div>

        {/* Details */}
        <Card className="bg-card border-border">
          <CardContent className="p-5 space-y-3">
            <h3 className="font-semibold text-foreground text-sm">{isEn ? "Permit Details" : "รายละเอียดใบอนุญาต"}</h3>
            {[
              { icon: FileText, label: isEn ? "Permit Number" : "เลขที่ใบอนุญาต", value: selectedPermit.permitNumber },
              { icon: User, label: isEn ? "Applicant" : "ผู้ขอ", value: selectedPermit.applicantName || user?.name },
              { icon: MapPin, label: isEn ? "Location" : "สถานที่", value: selectedPermit.locationProvince || "-" },
              { icon: Calendar, label: isEn ? "Issue Date" : "วันที่ออก", value: new Date(selectedPermit.issuedAt).toLocaleDateString(isEn ? "en" : "th") },
              { icon: Clock, label: isEn ? "Expiry Date" : "วันหมดอายุ", value: selectedPermit.expiresAt ? new Date(selectedPermit.expiresAt).toLocaleDateString(isEn ? "en" : "th") : "-" },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <item.icon className="h-4 w-4 text-muted-foreground shrink-0" />
                <div className="flex-1">
                  <p className="text-[10px] text-muted-foreground">{item.label}</p>
                  <p className="text-sm text-foreground">{item.value}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Smartphone className="h-6 w-6 text-primary" />
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {isEn ? "Digital Licenses" : "ใบอนุญาตดิจิทัล"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isEn ? "View and share your digital permits" : "ดูและแชร์ใบอนุญาตดิจิทัลของคุณ"}
          </p>
        </div>
      </div>

      {(!permits || permits.length === 0) ? (
        <div className="text-center py-12">
          <Award className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
          <h3 className="font-semibold text-foreground mb-1">{isEn ? "No Permits Yet" : "ยังไม่มีใบอนุญาต"}</h3>
          <p className="text-sm text-muted-foreground mb-4">
            {isEn ? "Your approved permits will appear here" : "ใบอนุญาตที่ได้รับอนุมัติจะแสดงที่นี่"}
          </p>
          <Button variant="outline" onClick={() => setLocation("/applications")}>
            {isEn ? "View Applications" : "ดูคำขอของฉัน"}
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {permits.map((permit: any) => (
            <Card
              key={permit.id}
              className="cursor-pointer hover:shadow-md hover:border-primary/30 transition-all"
              onClick={() => setSelectedPermit(permit)}
            >
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shrink-0">
                  <Award className="h-6 w-6 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-foreground text-sm truncate">{permit.permitNumber}</p>
                  <p className="text-xs text-muted-foreground truncate">{permit.serviceType}</p>
                  <p className="text-[10px] text-muted-foreground mt-1">
                    {isEn ? "Issued: " : "ออกเมื่อ: "}{new Date(permit.issuedAt).toLocaleDateString(isEn ? "en" : "th")}
                  </p>
                </div>
                <div className="flex items-center gap-1 bg-green-100 dark:bg-green-900/30 px-2 py-1 rounded-full">
                  <CheckCircle2 className="h-3 w-3 text-green-600" />
                  <span className="text-[10px] font-medium text-green-700 dark:text-green-400">
                    {isEn ? "Active" : "ใช้งานได้"}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
