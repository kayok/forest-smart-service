import { useI18n } from "@/lib/i18n";
import { useLocation, useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ArrowLeft, FileText, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { ServiceType } from "../../../shared/services";

export default function ApplicationForm() {
  const { t, language } = useI18n();
  const [, setLocation] = useLocation();
  const params = useParams<{ serviceType: string }>();
  const serviceType = params.serviceType as ServiceType;

  const [formData, setFormData] = useState({
    fullName: "", citizenId: "", companyName: "", phone: "", email: "", address: "",
    province: "", district: "", subdistrict: "", forestArea: "", areaSize: "", purpose: "", duration: "5",
    applicantType: "individual" as "individual" | "juristic",
    agencyName: "", agencyType: "", researchTopic: "", researchDuration: "", treeSpecies: "", plantationArea: "",
  });

  const createApp = trpc.application.create.useMutation({
    onSuccess: () => {
      toast.success(language === "th" ? "ยื่นคำขอสำเร็จ" : "Application submitted successfully");
      setLocation("/applications");
    },
    onError: (err) => toast.error(err.message),
  });

  const handleSubmit = () => {
    if (!formData.fullName) {
      toast.error(language === "th" ? "กรุณากรอกชื่อ-นามสกุล" : "Please enter your full name");
      return;
    }
    createApp.mutate({
      serviceType,
      applicantType: formData.applicantType,
      applicantName: formData.fullName,
      companyName: formData.companyName,
      purpose: formData.purpose,
      locationProvince: formData.province,
      locationDistrict: formData.district,
      locationSubdistrict: formData.subdistrict,
      forestAreaName: formData.forestArea,
      areaSize: formData.areaSize ? parseFloat(formData.areaSize) : undefined,
      permitDuration: formData.duration ? parseInt(formData.duration) : undefined,
      formData,
    });
  };

  const update = (key: string, value: string) => setFormData(prev => ({ ...prev, [key]: value }));

  return (
    <div className="max-w-3xl mx-auto">
      <Button variant="ghost" onClick={() => setLocation("/apply")} className="mb-4 text-gray-500">
        <ArrowLeft className="h-4 w-4 mr-2" /> {t("common.back")}
      </Button>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{t(`service.${serviceType}`)}</h1>
        <p className="text-sm text-gray-500 mt-1">{t(`service.${serviceType}.short`)}</p>
      </div>

      <div className="space-y-6">
        {/* Applicant Info */}
        <Card>
          <CardHeader><CardTitle className="text-base">{t("form.applicantInfo")}</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {serviceType === "section_13_1" ? (
              <div className="space-y-4">
                <div>
                  <Label>{language === "th" ? "ชื่อหน่วยงาน" : "Agency Name"}</Label>
                  <Input value={formData.agencyName} onChange={e => update("agencyName", e.target.value)} />
                </div>
                <div>
                  <Label>{language === "th" ? "ประเภทหน่วยงาน" : "Agency Type"}</Label>
                  <Select value={formData.agencyType} onValueChange={v => update("agencyType", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ministry">{language === "th" ? "กระทรวง" : "Ministry"}</SelectItem>
                      <SelectItem value="department">{language === "th" ? "กรม" : "Department"}</SelectItem>
                      <SelectItem value="state_enterprise">{language === "th" ? "รัฐวิสาหกิจ" : "State Enterprise"}</SelectItem>
                      <SelectItem value="local_gov">{language === "th" ? "องค์กรปกครองส่วนท้องถิ่น" : "Local Government"}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>{t("form.fullName")} ({language === "th" ? "ผู้ประสานงาน" : "Contact Person"})</Label>
                  <Input value={formData.fullName} onChange={e => update("fullName", e.target.value)} />
                </div>
              </div>
            ) : (
              <>
                <RadioGroup value={formData.applicantType} onValueChange={v => update("applicantType", v)} className="flex gap-6">
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="individual" id="ind" />
                    <Label htmlFor="ind">{t("form.individual")}</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="juristic" id="jur" />
                    <Label htmlFor="jur">{t("form.juristic")}</Label>
                  </div>
                </RadioGroup>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>{t("form.fullName")} *</Label>
                    <Input value={formData.fullName} onChange={e => update("fullName", e.target.value)} />
                  </div>
                  <div>
                    <Label>{t("form.citizenId")}</Label>
                    <Input value={formData.citizenId} onChange={e => update("citizenId", e.target.value)} maxLength={13} />
                  </div>
                  {formData.applicantType === "juristic" && (
                    <div className="md:col-span-2">
                      <Label>{t("form.companyName")}</Label>
                      <Input value={formData.companyName} onChange={e => update("companyName", e.target.value)} />
                    </div>
                  )}
                  <div>
                    <Label>{t("form.phone")}</Label>
                    <Input value={formData.phone} onChange={e => update("phone", e.target.value)} />
                  </div>
                  <div>
                    <Label>{t("form.email")}</Label>
                    <Input type="email" value={formData.email} onChange={e => update("email", e.target.value)} />
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Location Info */}
        <Card>
          <CardHeader><CardTitle className="text-base">{t("form.locationInfo")}</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label>{t("form.province")}</Label>
                <Input value={formData.province} onChange={e => update("province", e.target.value)} />
              </div>
              <div>
                <Label>{t("form.district")}</Label>
                <Input value={formData.district} onChange={e => update("district", e.target.value)} />
              </div>
              <div>
                <Label>{t("form.subdistrict")}</Label>
                <Input value={formData.subdistrict} onChange={e => update("subdistrict", e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>{t("form.forestArea")}</Label>
                <Input value={formData.forestArea} onChange={e => update("forestArea", e.target.value)} />
              </div>
              <div>
                <Label>{t("form.areaSize")}</Label>
                <Input type="number" value={formData.areaSize} onChange={e => update("areaSize", e.target.value)} />
              </div>
            </div>

            {/* Section-specific fields */}
            {serviceType === "section_17" && (
              <div className="space-y-4 pt-4 border-t">
                <h4 className="font-medium text-sm">{language === "th" ? "ข้อมูลการวิจัย" : "Research Information"}</h4>
                <div>
                  <Label>{language === "th" ? "หัวข้อวิจัย" : "Research Topic"}</Label>
                  <Input value={formData.researchTopic} onChange={e => update("researchTopic", e.target.value)} />
                </div>
                <div>
                  <Label>{language === "th" ? "ระยะเวลาวิจัย (เดือน)" : "Research Duration (months)"}</Label>
                  <Input type="number" value={formData.researchDuration} onChange={e => update("researchDuration", e.target.value)} />
                </div>
              </div>
            )}

            {serviceType === "section_20" && (
              <div className="space-y-4 pt-4 border-t">
                <h4 className="font-medium text-sm">{language === "th" ? "ข้อมูลสวนป่า" : "Plantation Information"}</h4>
                <div>
                  <Label>{language === "th" ? "ชนิดไม้ที่ปลูก" : "Tree Species"}</Label>
                  <Input value={formData.treeSpecies} onChange={e => update("treeSpecies", e.target.value)} />
                </div>
                <div>
                  <Label>{language === "th" ? "พื้นที่ปลูก (ไร่)" : "Plantation Area (Rai)"}</Label>
                  <Input type="number" value={formData.plantationArea} onChange={e => update("plantationArea", e.target.value)} />
                </div>
              </div>
            )}

            <div>
              <Label>{t("form.purpose")}</Label>
              <Textarea value={formData.purpose} onChange={e => update("purpose", e.target.value)} rows={3} />
            </div>
            <div className="w-48">
              <Label>{t("form.duration")}</Label>
              <Input type="number" value={formData.duration} onChange={e => update("duration", e.target.value)} min={1} max={30} />
            </div>
          </CardContent>
        </Card>

        {/* Required Documents */}
        <Card>
          <CardHeader><CardTitle className="text-base">{t("form.requiredDocs")}</CardTitle></CardHeader>
          <CardContent>
            <div className="border-2 border-dashed border-green-200 rounded-xl p-8 text-center bg-green-50/30 mb-4">
              <p className="text-sm text-gray-600 mb-2">
                {language === "th" ? "ลากไฟล์มาวางที่นี่ หรือคลิกเพื่อเลือกไฟล์" : "Drag files here or click to browse"}
              </p>
              <Button variant="outline" size="sm" className="border-green-300 text-green-700"
                onClick={() => toast.info(language === "th" ? "ฟีเจอร์อัปโหลดไฟล์กำลังพัฒนา" : "File upload feature coming soon")}>
                {t("common.upload")}
              </Button>
            </div>
            <ul className="space-y-1.5">
              {getRequiredDocs(serviceType, language).map((doc, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-gray-600">
                  <FileText className="h-3.5 w-3.5 text-green-500 shrink-0" /> {doc}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <div className="flex justify-between pb-8">
          <Button variant="outline" onClick={() => setLocation("/apply")}>
            <ArrowLeft className="h-4 w-4 mr-2" /> {t("common.back")}
          </Button>
          <Button onClick={handleSubmit} disabled={createApp.isPending} className="bg-gradient-to-r from-green-600 to-emerald-700 text-white px-8">
            {createApp.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            {createApp.isPending ? t("common.loading") : t("common.submit")}
          </Button>
        </div>
      </div>
    </div>
  );
}

function getRequiredDocs(serviceType: ServiceType, language: string): string[] {
  const common = language === "th"
    ? ["สำเนาบัตรประจำตัวประชาชน", "สำเนาทะเบียนบ้าน", "แผนที่แสดงที่ตั้งพื้นที่"]
    : ["Copy of ID Card", "Copy of House Registration", "Location Map"];

  const specific: Record<string, string[]> = {
    section_4_1_bangkok: language === "th"
      ? ["แผนผังการใช้ประโยชน์พื้นที่", "หนังสือรับรองจากหน่วยงาน"]
      : ["Area Utilization Plan", "Agency Certification Letter"],
    section_4_1_regional: language === "th"
      ? ["แผนผังการใช้ประโยชน์พื้นที่", "หนังสือรับรองจากผู้ว่าราชการจังหวัด"]
      : ["Area Utilization Plan", "Governor Certification Letter"],
    section_13_1: language === "th"
      ? ["หนังสือขอใช้พื้นที่จากหน่วยงาน", "แผนการใช้ประโยชน์", "รายงานผลกระทบสิ่งแวดล้อม"]
      : ["Agency Area Use Request", "Utilization Plan", "Environmental Impact Report"],
    section_16: language === "th"
      ? ["แผนผังการใช้ประโยชน์", "หนังสือยินยอมจากเจ้าของที่ดินข้างเคียง"]
      : ["Utilization Plan", "Adjacent Landowner Consent"],
    section_17: language === "th"
      ? ["โครงร่างวิจัย", "หนังสือรับรองจากสถาบัน"]
      : ["Research Proposal", "Institution Certification"],
    section_18: language === "th"
      ? ["แผนผังการใช้ประโยชน์", "รายงานผลกระทบสิ่งแวดล้อม"]
      : ["Utilization Plan", "Environmental Impact Report"],
    section_20: language === "th"
      ? ["แผนการปลูกสร้างสวนป่า", "รายชื่อชนิดไม้ที่จะปลูก"]
      : ["Forest Plantation Plan", "Tree Species List"],
  };

  return [...common, ...(specific[serviceType] || [])];
}
