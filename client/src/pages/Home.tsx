import { useAuth } from "@/_core/hooks/useAuth";
import { useI18n } from "@/lib/i18n";
import { useTheme } from "@/contexts/ThemeContext";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";
import {
  TreePine, Building2, Mountain, Landmark, GraduationCap, Leaf,
  ArrowRight, Bell, ChevronLeft, ChevronRight, Home as HomeIcon,
  FileText, Shield,
} from "lucide-react";
import { isOfficerRole } from "@shared/roles";
import { useState, useEffect, useCallback } from "react";

const RFD_EMBLEM = "https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/NNwaEiSxPEOKskHi.PNG";

const BANNER_IMAGES = [
  "https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/HjdFNmKrsjpbGBZx.jpg",
  "https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/WxdrZEYJuSgKFMNz.jpg",
  "https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/PWXRlFYaGXvtvVun.jpg",
];

const CATEGORY_IMAGES = {
  forest: "https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/wsPwYhBzchVICJDo.jpg",
  reserve: "https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/vUVxMgQJPACLxaIp.jpg",
};

// Service definitions with full Thai descriptions matching the reference
const FOREST_SERVICES = [
  {
    key: "section_4_1_bangkok",
    icon: Building2,
    titleTh: "มาตรา 4(1) กรุงเทพมหานคร",
    titleEn: "Section 4(1) Bangkok",
    descTh: "การขออนุญาตเข้าทำประโยชน์ในเขตป่าในเขตกรุงเทพมหานคร ในเขตป่าตามมาตรา 4(1)",
    descEn: "Permit for forest area utilization in Bangkok under Section 4(1)",
    path: "/apply/section_4_1_bangkok",
  },
  {
    key: "section_4_1_regional",
    icon: Mountain,
    titleTh: "มาตรา 4(1) ภูมิภาค",
    titleEn: "Section 4(1) Regional",
    descTh: "การขออนุญาตเข้าทำประโยชน์ในเขตป่าในเขตภูมิภาค ในเขตป่าตามมาตรา 4(1)",
    descEn: "Permit for forest area utilization in regional areas under Section 4(1)",
    path: "/apply/section_4_1_regional",
  },
];

const RESERVE_SERVICES = [
  {
    key: "section_13_1",
    icon: Landmark,
    titleTh: "มาตรา 13/1",
    titleEn: "Section 13/1",
    subtitleTh: "ใช้พื้นที่ป่าสงวนสำหรับหน่วยงานรัฐ",
    subtitleEn: "Government agency forest reserve use",
    descTh: "การขออนุญาตใช้พื้นที่เป็นสถานที่ปฏิบัติงานหรือเพื่อประโยชน์อย่างอื่นของส่วนราชการหรือหน่วยงานของรัฐ ภายในเขตป่าสงวนแห่งชาติตามมาตรา 13/1",
    descEn: "Permit for government agencies to use forest reserve land for operations under Section 13/1",
    path: "/apply/section_13_1",
  },
  {
    key: "section_16",
    icon: TreePine,
    titleTh: "มาตรา 16",
    titleEn: "Section 16",
    subtitleTh: "เข้าทำประโยชน์หรืออยู่อาศัยในป่าสงวน",
    subtitleEn: "Forest reserve utilization or residence",
    descTh: "การขออนุญาตเข้าทำประโยชน์หรืออยู่อาศัย เพื่อวัตถุประสงค์ต่างๆ ภายในเขตป่าสงวนแห่งชาติตามมาตรา 16",
    descEn: "Permit for utilization or residence in national forest reserve under Section 16",
    path: "/apply/section_16",
  },
  {
    key: "section_17",
    icon: GraduationCap,
    titleTh: "มาตรา 17",
    titleEn: "Section 17",
    subtitleTh: "พื้นที่ป่าสงวนเพื่อการศึกษาและวิจัย",
    subtitleEn: "Forest reserve for research and study",
    descTh: "การขออนุญาตเข้าทำประโยชน์ในการศึกษา หรือวิจัยทางวิชาการ ภายในเขตป่าสงวนแห่งชาติตามมาตรา 17",
    descEn: "Permit for academic study or research in national forest reserve under Section 17",
    path: "/apply/section_17",
  },
  {
    key: "section_18",
    icon: Leaf,
    titleTh: "มาตรา 18",
    titleEn: "Section 18",
    subtitleTh: "การผ่านทาง ใช้ทาง และเลี้ยงสัตว์",
    subtitleEn: "Passage, road use, and animal grazing",
    descTh: "การขออนุญาตเข้าทำประโยชน์เกี่ยวกับเรื่องการเข้าไป การผ่านหรือการใช้ทาง และการนำหรือปล่อยสัตว์เลี้ยง ภายในเขตป่าสงวนแห่งชาติตามมาตรา 18",
    descEn: "Permit for passage, road use, and animal grazing in national forest reserve under Section 18",
    path: "/apply/section_18",
  },
  {
    key: "section_20",
    icon: TreePine,
    titleTh: "มาตรา 20",
    titleEn: "Section 20",
    subtitleTh: "ปลูกสร้างสวนป่าและปลูกไม้ยืนต้น",
    subtitleEn: "Forest plantation and tree planting",
    descTh: "ขออนุญาตทำการปลูกสร้างสวนป่าหรือปลูกไม้ยืนต้นภายในเขตป่าสงวนแห่งชาติ ตามมาตรา 20",
    descEn: "Permit for forest plantation or perennial tree planting in national forest reserve under Section 20",
    path: "/apply/section_20",
  },
];

export default function Home() {
  const { user, loading } = useAuth();
  const { t, language } = useI18n();
  const { theme } = useTheme();
  const [, setLocation] = useLocation();
  const [currentSlide, setCurrentSlide] = useState(0);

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

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50/80 to-white dark:from-gray-900 dark:to-gray-950">
      {/* ─── Hero Banner with Carousel ─── */}
      <section className="relative w-full overflow-hidden" style={{ height: "340px" }}>
        {/* Background images */}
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
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/30 to-transparent" />

        {/* Content */}
        <div className="relative z-10 flex flex-col items-center justify-center h-full text-center px-4">
          <img
            src={RFD_EMBLEM}
            alt="กรมป่าไม้"
            className="w-24 h-24 rounded-full object-contain bg-white/90 p-1 shadow-lg mb-4"
          />
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2 drop-shadow-lg">
            {isTh ? "บริการยื่นคำขออนุญาตใช้พื้นที่ป่าไม้ออนไลน์" : "Online Forest Area Permit Application Service"}
          </h1>
          <Button
            onClick={() => {
              if (user) {
                setLocation("/services");
              } else {
                window.location.href = getLoginUrl();
              }
            }}
            className="mt-4 bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-lg text-lg font-semibold shadow-lg"
          >
            {isTh ? "ยื่นใบอนุญาต" : "Apply for Permit"}
          </Button>
        </div>

        {/* Carousel controls */}
        <button
          onClick={prevSlide}
          className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-white/30 hover:bg-white/50 rounded-full p-2 transition-colors"
        >
          <ChevronLeft className="w-6 h-6 text-white" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-white/30 hover:bg-white/50 rounded-full p-2 transition-colors"
        >
          <ChevronRight className="w-6 h-6 text-white" />
        </button>

        {/* Dots */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2">
          {BANNER_IMAGES.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentSlide(i)}
              className={`w-3 h-3 rounded-full transition-all ${
                i === currentSlide ? "bg-white scale-110" : "bg-white/50"
              }`}
            />
          ))}
        </div>
      </section>

      {/* ─── Category 1: เขตป่า (Forest Area) ─── */}
      <section className="max-w-6xl mx-auto px-4 pt-10 pb-6">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-6 flex items-center gap-2">
          <TreePine className="w-7 h-7 text-emerald-600" />
          {isTh ? "การขออนุญาตเข้าทำประโยชน์เขตป่า" : "Forest Area Utilization Permits"}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {FOREST_SERVICES.map((svc) => (
            <div
              key={svc.key}
              className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow overflow-hidden"
            >
              <div className="p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                    <svc.icon className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">
                      {isTh ? svc.titleTh : svc.titleEn}
                    </h3>
                  </div>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 leading-relaxed">
                  {isTh ? svc.descTh : svc.descEn}
                </p>
                <Button
                  onClick={() => {
                    if (user) {
                      setLocation(svc.path);
                    } else {
                      window.location.href = getLoginUrl();
                    }
                  }}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg px-5 py-2 text-sm font-medium"
                >
                  {isTh ? "ยื่นขอใบอนุญาต" : "Apply for Permit"}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── Category 2: เขตป่าสงวน (Forest Reserve) ─── */}
      <section className="max-w-6xl mx-auto px-4 pt-4 pb-10">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-6 flex items-center gap-2">
          <Shield className="w-7 h-7 text-emerald-600" />
          {isTh ? "การขออนุญาตเข้าทำประโยชน์เขตป่าสงวน" : "Forest Reserve Utilization Permits"}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {RESERVE_SERVICES.map((svc) => (
            <div
              key={svc.key}
              className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow overflow-hidden"
            >
              <div className="p-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-12 h-12 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                    <svc.icon className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">
                      {isTh ? svc.titleTh : svc.titleEn}
                    </h3>
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                      {isTh ? svc.subtitleTh : svc.subtitleEn}
                    </p>
                  </div>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 leading-relaxed">
                  {isTh ? svc.descTh : svc.descEn}
                </p>
                <Button
                  onClick={() => {
                    if (user) {
                      setLocation(svc.path);
                    } else {
                      window.location.href = getLoginUrl();
                    }
                  }}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg px-5 py-2 text-sm font-medium"
                >
                  {isTh ? "ยื่นขอใบอนุญาต" : "Apply for Permit"}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── Officer Portal Section ─── */}
      <section className="max-w-6xl mx-auto px-4 pt-4 pb-10">
        <div className="bg-gradient-to-r from-emerald-800 to-emerald-900 dark:from-gray-800 dark:to-gray-900 rounded-2xl p-8 shadow-lg">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl bg-white/10 flex items-center justify-center">
                <Shield className="w-8 h-8 text-emerald-200" />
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
              <Mountain className="w-5 h-5 text-emerald-300 mx-auto mb-1" />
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
              <a href="/pdpa" className="hover:text-white transition-colors">
                {isTh ? "นโยบายเว็บไซต์" : "Website Policy"}
              </a>
              <span className="hidden md:inline">|</span>
              <a href="/pdpa" className="hover:text-white transition-colors">
                {isTh ? "นโยบายคุ้มครองข้อมูลส่วนบุคคล" : "Privacy Policy"}
              </a>
              <span className="hidden md:inline">|</span>
              <a href="/pdpa" className="hover:text-white transition-colors">
                {isTh ? "นโยบายการรักษาความมั่นคงปลอดภัยเว็บไซต์" : "Security Policy"}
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
