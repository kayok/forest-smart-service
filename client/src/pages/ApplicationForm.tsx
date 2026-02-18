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
import { ArrowLeft, FileText, Loader2, Upload, X, CheckCircle2, File, Image, Building2, User } from "lucide-react";
import { ForestMapOverlay } from "@/components/ForestMapOverlay";
import { useState, useRef, useCallback } from "react";
import { toast } from "sonner";
import type { ServiceType } from "../../../shared/services";

type UploadedFile = {
  id?: number;
  fileName: string;
  documentType: string;
  fileUrl?: string;
  fileSize?: number;
  mimeType?: string;
  status: "pending" | "uploading" | "done" | "error";
  file?: File;
};

export default function ApplicationForm() {
  const { t, language } = useI18n();
  const isTh = language === "th";
  const [, setLocation] = useLocation();
  const params = useParams<{ serviceType: string }>();
  const serviceType = params.serviceType as ServiceType;

  const [formData, setFormData] = useState({
    // Common
    applicantType: "individual" as "individual" | "juristic",
    // Individual fields
    fullName: "",
    citizenId: "",
    phone: "",
    email: "",
    address: "",
    // Juristic fields
    companyName: "",
    juristicType: "" as "" | "company_limited" | "public_limited" | "partnership" | "limited_partnership" | "cooperative" | "foundation" | "association" | "other",
    taxId: "",
    registrationNumber: "",
    registrationDate: "",
    authorizedPerson: "",
    authorizedPosition: "",
    companyAddress: "",
    contactPerson: "",
    contactPhone: "",
    contactEmail: "",
    // Location
    province: "",
    district: "",
    subdistrict: "",
    forestArea: "",
    areaSize: "",
    purpose: "",
    duration: "5",
    // Section 13/1 specific
    agencyName: "",
    agencyType: "",
    // Section 17 specific
    researchTopic: "",
    researchDuration: "",
    // Section 20 specific
    treeSpecies: "",
    plantationArea: "",
  });

  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedMapLocation, setSelectedMapLocation] = useState<{ lat: number; lng: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const createApp = trpc.application.create.useMutation({
    onSuccess: async (result) => {
      const pendingFiles = uploadedFiles.filter(f => f.status === "pending" && f.file);
      if (pendingFiles.length > 0) {
        for (const uf of pendingFiles) {
          try {
            setUploadedFiles(prev => prev.map(f => f === uf ? { ...f, status: "uploading" as const } : f));
            const base64 = await fileToBase64(uf.file!);
            await uploadDoc.mutateAsync({
              applicationId: result.id,
              documentType: uf.documentType,
              fileName: uf.fileName,
              fileBase64: base64,
              mimeType: uf.mimeType,
            });
            setUploadedFiles(prev => prev.map(f => f === uf ? { ...f, status: "done" as const } : f));
          } catch {
            setUploadedFiles(prev => prev.map(f => f === uf ? { ...f, status: "error" as const } : f));
          }
        }
      }
      toast.success(isTh ? "ยื่นคำขอสำเร็จ" : "Application submitted successfully");
      setLocation("/applications");
    },
    onError: (err) => toast.error(err.message),
  });

  const uploadDoc = trpc.document.upload.useMutation();

  const handleSubmit = () => {
    const errors: string[] = [];

    // Section 13/1 specific validation
    if (serviceType === "section_13_1") {
      if (!formData.agencyName.trim()) errors.push(isTh ? "กรุณากรอกชื่อหน่วยงาน" : "Please enter agency name");
      if (!formData.agencyType) errors.push(isTh ? "กรุณาเลือกประเภทหน่วยงาน" : "Please select agency type");
    }

    // Validation based on applicant type
    if (formData.applicantType === "juristic" && serviceType !== "section_13_1") {
      // Juristic person validation
      if (!formData.companyName.trim()) errors.push(isTh ? "กรุณากรอกชื่อนิติบุคคล/บริษัท" : "Please enter company name");
      if (!formData.juristicType) errors.push(isTh ? "กรุณาเลือกประเภทนิติบุคคล" : "Please select juristic person type");
      if (!formData.taxId.trim()) errors.push(isTh ? "กรุณากรอกเลขประจำตัวผู้เสียภาษี" : "Please enter tax ID");
      if (formData.taxId && !/^\d{13}$/.test(formData.taxId)) {
        errors.push(isTh ? "เลขประจำตัวผู้เสียภาษีต้องเป็นตัวเลข 13 หลัก" : "Tax ID must be 13 digits");
      }
      if (!formData.authorizedPerson.trim()) errors.push(isTh ? "กรุณากรอกชื่อผู้มีอำนาจลงนาม" : "Please enter authorized signatory");
      if (!formData.companyAddress.trim()) errors.push(isTh ? "กรุณากรอกที่อยู่สำนักงาน" : "Please enter office address");
    } else if (serviceType !== "section_13_1") {
      // Individual validation
      if (!formData.fullName.trim()) errors.push(isTh ? "กรุณากรอกชื่อ-นามสกุล" : "Please enter your full name");
      if (formData.citizenId && !/^\d{13}$/.test(formData.citizenId)) {
        errors.push(isTh ? "เลขบัตรประชาชนต้องเป็นตัวเลข 13 หลัก" : "Citizen ID must be 13 digits");
      }
    }

    // Contact person required for section_13_1
    if (serviceType === "section_13_1" && !formData.fullName.trim()) {
      errors.push(isTh ? "กรุณากรอกชื่อผู้ประสานงาน" : "Please enter contact person name");
    }

    // Phone validation
    const phone = formData.applicantType === "juristic" ? formData.contactPhone : formData.phone;
    if (phone && !/^0\d{8,9}$/.test(phone.replace(/[-\s]/g, ""))) {
      errors.push(isTh ? "เบอร์โทรศัพท์ไม่ถูกต้อง (เช่น 0812345678)" : "Invalid phone number (e.g. 0812345678)");
    }

    // Email validation
    const email = formData.applicantType === "juristic" ? formData.contactEmail : formData.email;
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push(isTh ? "รูปแบบอีเมลไม่ถูกต้อง" : "Invalid email format");
    }

    // Required: Province
    if (!formData.province.trim()) errors.push(isTh ? "กรุณากรอกจังหวัด" : "Please enter province");

    // Required: Purpose
    if (!formData.purpose.trim()) errors.push(isTh ? "กรุณากรอกวัตถุประสงค์" : "Please enter purpose");

    // Area size validation
    if (formData.areaSize && (parseFloat(formData.areaSize) <= 0 || parseFloat(formData.areaSize) > 100000)) {
      errors.push(isTh ? "พื้นที่ต้องอยู่ระหว่าง 0.01 - 100,000 ไร่" : "Area must be between 0.01 - 100,000 Rai");
    }

    // Duration validation
    if (formData.duration && (parseInt(formData.duration) < 1 || parseInt(formData.duration) > 30)) {
      errors.push(isTh ? "ระยะเวลาต้องอยู่ระหว่าง 1-30 ปี" : "Duration must be between 1-30 years");
    }

    // Section 17 specific
    if (serviceType === "section_17") {
      if (!formData.researchTopic.trim()) errors.push(isTh ? "กรุณากรอกหัวข้อวิจัย" : "Please enter research topic");
      if (formData.researchDuration && (parseInt(formData.researchDuration) < 1 || parseInt(formData.researchDuration) > 120)) {
        errors.push(isTh ? "ระยะเวลาวิจัยต้องอยู่ระหว่าง 1-120 เดือน" : "Research duration must be 1-120 months");
      }
    }

    // Section 20 specific
    if (serviceType === "section_20") {
      if (!formData.treeSpecies.trim()) errors.push(isTh ? "กรุณากรอกชนิดไม้ที่ปลูก" : "Please enter tree species");
      if (formData.plantationArea && parseFloat(formData.plantationArea) <= 0) {
        errors.push(isTh ? "พื้นที่ปลูกต้องมากกว่า 0" : "Plantation area must be greater than 0");
      }
    }

    if (errors.length > 0) {
      errors.forEach(e => toast.error(e));
      return;
    }

    // Build applicant name
    const applicantName = formData.applicantType === "juristic"
      ? formData.companyName
      : (serviceType === "section_13_1" ? formData.agencyName : formData.fullName);

    createApp.mutate({
      serviceType,
      applicantType: formData.applicantType,
      applicantName,
      companyName: formData.applicantType === "juristic" ? formData.companyName : undefined,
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

  const handleFileSelect = useCallback((files: FileList | null) => {
    if (!files) return;
    const maxSize = 10 * 1024 * 1024;
    const allowed = ["application/pdf", "image/jpeg", "image/png", "image/webp", "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
    Array.from(files).forEach(file => {
      if (file.size > maxSize) {
        toast.error(isTh ? `ไฟล์ ${file.name} มีขนาดเกิน 10MB` : `File ${file.name} exceeds 10MB limit`);
        return;
      }
      if (!allowed.includes(file.type) && !file.name.endsWith(".pdf")) {
        toast.error(isTh ? `ไม่รองรับไฟล์ประเภท ${file.type}` : `Unsupported file type: ${file.type}`);
        return;
      }
      setUploadedFiles(prev => [...prev, {
        fileName: file.name, documentType: guessDocType(file.name),
        fileSize: file.size, mimeType: file.type, status: "pending", file,
      }]);
    });
  }, [isTh]);

  const removeFile = (index: number) => setUploadedFiles(prev => prev.filter((_, i) => i !== index));

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    handleFileSelect(e.dataTransfer.files);
  }, [handleFileSelect]);

  const getFileIcon = (mimeType?: string) => {
    if (mimeType?.startsWith("image/")) return <Image className="h-4 w-4 text-blue-500" />;
    return <File className="h-4 w-4 text-red-500" />;
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return "";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  // Juristic type options
  const juristicTypes = [
    { value: "company_limited", th: "บริษัทจำกัด", en: "Company Limited" },
    { value: "public_limited", th: "บริษัทมหาชนจำกัด", en: "Public Company Limited" },
    { value: "partnership", th: "ห้างหุ้นส่วนสามัญ", en: "Ordinary Partnership" },
    { value: "limited_partnership", th: "ห้างหุ้นส่วนจำกัด", en: "Limited Partnership" },
    { value: "cooperative", th: "สหกรณ์", en: "Cooperative" },
    { value: "foundation", th: "มูลนิธิ", en: "Foundation" },
    { value: "association", th: "สมาคม", en: "Association" },
    { value: "other", th: "อื่นๆ", en: "Other" },
  ];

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
        {/* ─── Applicant Info ─── */}
        <Card>
          <CardHeader><CardTitle className="text-base">{t("form.applicantInfo")}</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {serviceType === "section_13_1" ? (
              /* Section 13/1: Government Agency Form */
              <div className="space-y-4">
                <div>
                  <Label>{isTh ? "ชื่อหน่วยงาน" : "Agency Name"} <span className="text-red-500">*</span></Label>
                  <Input value={formData.agencyName} onChange={e => update("agencyName", e.target.value)}
                    placeholder={isTh ? "เช่น กรมทางหลวง, การไฟฟ้าส่วนภูมิภาค" : "e.g. Department of Highways"} />
                </div>
                <div>
                  <Label>{isTh ? "ประเภทหน่วยงาน" : "Agency Type"} <span className="text-red-500">*</span></Label>
                  <Select value={formData.agencyType} onValueChange={v => update("agencyType", v)}>
                    <SelectTrigger><SelectValue placeholder={isTh ? "เลือกประเภทหน่วยงาน" : "Select agency type"} /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ministry">{isTh ? "กระทรวง" : "Ministry"}</SelectItem>
                      <SelectItem value="department">{isTh ? "กรม" : "Department"}</SelectItem>
                      <SelectItem value="state_enterprise">{isTh ? "รัฐวิสาหกิจ" : "State Enterprise"}</SelectItem>
                      <SelectItem value="local_gov">{isTh ? "องค์กรปกครองส่วนท้องถิ่น" : "Local Government"}</SelectItem>
                      <SelectItem value="public_org">{isTh ? "องค์การมหาชน" : "Public Organization"}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>{isTh ? "ชื่อผู้ประสานงาน" : "Contact Person"} <span className="text-red-500">*</span></Label>
                    <Input value={formData.fullName} onChange={e => update("fullName", e.target.value)}
                      placeholder={isTh ? "ชื่อ-นามสกุล" : "Full name"} />
                  </div>
                  <div>
                    <Label>{t("form.phone")}</Label>
                    <Input value={formData.phone} onChange={e => update("phone", e.target.value.replace(/[^\d-]/g, ""))}
                      maxLength={12} placeholder="08X-XXX-XXXX" />
                  </div>
                  <div className="md:col-span-2">
                    <Label>{t("form.email")}</Label>
                    <Input type="email" value={formData.email} onChange={e => update("email", e.target.value)}
                      placeholder="example@gov.go.th" />
                  </div>
                </div>
              </div>
            ) : (
              /* Non-Section 13/1: Individual or Juristic */
              <>
                <RadioGroup value={formData.applicantType} onValueChange={v => update("applicantType", v)} className="flex gap-6">
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="individual" id="ind" />
                    <Label htmlFor="ind" className="flex items-center gap-1.5 cursor-pointer">
                      <User className="h-4 w-4 text-green-600" /> {t("form.individual")}
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="juristic" id="jur" />
                    <Label htmlFor="jur" className="flex items-center gap-1.5 cursor-pointer">
                      <Building2 className="h-4 w-4 text-blue-600" /> {t("form.juristic")}
                    </Label>
                  </div>
                </RadioGroup>

                {formData.applicantType === "individual" ? (
                  /* ─── Individual Form ─── */
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    <div>
                      <Label>{t("form.fullName")} <span className="text-red-500">*</span></Label>
                      <Input value={formData.fullName} onChange={e => update("fullName", e.target.value)}
                        placeholder={isTh ? "ชื่อ-นามสกุล" : "Full name"} />
                    </div>
                    <div>
                      <Label>{t("form.citizenId")}</Label>
                      <Input value={formData.citizenId} onChange={e => update("citizenId", e.target.value.replace(/\D/g, ""))}
                        maxLength={13} placeholder="X-XXXX-XXXXX-XX-X" />
                    </div>
                    <div>
                      <Label>{t("form.phone")}</Label>
                      <Input value={formData.phone} onChange={e => update("phone", e.target.value.replace(/[^\d-]/g, ""))}
                        maxLength={12} placeholder="08X-XXX-XXXX" />
                    </div>
                    <div>
                      <Label>{t("form.email")}</Label>
                      <Input type="email" value={formData.email} onChange={e => update("email", e.target.value)}
                        placeholder="example@email.com" />
                    </div>
                    <div className="md:col-span-2">
                      <Label>{t("form.address")}</Label>
                      <Textarea value={formData.address} onChange={e => update("address", e.target.value)} rows={2}
                        placeholder={isTh ? "ที่อยู่ตามบัตรประชาชน" : "Address as per ID card"} />
                    </div>
                  </div>
                ) : (
                  /* ─── Juristic Person Form ─── */
                  <div className="space-y-4 pt-2">
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                      <p className="text-xs text-blue-700">
                        <Building2 className="h-3.5 w-3.5 inline mr-1" />
                        {isTh
                          ? "กรุณากรอกข้อมูลนิติบุคคลให้ครบถ้วนตามหนังสือรับรองการจดทะเบียน"
                          : "Please fill in juristic person information as per the registration certificate"}
                      </p>
                    </div>

                    {/* Company Basic Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="md:col-span-2">
                        <Label>{t("form.companyName")} <span className="text-red-500">*</span></Label>
                        <Input value={formData.companyName} onChange={e => update("companyName", e.target.value)}
                          placeholder={isTh ? "เช่น บริษัท ป่าไม้ทอง จำกัด" : "e.g. Forest Gold Co., Ltd."} />
                      </div>
                      <div>
                        <Label>{t("form.juristicType")} <span className="text-red-500">*</span></Label>
                        <Select value={formData.juristicType} onValueChange={v => update("juristicType", v)}>
                          <SelectTrigger><SelectValue placeholder={isTh ? "เลือกประเภทนิติบุคคล" : "Select type"} /></SelectTrigger>
                          <SelectContent>
                            {juristicTypes.map(jt => (
                              <SelectItem key={jt.value} value={jt.value}>{isTh ? jt.th : jt.en}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>{t("form.taxId")} <span className="text-red-500">*</span></Label>
                        <Input value={formData.taxId} onChange={e => update("taxId", e.target.value.replace(/\D/g, ""))}
                          maxLength={13} placeholder={isTh ? "เลข 13 หลัก" : "13 digits"} />
                      </div>
                      <div>
                        <Label>{t("form.registrationNumber")}</Label>
                        <Input value={formData.registrationNumber} onChange={e => update("registrationNumber", e.target.value)}
                          placeholder={isTh ? "เลขทะเบียนนิติบุคคล" : "Registration number"} />
                      </div>
                      <div>
                        <Label>{t("form.registrationDate")}</Label>
                        <Input type="date" value={formData.registrationDate} onChange={e => update("registrationDate", e.target.value)} />
                      </div>
                    </div>

                    {/* Company Address */}
                    <div>
                      <Label>{t("form.companyAddress")} <span className="text-red-500">*</span></Label>
                      <Textarea value={formData.companyAddress} onChange={e => update("companyAddress", e.target.value)} rows={2}
                        placeholder={isTh ? "ที่อยู่สำนักงานใหญ่ตามหนังสือรับรอง" : "Head office address as per registration"} />
                    </div>

                    {/* Authorized Person */}
                    <div className="border-t pt-4">
                      <h4 className="text-sm font-semibold text-gray-700 mb-3">
                        {isTh ? "ผู้มีอำนาจลงนาม" : "Authorized Signatory"}
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label>{t("form.authorizedPerson")} <span className="text-red-500">*</span></Label>
                          <Input value={formData.authorizedPerson} onChange={e => update("authorizedPerson", e.target.value)}
                            placeholder={isTh ? "ชื่อ-นามสกุล ผู้มีอำนาจ" : "Authorized person's name"} />
                        </div>
                        <div>
                          <Label>{t("form.authorizedPosition")}</Label>
                          <Input value={formData.authorizedPosition} onChange={e => update("authorizedPosition", e.target.value)}
                            placeholder={isTh ? "เช่น กรรมการผู้จัดการ" : "e.g. Managing Director"} />
                        </div>
                        <div>
                          <Label>{t("form.citizenId")} ({isTh ? "ผู้มีอำนาจ" : "Authorized Person"})</Label>
                          <Input value={formData.citizenId} onChange={e => update("citizenId", e.target.value.replace(/\D/g, ""))}
                            maxLength={13} placeholder="X-XXXX-XXXXX-XX-X" />
                        </div>
                      </div>
                    </div>

                    {/* Contact Person */}
                    <div className="border-t pt-4">
                      <h4 className="text-sm font-semibold text-gray-700 mb-3">
                        {isTh ? "ผู้ประสานงาน" : "Contact Person"}
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label>{t("form.contactPerson")}</Label>
                          <Input value={formData.contactPerson} onChange={e => update("contactPerson", e.target.value)}
                            placeholder={isTh ? "ชื่อ-นามสกุล" : "Full name"} />
                        </div>
                        <div>
                          <Label>{t("form.contactPhone")}</Label>
                          <Input value={formData.contactPhone} onChange={e => update("contactPhone", e.target.value.replace(/[^\d-]/g, ""))}
                            maxLength={12} placeholder="08X-XXX-XXXX" />
                        </div>
                        <div>
                          <Label>{t("form.contactEmail")}</Label>
                          <Input type="email" value={formData.contactEmail} onChange={e => update("contactEmail", e.target.value)}
                            placeholder="contact@company.com" />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>

        {/* ─── Location Info ─── */}
        <Card>
          <CardHeader><CardTitle className="text-base">{t("form.locationInfo")}</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label>{t("form.province")} <span className="text-red-500">*</span></Label>
                <Input value={formData.province} onChange={e => update("province", e.target.value)}
                  placeholder={isTh ? "เช่น เชียงใหม่" : "e.g. Chiang Mai"} />
              </div>
              <div>
                <Label>{t("form.district")}</Label>
                <Input value={formData.district} onChange={e => update("district", e.target.value)}
                  placeholder={isTh ? "อำเภอ" : "District"} />
              </div>
              <div>
                <Label>{t("form.subdistrict")}</Label>
                <Input value={formData.subdistrict} onChange={e => update("subdistrict", e.target.value)}
                  placeholder={isTh ? "ตำบล" : "Subdistrict"} />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>{t("form.forestArea")}</Label>
                <Input value={formData.forestArea} onChange={e => update("forestArea", e.target.value)} />
              </div>
              <div>
                <Label>{t("form.areaSize")}</Label>
                <Input type="number" value={formData.areaSize} onChange={e => update("areaSize", e.target.value)}
                  min={0.01} max={100000} step={0.01} placeholder={isTh ? "ไร่" : "Rai"} />
              </div>
            </div>

            <ForestMapOverlay
              province={formData.province}
              selectedLocation={selectedMapLocation}
              onLocationSelect={(lat, lng) => setSelectedMapLocation({ lat, lng })}
              compact
            />

            {serviceType === "section_17" && (
              <div className="space-y-4 pt-4 border-t">
                <h4 className="font-medium text-sm">{isTh ? "ข้อมูลการวิจัย" : "Research Information"}</h4>
                <div>
                  <Label>{isTh ? "หัวข้อวิจัย" : "Research Topic"} <span className="text-red-500">*</span></Label>
                  <Input value={formData.researchTopic} onChange={e => update("researchTopic", e.target.value)} />
                </div>
                <div>
                  <Label>{isTh ? "ระยะเวลาวิจัย (เดือน)" : "Research Duration (months)"}</Label>
                  <Input type="number" value={formData.researchDuration} onChange={e => update("researchDuration", e.target.value)} />
                </div>
              </div>
            )}

            {serviceType === "section_20" && (
              <div className="space-y-4 pt-4 border-t">
                <h4 className="font-medium text-sm">{isTh ? "ข้อมูลสวนป่า" : "Plantation Information"}</h4>
                <div>
                  <Label>{isTh ? "ชนิดไม้ที่ปลูก" : "Tree Species"} <span className="text-red-500">*</span></Label>
                  <Input value={formData.treeSpecies} onChange={e => update("treeSpecies", e.target.value)} />
                </div>
                <div>
                  <Label>{isTh ? "พื้นที่ปลูก (ไร่)" : "Plantation Area (Rai)"}</Label>
                  <Input type="number" value={formData.plantationArea} onChange={e => update("plantationArea", e.target.value)} />
                </div>
              </div>
            )}

            <div>
              <Label>{t("form.purpose")} <span className="text-red-500">*</span></Label>
              <Textarea value={formData.purpose} onChange={e => update("purpose", e.target.value)} rows={3} maxLength={2000}
                placeholder={isTh ? "ระบุวัตถุประสงค์ในการขออนุญาต (สูงสุด 2,000 ตัวอักษร)" : "Describe the purpose of your application (max 2,000 characters)"} />
            </div>
            <div className="w-48">
              <Label>{t("form.duration")}</Label>
              <Input type="number" value={formData.duration} onChange={e => update("duration", e.target.value)} min={1} max={30} />
            </div>
          </CardContent>
        </Card>

        {/* ─── Document Upload ─── */}
        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2">
            <Upload className="h-4 w-4 text-green-600" /> {t("form.attachments")}
          </CardTitle></CardHeader>
          <CardContent>
            <div
              className={`border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer mb-4 ${
                isDragOver
                  ? "border-green-500 bg-green-50 scale-[1.01]"
                  : "border-green-200 bg-green-50/30 hover:border-green-400 hover:bg-green-50/50"
              }`}
              onDragOver={e => { e.preventDefault(); setIsDragOver(true); }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className={`h-8 w-8 mx-auto mb-3 ${isDragOver ? "text-green-600" : "text-green-400"}`} />
              <p className="text-sm font-medium text-gray-700 mb-1">
                {isTh ? "ลากไฟล์มาวางที่นี่ หรือคลิกเพื่อเลือกไฟล์" : "Drag files here or click to browse"}
              </p>
              <p className="text-xs text-gray-400">
                {isTh ? "รองรับ PDF, JPG, PNG, DOC (สูงสุด 10MB ต่อไฟล์)" : "Supports PDF, JPG, PNG, DOC (max 10MB per file)"}
              </p>
              <input ref={fileInputRef} type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"
                className="hidden" onChange={e => handleFileSelect(e.target.files)} />
            </div>

            {uploadedFiles.length > 0 && (
              <div className="space-y-2 mb-4">
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {isTh ? `ไฟล์ที่เลือก (${uploadedFiles.length})` : `Selected Files (${uploadedFiles.length})`}
                </p>
                {uploadedFiles.map((uf, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border">
                    {getFileIcon(uf.mimeType)}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{uf.fileName}</p>
                      <p className="text-xs text-gray-400">{formatFileSize(uf.fileSize)}</p>
                    </div>
                    {uf.status === "uploading" && <Loader2 className="h-4 w-4 animate-spin text-green-600" />}
                    {uf.status === "done" && <CheckCircle2 className="h-4 w-4 text-green-600" />}
                    {uf.status === "error" && <span className="text-xs text-red-500">{isTh ? "ผิดพลาด" : "Error"}</span>}
                    {uf.status === "pending" && (
                      <Button variant="ghost" size="sm" onClick={() => removeFile(i)} className="h-7 w-7 p-0 text-gray-400 hover:text-red-500">
                        <X className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="pt-3 border-t">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
                {t("form.requiredDocs")}
              </p>
              <ul className="space-y-1.5">
                {getRequiredDocs(serviceType, formData.applicantType, language).map((doc, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-gray-600">
                    <FileText className="h-3.5 w-3.5 text-green-500 shrink-0" /> {doc}
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-between pb-8">
          <Button variant="outline" onClick={() => setLocation("/apply")}>
            <ArrowLeft className="h-4 w-4 mr-2" /> {t("common.back")}
          </Button>
          <Button onClick={handleSubmit} disabled={createApp.isPending}
            className="bg-gradient-to-r from-green-600 to-emerald-700 text-white px-8">
            {createApp.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            {createApp.isPending ? t("common.loading") : t("common.submit")}
          </Button>
        </div>
      </div>
    </div>
  );
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(",")[1] || result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function guessDocType(fileName: string): string {
  const lower = fileName.toLowerCase();
  if (lower.includes("id") || lower.includes("บัตร")) return "id_card";
  if (lower.includes("house") || lower.includes("ทะเบียนบ้าน")) return "house_registration";
  if (lower.includes("map") || lower.includes("แผนที่")) return "location_map";
  if (lower.includes("plan") || lower.includes("แผน")) return "utilization_plan";
  if (lower.includes("env") || lower.includes("สิ่งแวดล้อม")) return "environmental_report";
  if (lower.includes("reg") || lower.includes("จดทะเบียน")) return "company_registration";
  if (lower.includes("power") || lower.includes("มอบอำนาจ")) return "power_of_attorney";
  return "other";
}

function getRequiredDocs(serviceType: ServiceType, applicantType: string, language: string): string[] {
  const isTh = language === "th";

  // Common docs for individual
  const commonIndividual = isTh
    ? ["สำเนาบัตรประจำตัวประชาชน", "สำเนาทะเบียนบ้าน", "แผนที่แสดงที่ตั้งพื้นที่"]
    : ["Copy of ID Card", "Copy of House Registration", "Location Map"];

  // Common docs for juristic
  const commonJuristic = isTh
    ? [
        "หนังสือรับรองการจดทะเบียนนิติบุคคล (ไม่เกิน 6 เดือน)",
        "สำเนาบัตรประชาชนผู้มีอำนาจลงนาม",
        "หนังสือมอบอำนาจ (กรณีมอบอำนาจ) พร้อมติดอากรแสตมป์",
        "สำเนาบัญชีรายชื่อผู้ถือหุ้น (บอจ.5) หรือสำเนาบัญชีรายชื่อหุ้นส่วน",
        "แผนที่แสดงที่ตั้งพื้นที่",
      ]
    : [
        "Company Registration Certificate (not older than 6 months)",
        "Copy of Authorized Signatory's ID Card",
        "Power of Attorney (if applicable) with stamp duty",
        "Shareholder List (Bor.Or.Jor.5) or Partner List",
        "Location Map",
      ];

  const common = applicantType === "juristic" ? commonJuristic : commonIndividual;

  const specific: Record<string, string[]> = {
    section_4_1_bangkok: isTh
      ? ["แผนผังการใช้ประโยชน์พื้นที่", "หนังสือรับรองจากหน่วยงาน"]
      : ["Area Utilization Plan", "Agency Certification Letter"],
    section_4_1_regional: isTh
      ? ["แผนผังการใช้ประโยชน์พื้นที่", "หนังสือรับรองจากผู้ว่าราชการจังหวัด"]
      : ["Area Utilization Plan", "Governor Certification Letter"],
    section_13_1: isTh
      ? ["หนังสือขอใช้พื้นที่จากหน่วยงาน", "แผนการใช้ประโยชน์", "รายงานผลกระทบสิ่งแวดล้อม"]
      : ["Agency Area Use Request", "Utilization Plan", "Environmental Impact Report"],
    section_16: isTh
      ? ["แผนผังการใช้ประโยชน์", "หนังสือยินยอมจากเจ้าของที่ดินข้างเคียง"]
      : ["Utilization Plan", "Adjacent Landowner Consent"],
    section_17: isTh
      ? ["โครงร่างวิจัย", "หนังสือรับรองจากสถาบัน"]
      : ["Research Proposal", "Institution Certification"],
    section_18: isTh
      ? ["แผนผังการใช้ประโยชน์", "รายงานผลกระทบสิ่งแวดล้อม"]
      : ["Utilization Plan", "Environmental Impact Report"],
    section_20: isTh
      ? ["แผนการปลูกสร้างสวนป่า", "รายชื่อชนิดไม้ที่จะปลูก"]
      : ["Forest Plantation Plan", "Tree Species List"],
  };

  return [...common, ...(specific[serviceType] || [])];
}
