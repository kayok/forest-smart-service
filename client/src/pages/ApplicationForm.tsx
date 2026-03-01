import { useI18n } from "@/lib/i18n";
import { useLocation, useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, FileText, Loader2, Upload, X, CheckCircle2, File, Image, Building2, User, AlertCircle, Info, MapPin, Phone, Mail, Hash, Calendar, Briefcase, Shield, Bookmark, CloudOff } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ForestMapOverlay } from "@/components/ForestMapOverlay";
import PDPAConsentDialog from "@/components/PDPAConsentDialog";
import { AddressChainSelect } from "@/components/AddressChainSelect";
import { FormProgressIndicator } from "@/components/FormProgressIndicator";
import { DbdAutoFill } from "@/components/DbdAutoFill";
import { useState, useRef, useCallback, useMemo, useEffect } from "react";
import { toast } from "sonner";
import type { ServiceType } from "../../../shared/services";
import { useFormDraft, useOnlineStatus, usePendingSync } from "@/hooks/useOffline";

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

// ─── Document Requirements by Service Type ───
type DocRequirement = {
  key: string;
  th: string;
  en: string;
  required: boolean;
  juristicOnly?: boolean;
  individualOnly?: boolean;
  govOnly?: boolean;
  /** "doc" = single document file (PDF/DOC), "image" = multiple images (JPG/PNG), "any" = either */
  fileType?: "doc" | "image" | "any";
  /** Max number of files allowed (default: 1 for doc, 10 for image) */
  maxFiles?: number;
  /** Max file size in MB (default: 10) */
  maxSizeMB?: number;
};

function getDocRequirements(serviceType: ServiceType, applicantType: string, proxyName?: string): DocRequirement[] {
  const isJuristic = applicantType === "juristic";
  const isGov = serviceType === "section_13_1";
  const hasProxy = !!(proxyName && proxyName.trim());

  const commonIndividual: DocRequirement[] = [
    { key: "id_card", th: "สำเนาบัตรประจำตัวประชาชน (รับรองสำเนาถูกต้อง)", en: "Certified copy of National ID Card", required: true, individualOnly: true },
    { key: "house_reg", th: "สำเนาทะเบียนบ้าน (รับรองสำเนาถูกต้อง)", en: "Certified copy of House Registration", required: true, individualOnly: true },
  ];

  const commonJuristic: DocRequirement[] = [
    { key: "company_cert", th: "หนังสือรับรองการจดทะเบียนนิติบุคคล (ออกไม่เกิน 6 เดือน)", en: "Company Registration Certificate (issued within 6 months)", required: true, juristicOnly: true },
    { key: "memorandum", th: "สำเนาหนังสือบริคณห์สนธิ/ข้อบังคับ", en: "Memorandum of Association / Articles of Association", required: true, juristicOnly: true },
    { key: "shareholder_list", th: "สำเนาบัญชีรายชื่อผู้ถือหุ้น (บอจ.5) หรือบัญชีรายชื่อหุ้นส่วน", en: "Shareholder List (Bor.Or.Jor.5) or Partner List", required: true, juristicOnly: true },
    { key: "auth_id", th: "สำเนาบัตรประชาชนผู้มีอำนาจลงนาม (รับรองสำเนาถูกต้อง)", en: "Certified copy of Authorized Signatory's ID Card", required: true, juristicOnly: true },
    { key: "auth_house", th: "สำเนาทะเบียนบ้านผู้มีอำนาจลงนาม", en: "House Registration of Authorized Signatory", required: false, juristicOnly: true },
    { key: "power_of_attorney", th: hasProxy ? "หนังสือมอบอำนาจ พร้อมติดอากรแสตมป์ 30 บาท" : "หนังสือมอบอำนาจ (กรณีมอบอำนาจ) พร้อมติดอากรแสตมป์ 30 บาท", en: hasProxy ? "Power of Attorney with 30 THB stamp duty" : "Power of Attorney (if applicable) with 30 THB stamp duty", required: hasProxy, juristicOnly: true },
    { key: "proxy_id", th: hasProxy ? "สำเนาบัตรประชาชนผู้รับมอบอำนาจ" : "สำเนาบัตรประชาชนผู้รับมอบอำนาจ (กรณีมอบอำนาจ)", en: hasProxy ? "Proxy's ID Card copy" : "Proxy's ID Card copy (if applicable)", required: hasProxy, juristicOnly: true },
  ];

  const commonGov: DocRequirement[] = [
    { key: "agency_request", th: "หนังสือขอใช้พื้นที่จากหัวหน้าส่วนราชการ", en: "Official Area Use Request from Agency Head", required: true, govOnly: true },
    { key: "agency_approval", th: "หนังสืออนุมัติโครงการจากหน่วยงานต้นสังกัด", en: "Project Approval from Parent Agency", required: true, govOnly: true },
    { key: "contact_id", th: "สำเนาบัตรประชาชนผู้ประสานงาน", en: "Contact Person's ID Card copy", required: true, govOnly: true },
  ];

  const serviceSpecific: Record<string, DocRequirement[]> = {
    section_4_1_bangkok: [
      { key: "location_map", th: "แผนที่แสดงที่ตั้งพื้นที่ขออนุญาต (มาตราส่วน 1:50,000)", en: "Location Map (scale 1:50,000)", required: true },
      { key: "area_plan", th: "แผนผังแสดงการใช้ประโยชน์พื้นที่โดยละเอียด", en: "Detailed Area Utilization Plan", required: true },
      { key: "land_doc", th: "เอกสารสิทธิ์ที่ดินข้างเคียง (ถ้ามี)", en: "Adjacent Land Title Documents (if any)", required: false },
      { key: "project_plan", th: "แผนงาน/โครงการที่จะดำเนินการ", en: "Project Work Plan", required: true },
      { key: "env_measure", th: "มาตรการป้องกันและแก้ไขผลกระทบสิ่งแวดล้อม", en: "Environmental Protection Measures", required: true },
      { key: "photos", th: "ภาพถ่ายสภาพพื้นที่ปัจจุบัน (ไม่น้อยกว่า 4 ภาพ)", en: "Current Site Photos (at least 4 photos)", required: true, fileType: "image", maxFiles: 10 },
    ],
    section_4_1_regional: [
      { key: "location_map", th: "แผนที่แสดงที่ตั้งพื้นที่ขออนุญาต (มาตราส่วน 1:50,000)", en: "Location Map (scale 1:50,000)", required: true },
      { key: "area_plan", th: "แผนผังแสดงการใช้ประโยชน์พื้นที่โดยละเอียด", en: "Detailed Area Utilization Plan", required: true },
      { key: "governor_cert", th: "หนังสือรับรองจากผู้ว่าราชการจังหวัด", en: "Governor Certification Letter", required: false },
      { key: "project_plan", th: "แผนงาน/โครงการที่จะดำเนินการ", en: "Project Work Plan", required: true },
      { key: "env_measure", th: "มาตรการป้องกันและแก้ไขผลกระทบสิ่งแวดล้อม", en: "Environmental Protection Measures", required: true },
      { key: "photos", th: "ภาพถ่ายสภาพพื้นที่ปัจจุบัน (ไม่น้อยกว่า 4 ภาพ)", en: "Current Site Photos (at least 4 photos)", required: true, fileType: "image", maxFiles: 10 },
      { key: "local_consent", th: "หนังสือยินยอมจากผู้ปกครองท้องที่ (กำนัน/ผู้ใหญ่บ้าน)", en: "Local Authority Consent Letter", required: false },
    ],
    section_13_1: [
      { key: "project_detail", th: "รายละเอียดโครงการที่จะดำเนินการในพื้นที่ป่าสงวน", en: "Project Details for Reserved Forest Area", required: true },
      { key: "location_map", th: "แผนที่แสดงที่ตั้งพื้นที่ (มาตราส่วน 1:50,000)", en: "Location Map (scale 1:50,000)", required: true },
      { key: "area_plan", th: "แผนผังแสดงการใช้ประโยชน์พื้นที่", en: "Area Utilization Plan", required: true },
      { key: "eia_report", th: "รายงานการวิเคราะห์ผลกระทบสิ่งแวดล้อม (EIA/IEE)", en: "Environmental Impact Assessment (EIA/IEE)", required: true },
      { key: "budget_plan", th: "แผนงบประมาณโครงการ", en: "Project Budget Plan", required: true },
      { key: "rehab_plan", th: "แผนการฟื้นฟูพื้นที่หลังสิ้นสุดโครงการ", en: "Post-Project Area Rehabilitation Plan", required: true },
    ],
    section_16: [
      { key: "location_map", th: "แผนที่แสดงที่ตั้งพื้นที่ขออนุญาต (มาตราส่วน 1:50,000)", en: "Location Map (scale 1:50,000)", required: true },
      { key: "area_plan", th: "แผนผังแสดงการใช้ประโยชน์พื้นที่โดยละเอียด", en: "Detailed Area Utilization Plan", required: true },
      { key: "neighbor_consent", th: "หนังสือยินยอมจากเจ้าของที่ดินข้างเคียง", en: "Adjacent Landowner Consent Letter", required: false },
      { key: "project_plan", th: "แผนงาน/โครงการที่จะดำเนินการ", en: "Project Work Plan", required: true },
      { key: "env_measure", th: "มาตรการป้องกันและแก้ไขผลกระทบสิ่งแวดล้อม", en: "Environmental Protection Measures", required: true },
      { key: "photos", th: "ภาพถ่ายสภาพพื้นที่ปัจจุบัน", en: "Current Site Photos", required: true, fileType: "image", maxFiles: 10 },
      { key: "income_proof", th: "หลักฐานแสดงรายได้หรือฐานะทางการเงิน", en: "Income or Financial Status Proof", required: false, individualOnly: true },
    ],
    section_17: [
      { key: "research_proposal", th: "โครงร่างการวิจัย/แผนการศึกษาวิจัยฉบับเต็ม", en: "Full Research Proposal / Study Plan", required: true },
      { key: "institution_cert", th: "หนังสือรับรองจากสถาบัน/หน่วยงานต้นสังกัด", en: "Institution/Agency Certification Letter", required: true },
      { key: "researcher_cv", th: "ประวัติย่อของนักวิจัย/ผู้ศึกษา", en: "Researcher's CV / Brief Profile", required: true },
      { key: "location_map", th: "แผนที่แสดงพื้นที่ศึกษาวิจัย", en: "Research Area Map", required: true },
      { key: "methodology", th: "วิธีการเก็บข้อมูล/ตัวอย่าง (ระบุชนิดพันธุ์ที่ศึกษา)", en: "Data Collection Methodology (specify species studied)", required: true },
      { key: "ethics_approval", th: "หนังสืออนุมัติจริยธรรมการวิจัย (ถ้ามี)", en: "Research Ethics Approval (if applicable)", required: false },
      { key: "funding_proof", th: "หลักฐานแหล่งทุนวิจัย", en: "Research Funding Proof", required: false },
    ],
    section_18: [
      { key: "location_map", th: "แผนที่แสดงที่ตั้งพื้นที่ขออนุญาต (มาตราส่วน 1:50,000)", en: "Location Map (scale 1:50,000)", required: true },
      { key: "area_plan", th: "แผนผังแสดงการใช้ประโยชน์พื้นที่โดยละเอียด", en: "Detailed Area Utilization Plan", required: true },
      { key: "eia_report", th: "รายงานการวิเคราะห์ผลกระทบสิ่งแวดล้อม (EIA/IEE)", en: "Environmental Impact Assessment (EIA/IEE)", required: true },
      { key: "project_plan", th: "แผนงาน/โครงการที่จะดำเนินการ", en: "Project Work Plan", required: true },
      { key: "rehab_plan", th: "แผนการฟื้นฟูสภาพป่าหลังสิ้นสุดการอนุญาต", en: "Forest Rehabilitation Plan", required: true },
      { key: "photos", th: "ภาพถ่ายสภาพพื้นที่ปัจจุบัน", en: "Current Site Photos", required: true, fileType: "image", maxFiles: 10 },
      { key: "financial_proof", th: "หลักฐานความสามารถทางการเงิน", en: "Financial Capability Proof", required: false },
    ],
    section_20: [
      { key: "plantation_plan", th: "แผนการปลูกสร้างสวนป่าโดยละเอียด", en: "Detailed Forest Plantation Plan", required: true },
      { key: "species_list", th: "รายชื่อชนิดไม้ที่จะปลูก พร้อมจำนวนและระยะปลูก", en: "Tree Species List with quantities and spacing", required: true },
      { key: "location_map", th: "แผนที่แสดงที่ตั้งพื้นที่ปลูกสร้างสวนป่า", en: "Plantation Area Location Map", required: true },
      { key: "area_plan", th: "แผนผังแปลงปลูก", en: "Planting Plot Layout", required: true },
      { key: "maintenance_plan", th: "แผนการบำรุงรักษาสวนป่า", en: "Forest Maintenance Plan", required: true },
      { key: "seedling_source", th: "หลักฐานแหล่งที่มาของกล้าไม้", en: "Seedling Source Documentation", required: false },
      { key: "photos", th: "ภาพถ่ายสภาพพื้นที่ปัจจุบัน", en: "Current Site Photos", required: true, fileType: "image", maxFiles: 10 },
    ],
  };

  const base = isGov ? commonGov : (isJuristic ? commonJuristic : commonIndividual);
  const specific = serviceSpecific[serviceType] || [];

  return [...base, ...specific].filter(doc => {
    if (doc.juristicOnly && !isJuristic) return false;
    if (doc.individualOnly && isJuristic) return false;
    if (doc.govOnly && !isGov) return false;
    return true;
  });
}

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
    // Individual address chain select
    addressProvince: "",
    addressDistrict: "",
    addressSubdistrict: "",
    addressPostalCode: "",
    // Juristic fields
    companyName: "",
    juristicType: "" as "" | "company_limited" | "public_limited" | "partnership" | "limited_partnership" | "cooperative" | "foundation" | "association" | "other",
    taxId: "",
    registrationNumber: "",
    registrationDate: "",
    companyAddress: "",
    companyProvince: "",
    companyDistrict: "",
    companySubdistrict: "",
    companyPostalCode: "",
    companyPhone: "",
    companyFax: "",
    companyWebsite: "",
    capitalAmount: "",
    businessType: "",
    authorizedPerson: "",
    authorizedPosition: "",
    authorizedCitizenId: "",
    authorizedPhone: "",
    authorizedEmail: "",
    authorizedAddress: "",
    authorizedAddrProvince: "",
    authorizedAddrDistrict: "",
    authorizedAddrSubdistrict: "",
    authorizedAddrPostalCode: "",
    // ผู้รับมอบอำนาจ (Proxy / Power of Attorney)
    proxyName: "",
    proxyCitizenId: "",
    proxyAddress: "",
    proxyAddrProvince: "",
    proxyAddrDistrict: "",
    proxyAddrSubdistrict: "",
    proxyAddrPostalCode: "",
    proxyPhone: "",
    proxyEmail: "",
    proxyPosition: "",
    // Legacy contact fields (kept for backward compat)
    contactPerson: "",
    contactPosition: "",
    contactPhone: "",
    contactEmail: "",
    contactLineId: "",
    // Location
    province: "",
    district: "",
    subdistrict: "",
    locationPostalCode: "",
    forestArea: "",
    areaSize: "",
    latitude: "",
    longitude: "",
    purpose: "",
    duration: "5",
    // Section 13/1 specific
    agencyName: "",
    agencyType: "",
    agencyAddress: "",
    agencyProvince: "",
    agencyDistrict: "",
    agencySubdistrict: "",
    agencyPostalCode: "",
    agencyPhone: "",
    projectBudget: "",
    // Section 17 specific
    researchTopic: "",
    researchDuration: "",
    researchInstitution: "",
    researcherName: "",
    researchFunding: "",
    // Section 20 specific
    treeSpecies: "",
    plantationArea: "",
    seedlingSource: "",
    maintenancePlan: "",
  });

  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [selectedMapLocation, setSelectedMapLocation] = useState<{ lat: number; lng: number } | null>(null);

  // ─── Form Progress Indicator ───
  const [currentStep, setCurrentStep] = useState(1);
  const sectionRefs = useRef<Record<number, HTMLDivElement | null>>({});

  // Scroll-based step detection
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        // Find the most visible section
        let maxRatio = 0;
        let visibleStep = currentStep;
        entries.forEach((entry) => {
          const step = Number(entry.target.getAttribute("data-step"));
          if (entry.isIntersecting && entry.intersectionRatio > maxRatio) {
            maxRatio = entry.intersectionRatio;
            visibleStep = step;
          }
        });
        if (maxRatio > 0) setCurrentStep(visibleStep);
      },
      { threshold: [0.1, 0.3, 0.5, 0.7], rootMargin: "-80px 0px -40% 0px" }
    );
    Object.entries(sectionRefs.current).forEach(([, el]) => {
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [currentStep]);

  const scrollToStep = (stepId: number) => {
    const el = sectionRefs.current[stepId];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      setCurrentStep(stepId);
    }
  };

  // ─── Keyboard Shortcuts: Ctrl+1-4 to navigate steps ───
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Only handle Ctrl+1 through Ctrl+4
      if (!e.ctrlKey && !e.metaKey) return;
      const stepMap: Record<string, number> = { "1": 1, "2": 2, "3": 3, "4": 4 };
      const step = stepMap[e.key];
      if (step) {
        e.preventDefault();
        scrollToStep(step);
        const stepLabels = ["", isTh ? "ข้อมูลผู้ขอ" : "Applicant", isTh ? "พื้นที่" : "Location", isTh ? "เอกสาร" : "Documents", isTh ? "ยืนยัน" : "Confirm"];
        toast.info(`${isTh ? "ไปยังขั้นตอน" : "Go to step"} ${step}: ${stepLabels[step]}`, { duration: 1500 });
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isTh]);
  // Per-document-type file tracking: key = doc.key, value = array of files
  const [docFiles, setDocFiles] = useState<Record<string, UploadedFile[]>>({});
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const docRequirements = useMemo(
    () => getDocRequirements(serviceType, formData.applicantType, formData.proxyName),
    [serviceType, formData.applicantType, formData.proxyName]
  );

  // ─── Auto-save Draft (localStorage + IndexedDB for offline) ───
  const DRAFT_KEY = `forest_app_draft_${serviceType}`;
  const [draftRestored, setDraftRestored] = useState(false);
  const [showDraftPrompt, setShowDraftPrompt] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const isOnline = useOnlineStatus();
  const { queueSubmission } = usePendingSync();

  // IndexedDB-based draft saving via useFormDraft hook
  const {
    draftId: idbDraftId,
    draft: idbDraft,
    saving: idbSaving,
    lastSaved: idbLastSaved,
    saveFormDraft: idbSaveFormDraft,
    saveNow: idbSaveNow,
    removeDraft: idbRemoveDraft,
  } = useFormDraft(serviceType);

  // Check for existing draft on mount (localStorage + IndexedDB)
  useEffect(() => {
    // Check IndexedDB draft first
    if (idbDraft && idbDraft.formData && Object.keys(idbDraft.formData).length > 0) {
      const age = Date.now() - idbDraft.updatedAt;
      if (age < 7 * 24 * 60 * 60 * 1000) {
        setShowDraftPrompt(true);
        return;
      }
    }
    // Fallback to localStorage
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.formData && parsed.timestamp) {
          const age = Date.now() - parsed.timestamp;
          if (age < 7 * 24 * 60 * 60 * 1000) {
            setShowDraftPrompt(true);
          } else {
            localStorage.removeItem(DRAFT_KEY);
          }
        }
      }
    } catch { /* ignore parse errors */ }
  }, [DRAFT_KEY, idbDraft]);

  const restoreDraft = useCallback(() => {
    // Prefer IndexedDB draft (more reliable offline)
    if (idbDraft && idbDraft.formData && Object.keys(idbDraft.formData).length > 0) {
      setFormData(prev => ({ ...prev, ...idbDraft.formData }));
      setDraftRestored(true);
      toast.success(isTh ? "กู้คืนแบบร่างแล้ว" : "Draft restored");
      setShowDraftPrompt(false);
      return;
    }
    // Fallback to localStorage
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.formData) {
          setFormData(prev => ({ ...prev, ...parsed.formData }));
          setDraftRestored(true);
          toast.success(isTh ? "กู้คืนแบบร่างแล้ว" : "Draft restored");
        }
      }
    } catch { /* ignore */ }
    setShowDraftPrompt(false);
  }, [DRAFT_KEY, isTh, idbDraft]);

  const dismissDraft = useCallback(() => {
    localStorage.removeItem(DRAFT_KEY);
    idbRemoveDraft();
    setShowDraftPrompt(false);
  }, [DRAFT_KEY, idbRemoveDraft]);

  // Auto-save every 30 seconds to both localStorage and IndexedDB
  useEffect(() => {
    const interval = setInterval(() => {
      try {
        const data = {
          formData,
          timestamp: Date.now(),
          serviceType,
        };
        localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
        setLastSaved(new Date());
      } catch { /* localStorage full or unavailable */ }
      // Also save to IndexedDB (works offline)
      idbSaveFormDraft(formData, currentStep);
    }, 30000);
    return () => clearInterval(interval);
  }, [formData, DRAFT_KEY, serviceType, currentStep, idbSaveFormDraft]);

  // Clear draft on successful submission
  const clearDraft = useCallback(() => {
    localStorage.removeItem(DRAFT_KEY);
    idbRemoveDraft();
  }, [DRAFT_KEY, idbRemoveDraft]);

  const createApp = trpc.application.create.useMutation({
    onSuccess: async (result) => {
      // Upload all per-doc files
      const allFiles = Object.entries(docFiles).flatMap(([docKey, files]) =>
        files.filter(f => f.status === "pending" && f.file).map(f => ({ ...f, docKey }))
      );
      if (allFiles.length > 0) {
        for (const uf of allFiles) {
          try {
            setDocFiles(prev => ({
              ...prev,
              [uf.docKey]: prev[uf.docKey]?.map(f => f.fileName === uf.fileName ? { ...f, status: "uploading" as const } : f) || [],
            }));
            const base64 = await fileToBase64(uf.file!);
            const res = await uploadDoc.mutateAsync({
              applicationId: result.id,
              documentType: uf.docKey,
              fileName: uf.fileName,
              fileBase64: base64,
              mimeType: uf.mimeType,
            });
            setDocFiles(prev => ({
              ...prev,
              [uf.docKey]: prev[uf.docKey]?.map(f => f.fileName === uf.fileName ? { ...f, status: "done" as const, fileUrl: res.url } : f) || [],
            }));
          } catch {
            setDocFiles(prev => ({
              ...prev,
              [uf.docKey]: prev[uf.docKey]?.map(f => f.fileName === uf.fileName ? { ...f, status: "error" as const } : f) || [],
            }));
          }
        }
      }
      const hasIncomplete = !hasAllRequiredDocs;
      clearDraft();
      toast.success(isTh
        ? (hasIncomplete ? "บันทึกคำขอแล้ว กรุณาอัปโหลดเอกสารให้ครบถ้วน" : "ยื่นคำขอสำเร็จ")
        : (hasIncomplete ? "Application saved. Please upload all required documents." : "Application submitted successfully"));
      setLocation("/applications");
    },
    onError: (err) => toast.error(err.message),
  });

  const uploadDoc = trpc.document.upload.useMutation();

  // Template save
  const [showSaveTemplate, setShowSaveTemplate] = useState(false);
  const [showPDPAConsent, setShowPDPAConsent] = useState(false);
  const [pdpaConsented, setPdpaConsented] = useState(false);
  const recordConsent = trpc.pdpaConsent.record.useMutation();
  const [templateName, setTemplateName] = useState("");
  const saveTemplateMutation = trpc.template.save.useMutation({
    onSuccess: () => {
      toast.success(isTh ? "บันทึกแบบร่างแล้ว" : "Template saved");
      setShowSaveTemplate(false);
      setTemplateName("");
    },
    onError: (err: any) => toast.error(err.message),
  });

  // Load template from sessionStorage
  useState(() => {
    const savedData = sessionStorage.getItem("template_data");
    const savedType = sessionStorage.getItem("template_serviceType");
    if (savedData && savedType === serviceType) {
      try {
        const parsed = JSON.parse(savedData);
        setFormData(prev => ({ ...prev, ...parsed }));
        toast.success(isTh ? "โหลดข้อมูลจากแบบร่างแล้ว" : "Loaded data from template");
      } catch {}
      sessionStorage.removeItem("template_data");
      sessionStorage.removeItem("template_serviceType");
    }
  });

  const handleSaveTemplate = () => {
    if (!templateName.trim()) {
      toast.warning(isTh ? "กรุณาตั้งชื่อแบบร่าง" : "Please enter a template name");
      return;
    }
    saveTemplateMutation.mutate({
      name: templateName.trim(),
      serviceType,
      formData: formData as any,
      applicantType: formData.applicantType,
      locationProvince: formData.province || undefined,
    });
  };

  // PDPA consent gate: show dialog before actual submission
  const handleSubmitWithConsent = () => {
    if (!pdpaConsented) {
      setShowPDPAConsent(true);
      return;
    }
    handleSubmit();
  };

  const handlePDPAConsent = async () => {
    try {
      await recordConsent.mutateAsync({
        consentType: "all",
        accepted: true,
      });
      setPdpaConsented(true);
      setShowPDPAConsent(false);
      // Proceed with submission after consent
      handleSubmit();
    } catch {
      toast.error(isTh ? "ไม่สามารถบันทึกความยินยอมได้" : "Failed to record consent");
    }
  };

  const handlePDPADecline = () => {
    setShowPDPAConsent(false);
    toast.info(isTh
      ? "ท่านไม่ได้ให้ความยินยอม ไม่สามารถยื่นคำขอออนไลน์ได้"
      : "Consent not given. Cannot submit application online.");
  };

  const handleSubmit = () => {
    const errors: string[] = [];

    if (serviceType === "section_13_1") {
      if (!formData.agencyName.trim()) errors.push(isTh ? "กรุณากรอกชื่อหน่วยงาน" : "Please enter agency name");
      if (!formData.agencyType) errors.push(isTh ? "กรุณาเลือกประเภทหน่วยงาน" : "Please select agency type");
    }

    if (formData.applicantType === "juristic" && serviceType !== "section_13_1") {
      if (!formData.companyName.trim()) errors.push(isTh ? "กรุณากรอกชื่อนิติบุคคล/บริษัท" : "Please enter company name");
      if (!formData.juristicType) errors.push(isTh ? "กรุณาเลือกประเภทนิติบุคคล" : "Please select juristic person type");
      if (!formData.taxId.trim()) errors.push(isTh ? "กรุณากรอกเลขประจำตัวผู้เสียภาษี" : "Please enter tax ID");
      if (formData.taxId && !/^\d{13}$/.test(formData.taxId)) {
        errors.push(isTh ? "เลขประจำตัวผู้เสียภาษีต้องเป็นตัวเลข 13 หลัก" : "Tax ID must be 13 digits");
      }
      if (!formData.authorizedPerson.trim()) errors.push(isTh ? "กรุณากรอกชื่อผู้มีอำนาจลงนาม" : "Please enter authorized signatory");
      if (!formData.companyAddress.trim()) errors.push(isTh ? "กรุณากรอกที่อยู่สำนักงาน" : "Please enter office address");
      if (formData.authorizedCitizenId && !/^\d{13}$/.test(formData.authorizedCitizenId)) {
        errors.push(isTh ? "เลขบัตรประชาชนผู้มีอำนาจต้องเป็นตัวเลข 13 หลัก" : "Authorized person's citizen ID must be 13 digits");
      }
      // Proxy validation: if proxy name is filled, citizen ID and address are required
      if (formData.proxyName.trim()) {
        if (!formData.proxyCitizenId.trim()) {
          errors.push(isTh ? "กรุณากรอกเลขบัตรประชาชนผู้รับมอบอำนาจ" : "Please enter proxy's citizen ID");
        } else if (!/^\d{13}$/.test(formData.proxyCitizenId)) {
          errors.push(isTh ? "เลขบัตรประชาชนผู้รับมอบอำนาจต้องเป็นตัวเลข 13 หลัก" : "Proxy's citizen ID must be 13 digits");
        }
        if (!formData.proxyAddress.trim()) {
          errors.push(isTh ? "กรุณากรอกที่อยู่ผู้รับมอบอำนาจ" : "Please enter proxy's address");
        }
        // Check proxy ID card document is uploaded
        if (!(docFiles["proxy_id"]?.length > 0)) {
          errors.push(isTh ? "กรุณาแนบสำเนาบัตรประชาชนผู้รับมอบอำนาจ" : "Please upload proxy's ID card copy");
        }
        // Check power of attorney document is uploaded
        if (!(docFiles["power_of_attorney"]?.length > 0)) {
          errors.push(isTh ? "กรุณาแนบหนังสือมอบอำนาจ" : "Please upload Power of Attorney document");
        }
      }
    } else if (serviceType !== "section_13_1") {
      if (!formData.fullName.trim()) errors.push(isTh ? "กรุณากรอกชื่อ-นามสกุล" : "Please enter your full name");
      if (formData.citizenId && !/^\d{13}$/.test(formData.citizenId)) {
        errors.push(isTh ? "เลขบัตรประชาชนต้องเป็นตัวเลข 13 หลัก" : "Citizen ID must be 13 digits");
      }
    }

    if (serviceType === "section_13_1" && !formData.fullName.trim()) {
      errors.push(isTh ? "กรุณากรอกชื่อผู้ประสานงาน" : "Please enter contact person name");
    }

    const phone = formData.applicantType === "juristic" ? (formData.proxyPhone || formData.contactPhone) : formData.phone;
    if (phone && !/^0\d{8,9}$/.test(phone.replace(/[-\s]/g, ""))) {
      errors.push(isTh ? "เบอร์โทรศัพท์ไม่ถูกต้อง (เช่น 0812345678)" : "Invalid phone number (e.g. 0812345678)");
    }

    const email = formData.applicantType === "juristic" ? (formData.proxyEmail || formData.contactEmail) : formData.email;
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push(isTh ? "รูปแบบอีเมลไม่ถูกต้อง" : "Invalid email format");
    }

    if (!formData.province.trim()) errors.push(isTh ? "กรุณาเลือกจังหวัดพื้นที่ขออนุญาต" : "Please select location province");
    if (!formData.purpose.trim()) errors.push(isTh ? "กรุณากรอกวัตถุประสงค์" : "Please enter purpose");

    if (formData.areaSize && (parseFloat(formData.areaSize) <= 0 || parseFloat(formData.areaSize) > 100000)) {
      errors.push(isTh ? "พื้นที่ต้องอยู่ระหว่าง 0.01 - 100,000 ไร่" : "Area must be between 0.01 - 100,000 Rai");
    }

    if (formData.duration && (parseInt(formData.duration) < 1 || parseInt(formData.duration) > 30)) {
      errors.push(isTh ? "ระยะเวลาต้องอยู่ระหว่าง 1-30 ปี" : "Duration must be between 1-30 years");
    }

    if (serviceType === "section_17") {
      if (!formData.researchTopic.trim()) errors.push(isTh ? "กรุณากรอกหัวข้อวิจัย" : "Please enter research topic");
    }

    if (serviceType === "section_20") {
      if (!formData.treeSpecies.trim()) errors.push(isTh ? "กรุณากรอกชนิดไม้ที่ปลูก" : "Please enter tree species");
    }

    if (errors.length > 0) {
      errors.forEach(e => toast.error(e));
      return;
    }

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
      hasAllDocuments: hasAllRequiredDocs ? true : false,
    });
  };

  // Check if all required docs have at least one file uploaded
  const hasAllRequiredDocs = useMemo(() => {
    const requiredDocs = docRequirements.filter(d => d.required);
    return requiredDocs.every(d => (docFiles[d.key]?.length || 0) > 0);
  }, [docRequirements, docFiles]);

  const update = (key: string, value: string) => setFormData(prev => ({ ...prev, [key]: value }));

  const handleDocFileSelect = useCallback((docKey: string, doc: DocRequirement, files: FileList | null) => {
    if (!files) return;
    const isImageType = doc.fileType === "image";
    const maxFiles = doc.maxFiles || (isImageType ? 10 : 1);
    const maxSizeMB = doc.maxSizeMB || 10;
    const maxSize = maxSizeMB * 1024 * 1024;

    const docAllowed = isImageType
      ? ["image/jpeg", "image/png", "image/webp"]
      : ["application/pdf", "image/jpeg", "image/png", "image/webp", "application/msword",
         "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];

    const currentCount = docFiles[docKey]?.length || 0;

    Array.from(files).forEach((file, idx) => {
      if (currentCount + idx >= maxFiles) {
        toast.error(isTh
          ? `อัปโหลดได้สูงสุด ${maxFiles} ไฟล์สำหรับรายการนี้`
          : `Maximum ${maxFiles} file(s) allowed for this item`);
        return;
      }
      if (file.size > maxSize) {
        toast.error(isTh ? `ไฟล์ ${file.name} มีขนาดเกิน ${maxSizeMB}MB` : `File ${file.name} exceeds ${maxSizeMB}MB limit`);
        return;
      }
      if (!docAllowed.includes(file.type)) {
        toast.error(isTh
          ? `ไม่รองรับไฟล์ประเภท ${file.type || file.name.split('.').pop()} สำหรับรายการนี้`
          : `Unsupported file type: ${file.type || file.name.split('.').pop()} for this item`);
        return;
      }
      setDocFiles(prev => {
        const existing = prev[docKey] || [];
        // For single-file doc types, replace the existing file
        if (!isImageType && existing.length > 0) {
          return { ...prev, [docKey]: [{ fileName: file.name, documentType: docKey, fileSize: file.size, mimeType: file.type, status: "pending", file }] };
        }
        return { ...prev, [docKey]: [...existing, { fileName: file.name, documentType: docKey, fileSize: file.size, mimeType: file.type, status: "pending", file }] };
      });
    });
  }, [isTh, docFiles]);

  const removeDocFile = (docKey: string, fileIndex: number) => {
    setDocFiles(prev => ({
      ...prev,
      [docKey]: (prev[docKey] || []).filter((_, i) => i !== fileIndex),
    }));
  };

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

  const createThumbnailUrl = (file?: File) => {
    if (!file) return null;
    if (file.type.startsWith("image/")) return URL.createObjectURL(file);
    return null;
  };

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

      {/* Form Progress Indicator */}
      <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm py-3 -mx-4 px-4 border-b border-gray-100 mb-4">
        <FormProgressIndicator
          currentStep={currentStep}
          language={language}
          onStepClick={scrollToStep}
        />
        <p className="text-[10px] text-muted-foreground text-center mt-1 hidden sm:block">
          {isTh ? "กด Ctrl+1-4 เพื่อข้ามไปยังขั้นตอนต่างๆ" : "Press Ctrl+1-4 to jump to steps"}
        </p>
      </div>

      {/* Draft restore prompt */}
      {showDraftPrompt && (
        <div className="mb-4 flex items-center gap-3 p-3 rounded-lg bg-blue-50 border border-blue-200">
          <Info className="h-5 w-5 text-blue-600 shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium text-blue-800">
              {isTh ? "พบแบบร่างที่บันทึกไว้ก่อนหน้า" : "A saved draft was found"}
            </p>
            <p className="text-xs text-blue-600 mt-0.5">
              {isTh ? "ต้องการกู้คืนข้อมูลที่กรอกไว้ก่อนหน้าหรือไม่?" : "Would you like to restore your previously entered data?"}
            </p>
          </div>
          <Button size="sm" variant="default" className="bg-blue-600 hover:bg-blue-700 text-white" onClick={restoreDraft}>
            {isTh ? "กู้คืน" : "Restore"}
          </Button>
          <Button size="sm" variant="outline" onClick={dismissDraft}>
            {isTh ? "ไม่ใช้" : "Dismiss"}
          </Button>
        </div>
      )}

      {/* Auto-save indicator with offline status */}
      <div className="mb-2 flex items-center justify-between">
        {!isOnline && (
          <span className="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full flex items-center gap-1">
            <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse" />
            {isTh ? "ออฟไลน์ — ข้อมูลจะบันทึกลงเครื่อง" : "Offline — data saved locally"}
          </span>
        )}
        <div className="flex-1" />
        {(lastSaved || idbSaving) && (
          <span className="text-xs text-gray-400">
            {idbSaving
              ? (isTh ? "กำลังบันทึก..." : "Saving...")
              : lastSaved
              ? (isTh ? `บันทึกร่างอัตโนมัติเมื่อ ${lastSaved.toLocaleTimeString("th-TH")}` : `Auto-saved at ${lastSaved.toLocaleTimeString()}`)
              : null}
          </span>
        )}
      </div>

      <div className="space-y-6">
        {/* ─── Applicant Info ─── */}
        <div ref={el => { sectionRefs.current[1] = el; }} data-step="1">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <User className="h-4 w-4 text-green-600" />
              {t("form.applicantInfo")}
            </CardTitle>
            <CardDescription>
              {isTh ? "กรอกข้อมูลผู้ยื่นคำขอให้ครบถ้วน" : "Fill in applicant information completely"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {serviceType === "section_13_1" ? (
              /* Section 13/1: Government Agency Form */
              <div className="space-y-4">
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                  <p className="text-xs text-amber-700 flex items-center gap-1.5">
                    <Info className="h-3.5 w-3.5 shrink-0" />
                    {isTh
                      ? "มาตรา 13/1 สำหรับส่วนราชการหรือหน่วยงานของรัฐเท่านั้น"
                      : "Section 13/1 is for government agencies only"}
                  </p>
                </div>
                <div>
                  <Label>{isTh ? "ชื่อหน่วยงาน" : "Agency Name"} <span className="text-red-500">*</span></Label>
                  <Input value={formData.agencyName} onChange={e => update("agencyName", e.target.value)}
                    placeholder={isTh ? "เช่น กรมทางหลวง, การไฟฟ้าส่วนภูมิภาค" : "e.g. Department of Highways"} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>{isTh ? "ประเภทหน่วยงาน" : "Agency Type"} <span className="text-red-500">*</span></Label>
                    <Select value={formData.agencyType} onValueChange={v => update("agencyType", v)}>
                      <SelectTrigger><SelectValue placeholder={isTh ? "เลือกประเภท" : "Select type"} /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ministry">{isTh ? "กระทรวง" : "Ministry"}</SelectItem>
                        <SelectItem value="department">{isTh ? "กรม" : "Department"}</SelectItem>
                        <SelectItem value="state_enterprise">{isTh ? "รัฐวิสาหกิจ" : "State Enterprise"}</SelectItem>
                        <SelectItem value="local_gov">{isTh ? "องค์กรปกครองส่วนท้องถิ่น" : "Local Government"}</SelectItem>
                        <SelectItem value="public_org">{isTh ? "องค์การมหาชน" : "Public Organization"}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>{isTh ? "งบประมาณโครงการ (บาท)" : "Project Budget (THB)"}</Label>
                    <Input value={formData.projectBudget} onChange={e => update("projectBudget", e.target.value.replace(/[^\d.]/g, ""))}
                      placeholder={isTh ? "เช่น 5000000" : "e.g. 5000000"} />
                  </div>
                </div>
                <div className="border-t pt-4">
                  <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-green-600" />
                    {isTh ? "ที่อยู่หน่วยงาน" : "Agency Address"}
                  </h4>
                  <div className="space-y-4">
                    <div>
                      <Label>{isTh ? "เลขที่ อาคาร ถนน ซอย" : "Address Line"}</Label>
                      <Textarea value={formData.agencyAddress} onChange={e => update("agencyAddress", e.target.value)} rows={2}
                        placeholder={isTh ? "เลขที่ อาคาร ชั้น ถนน ซอย" : "Building no., floor, road, soi"} />
                    </div>
                    <AddressChainSelect
                      onProvinceChange={(_code, name) => update("agencyProvince", name)}
                      onDistrictChange={(_code, name) => update("agencyDistrict", name)}
                      onSubdistrictChange={(_code, name) => update("agencySubdistrict", name)}
                      onPostalCodeChange={(val) => update("agencyPostalCode", val)}
                      compact
                    />
                  </div>
                </div>
                <div className="border-t pt-4">
                  <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                    {isTh ? "ผู้ประสานงาน" : "Contact Person"}
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>{isTh ? "ชื่อ-นามสกุล" : "Full Name"} <span className="text-red-500">*</span></Label>
                      <Input value={formData.fullName} onChange={e => update("fullName", e.target.value)}
                        placeholder={isTh ? "ชื่อ-นามสกุล" : "Full name"} />
                    </div>
                    <div>
                      <Label>{t("form.phone")}</Label>
                      <Input value={formData.phone} onChange={e => update("phone", e.target.value.replace(/[^\d-]/g, ""))}
                        maxLength={12} placeholder="08X-XXX-XXXX" />
                    </div>
                    <div>
                      <Label>{t("form.email")}</Label>
                      <Input type="email" value={formData.email} onChange={e => update("email", e.target.value)}
                        placeholder="example@gov.go.th" />
                    </div>
                    <div>
                      <Label>{isTh ? "โทรศัพท์หน่วยงาน" : "Agency Phone"}</Label>
                      <Input value={formData.agencyPhone} onChange={e => update("agencyPhone", e.target.value.replace(/[^\d-]/g, ""))}
                        placeholder="02-XXX-XXXX" />
                    </div>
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
                  <div className="space-y-4 pt-2">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                    </div>

                    {/* Individual Address - Chain Select */}
                    <div className="border-t pt-4">
                      <div className="mb-3">
                        <Label>{t("form.address")}</Label>
                        <Textarea value={formData.address} onChange={e => update("address", e.target.value)} rows={2}
                          placeholder={isTh ? "เลขที่ หมู่ ซอย ถนน (ตามบัตรประชาชน)" : "House no., Moo, Soi, Road (as per ID card)"} />
                      </div>
                      <AddressChainSelect
                        sectionLabel={isTh ? "ที่อยู่ตามทะเบียนบ้าน" : "Registered Address"}
                        onProvinceChange={(_code, name) => update("addressProvince", name)}
                        onDistrictChange={(_code, name) => update("addressDistrict", name)}
                        onSubdistrictChange={(_code, name) => update("addressSubdistrict", name)}
                        onPostalCodeChange={(val) => update("addressPostalCode", val)}
                        compact
                      />
                    </div>
                  </div>
                ) : (
                  /* ─── Juristic Person Form (Enhanced) ─── */
                  <div className="space-y-5 pt-2">
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                      <p className="text-xs text-blue-700 flex items-center gap-1.5">
                        <Building2 className="h-3.5 w-3.5 shrink-0" />
                        {isTh
                          ? "กรุณากรอกข้อมูลนิติบุคคลให้ครบถ้วนตามหนังสือรับรองการจดทะเบียน"
                          : "Please fill in juristic person information as per the registration certificate"}
                      </p>
                    </div>

                    {/* ── DBD Auto-fill Lookup ── */}
                    <DbdAutoFill
                      companyName={formData.companyName}
                      taxId={formData.taxId}
                      onAutoFill={(data) => {
                        setFormData(prev => ({
                          ...prev,
                          companyName: data.companyName || prev.companyName,
                          juristicType: (data.juristicType || prev.juristicType) as any,
                          taxId: data.taxId || prev.taxId,
                          registrationNumber: data.registrationNumber || prev.registrationNumber,
                          registrationDate: data.registrationDate || prev.registrationDate,
                          capitalAmount: data.capitalAmount || prev.capitalAmount,
                          businessType: data.businessType || prev.businessType,
                          companyAddress: data.companyAddress || prev.companyAddress,
                          companyProvince: data.companyProvince || prev.companyProvince,
                          companyDistrict: data.companyDistrict || prev.companyDistrict,
                          companySubdistrict: data.companySubdistrict || prev.companySubdistrict,
                          companyPostalCode: data.companyPostalCode || prev.companyPostalCode,
                          companyPhone: data.companyPhone || prev.companyPhone,
                          authorizedPerson: data.authorizedPerson || prev.authorizedPerson,
                          authorizedPosition: data.authorizedPosition || prev.authorizedPosition,
                        }));
                      }}
                    />

                    {/* ── Section 1: Company Basic Info ── */}
                    <div>
                      <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-1.5">
                        <Briefcase className="h-3.5 w-3.5 text-blue-600" />
                        {isTh ? "ข้อมูลนิติบุคคล" : "Company Information"}
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="md:col-span-2">
                          <Label>{t("form.companyName")} <span className="text-red-500">*</span></Label>
                          <Input value={formData.companyName} onChange={e => update("companyName", e.target.value)}
                            placeholder={isTh ? "เช่น บริษัท ป่าไม้ทอง จำกัด" : "e.g. Forest Gold Co., Ltd."} />
                        </div>
                        <div>
                          <Label>{t("form.juristicType")} <span className="text-red-500">*</span></Label>
                          <Select value={formData.juristicType} onValueChange={v => update("juristicType", v)}>
                            <SelectTrigger><SelectValue placeholder={isTh ? "เลือกประเภท" : "Select type"} /></SelectTrigger>
                            <SelectContent>
                              {juristicTypes.map(jt => (
                                <SelectItem key={jt.value} value={jt.value}>{isTh ? jt.th : jt.en}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label className="flex items-center gap-1">
                            <Hash className="h-3 w-3 text-muted-foreground" />
                            {t("form.taxId")} <span className="text-red-500">*</span>
                          </Label>
                          <Input value={formData.taxId} onChange={e => update("taxId", e.target.value.replace(/\D/g, ""))}
                            maxLength={13} placeholder={isTh ? "เลข 13 หลัก" : "13 digits"} />
                          {formData.taxId && formData.taxId.length > 0 && formData.taxId.length !== 13 && (
                            <p className="text-xs text-amber-600 mt-1 flex items-center gap-1">
                              <AlertCircle className="h-3 w-3" /> {isTh ? `กรอกแล้ว ${formData.taxId.length}/13 หลัก` : `${formData.taxId.length}/13 digits entered`}
                            </p>
                          )}
                        </div>
                        <div>
                          <Label>{t("form.registrationNumber")}</Label>
                          <Input value={formData.registrationNumber} onChange={e => update("registrationNumber", e.target.value)}
                            placeholder={isTh ? "เลขทะเบียนนิติบุคคล" : "Registration number"} />
                        </div>
                        <div>
                          <Label className="flex items-center gap-1">
                            <Calendar className="h-3 w-3 text-muted-foreground" />
                            {t("form.registrationDate")}
                          </Label>
                          <Input type="date" value={formData.registrationDate} onChange={e => update("registrationDate", e.target.value)} />
                        </div>
                        <div>
                          <Label>{isTh ? "ทุนจดทะเบียน (บาท)" : "Registered Capital (THB)"}</Label>
                          <Input value={formData.capitalAmount} onChange={e => update("capitalAmount", e.target.value.replace(/[^\d.]/g, ""))}
                            placeholder={isTh ? "เช่น 1000000" : "e.g. 1000000"} />
                        </div>
                        <div>
                          <Label>{isTh ? "ประเภทธุรกิจ" : "Business Type"}</Label>
                          <Input value={formData.businessType} onChange={e => update("businessType", e.target.value)}
                            placeholder={isTh ? "เช่น ก่อสร้าง, เกษตรกรรม" : "e.g. Construction, Agriculture"} />
                        </div>
                      </div>
                    </div>

                    {/* ── Section 2: Company Address with Chain Select ── */}
                    <div className="border-t pt-4">
                      <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-green-600" />
                        {isTh ? "ที่อยู่สำนักงานใหญ่" : "Head Office Address"}
                      </h4>
                      <div className="space-y-4">
                        <div>
                          <Label>{t("form.companyAddress")} <span className="text-red-500">*</span></Label>
                          <Textarea value={formData.companyAddress} onChange={e => update("companyAddress", e.target.value)} rows={2}
                            placeholder={isTh ? "เลขที่ อาคาร ชั้น ถนน ซอย" : "Building no., floor, road, soi"} />
                        </div>
                        <AddressChainSelect
                          onProvinceChange={(_code, name) => update("companyProvince", name)}
                          onDistrictChange={(_code, name) => update("companyDistrict", name)}
                          onSubdistrictChange={(_code, name) => update("companySubdistrict", name)}
                          onPostalCodeChange={(val) => update("companyPostalCode", val)}
                          compact
                        />
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <Label>{isTh ? "โทรศัพท์สำนักงาน" : "Office Phone"}</Label>
                            <Input value={formData.companyPhone} onChange={e => update("companyPhone", e.target.value.replace(/[^\d-]/g, ""))}
                              placeholder="02-XXX-XXXX" />
                          </div>
                          <div>
                            <Label>{isTh ? "โทรสาร (Fax)" : "Fax"}</Label>
                            <Input value={formData.companyFax} onChange={e => update("companyFax", e.target.value.replace(/[^\d-]/g, ""))}
                              placeholder="02-XXX-XXXX" />
                          </div>
                          <div>
                            <Label>{isTh ? "เว็บไซต์" : "Website"}</Label>
                            <Input value={formData.companyWebsite} onChange={e => update("companyWebsite", e.target.value)}
                              placeholder="www.example.com" />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* ── Section 3: Authorized Person ── */}
                    <div className="border-t pt-4">
                      <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-1.5">
                        <Shield className="h-3.5 w-3.5 text-purple-600" />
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
                          <Label className="flex items-center gap-1">
                            <Hash className="h-3 w-3 text-muted-foreground" />
                            {isTh ? "เลขบัตรประชาชน (ผู้มีอำนาจ)" : "Citizen ID (Authorized Person)"}
                          </Label>
                          <Input value={formData.authorizedCitizenId} onChange={e => update("authorizedCitizenId", e.target.value.replace(/\D/g, ""))}
                            maxLength={13} placeholder="X-XXXX-XXXXX-XX-X" />
                        </div>
                        <div>
                          <Label className="flex items-center gap-1">
                            <Phone className="h-3 w-3 text-muted-foreground" />
                            {isTh ? "โทรศัพท์ (ผู้มีอำนาจ)" : "Phone (Authorized Person)"}
                          </Label>
                          <Input value={formData.authorizedPhone} onChange={e => update("authorizedPhone", e.target.value.replace(/[^\d-]/g, ""))}
                            maxLength={12} placeholder="08X-XXX-XXXX" />
                        </div>
                        <div className="md:col-span-2">
                          <Label className="flex items-center gap-1">
                            <Mail className="h-3 w-3 text-muted-foreground" />
                            {isTh ? "อีเมล (ผู้มีอำนาจ)" : "Email (Authorized Person)"}
                          </Label>
                          <Input type="email" value={formData.authorizedEmail} onChange={e => update("authorizedEmail", e.target.value)}
                            placeholder="authorized@company.com" />
                        </div>
                        <div className="md:col-span-2">
                          <Label className="flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-muted-foreground" />
                            {isTh ? "ที่อยู่ (ผู้มีอำนาจลงนาม)" : "Address (Authorized Signatory)"}
                          </Label>
                          <Input value={formData.authorizedAddress} onChange={e => update("authorizedAddress", e.target.value)}
                            placeholder={isTh ? "เลขที่ หมู่ ซอย ถนน" : "House no., Moo, Soi, Road"} />
                        </div>
                      </div>
                      <div className="mt-2">
                        <AddressChainSelect
                          sectionLabel={isTh ? "ที่อยู่ผู้มีอำนาจลงนาม" : "Authorized Signer Address"}
                          onProvinceChange={(_code, name) => update("authorizedAddrProvince", name)}
                          onDistrictChange={(_code, name) => update("authorizedAddrDistrict", name)}
                          onSubdistrictChange={(_code, name) => update("authorizedAddrSubdistrict", name)}
                          onPostalCodeChange={(val) => update("authorizedAddrPostalCode", val)}
                          compact
                        />
                      </div>
                    </div>

                    {/* ── Section 4: ผู้รับมอบอำนาจ (Proxy / Power of Attorney) ── */}
                    <div className="border-t pt-4">
                      <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-1.5">
                        <Shield className="h-3.5 w-3.5 text-teal-600" />
                        {isTh ? "ผู้รับมอบอำนาจ (ถ้ามี)" : "Proxy / Power of Attorney (if applicable)"}
                      </h4>
                      <p className="text-xs text-muted-foreground mb-3">
                        {isTh
                          ? "กรอกเฉพาะกรณีมอบอำนาจให้บุคคลอื่นดำเนินการแทน หากกรอกข้อมูลผู้รับมอบอำนาจ ต้องแนบสำเนาบัตรประชาชนผู้รับมอบอำนาจด้วย"
                          : "Fill in only if someone else is authorized to act on behalf. If proxy info is provided, a copy of proxy's ID card is required."}
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label>{isTh ? "ชื่อ-นามสกุล ผู้รับมอบอำนาจ" : "Proxy Full Name"}</Label>
                          <Input value={formData.proxyName} onChange={e => update("proxyName", e.target.value)}
                            placeholder={isTh ? "ชื่อ-นามสกุล" : "Full name"} />
                        </div>
                        <div>
                          <Label>{isTh ? "ตำแหน่ง" : "Position"}</Label>
                          <Input value={formData.proxyPosition} onChange={e => update("proxyPosition", e.target.value)}
                            placeholder={isTh ? "เช่น ผู้จัดการโครงการ" : "e.g. Project Manager"} />
                        </div>
                        <div>
                          <Label className="flex items-center gap-1">
                            <Hash className="h-3 w-3 text-muted-foreground" />
                            {isTh ? "เลขบัตรประชาชน (ผู้รับมอบอำนาจ)" : "Citizen ID (Proxy)"}
                            {formData.proxyName.trim() && <span className="text-red-500">*</span>}
                          </Label>
                          <Input value={formData.proxyCitizenId} onChange={e => update("proxyCitizenId", e.target.value.replace(/\D/g, ""))}
                            maxLength={13} placeholder="X-XXXX-XXXXX-XX-X" />
                        </div>
                        <div>
                          <Label className="flex items-center gap-1">
                            <Phone className="h-3 w-3 text-muted-foreground" />
                            {isTh ? "โทรศัพท์ (ผู้รับมอบอำนาจ)" : "Phone (Proxy)"}
                          </Label>
                          <Input value={formData.proxyPhone} onChange={e => update("proxyPhone", e.target.value.replace(/[^\d-]/g, ""))}
                            maxLength={12} placeholder="08X-XXX-XXXX" />
                        </div>
                        <div>
                          <Label className="flex items-center gap-1">
                            <Mail className="h-3 w-3 text-muted-foreground" />
                            {isTh ? "อีเมล (ผู้รับมอบอำนาจ)" : "Email (Proxy)"}
                          </Label>
                          <Input type="email" value={formData.proxyEmail} onChange={e => update("proxyEmail", e.target.value)}
                            placeholder="proxy@company.com" />
                        </div>
                        <div>
                          <Label>{isTh ? "Line ID" : "Line ID"}</Label>
                          <Input value={formData.contactLineId} onChange={e => update("contactLineId", e.target.value)}
                            placeholder="@lineid" />
                        </div>
                        <div className="md:col-span-2">
                          <Label className="flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-muted-foreground" />
                            {isTh ? "ที่อยู่ (ผู้รับมอบอำนาจ)" : "Address (Proxy)"}
                            {formData.proxyName.trim() && <span className="text-red-500">*</span>}
                          </Label>
                          <Input value={formData.proxyAddress} onChange={e => update("proxyAddress", e.target.value)}
                            placeholder={isTh ? "เลขที่ หมู่ ซอย ถนน" : "House no., Moo, Soi, Road"} />
                        </div>
                      </div>
                      <div className="mt-2">
                        <AddressChainSelect
                          sectionLabel={isTh ? "ที่อยู่ผู้รับมอบอำนาจ" : "Proxy Address"}
                          onProvinceChange={(_code, name) => update("proxyAddrProvince", name)}
                          onDistrictChange={(_code, name) => update("proxyAddrDistrict", name)}
                          onSubdistrictChange={(_code, name) => update("proxyAddrSubdistrict", name)}
                          onPostalCodeChange={(val) => update("proxyAddrPostalCode", val)}
                          compact
                        />
                      </div>
                      {/* Warning: proxy ID card upload required */}
                      {formData.proxyName.trim() && (
                        <div className="mt-3 flex items-start gap-2 p-2.5 rounded-lg bg-amber-50 border border-amber-200">
                          <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                          <p className="text-xs text-amber-700">
                            {isTh
                              ? "เมื่อกรอกข้อมูลผู้รับมอบอำนาจ ต้องแนบเอกสาร 2 รายการในส่วนเอกสารด้านล่าง: (1) สำเนาบัตรประชาชนผู้รับมอบอำนาจ (2) หนังสือมอบอำนาจ"
                              : "When proxy information is provided, you must upload 2 documents below: (1) Proxy's ID Card copy (2) Power of Attorney"}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>

        </div>
        {/* ─── Location Info with Chain Select ─── */}
        <div ref={el => { sectionRefs.current[2] = el; }} data-step="2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <MapPin className="h-4 w-4 text-green-600" />
              {t("form.locationInfo")}
            </CardTitle>
            <CardDescription>
              {isTh ? "ระบุพื้นที่ที่ต้องการขออนุญาต" : "Specify the area you want to apply for"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <AddressChainSelect
              sectionLabel={isTh ? "พื้นที่ขออนุญาต" : "Permit Location"}
              onProvinceChange={(_code, name) => update("province", name)}
              onDistrictChange={(_code, name) => update("district", name)}
              onSubdistrictChange={(_code, name) => update("subdistrict", name)}
              onPostalCodeChange={(val) => update("locationPostalCode", val)}
              required
              compact
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>{t("form.forestArea")}</Label>
                <Input value={formData.forestArea} onChange={e => update("forestArea", e.target.value)}
                  placeholder={isTh ? "ชื่อป่าสงวนแห่งชาติ" : "National Forest Reserve name"} />
              </div>
              <div>
                <Label>{t("form.areaSize")}</Label>
                <Input
                  type="text"
                  inputMode="decimal"
                  value={formData.areaSize}
                  onChange={e => {
                    const val = e.target.value.replace(/[^0-9.]/g, "");
                    // Allow only one decimal point
                    const parts = val.split(".");
                    const sanitized = parts.length > 2 ? parts[0] + "." + parts.slice(1).join("") : val;
                    update("areaSize", sanitized);
                  }}
                  placeholder={isTh ? "กรอกจำนวนพื้นที่ (ไร่) เช่น 10.5" : "Enter area size (Rai) e.g. 10.5"}
                />
                <p className="text-[11px] text-muted-foreground mt-1">
                  {isTh ? "กรอกเฉพาะตัวเลข (0.01 - 100,000 ไร่)" : "Numbers only (0.01 - 100,000 Rai)"}
                </p>
              </div>
            </div>

            {/* Lat/Long manual input + map picker */}
            <Card className="border-green-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-green-600" />
                  {isTh ? "พิกัด (Latitude / Longitude)" : "Coordinates (Latitude / Longitude)"}
                </CardTitle>
                <p className="text-xs text-muted-foreground">
                  {isTh
                    ? "กรอกพิกัดเอง หรือคลิกเลือกตำแหน่งจากแผนที่ด้านล่าง"
                    : "Enter coordinates manually or click on the map below to select a location"}
                </p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <Label className="flex items-center gap-1">
                      {isTh ? "ละติจูด (Latitude)" : "Latitude"}
                    </Label>
                    <Input
                      type="text"
                      inputMode="decimal"
                      value={formData.latitude}
                      onChange={e => {
                        const val = e.target.value.replace(/[^0-9.\-]/g, "");
                        update("latitude", val);
                        // Sync to map if both lat/lng are valid
                        const lat = parseFloat(val);
                        const lng = parseFloat(formData.longitude);
                        if (!isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
                          setSelectedMapLocation({ lat, lng });
                        }
                      }}
                      placeholder={isTh ? "เช่น 13.756331" : "e.g. 13.756331"}
                    />
                  </div>
                  <div>
                    <Label className="flex items-center gap-1">
                      {isTh ? "ลองจิจูด (Longitude)" : "Longitude"}
                    </Label>
                    <Input
                      type="text"
                      inputMode="decimal"
                      value={formData.longitude}
                      onChange={e => {
                        const val = e.target.value.replace(/[^0-9.\-]/g, "");
                        update("longitude", val);
                        const lat = parseFloat(formData.latitude);
                        const lng = parseFloat(val);
                        if (!isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
                          setSelectedMapLocation({ lat, lng });
                        }
                      }}
                      placeholder={isTh ? "เช่น 100.501765" : "e.g. 100.501765"}
                    />
                  </div>
                </div>
                {selectedMapLocation && (
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-green-50 border border-green-200 mb-4">
                    <MapPin className="h-4 w-4 text-green-600 shrink-0" />
                    <p className="text-xs text-green-700">
                      {isTh ? "ตำแหน่งที่เลือก: " : "Selected: "}
                      {selectedMapLocation.lat.toFixed(6)}, {selectedMapLocation.lng.toFixed(6)}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            <ForestMapOverlay
              province={formData.province}
              selectedLocation={selectedMapLocation}
              onLocationSelect={(lat, lng) => {
                setSelectedMapLocation({ lat, lng });
                update("latitude", lat.toFixed(6));
                update("longitude", lng.toFixed(6));
              }}
              compact
            />

            {/* Section 17: Research */}
            {serviceType === "section_17" && (
              <div className="space-y-4 pt-4 border-t">
                <h4 className="font-medium text-sm">{isTh ? "ข้อมูลการวิจัย" : "Research Information"}</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <Label>{isTh ? "หัวข้อวิจัย" : "Research Topic"} <span className="text-red-500">*</span></Label>
                    <Input value={formData.researchTopic} onChange={e => update("researchTopic", e.target.value)} />
                  </div>
                  <div>
                    <Label>{isTh ? "สถาบัน/หน่วยงานวิจัย" : "Research Institution"}</Label>
                    <Input value={formData.researchInstitution} onChange={e => update("researchInstitution", e.target.value)}
                      placeholder={isTh ? "เช่น มหาวิทยาลัยเกษตรศาสตร์" : "e.g. Kasetsart University"} />
                  </div>
                  <div>
                    <Label>{isTh ? "ชื่อหัวหน้าโครงการวิจัย" : "Lead Researcher"}</Label>
                    <Input value={formData.researcherName} onChange={e => update("researcherName", e.target.value)} />
                  </div>
                  <div>
                    <Label>{isTh ? "ระยะเวลาวิจัย (เดือน)" : "Research Duration (months)"}</Label>
                    <Input type="number" value={formData.researchDuration} onChange={e => update("researchDuration", e.target.value)} />
                  </div>
                  <div>
                    <Label>{isTh ? "แหล่งทุนวิจัย" : "Research Funding Source"}</Label>
                    <Input value={formData.researchFunding} onChange={e => update("researchFunding", e.target.value)}
                      placeholder={isTh ? "เช่น สกว., วช." : "e.g. TRF, NRCT"} />
                  </div>
                </div>
              </div>
            )}

            {/* Section 20: Plantation */}
            {serviceType === "section_20" && (
              <div className="space-y-4 pt-4 border-t">
                <h4 className="font-medium text-sm">{isTh ? "ข้อมูลสวนป่า" : "Plantation Information"}</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <Label>{isTh ? "ชนิดไม้ที่ปลูก" : "Tree Species"} <span className="text-red-500">*</span></Label>
                    <Textarea value={formData.treeSpecies} onChange={e => update("treeSpecies", e.target.value)} rows={2}
                      placeholder={isTh ? "ระบุชนิดไม้ จำนวน และระยะปลูก เช่น สัก 500 ต้น ระยะ 4x4 เมตร" : "Species, quantity, spacing"} />
                  </div>
                  <div>
                    <Label>{isTh ? "พื้นที่ปลูก (ไร่)" : "Plantation Area (Rai)"}</Label>
                    <Input type="number" value={formData.plantationArea} onChange={e => update("plantationArea", e.target.value)} />
                  </div>
                  <div>
                    <Label>{isTh ? "แหล่งที่มาของกล้าไม้" : "Seedling Source"}</Label>
                    <Input value={formData.seedlingSource} onChange={e => update("seedlingSource", e.target.value)}
                      placeholder={isTh ? "เช่น สถานีเพาะชำกล้าไม้ กรมป่าไม้" : "e.g. RFD Nursery"} />
                  </div>
                  <div className="md:col-span-2">
                    <Label>{isTh ? "แผนการบำรุงรักษา" : "Maintenance Plan"}</Label>
                    <Textarea value={formData.maintenancePlan} onChange={e => update("maintenancePlan", e.target.value)} rows={2}
                      placeholder={isTh ? "อธิบายแผนการบำรุงรักษาสวนป่า" : "Describe forest maintenance plan"} />
                  </div>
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

        </div>
        {/* ─── Document Requirements & Upload ─── */}
        <div ref={el => { sectionRefs.current[3] = el; }} data-step="3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Upload className="h-4 w-4 text-green-600" /> {t("form.attachments")}
            </CardTitle>
            <CardDescription>
              {isTh
                ? "กรุณาตรวจสอบรายการเอกสารที่ต้องใช้ และอัปโหลดเอกสารประกอบคำขอ"
                : "Please review required documents and upload supporting files"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Per-item document upload */}
            <div className="space-y-3">
              {docRequirements.map((doc, i) => {
                const files = docFiles[doc.key] || [];
                const isImageType = doc.fileType === "image";
                const maxFiles = doc.maxFiles || (isImageType ? 10 : 1);
                const maxSizeMB = doc.maxSizeMB || 10;
                const hasFile = files.length > 0;
                const canAddMore = files.length < maxFiles;
                const acceptStr = isImageType ? ".jpg,.jpeg,.png,.webp" : ".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx";

                return (
                  <div key={doc.key + i} className={`rounded-lg border transition-colors ${
                    hasFile ? "border-green-200 bg-green-50/30" : doc.required ? "border-amber-200 bg-amber-50/20" : "border-gray-200"
                  }`}>
                    {/* Document row: info left, upload button right */}
                    <div className="flex items-center gap-3 p-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm text-gray-800 font-medium">
                            {i + 1}. {isTh ? doc.th : doc.en}
                          </span>
                          {doc.required && (
                            <span className="text-[10px] font-medium text-red-500 bg-red-50 px-1.5 py-0.5 rounded shrink-0">
                              {isTh ? "จำเป็น" : "Required"}
                            </span>
                          )}
                          {hasFile && (
                            <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0" />
                          )}
                        </div>
                        <p className="text-[11px] text-gray-400 mt-0.5">
                          {isImageType
                            ? (isTh ? `รูปภาพ JPG/PNG สูงสุด ${maxFiles} ไฟล์ (ไม่เกิน ${maxSizeMB}MB/ไฟล์)` : `Images JPG/PNG, max ${maxFiles} files (${maxSizeMB}MB each)`)
                            : (isTh ? `PDF/DOC/รูปภาพ 1 ไฟล์ (ไม่เกิน ${maxSizeMB}MB)` : `PDF/DOC/Image, 1 file (max ${maxSizeMB}MB)`)}
                        </p>
                      </div>
                      {/* Upload button on the right */}
                      {canAddMore && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="shrink-0 gap-1.5 text-green-700 border-green-300 hover:bg-green-50"
                          onClick={() => fileInputRefs.current[doc.key]?.click()}
                        >
                          <Upload className="h-3.5 w-3.5" />
                          {isTh ? (hasFile && isImageType ? "เพิ่มรูป" : "อัปโหลด") : (hasFile && isImageType ? "Add" : "Upload")}
                        </Button>
                      )}
                      <input
                        ref={el => { fileInputRefs.current[doc.key] = el; }}
                        type="file"
                        multiple={isImageType}
                        accept={acceptStr}
                        className="hidden"
                        onChange={e => { handleDocFileSelect(doc.key, doc, e.target.files); e.target.value = ""; }}
                      />
                    </div>

                    {/* Uploaded files preview */}
                    {files.length > 0 && (
                      <div className={`px-3 pb-3 ${isImageType ? "" : ""}`}>
                        {isImageType ? (
                          /* Image grid thumbnails */
                          <div className="flex flex-wrap gap-2">
                            {files.map((uf, fi) => {
                              const thumbUrl = createThumbnailUrl(uf.file);
                              return (
                                <div key={fi} className="relative group w-16 h-16 rounded-lg overflow-hidden border bg-white">
                                  {thumbUrl ? (
                                    <img src={uf.fileUrl || thumbUrl} alt={uf.fileName} className="w-full h-full object-cover" />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center bg-gray-100">
                                      <Image className="h-5 w-5 text-gray-400" />
                                    </div>
                                  )}
                                  {/* Status overlay */}
                                  {uf.status === "uploading" && (
                                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                                      <Loader2 className="h-4 w-4 animate-spin text-white" />
                                    </div>
                                  )}
                                  {uf.status === "done" && (
                                    <div className="absolute top-0.5 right-0.5">
                                      <CheckCircle2 className="h-3.5 w-3.5 text-green-500 bg-white rounded-full" />
                                    </div>
                                  )}
                                  {uf.status === "error" && (
                                    <div className="absolute inset-0 bg-red-500/20 flex items-center justify-center">
                                      <AlertCircle className="h-4 w-4 text-red-600" />
                                    </div>
                                  )}
                                  {/* Remove button */}
                                  {uf.status === "pending" && (
                                    <button
                                      onClick={() => removeDocFile(doc.key, fi)}
                                      className="absolute top-0 right-0 bg-red-500 text-white rounded-bl-md p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                      <X className="h-3 w-3" />
                                    </button>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          /* Single document file row */
                          files.map((uf, fi) => {
                            const thumbUrl = createThumbnailUrl(uf.file);
                            return (
                              <div key={fi} className="flex items-center gap-2.5 p-2 bg-white rounded-md border">
                                {thumbUrl ? (
                                  <img src={uf.fileUrl || thumbUrl} alt={uf.fileName} className="w-10 h-10 rounded object-cover border" />
                                ) : (
                                  <div className="w-10 h-10 rounded bg-red-50 flex items-center justify-center border">
                                    <File className="h-5 w-5 text-red-500" />
                                  </div>
                                )}
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs font-medium truncate text-gray-700">{uf.fileName}</p>
                                  <p className="text-[10px] text-gray-400">{formatFileSize(uf.fileSize)}</p>
                                </div>
                                {uf.status === "uploading" && <Loader2 className="h-4 w-4 animate-spin text-green-600" />}
                                {uf.status === "done" && <CheckCircle2 className="h-4 w-4 text-green-600" />}
                                {uf.status === "error" && <AlertCircle className="h-4 w-4 text-red-500" />}
                                {uf.status === "pending" && (
                                  <Button variant="ghost" size="sm" onClick={() => removeDocFile(doc.key, fi)} className="h-7 w-7 p-0 text-gray-400 hover:text-red-500">
                                    <X className="h-3.5 w-3.5" />
                                  </Button>
                                )}
                              </div>
                            );
                          })
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Upload summary */}
            <div className="flex items-center gap-2 p-3 rounded-lg bg-gray-50 border">
              <Info className="h-4 w-4 text-gray-400 shrink-0" />
              <p className="text-xs text-gray-500">
                {isTh
                  ? `อัปโหลดแล้ว ${Object.values(docFiles).filter(f => f.length > 0).length}/${docRequirements.length} รายการ (จำเป็น ${docRequirements.filter(d => d.required).length} รายการ) • สามารถยื่นคำขอได้แม้เอกสารไม่ครบ แล้วกลับมาอัปโหลดภายหลัง`
                  : `Uploaded ${Object.values(docFiles).filter(f => f.length > 0).length}/${docRequirements.length} items (${docRequirements.filter(d => d.required).length} required) • You can submit even with incomplete documents and upload later`}
              </p>
            </div>
          </CardContent>
        </Card>

        </div>
        {/* ─── Confirm / Submit ─── */}
        <div ref={el => { sectionRefs.current[4] = el; }} data-step="4">
        {/* Warning if docs incomplete */}
        {!hasAllRequiredDocs && Object.values(docFiles).some(f => f.length > 0) && (
          <div className="flex items-start gap-3 p-4 rounded-lg bg-amber-50 border border-amber-200">
            <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-amber-800">
                {isTh ? "เอกสารยังไม่ครบถ้วน" : "Documents are incomplete"}
              </p>
              <p className="text-xs text-amber-600 mt-1">
                {isTh
                  ? "คุณสามารถยื่นคำขอได้เลย แล้วกลับมาอัปโหลดเอกสารที่เหลือภายหลัง คำขอจะมีสถานะ \u0022รอเอกสารครบ\u0022"
                  : "You can submit now and upload remaining documents later. The application will have \u0022Pending Documents\u0022 status."}
              </p>
            </div>
          </div>
        )}

        <div className="flex flex-wrap justify-between gap-2 pb-8">
          <Button variant="outline" onClick={() => setLocation("/apply")}>
            <ArrowLeft className="h-4 w-4 mr-2" /> {t("common.back")}
          </Button>
          <div className="flex gap-2 flex-wrap">
            <Button variant="outline" onClick={() => {
              idbSaveNow(formData, currentStep);
              toast.success(isTh ? "บันทึกแบบร่างแล้ว" : "Draft saved");
            }} className="border-amber-300 text-amber-700 hover:bg-amber-50">
              <CloudOff className="h-4 w-4 mr-2" />
              {isTh ? "บันทึกร่าง" : "Save Draft"}
            </Button>
            <Button variant="outline" onClick={() => setShowSaveTemplate(true)} className="border-emerald-300 text-emerald-700 hover:bg-emerald-50">
              <Bookmark className="h-4 w-4 mr-2" />
              {isTh ? "บันทึกเป็นแบบร่าง" : "Save as Template"}
            </Button>
            {isOnline ? (
              <Button onClick={handleSubmitWithConsent} disabled={createApp.isPending}
                className={hasAllRequiredDocs
                  ? "bg-gradient-to-r from-green-600 to-emerald-700 text-white px-8"
                  : "bg-gradient-to-r from-amber-500 to-amber-600 text-white px-8"
                }>
                {createApp.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                {createApp.isPending
                  ? t("common.loading")
                  : hasAllRequiredDocs
                    ? t("common.submit")
                    : (isTh ? "ยื่นคำขอ (เอกสารยังไม่ครบ)" : "Submit (Docs Incomplete)")}
              </Button>
            ) : (
              <Button
                onClick={async () => {
                  await idbSaveNow(formData, currentStep);
                  await queueSubmission(serviceType, formData);
                  toast.success(isTh
                    ? "บันทึกคำขอแล้ว จะส่งอัตโนมัติเมื่อกลับมาออนไลน์"
                    : "Saved! Will submit automatically when back online");
                  setLocation("/saved-drafts");
                }}
                className="bg-gradient-to-r from-amber-500 to-amber-600 text-white px-8"
              >
                <CloudOff className="h-4 w-4 mr-2" />
                {isTh ? "บันทึกและส่งภายหลัง" : "Save & Submit Later"}
              </Button>
            )}
          </div>
        </div>
        </div>

        {/* Save as Template Dialog */}
        <Dialog open={showSaveTemplate} onOpenChange={setShowSaveTemplate}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{isTh ? "บันทึกเป็นแบบร่าง" : "Save as Template"}</DialogTitle>
              <DialogDescription>
                {isTh ? "บันทึกข้อมูลที่กรอกไว้เป็นแบบร่างเพื่อใช้ซ้ำได้" : "Save the current form data as a reusable template"}
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <Label>{isTh ? "ชื่อแบบร่าง" : "Template Name"}</Label>
              <Input
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                placeholder={isTh ? "เช่น คำขอประจำของบริษัท ABC" : "e.g. Company ABC Application"}
                className="mt-2"
                autoFocus
              />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowSaveTemplate(false)}>
                {isTh ? "ยกเลิก" : "Cancel"}
              </Button>
              <Button onClick={handleSaveTemplate} disabled={saveTemplateMutation.isPending} className="bg-emerald-600 hover:bg-emerald-700">
                {saveTemplateMutation.isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Bookmark className="h-4 w-4 mr-1" />}
                {isTh ? "บันทึก" : "Save"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* PDPA Consent Dialog */}
      <PDPAConsentDialog
        open={showPDPAConsent}
        onConsent={handlePDPAConsent}
        onDecline={handlePDPADecline}
        onClose={() => setShowPDPAConsent(false)}
      />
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
  if (lower.includes("research") || lower.includes("วิจัย")) return "research_proposal";
  if (lower.includes("budget") || lower.includes("งบ")) return "budget_plan";
  if (lower.includes("eia") || lower.includes("ผลกระทบ")) return "eia_report";
  return "other";
}
