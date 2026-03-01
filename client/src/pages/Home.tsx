import { useAuth } from "@/_core/hooks/useAuth";
import { useI18n } from "@/lib/i18n";
import { useTheme } from "@/contexts/ThemeContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";
import {
  TreePine, Building2, Mountain, Landmark, GraduationCap, Leaf,
  ArrowRight, Bell, ChevronLeft, ChevronRight, Home as HomeIcon,
  FileText, Shield, CheckCircle2, AlertCircle, HelpCircle,
  ClipboardList, Upload, Search, Clock, Award, ChevronDown,
  ChevronUp, FileCheck, Users, Briefcase, MapPin,
} from "lucide-react";
import { isOfficerRole } from "@shared/roles";
import { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import CitizenDashboard from "@/components/CitizenDashboard";
import OfficerDashboard from "@/components/OfficerDashboard";

const RFD_EMBLEM = "https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/NNwaEiSxPEOKskHi.PNG";

const BANNER_IMAGES = [
  "https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/HjdFNmKrsjpbGBZx.jpg",
  "https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/WxdrZEYJuSgKFMNz.jpg",
  "https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/PWXRlFYaGXvtvVun.jpg",
];

// ─── Wizard Questions ───
interface WizardQuestion {
  id: string;
  questionTh: string;
  questionEn: string;
  options: {
    labelTh: string;
    labelEn: string;
    next?: string; // next question id
    result?: string; // service type key
  }[];
}

const WIZARD_QUESTIONS: WizardQuestion[] = [
  {
    id: "q1",
    questionTh: "พื้นที่ที่ท่านต้องการขออนุญาตอยู่ในเขตใด?",
    questionEn: "What type of forest area is your target location?",
    options: [
      { labelTh: "เขตป่า (ตาม พ.ร.บ. ป่าไม้ พ.ศ. 2484)", labelEn: "Forest Area (Forest Act B.E. 2484)", next: "q2" },
      { labelTh: "เขตป่าสงวนแห่งชาติ (ตาม พ.ร.บ. ป่าสงวนฯ พ.ศ. 2507)", labelEn: "National Forest Reserve (National Reserved Forest Act B.E. 2507)", next: "q3" },
      { labelTh: "ไม่แน่ใจ / ต้องการคำแนะนำ", labelEn: "Not sure / Need guidance", next: "q_help" },
    ],
  },
  {
    id: "q2",
    questionTh: "พื้นที่ตั้งอยู่ในจังหวัดใด?",
    questionEn: "Where is the area located?",
    options: [
      { labelTh: "กรุงเทพมหานคร", labelEn: "Bangkok", result: "section_4_1_bangkok" },
      { labelTh: "จังหวัดอื่น (ภูมิภาค)", labelEn: "Other provinces (Regional)", result: "section_4_1_regional" },
    ],
  },
  {
    id: "q3",
    questionTh: "ท่านต้องการขออนุญาตเพื่อวัตถุประสงค์ใด?",
    questionEn: "What is the purpose of your permit application?",
    options: [
      { labelTh: "หน่วยงานรัฐขอใช้พื้นที่ป่าสงวน", labelEn: "Government agency use of forest reserve", result: "section_13_1" },
      { labelTh: "เข้าทำประโยชน์หรืออยู่อาศัยในป่าสงวน", labelEn: "Utilization or residence in forest reserve", result: "section_16" },
      { labelTh: "ศึกษาวิจัยทางวิชาการ", labelEn: "Academic study or research", result: "section_17" },
      { labelTh: "การผ่านทาง ใช้ทาง หรือเลี้ยงสัตว์", labelEn: "Passage, road use, or animal grazing", result: "section_18" },
      { labelTh: "ปลูกสร้างสวนป่าหรือปลูกไม้ยืนต้น", labelEn: "Forest plantation or tree planting", result: "section_20" },
    ],
  },
  {
    id: "q_help",
    questionTh: "ท่านสามารถใช้ช่องทางต่อไปนี้เพื่อขอคำปรึกษา:",
    questionEn: "You can use the following channels for consultation:",
    options: [],
  },
];

// ─── Service Result Info ───
interface ServiceInfo {
  key: string;
  icon: React.ComponentType<{ className?: string }>;
  titleTh: string;
  titleEn: string;
  descTh: string;
  descEn: string;
  lawTh: string;
  lawEn: string;
  path: string;
  docGuidePath: string;
  documents: { nameTh: string; nameEn: string; required: boolean }[];
}

const SERVICE_INFO: Record<string, ServiceInfo> = {
  section_4_1_bangkok: {
    key: "section_4_1_bangkok",
    icon: Building2,
    titleTh: "มาตรา 4(1) กรุงเทพมหานคร",
    titleEn: "Section 4(1) Bangkok",
    descTh: "การขออนุญาตเข้าทำประโยชน์ในเขตป่าในเขตกรุงเทพมหานคร",
    descEn: "Permit for forest area utilization in Bangkok",
    lawTh: "พ.ร.บ. ป่าไม้ พ.ศ. 2484 มาตรา 4(1)",
    lawEn: "Forest Act B.E. 2484, Section 4(1)",
    path: "/apply/section_4_1_bangkok",
    docGuidePath: "/document-guide/section_4_1_bangkok",
    documents: [
      { nameTh: "สำเนาบัตรประจำตัวประชาชน", nameEn: "ID Card Copy", required: true },
      { nameTh: "สำเนาทะเบียนบ้าน", nameEn: "House Registration", required: true },
      { nameTh: "แผนที่แสดงพื้นที่ขออนุญาต", nameEn: "Area Map", required: true },
      { nameTh: "แผนผังโครงการ", nameEn: "Project Plan", required: true },
      { nameTh: "หนังสือรับรองนิติบุคคล (กรณีนิติบุคคล)", nameEn: "Company Registration (if applicable)", required: false },
      { nameTh: "หนังสือมอบอำนาจ (ถ้ามี)", nameEn: "Power of Attorney (if applicable)", required: false },
    ],
  },
  section_4_1_regional: {
    key: "section_4_1_regional",
    icon: Mountain,
    titleTh: "มาตรา 4(1) ภูมิภาค",
    titleEn: "Section 4(1) Regional",
    descTh: "การขออนุญาตเข้าทำประโยชน์ในเขตป่าในเขตภูมิภาค",
    descEn: "Permit for forest area utilization in regional areas",
    lawTh: "พ.ร.บ. ป่าไม้ พ.ศ. 2484 มาตรา 4(1)",
    lawEn: "Forest Act B.E. 2484, Section 4(1)",
    path: "/apply/section_4_1_regional",
    docGuidePath: "/document-guide/section_4_1_regional",
    documents: [
      { nameTh: "สำเนาบัตรประจำตัวประชาชน", nameEn: "ID Card Copy", required: true },
      { nameTh: "สำเนาทะเบียนบ้าน", nameEn: "House Registration", required: true },
      { nameTh: "แผนที่แสดงพื้นที่", nameEn: "Area Map", required: true },
      { nameTh: "แผนผังโครงการ", nameEn: "Project Plan", required: true },
    ],
  },
  section_13_1: {
    key: "section_13_1",
    icon: Landmark,
    titleTh: "มาตรา 13/1",
    titleEn: "Section 13/1",
    descTh: "หน่วยงานรัฐขอใช้พื้นที่ป่าสงวนแห่งชาติ",
    descEn: "Government agency use of national forest reserve",
    lawTh: "พ.ร.บ. ป่าสงวนแห่งชาติ พ.ศ. 2507 มาตรา 13/1",
    lawEn: "National Reserved Forest Act B.E. 2507, Section 13/1",
    path: "/apply/section_13_1",
    docGuidePath: "/document-guide/section_13_1",
    documents: [
      { nameTh: "หนังสือขอใช้พื้นที่จากหัวหน้าส่วนราชการ", nameEn: "Area Request Letter from Agency Head", required: true },
      { nameTh: "แผนผังโครงการ", nameEn: "Project Plan", required: true },
      { nameTh: "แผนที่แสดงพื้นที่", nameEn: "Area Map", required: true },
      { nameTh: "รายงานผลกระทบสิ่งแวดล้อม (EIA)", nameEn: "Environmental Impact Assessment (EIA)", required: true },
    ],
  },
  section_16: {
    key: "section_16",
    icon: TreePine,
    titleTh: "มาตรา 16",
    titleEn: "Section 16",
    descTh: "เข้าทำประโยชน์หรืออยู่อาศัยในเขตป่าสงวนแห่งชาติ",
    descEn: "Utilization or residence in national forest reserve",
    lawTh: "พ.ร.บ. ป่าสงวนแห่งชาติ พ.ศ. 2507 มาตรา 16",
    lawEn: "National Reserved Forest Act B.E. 2507, Section 16",
    path: "/apply/section_16",
    docGuidePath: "/document-guide/section_16",
    documents: [
      { nameTh: "สำเนาบัตรประจำตัวประชาชน", nameEn: "ID Card Copy", required: true },
      { nameTh: "สำเนาทะเบียนบ้าน", nameEn: "House Registration", required: true },
      { nameTh: "แผนที่แสดงพื้นที่", nameEn: "Area Map", required: true },
      { nameTh: "แผนผังโครงการ", nameEn: "Project Plan", required: true },
      { nameTh: "หนังสือยินยอมจากเจ้าของที่ดินข้างเคียง", nameEn: "Adjacent Landowner Consent", required: false },
    ],
  },
  section_17: {
    key: "section_17",
    icon: GraduationCap,
    titleTh: "มาตรา 17",
    titleEn: "Section 17",
    descTh: "ศึกษาหรือวิจัยทางวิชาการในเขตป่าสงวนแห่งชาติ",
    descEn: "Academic study or research in national forest reserve",
    lawTh: "พ.ร.บ. ป่าสงวนแห่งชาติ พ.ศ. 2507 มาตรา 17",
    lawEn: "National Reserved Forest Act B.E. 2507, Section 17",
    path: "/apply/section_17",
    docGuidePath: "/document-guide/section_17",
    documents: [
      { nameTh: "หนังสือขอจากสถาบันการศึกษา/วิจัย", nameEn: "Request Letter from Institution", required: true },
      { nameTh: "โครงร่างงานวิจัย", nameEn: "Research Proposal", required: true },
      { nameTh: "แผนที่พื้นที่วิจัย", nameEn: "Research Area Map", required: true },
    ],
  },
  section_18: {
    key: "section_18",
    icon: Leaf,
    titleTh: "มาตรา 18",
    titleEn: "Section 18",
    descTh: "การผ่านทาง ใช้ทาง และเลี้ยงสัตว์ในเขตป่าสงวนแห่งชาติ",
    descEn: "Passage, road use, and animal grazing in national forest reserve",
    lawTh: "พ.ร.บ. ป่าสงวนแห่งชาติ พ.ศ. 2507 มาตรา 18",
    lawEn: "National Reserved Forest Act B.E. 2507, Section 18",
    path: "/apply/section_18",
    docGuidePath: "/document-guide/section_18",
    documents: [
      { nameTh: "สำเนาบัตรประจำตัวประชาชน", nameEn: "ID Card Copy", required: true },
      { nameTh: "แผนที่เส้นทาง", nameEn: "Route Map", required: true },
      { nameTh: "หนังสือรับรองจากผู้ใหญ่บ้าน", nameEn: "Village Head Certification", required: true },
    ],
  },
  section_20: {
    key: "section_20",
    icon: TreePine,
    titleTh: "มาตรา 20",
    titleEn: "Section 20",
    descTh: "ปลูกสร้างสวนป่าหรือปลูกไม้ยืนต้นในเขตป่าสงวนแห่งชาติ",
    descEn: "Forest plantation or tree planting in national forest reserve",
    lawTh: "พ.ร.บ. ป่าสงวนแห่งชาติ พ.ศ. 2507 มาตรา 20",
    lawEn: "National Reserved Forest Act B.E. 2507, Section 20",
    path: "/apply/section_20",
    docGuidePath: "/document-guide/section_20",
    documents: [
      { nameTh: "สำเนาบัตรประจำตัวประชาชน", nameEn: "ID Card Copy", required: true },
      { nameTh: "แผนการปลูกป่า", nameEn: "Planting Plan", required: true },
      { nameTh: "แผนที่พื้นที่ปลูก", nameEn: "Planting Area Map", required: true },
    ],
  },
};

// ─── Process Steps ───
const PROCESS_STEPS = [
  { iconEl: ClipboardList, titleTh: "เตรียมเอกสาร", titleEn: "Prepare Documents", descTh: "เตรียมเอกสารตามรายการที่กำหนด สแกนเป็นไฟล์ PDF หรือ JPG", descEn: "Prepare documents as required, scan as PDF or JPG" },
  { iconEl: Upload, titleTh: "ยื่นคำขอออนไลน์", titleEn: "Submit Online", descTh: "กรอกแบบฟอร์มและอัปโหลดเอกสารผ่านระบบ", descEn: "Fill out the form and upload documents via the system" },
  { iconEl: Search, titleTh: "ตรวจสอบเอกสาร", titleEn: "Document Review", descTh: "เจ้าหน้าที่ตรวจสอบเอกสารและพื้นที่", descEn: "Officers review documents and inspect the area" },
  { iconEl: Clock, titleTh: "พิจารณาอนุมัติ", titleEn: "Approval Process", descTh: "คณะกรรมการพิจารณาและอนุมัติคำขอ", descEn: "Committee reviews and approves the application" },
  { iconEl: Award, titleTh: "ออกใบอนุญาต", titleEn: "Permit Issued", descTh: "รับใบอนุญาตดิจิทัลพร้อม QR Code ยืนยัน", descEn: "Receive digital permit with QR verification code" },
];

export default function Home() {
  const { user, loading } = useAuth();
  const { t, language } = useI18n();
  const { theme } = useTheme();
  const [, setLocation] = useLocation();
  const [currentSlide, setCurrentSlide] = useState(0);

  // Wizard state
  const [wizardStep, setWizardStep] = useState<string | null>(null);
  const [wizardResult, setWizardResult] = useState<string | null>(null);
  const [wizardHistory, setWizardHistory] = useState<string[]>([]);

  // Checklist expansion
  const [expandedChecklist, setExpandedChecklist] = useState<string | null>(null);

  const nextSlide = useCallback(() => {
    setCurrentSlide(prev => (prev + 1) % BANNER_IMAGES.length);
  }, []);

  const prevSlide = useCallback(() => {
    setCurrentSlide(prev => (prev - 1 + BANNER_IMAGES.length) % BANNER_IMAGES.length);
  }, []);

  useEffect(() => {
    const timer = setInterval(nextSlide, 5000);
    return () => clearInterval(timer);
  }, [nextSlide]);

  const isTh = language === "th";

  const currentQuestion = useMemo(() => {
    if (!wizardStep) return null;
    return WIZARD_QUESTIONS.find(q => q.id === wizardStep) || null;
  }, [wizardStep]);

  const resultService = useMemo(() => {
    if (!wizardResult) return null;
    return SERVICE_INFO[wizardResult] || null;
  }, [wizardResult]);

  const handleWizardOption = (option: typeof WIZARD_QUESTIONS[0]["options"][0]) => {
    if (option.result) {
      setWizardResult(option.result);
      setWizardStep(null);
    } else if (option.next) {
      setWizardHistory(prev => [...prev, wizardStep!]);
      setWizardStep(option.next);
    }
  };

  const handleWizardBack = () => {
    if (wizardHistory.length > 0) {
      const prev = wizardHistory[wizardHistory.length - 1];
      setWizardHistory(h => h.slice(0, -1));
      setWizardStep(prev);
    } else {
      setWizardStep(null);
      setWizardResult(null);
    }
  };

  const resetWizard = () => {
    setWizardStep(null);
    setWizardResult(null);
    setWizardHistory([]);
  };

  // All services for the direct browse section
  const allServices = useMemo(() => Object.values(SERVICE_INFO), []);

  // ─── Authenticated Dashboard ───
  if (!loading && user) {
    const isOfficer = isOfficerRole((user as any).role);
    if (isOfficer) {
      return (
        <div className="min-h-screen bg-gradient-to-b from-green-50/80 to-white dark:from-gray-900 dark:to-gray-950">
          <OfficerDashboard userName={user.name || (isTh ? "เจ้าหน้าที่" : "Officer")} userRole={(user as any).role || "officer"} />
        </div>
      );
    }
    return (
      <div className="min-h-screen bg-gradient-to-b from-green-50/80 to-white dark:from-gray-900 dark:to-gray-950">
        <CitizenDashboard userName={user.name || (isTh ? "ผู้ใช้" : "User")} />
      </div>
    );
  }

  // ─── Guest Landing Page ───
  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50/80 to-white dark:from-gray-900 dark:to-gray-950">
      {/* ─── Hero Banner with Carousel ─── */}
      <section className="relative w-full overflow-hidden" style={{ height: "380px" }}>
        {BANNER_IMAGES.map((img, i) => (
          <div
            key={i}
            className="absolute inset-0 transition-opacity duration-1000"
            style={{
              opacity: i === currentSlide ? 1 : 0,
              backgroundImage: `url(${img})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/40 to-transparent" />

        <div className="relative z-10 flex flex-col items-center justify-center h-full text-center px-4">
          <img
            src={RFD_EMBLEM}
            alt="กรมป่าไม้"
            className="w-20 h-20 rounded-full object-contain bg-white/90 p-1 shadow-lg mb-3"
          />
          <h1 className="text-2xl md:text-4xl font-bold text-white mb-2 drop-shadow-lg leading-tight">
            {isTh ? "ระบบบริการอัจฉริยะ กรมป่าไม้" : "Forest Smart Service Platform"}
          </h1>
          <p className="text-sm md:text-base text-white/90 max-w-2xl mb-1 drop-shadow">
            {isTh
              ? "บริการยื่นคำขออนุญาตใช้พื้นที่ป่าไม้ออนไลน์ สะดวก รวดเร็ว โปร่งใส"
              : "Online forest area permit application — convenient, fast, and transparent"}
          </p>
          <p className="text-xs text-white/70 max-w-xl mb-4 drop-shadow">
            {isTh
              ? "สำหรับประชาชน หน่วยงานรัฐ และภาคเอกชน ที่ต้องการขออนุญาตใช้ประโยชน์ในเขตป่าไม้และป่าสงวนแห่งชาติ"
              : "For citizens, government agencies, and private sector seeking permits for forest and national forest reserve utilization"}
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Button
              onClick={() => {
                const el = document.getElementById("permit-wizard");
                el?.scrollIntoView({ behavior: "smooth" });
              }}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-lg"
            >
              <HelpCircle className="w-4 h-4 mr-2" />
              {isTh ? "ตัวช่วยเลือกประเภทคำขอ" : "Permit Type Wizard"}
            </Button>
            <Button
              onClick={() => {
                if (user) {
                  setLocation("/apply");
                } else {
                  window.location.href = getLoginUrl();
                }
              }}
              variant="outline"
              className="bg-white/10 border-white/40 text-white hover:bg-white/20 px-6 py-2.5 rounded-lg text-sm font-semibold shadow-lg backdrop-blur-sm"
            >
              <FileText className="w-4 h-4 mr-2" />
              {isTh ? "ยื่นคำขอทันที" : "Apply Now"}
            </Button>
          </div>
        </div>

        <button
          onClick={prevSlide}
          className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-white/30 hover:bg-white/50 rounded-full p-2 transition-colors"
        >
          <ChevronLeft className="w-5 h-5 text-white" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-white/30 hover:bg-white/50 rounded-full p-2 transition-colors"
        >
          <ChevronRight className="w-5 h-5 text-white" />
        </button>

        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2">
          {BANNER_IMAGES.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentSlide(i)}
              className={`w-2.5 h-2.5 rounded-full transition-all ${
                i === currentSlide ? "bg-white scale-110" : "bg-white/50"
              }`}
            />
          ))}
        </div>
      </section>

      {/* ─── How It Works (Process Overview) ─── */}
      <section className="max-w-6xl mx-auto px-4 py-10">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-2">
            {isTh ? "ขั้นตอนการขออนุญาต" : "Permit Application Process"}
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
            {isTh
              ? "ระบบออนไลน์ช่วยให้กระบวนการขออนุญาตง่ายขึ้น ติดตามสถานะได้ตลอด 24 ชั่วโมง"
              : "Our online system simplifies the permit process with 24/7 status tracking"}
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {PROCESS_STEPS.map((step, i) => (
            <div key={i} className="relative">
              <div className="flex flex-col items-center text-center">
                <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mb-3 relative">
                  <step.iconEl className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-emerald-600 text-white text-[10px] font-bold flex items-center justify-center">
                    {i + 1}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-100 mb-1">
                  {isTh ? step.titleTh : step.titleEn}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                  {isTh ? step.descTh : step.descEn}
                </p>
              </div>
              {i < PROCESS_STEPS.length - 1 && (
                <div className="hidden md:block absolute top-7 -right-2 w-4">
                  <ArrowRight className="w-4 h-4 text-emerald-300 dark:text-emerald-700" />
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ─── Permit Wizard ─── */}
      <section id="permit-wizard" className="max-w-4xl mx-auto px-4 pb-10">
        <Card className="border-emerald-200 dark:border-emerald-800 shadow-md overflow-hidden">
          <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 dark:from-emerald-800 dark:to-emerald-900 px-6 py-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <HelpCircle className="w-5 h-5" />
              {isTh ? "ตัวช่วยเลือกประเภทคำขอ (Permit Wizard)" : "Permit Type Wizard"}
            </h2>
            <p className="text-xs text-emerald-100 mt-1">
              {isTh
                ? "ตอบคำถามง่ายๆ เพื่อให้ระบบแนะนำประเภทคำขอที่เหมาะสมกับท่าน"
                : "Answer simple questions to find the right permit type for you"}
            </p>
          </div>
          <CardContent className="p-6">
            <AnimatePresence mode="wait">
              {/* Initial state */}
              {!wizardStep && !wizardResult && (
                <motion.div
                  key="start"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="text-center py-6"
                >
                  <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-4">
                    <Search className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-2">
                    {isTh ? "ไม่แน่ใจว่าต้องขอใบอนุญาตประเภทใด?" : "Not sure which permit type you need?"}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 max-w-md mx-auto">
                    {isTh
                      ? "ระบบจะช่วยแนะนำประเภทคำขอที่เหมาะสม พร้อมรายการเอกสารที่ต้องเตรียม"
                      : "We'll help you find the right permit type and show you the required documents"}
                  </p>
                  <Button
                    onClick={() => setWizardStep("q1")}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-lg text-base font-semibold"
                  >
                    {isTh ? "เริ่มต้นใช้งาน" : "Get Started"}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </motion.div>
              )}

              {/* Question state */}
              {wizardStep && currentQuestion && (
                <motion.div
                  key={wizardStep}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <div className="mb-4">
                    <button
                      onClick={handleWizardBack}
                      className="text-sm text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 flex items-center gap-1"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      {isTh ? "ย้อนกลับ" : "Back"}
                    </button>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">
                    {isTh ? currentQuestion.questionTh : currentQuestion.questionEn}
                  </h3>

                  {currentQuestion.id === "q_help" ? (
                    <div className="space-y-3">
                      <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                        <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                          {isTh
                            ? "ท่านสามารถติดต่อสอบถามได้ที่:"
                            : "You can contact us at:"}
                        </p>
                        <ul className="space-y-2 text-sm">
                          <li className="flex items-center gap-2">
                            <Bell className="w-4 h-4 text-blue-500" />
                            <span className="text-gray-700 dark:text-gray-300">
                              {isTh ? "สายด่วนกรมป่าไม้ 1310 กด 3" : "RFD Hotline: 1310 ext. 3"}
                            </span>
                          </li>
                          <li className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-blue-500" />
                            <span className="text-gray-700 dark:text-gray-300">
                              {isTh ? "ใช้ระบบ Forest AI ปรึกษาอัตโนมัติ" : "Use Forest AI for automated consultation"}
                            </span>
                          </li>
                        </ul>
                      </div>
                      <div className="flex gap-3">
                        <Button
                          onClick={() => {
                            if (user) setLocation("/forest-ai");
                            else window.location.href = getLoginUrl();
                          }}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white"
                        >
                          {isTh ? "ปรึกษา Forest AI" : "Ask Forest AI"}
                        </Button>
                        <Button variant="outline" onClick={resetWizard}>
                          {isTh ? "เริ่มใหม่" : "Start Over"}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {currentQuestion.options.map((opt, i) => (
                        <button
                          key={i}
                          onClick={() => handleWizardOption(opt)}
                          className="w-full text-left p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-emerald-400 hover:bg-emerald-50/50 dark:hover:bg-emerald-900/20 transition-all group"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-200 group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                              {isTh ? opt.labelTh : opt.labelEn}
                            </span>
                            <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-emerald-600 transition-colors" />
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}

              {/* Result state */}
              {wizardResult && resultService && (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  <div className="mb-4">
                    <button
                      onClick={resetWizard}
                      className="text-sm text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 flex items-center gap-1"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      {isTh ? "เริ่มใหม่" : "Start Over"}
                    </button>
                  </div>

                  <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-xl p-5 mb-5">
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-10 h-10 rounded-lg bg-emerald-200 dark:bg-emerald-800 flex items-center justify-center shrink-0">
                        <resultService.icon className="w-5 h-5 text-emerald-700 dark:text-emerald-300" />
                      </div>
                      <div>
                        <Badge className="bg-emerald-600 text-white text-xs mb-1">
                          {isTh ? "แนะนำสำหรับท่าน" : "Recommended for you"}
                        </Badge>
                        <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">
                          {isTh ? resultService.titleTh : resultService.titleEn}
                        </h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                          {isTh ? resultService.lawTh : resultService.lawEn}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                      {isTh ? resultService.descTh : resultService.descEn}
                    </p>

                    {/* Pre-submission Checklist */}
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-4 mb-4">
                      <h4 className="text-sm font-semibold text-gray-800 dark:text-gray-100 mb-3 flex items-center gap-2">
                        <ClipboardList className="w-4 h-4 text-emerald-600" />
                        {isTh ? "รายการเอกสารที่ต้องเตรียม" : "Required Documents Checklist"}
                      </h4>
                      <div className="space-y-2">
                        {resultService.documents.map((doc, i) => (
                          <div key={i} className="flex items-start gap-2">
                            {doc.required ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                            ) : (
                              <AlertCircle className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                            )}
                            <div>
                              <span className="text-sm text-gray-700 dark:text-gray-300">
                                {isTh ? doc.nameTh : doc.nameEn}
                              </span>
                              {!doc.required && (
                                <span className="text-xs text-amber-500 ml-1">
                                  ({isTh ? "ถ้ามี" : "if applicable"})
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="mt-3 p-2 bg-blue-50 dark:bg-blue-900/20 rounded text-xs text-blue-700 dark:text-blue-300 flex items-start gap-2">
                        <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                        <span>
                          {isTh
                            ? "รองรับไฟล์ PDF, JPG, PNG ขนาดไม่เกิน 10 MB ต่อไฟล์ สแกนหรือถ่ายภาพให้ชัดเจน"
                            : "Supports PDF, JPG, PNG files up to 10 MB each. Scan or photograph clearly."}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <Button
                        onClick={() => {
                          if (user) setLocation(resultService.path);
                          else window.location.href = getLoginUrl();
                        }}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        {isTh ? "ยื่นคำขอ" : "Apply Now"}
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => setLocation(resultService.docGuidePath)}
                        className="border-emerald-300 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20"
                      >
                        <FileCheck className="w-4 h-4 mr-2" />
                        {isTh ? "ดูคู่มือเตรียมเอกสารฉบับเต็ม" : "Full Document Guide"}
                      </Button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>
      </section>

      {/* ─── Browse All Services with Checklist ─── */}
      <section className="max-w-6xl mx-auto px-4 pb-10">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-2">
            {isTh ? "ประเภทคำขอทั้งหมด" : "All Permit Types"}
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {isTh ? "เลือกประเภทคำขอเพื่อดูรายการเอกสารที่ต้องเตรียม" : "Select a permit type to view required documents"}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {allServices.map((svc) => (
            <Card
              key={svc.key}
              className="border-gray-200 dark:border-gray-700 hover:border-emerald-300 dark:hover:border-emerald-700 transition-colors overflow-hidden"
            >
              <CardContent className="p-0">
                <button
                  onClick={() => setExpandedChecklist(expandedChecklist === svc.key ? null : svc.key)}
                  className="w-full text-left p-5 flex items-start gap-3"
                >
                  <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center shrink-0">
                    <svc.icon className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-bold text-gray-800 dark:text-gray-100">
                      {isTh ? svc.titleTh : svc.titleEn}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      {isTh ? svc.lawTh : svc.lawEn}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                      {isTh ? svc.descTh : svc.descEn}
                    </p>
                  </div>
                  <div className="shrink-0 mt-1">
                    {expandedChecklist === svc.key ? (
                      <ChevronUp className="w-5 h-5 text-gray-400" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-400" />
                    )}
                  </div>
                </button>

                <AnimatePresence>
                  {expandedChecklist === svc.key && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-5 border-t border-gray-100 dark:border-gray-700 pt-4">
                        <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3 flex items-center gap-2">
                          <ClipboardList className="w-4 h-4 text-emerald-600" />
                          {isTh ? "เอกสารที่ต้องเตรียม" : "Documents to Prepare"}
                        </h4>
                        <div className="space-y-1.5 mb-4">
                          {svc.documents.map((doc, i) => (
                            <div key={i} className="flex items-center gap-2">
                              {doc.required ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                              ) : (
                                <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                              )}
                              <span className="text-sm text-gray-600 dark:text-gray-300">
                                {isTh ? doc.nameTh : doc.nameEn}
                              </span>
                              {!doc.required && (
                                <span className="text-[10px] text-amber-500">
                                  ({isTh ? "ถ้ามี" : "optional"})
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <Button
                            size="sm"
                            onClick={() => {
                              if (user) setLocation(svc.path);
                              else window.location.href = getLoginUrl();
                            }}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs"
                          >
                            {isTh ? "ยื่นคำขอ" : "Apply"}
                            <ArrowRight className="w-3 h-3 ml-1" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setLocation(svc.docGuidePath)}
                            className="text-xs border-emerald-300 text-emerald-700 dark:text-emerald-400"
                          >
                            {isTh ? "คู่มือเตรียมเอกสาร" : "Document Guide"}
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* ─── Officer Portal Section ─── */}
      <section className="max-w-6xl mx-auto px-4 pt-2 pb-10">
        <div className="bg-gradient-to-r from-emerald-800 to-emerald-900 dark:from-gray-800 dark:to-gray-900 rounded-2xl p-8 shadow-lg">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-white/10 flex items-center justify-center">
                <Shield className="w-7 h-7 text-emerald-200" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">
                  {isTh ? "ระบบงานเจ้าหน้าที่" : "Officer Portal"}
                </h3>
                <p className="text-sm text-emerald-200 mt-1">
                  {isTh
                    ? "สำหรับเจ้าหน้าที่กรมป่าไม้ เข้าสู่ระบบพิจารณาคำขอ ตรวจสอบ และอนุมัติ"
                    : "For Royal Forest Department officers — review, inspect, and approve applications"}
                </p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              {user && isOfficerRole((user as any).role) ? (
                <Button
                  onClick={() => setLocation("/officer")}
                  className="bg-white text-emerald-800 hover:bg-emerald-50 px-8 py-3 rounded-lg text-base font-semibold shadow-md"
                >
                  {isTh ? "เข้าสู่ระบบงาน" : "Enter Officer Portal"}
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              ) : (
                <Button
                  onClick={() => {
                    window.location.href = getLoginUrl();
                  }}
                  className="bg-white text-emerald-800 hover:bg-emerald-50 px-8 py-3 rounded-lg text-base font-semibold shadow-md"
                >
                  {isTh ? "เข้าสู่ระบบเจ้าหน้าที่" : "Officer Login"}
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              )}
            </div>
          </div>
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white/10 rounded-lg p-3 text-center">
              <FileText className="w-5 h-5 text-emerald-300 mx-auto mb-1" />
              <p className="text-xs text-emerald-200">{isTh ? "พิจารณาคำขอ" : "Review Applications"}</p>
            </div>
            <div className="bg-white/10 rounded-lg p-3 text-center">
              <Shield className="w-5 h-5 text-emerald-300 mx-auto mb-1" />
              <p className="text-xs text-emerald-200">{isTh ? "ตรวจสอบเอกสาร" : "Verify Documents"}</p>
            </div>
            <div className="bg-white/10 rounded-lg p-3 text-center">
              <MapPin className="w-5 h-5 text-emerald-300 mx-auto mb-1" />
              <p className="text-xs text-emerald-200">{isTh ? "ตรวจพื้นที่" : "Site Inspections"}</p>
            </div>
            <div className="bg-white/10 rounded-lg p-3 text-center">
              <Bell className="w-5 h-5 text-emerald-300 mx-auto mb-1" />
              <p className="text-xs text-emerald-200">{isTh ? "รายงานและสถิติ" : "Reports & Analytics"}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Footer ─── */}
      <footer className="bg-emerald-800 dark:bg-gray-900 text-white py-6">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img src={RFD_EMBLEM} alt="กรมป่าไม้" className="w-10 h-10 rounded-full object-contain bg-white/90 p-0.5" />
              <div>
                <p className="font-semibold text-sm">{isTh ? "กรมป่าไม้" : "Royal Forest Department"}</p>
                <p className="text-xs text-emerald-200">{isTh ? "กระทรวงทรัพยากรธรรมชาติและสิ่งแวดล้อม" : "Ministry of Natural Resources and Environment"}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs text-emerald-200">
              <a href="/privacy-policy" className="hover:text-white transition-colors">
                {isTh ? "นโยบายความเป็นส่วนตัว" : "Privacy Policy"}
              </a>
              <span className="hidden md:inline">|</span>
              <a href="/terms-of-service" className="hover:text-white transition-colors">
                {isTh ? "ข้อกำหนดการใช้งาน" : "Terms of Service"}
              </a>
              <span className="hidden md:inline">|</span>
              <a href="/pdpa" className="hover:text-white transition-colors">
                {isTh ? "PDPA" : "PDPA"}
              </a>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-emerald-700 text-center text-xs text-emerald-300">
            &copy; {new Date().getFullYear()} {isTh ? "กรมป่าไม้ - ระบบบริการอัจฉริยะ" : "Royal Forest Department - Smart Service Platform"}
          </div>
        </div>
      </footer>
    </div>
  );
}
