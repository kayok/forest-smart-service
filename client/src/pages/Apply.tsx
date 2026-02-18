import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useLocation } from "wouter";
import { useState, useMemo } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Upload, TreePine, Building2, Mountain, Search, Leaf, FileText } from "lucide-react";
import { toast } from "sonner";
import { SERVICE_TYPES, type ServiceType } from "../../../shared/services";
import { trpc } from "@/lib/trpc";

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

const PROVINCES = [
  "กรุงเทพมหานคร", "กระบี่", "กาญจนบุรี", "กาฬสินธุ์", "กำแพงเพชร",
  "ขอนแก่น", "จันทบุรี", "ฉะเชิงเทรา", "ชลบุรี", "ชัยนาท",
  "ชัยภูมิ", "ชุมพร", "เชียงราย", "เชียงใหม่", "ตรัง",
  "ตราด", "ตาก", "นครนายก", "นครปฐม", "นครพนม",
  "นครราชสีมา", "นครศรีธรรมราช", "นครสวรรค์", "นนทบุรี", "นราธิวาส",
  "น่าน", "บึงกาฬ", "บุรีรัมย์", "ปทุมธานี", "ประจวบคีรีขันธ์",
  "ปราจีนบุรี", "ปัตตานี", "พระนครศรีอยุธยา", "พังงา", "พัทลุง",
  "พิจิตร", "พิษณุโลก", "เพชรบุรี", "เพชรบูรณ์", "แพร่",
  "ภูเก็ต", "มหาสารคาม", "มุกดาหาร", "แม่ฮ่องสอน", "ยโสธร",
  "ยะลา", "ร้อยเอ็ด", "ระนอง", "ระยอง", "ราชบุรี",
  "ลพบุรี", "ลำปาง", "ลำพูน", "เลย", "ศรีสะเกษ",
  "สกลนคร", "สงขลา", "สตูล", "สมุทรปราการ", "สมุทรสงคราม",
  "สมุทรสาคร", "สระแก้ว", "สระบุรี", "สิงห์บุรี", "สุโขทัย",
  "สุพรรณบุรี", "สุราษฎร์ธานี", "สุรินทร์", "หนองคาย", "หนองบัวลำภู",
  "อ่างทอง", "อำนาจเจริญ", "อุดรธานี", "อุตรดิตถ์", "อุทัยธานี",
  "อุบลราชธานี",
];

export default function Apply() {
  const { t, language } = useI18n();
  const [, setLocation] = useLocation();
  const params = new URLSearchParams(window.location.search);
  const preselected = params.get("service") as ServiceType | null;

  const [step, setStep] = useState(preselected ? 2 : 1);
  const [selectedService, setSelectedService] = useState<ServiceType | null>(preselected);
  const [applicantType, setApplicantType] = useState<"individual" | "juristic">("individual");
  const [formData, setFormData] = useState({
    fullName: "", citizenId: "", companyName: "", phone: "", email: "", address: "",
    province: "", district: "", subdistrict: "", forestArea: "", areaSize: "", purpose: "", duration: "5",
  });

  const createApp = trpc.application.create.useMutation({
    onSuccess: (data) => {
      toast.success(language === "th" ? "ยื่นคำขอสำเร็จ" : "Application submitted successfully");
      setLocation("/applications");
    },
    onError: (err) => {
      toast.error(err.message);
    },
  });

  const handleSubmit = () => {
    if (!selectedService) return;
    createApp.mutate({
      serviceType: selectedService,
      applicantType,
      applicantName: formData.fullName,
      companyName: formData.companyName,
      purpose: formData.purpose,
      locationProvince: formData.province,
      locationDistrict: formData.district,
      locationSubdistrict: formData.subdistrict,
      forestAreaName: formData.forestArea,
      areaSize: formData.areaSize ? parseFloat(formData.areaSize) : undefined,
      permitDuration: formData.duration ? parseInt(formData.duration) : undefined,
      formData: { ...formData, applicantType },
    });
  };

  const steps = [
    { num: 1, label: language === "th" ? "เลือกบริการ" : "Select Service" },
    { num: 2, label: language === "th" ? "กรอกข้อมูล" : "Fill Information" },
    { num: 3, label: language === "th" ? "แนบเอกสาร" : "Attach Documents" },
    { num: 4, label: language === "th" ? "ยืนยัน" : "Confirm" },
  ];

  return (
    <div className="max-w-4xl mx-auto">
      {/* Step Indicator */}
      <div className="flex items-center justify-between mb-8">
        {steps.map((s, i) => (
          <div key={s.num} className="flex items-center flex-1">
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all ${step >= s.num ? "bg-gradient-to-br from-green-600 to-emerald-700 text-white shadow-md" : "bg-gray-100 text-gray-400"}`}>
                {step > s.num ? <CheckCircle2 className="h-4 w-4" /> : s.num}
              </div>
              <span className={`text-xs font-medium hidden sm:block ${step >= s.num ? "text-green-700" : "text-gray-400"}`}>
                {s.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className={`flex-1 h-0.5 mx-3 rounded ${step > s.num ? "bg-green-500" : "bg-gray-200"}`} />
            )}
          </div>
        ))}
      </div>

      {/* Step 1: Select Service */}
      {step === 1 && (
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">{t("landing.services.title")}</h2>
          <p className="text-gray-500 mb-6">{t("landing.services.subtitle")}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SERVICE_TYPES.map((svc) => {
              const Icon = serviceIcons[svc] || TreePine;
              const isSelected = selectedService === svc;
              return (
                <Card
                  key={svc}
                  className={`cursor-pointer transition-all ${isSelected ? "ring-2 ring-green-500 border-green-300 shadow-md" : "hover:shadow-md hover:border-green-200"}`}
                  onClick={() => setSelectedService(svc)}
                >
                  <CardContent className="p-4 flex items-start gap-4">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${serviceColors[svc]} flex items-center justify-center shrink-0 shadow-sm`}>
                      <Icon className="h-5 w-5 text-white" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-sm text-gray-900">{t(`service.${svc}.short`)}</h3>
                      <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{t(`service.${svc}`)}</p>
                    </div>
                    {isSelected && <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0 ml-auto" />}
                  </CardContent>
                </Card>
              );
            })}
          </div>
          <div className="flex justify-end mt-6">
            <Button
              disabled={!selectedService}
              onClick={() => setStep(2)}
              className="bg-gradient-to-r from-green-600 to-emerald-700 text-white"
            >
              {t("common.next")} <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </div>
      )}

      {/* Step 2: Fill Information */}
      {step === 2 && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t("form.applicantInfo")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-sm font-medium mb-2 block">{t("form.applicantType")}</Label>
                <RadioGroup value={applicantType} onValueChange={(v) => setApplicantType(v as "individual" | "juristic")} className="flex gap-6">
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="individual" id="individual" />
                    <Label htmlFor="individual">{t("form.individual")}</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="juristic" id="juristic" />
                    <Label htmlFor="juristic">{t("form.juristic")}</Label>
                  </div>
                </RadioGroup>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>{t("form.fullName")}</Label>
                  <Input value={formData.fullName} onChange={(e) => setFormData({ ...formData, fullName: e.target.value })} placeholder={language === "th" ? "กรอกชื่อ-นามสกุล" : "Enter full name"} />
                </div>
                <div>
                  <Label>{t("form.citizenId")}</Label>
                  <Input value={formData.citizenId} onChange={(e) => setFormData({ ...formData, citizenId: e.target.value })} placeholder="X-XXXX-XXXXX-XX-X" maxLength={13} />
                </div>
                {applicantType === "juristic" && (
                  <div className="md:col-span-2">
                    <Label>{t("form.companyName")}</Label>
                    <Input value={formData.companyName} onChange={(e) => setFormData({ ...formData, companyName: e.target.value })} />
                  </div>
                )}
                <div>
                  <Label>{t("form.phone")}</Label>
                  <Input value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} placeholder="0XX-XXX-XXXX" />
                </div>
                <div>
                  <Label>{t("form.email")}</Label>
                  <Input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t("form.locationInfo")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label>{t("form.province")}</Label>
                  <Select value={formData.province} onValueChange={(v) => setFormData({ ...formData, province: v })}>
                    <SelectTrigger><SelectValue placeholder={language === "th" ? "เลือกจังหวัด" : "Select province"} /></SelectTrigger>
                    <SelectContent>
                      {PROVINCES.map((p) => (
                        <SelectItem key={p} value={p}>{p}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>{t("form.district")}</Label>
                  <Input value={formData.district} onChange={(e) => setFormData({ ...formData, district: e.target.value })} />
                </div>
                <div>
                  <Label>{t("form.subdistrict")}</Label>
                  <Input value={formData.subdistrict} onChange={(e) => setFormData({ ...formData, subdistrict: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>{t("form.forestArea")}</Label>
                  <Input value={formData.forestArea} onChange={(e) => setFormData({ ...formData, forestArea: e.target.value })} />
                </div>
                <div>
                  <Label>{t("form.areaSize")}</Label>
                  <Input type="number" value={formData.areaSize} onChange={(e) => setFormData({ ...formData, areaSize: e.target.value })} />
                </div>
              </div>
              <div>
                <Label>{t("form.purpose")}</Label>
                <Textarea value={formData.purpose} onChange={(e) => setFormData({ ...formData, purpose: e.target.value })} rows={3} />
              </div>
              <div className="w-48">
                <Label>{t("form.duration")}</Label>
                <Input type="number" value={formData.duration} onChange={(e) => setFormData({ ...formData, duration: e.target.value })} min={1} max={30} />
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setStep(1)}>
              <ArrowLeft className="h-4 w-4 mr-2" /> {t("common.back")}
            </Button>
            <Button onClick={() => setStep(3)} className="bg-gradient-to-r from-green-600 to-emerald-700 text-white">
              {t("common.next")} <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </div>
      )}

      {/* Step 3: Attachments */}
      {step === 3 && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t("form.attachments")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="border-2 border-dashed border-green-200 rounded-xl p-10 text-center hover:border-green-400 transition-colors bg-green-50/30">
                <Upload className="h-10 w-10 text-green-400 mx-auto mb-3" />
                <p className="text-sm font-medium text-gray-700 mb-1">
                  {language === "th" ? "ลากไฟล์มาวางที่นี่ หรือคลิกเพื่อเลือกไฟล์" : "Drag files here or click to browse"}
                </p>
                <p className="text-xs text-gray-400">
                  {language === "th" ? "รองรับ PDF, JPG, PNG ขนาดไม่เกิน 10MB" : "Supports PDF, JPG, PNG up to 10MB"}
                </p>
                <Button variant="outline" size="sm" className="mt-4 border-green-300 text-green-700">
                  <Upload className="h-4 w-4 mr-2" /> {t("common.upload")}
                </Button>
              </div>
              <div className="mt-6">
                <h4 className="text-sm font-medium text-gray-700 mb-3">{t("form.requiredDocs")}</h4>
                <ul className="space-y-2">
                  {[
                    language === "th" ? "สำเนาบัตรประจำตัวประชาชน" : "Copy of ID Card",
                    language === "th" ? "สำเนาทะเบียนบ้าน" : "Copy of House Registration",
                    language === "th" ? "แผนที่แสดงที่ตั้งพื้นที่" : "Location Map",
                    language === "th" ? "แผนผังการใช้ประโยชน์พื้นที่" : "Area Utilization Plan",
                  ].map((doc, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-gray-600">
                      <FileText className="h-4 w-4 text-green-500" /> {doc}
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setStep(2)}>
              <ArrowLeft className="h-4 w-4 mr-2" /> {t("common.back")}
            </Button>
            <Button onClick={() => setStep(4)} className="bg-gradient-to-r from-green-600 to-emerald-700 text-white">
              {t("common.next")} <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </div>
      )}

      {/* Step 4: Confirm */}
      {step === 4 && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{language === "th" ? "ยืนยันข้อมูลคำขอ" : "Confirm Application"}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="text-gray-500">{t("common.type")}</div>
                  <div className="font-medium">{selectedService ? t(`service.${selectedService}.short`) : "-"}</div>
                  <div className="text-gray-500">{t("form.applicantType")}</div>
                  <div className="font-medium">{t(`form.${applicantType}`)}</div>
                  <div className="text-gray-500">{t("form.fullName")}</div>
                  <div className="font-medium">{formData.fullName || "-"}</div>
                  <div className="text-gray-500">{t("form.province")}</div>
                  <div className="font-medium">{formData.province || "-"}</div>
                  <div className="text-gray-500">{t("form.forestArea")}</div>
                  <div className="font-medium">{formData.forestArea || "-"}</div>
                  <div className="text-gray-500">{t("form.areaSize")}</div>
                  <div className="font-medium">{formData.areaSize ? `${formData.areaSize} ${language === "th" ? "ไร่" : "Rai"}` : "-"}</div>
                  <div className="text-gray-500">{t("form.purpose")}</div>
                  <div className="font-medium">{formData.purpose || "-"}</div>
                </div>
              </div>
            </CardContent>
          </Card>
          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setStep(3)}>
              <ArrowLeft className="h-4 w-4 mr-2" /> {t("common.back")}
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={createApp.isPending}
              className="bg-gradient-to-r from-green-600 to-emerald-700 text-white px-8"
            >
              {createApp.isPending ? t("common.loading") : t("common.submit")}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
