import { useAuth } from "@/_core/hooks/useAuth";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocation, useParams } from "wouter";
import {
  FileText, CheckCircle2, AlertCircle, Download, ArrowRight, ArrowLeft,
  ChevronRight, Info, BookOpen, ClipboardList, Camera, MapPin, Building2,
} from "lucide-react";
import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface DocRequirement {
  nameTh: string;
  nameEn: string;
  descTh: string;
  descEn: string;
  tipsTh: string[];
  tipsEn: string[];
  required: boolean;
  sampleUrl?: string;
}

interface ServiceGuide {
  key: string;
  steps: { titleTh: string; titleEn: string; descTh: string; descEn: string }[];
  documents: DocRequirement[];
}

const serviceGuides: Record<string, ServiceGuide> = {
  section_4_1_bangkok: {
    key: "section_4_1_bangkok",
    steps: [
      { titleTh: "ตรวจสอบคุณสมบัติ", titleEn: "Check Eligibility", descTh: "ตรวจสอบว่าพื้นที่อยู่ในเขตป่าตาม พ.ร.บ. ป่าไม้ พ.ศ. 2484 มาตรา 4(1) ในเขตกรุงเทพมหานคร", descEn: "Verify that the area falls under Forest Act B.E. 2484 Section 4(1) in Bangkok" },
      { titleTh: "เตรียมเอกสาร", titleEn: "Prepare Documents", descTh: "รวบรวมเอกสารตามรายการด้านล่าง ถ่ายสำเนาให้ชัดเจน", descEn: "Gather documents as listed below, make clear copies" },
      { titleTh: "กรอกแบบฟอร์ม", titleEn: "Fill Application", descTh: "กรอกแบบฟอร์ม ป.84-1 (คำขออนุญาต) ผ่านระบบออนไลน์", descEn: "Fill out Form P.84-1 (Application) via online system" },
      { titleTh: "ยื่นคำขอ", titleEn: "Submit", descTh: "อัปโหลดเอกสารและยื่นคำขอ ระบบจะตรวจสอบเบื้องต้นอัตโนมัติ", descEn: "Upload documents and submit, system will auto-verify" },
    ],
    documents: [
      { nameTh: "สำเนาบัตรประจำตัวประชาชน", nameEn: "ID Card Copy", descTh: "สำเนาบัตรประชาชนของผู้ขออนุญาต พร้อมรับรองสำเนาถูกต้อง", descEn: "Copy of applicant's ID card, certified true copy", tipsTh: ["ต้องยังไม่หมดอายุ", "ลงนามรับรองสำเนาถูกต้อง", "สแกนหรือถ่ายภาพให้ชัดเจน ไม่เบลอ"], tipsEn: ["Must not be expired", "Sign certified true copy", "Scan or photo must be clear"], required: true },
      { nameTh: "สำเนาทะเบียนบ้าน", nameEn: "House Registration", descTh: "สำเนาทะเบียนบ้านของผู้ขออนุญาต", descEn: "Copy of applicant's house registration", tipsTh: ["หน้าที่มีชื่อผู้ขอ", "รับรองสำเนาถูกต้อง"], tipsEn: ["Page with applicant's name", "Certified true copy"], required: true },
      { nameTh: "แผนที่แสดงพื้นที่ขออนุญาต", nameEn: "Area Map", descTh: "แผนที่แสดงตำแหน่งและขอบเขตพื้นที่ที่ขออนุญาต มาตราส่วน 1:50,000 หรือ 1:4,000", descEn: "Map showing location and boundary of requested area, scale 1:50,000 or 1:4,000", tipsTh: ["ใช้แผนที่ภูมิศาสตร์ทหาร หรือ Google Maps ก็ได้", "ระบุพิกัดให้ชัดเจน", "ทำเครื่องหมายขอบเขตพื้นที่"], tipsEn: ["Military geographic map or Google Maps accepted", "Clearly mark coordinates", "Mark area boundaries"], required: true },
      { nameTh: "แผนผังโครงการ", nameEn: "Project Plan", descTh: "แผนผังแสดงรายละเอียดโครงการที่จะดำเนินการในพื้นที่", descEn: "Layout showing project details to be implemented in the area", tipsTh: ["แสดงอาคาร/สิ่งปลูกสร้างที่จะก่อสร้าง", "ระบุขนาดพื้นที่ใช้สอย"], tipsEn: ["Show buildings/structures to be constructed", "Specify usable area size"], required: true },
      { nameTh: "หนังสือรับรองนิติบุคคล (กรณีนิติบุคคล)", nameEn: "Company Registration (Juristic Person)", descTh: "หนังสือรับรองการจดทะเบียนนิติบุคคล ออกไม่เกิน 6 เดือน", descEn: "Company registration certificate, issued within 6 months", tipsTh: ["ออกโดยกรมพัฒนาธุรกิจการค้า", "ไม่เกิน 6 เดือน"], tipsEn: ["Issued by Department of Business Development", "Not older than 6 months"], required: false },
      { nameTh: "หนังสือมอบอำนาจ (ถ้ามี)", nameEn: "Power of Attorney (if applicable)", descTh: "กรณีมอบอำนาจให้ผู้อื่นดำเนินการแทน ติดอากรแสตมป์ 30 บาท", descEn: "If authorizing another person, affix 30 THB revenue stamp", tipsTh: ["ติดอากรแสตมป์ 30 บาท", "แนบสำเนาบัตรผู้รับมอบอำนาจ"], tipsEn: ["Affix 30 THB revenue stamp", "Attach ID copy of authorized person"], required: false },
    ],
  },
  section_4_1_regional: {
    key: "section_4_1_regional",
    steps: [
      { titleTh: "ตรวจสอบพื้นที่", titleEn: "Check Area", descTh: "ตรวจสอบว่าพื้นที่อยู่ในเขตป่าตาม พ.ร.บ. ป่าไม้ มาตรา 4(1) ในเขตภูมิภาค", descEn: "Verify area falls under Forest Act Section 4(1) in regional areas" },
      { titleTh: "เตรียมเอกสาร", titleEn: "Prepare Documents", descTh: "รวบรวมเอกสารตามรายการ เอกสารเหมือน ม.4(1) กรุงเทพฯ แต่ยื่นที่ สจป.", descEn: "Gather documents, same as Sec.4(1) Bangkok but submit to regional office" },
      { titleTh: "กรอกแบบฟอร์ม", titleEn: "Fill Application", descTh: "กรอกแบบฟอร์ม ป.84-1 ผ่านระบบออนไลน์", descEn: "Fill out Form P.84-1 via online system" },
      { titleTh: "ยื่นคำขอ", titleEn: "Submit", descTh: "ยื่นผ่านระบบออนไลน์ ระบบจะส่งไปยัง สจป. ที่รับผิดชอบอัตโนมัติ", descEn: "Submit online, system auto-routes to responsible regional office" },
    ],
    documents: [
      { nameTh: "สำเนาบัตรประจำตัวประชาชน", nameEn: "ID Card Copy", descTh: "สำเนาบัตรประชาชนของผู้ขออนุญาต", descEn: "Copy of applicant's ID card", tipsTh: ["ยังไม่หมดอายุ", "รับรองสำเนาถูกต้อง"], tipsEn: ["Not expired", "Certified true copy"], required: true },
      { nameTh: "สำเนาทะเบียนบ้าน", nameEn: "House Registration", descTh: "สำเนาทะเบียนบ้าน", descEn: "House registration copy", tipsTh: ["หน้าที่มีชื่อผู้ขอ"], tipsEn: ["Page with applicant name"], required: true },
      { nameTh: "แผนที่แสดงพื้นที่", nameEn: "Area Map", descTh: "แผนที่แสดงตำแหน่งพื้นที่ขออนุญาต", descEn: "Map showing requested area location", tipsTh: ["ระบุพิกัด GPS ถ้าเป็นไปได้", "มาตราส่วนที่ชัดเจน"], tipsEn: ["Include GPS coordinates if possible", "Clear scale"], required: true },
      { nameTh: "แผนผังโครงการ", nameEn: "Project Plan", descTh: "แผนผังแสดงรายละเอียดการใช้ประโยชน์", descEn: "Layout showing utilization details", tipsTh: ["แสดงการใช้ประโยชน์แต่ละส่วน"], tipsEn: ["Show each utilization section"], required: true },
    ],
  },
  section_13_1: {
    key: "section_13_1",
    steps: [
      { titleTh: "ตรวจสอบสิทธิ์", titleEn: "Check Authorization", descTh: "ต้องเป็นส่วนราชการหรือหน่วยงานรัฐที่มีความจำเป็นต้องใช้พื้นที่ป่าสงวน", descEn: "Must be a government agency requiring forest reserve area" },
      { titleTh: "เตรียมเอกสาร", titleEn: "Prepare Documents", descTh: "เตรียมหนังสือขอใช้พื้นที่จากหัวหน้าส่วนราชการ พร้อมแผนโครงการ", descEn: "Prepare area request letter from agency head with project plan" },
      { titleTh: "กรอกแบบฟอร์ม", titleEn: "Fill Application", descTh: "กรอกแบบฟอร์มขอใช้พื้นที่ป่าสงวนแห่งชาติ ม.13/1", descEn: "Fill out National Forest Reserve Area Use Form Sec.13/1" },
      { titleTh: "ยื่นคำขอ", titleEn: "Submit", descTh: "ยื่นผ่านระบบ พร้อมเอกสารประกอบ", descEn: "Submit via system with supporting documents" },
    ],
    documents: [
      { nameTh: "หนังสือขอใช้พื้นที่จากหัวหน้าส่วนราชการ", nameEn: "Area Request Letter from Agency Head", descTh: "หนังสือราชการลงนามโดยหัวหน้าส่วนราชการระดับกรมขึ้นไป", descEn: "Official letter signed by department-level agency head or above", tipsTh: ["ลงนามโดยอธิบดีหรือผู้มีอำนาจ", "ระบุวัตถุประสงค์ชัดเจน"], tipsEn: ["Signed by Director-General or authorized person", "Clearly state purpose"], required: true },
      { nameTh: "แผนที่แสดงพื้นที่", nameEn: "Area Map", descTh: "แผนที่ 1:50,000 แสดงตำแหน่งพื้นที่", descEn: "1:50,000 scale map showing area location", tipsTh: ["ระบุขอบเขตชัดเจน", "แสดงพื้นที่ป่าสงวนที่เกี่ยวข้อง"], tipsEn: ["Clear boundaries", "Show related forest reserve area"], required: true },
      { nameTh: "แผนโครงการ", nameEn: "Project Plan", descTh: "รายละเอียดโครงการที่จะดำเนินการ งบประมาณ ระยะเวลา", descEn: "Project details, budget, timeline", tipsTh: ["ระบุงบประมาณ", "ระบุระยะเวลาดำเนินการ", "แผนการฟื้นฟูพื้นที่หลังใช้งาน"], tipsEn: ["Specify budget", "Specify timeline", "Area restoration plan after use"], required: true },
    ],
  },
  section_16: {
    key: "section_16",
    steps: [
      { titleTh: "ตรวจสอบพื้นที่", titleEn: "Check Area", descTh: "ตรวจสอบว่าพื้นที่อยู่ในเขตป่าสงวนแห่งชาติ ตาม พ.ร.บ. ป่าสงวนแห่งชาติ มาตรา 16", descEn: "Verify area is in National Forest Reserve under Section 16" },
      { titleTh: "เตรียมเอกสาร", titleEn: "Prepare Documents", descTh: "เตรียมเอกสารตามรายการ รวมถึงรายงานผลกระทบสิ่งแวดล้อม (ถ้ากำหนด)", descEn: "Prepare documents including environmental impact report (if required)" },
      { titleTh: "กรอกแบบฟอร์ม", titleEn: "Fill Application", descTh: "กรอกแบบฟอร์ม ป.ส.17-1 ผ่านระบบออนไลน์", descEn: "Fill out Form P.S.17-1 via online system" },
      { titleTh: "ยื่นคำขอ", titleEn: "Submit", descTh: "ยื่นผ่านระบบ รอเจ้าหน้าที่ตรวจสอบเอกสารและนัดตรวจพื้นที่", descEn: "Submit and wait for document review and site inspection scheduling" },
    ],
    documents: [
      { nameTh: "สำเนาบัตรประจำตัวประชาชน", nameEn: "ID Card Copy", descTh: "สำเนาบัตรประชาชน รับรองสำเนาถูกต้อง", descEn: "ID card copy, certified true copy", tipsTh: ["ยังไม่หมดอายุ"], tipsEn: ["Not expired"], required: true },
      { nameTh: "สำเนาทะเบียนบ้าน", nameEn: "House Registration", descTh: "สำเนาทะเบียนบ้าน", descEn: "House registration copy", tipsTh: ["หน้าที่มีชื่อผู้ขอ"], tipsEn: ["Page with applicant name"], required: true },
      { nameTh: "แผนที่แสดงพื้นที่ป่าสงวน", nameEn: "Forest Reserve Map", descTh: "แผนที่แสดงตำแหน่งในเขตป่าสงวนแห่งชาติ", descEn: "Map showing location within national forest reserve", tipsTh: ["ระบุชื่อป่าสงวน", "แสดงขอบเขตที่ขอ"], tipsEn: ["Name the forest reserve", "Show requested boundary"], required: true },
      { nameTh: "แผนผังโครงการ", nameEn: "Project Plan", descTh: "แผนผังการใช้ประโยชน์ในพื้นที่", descEn: "Area utilization plan", tipsTh: ["แสดงรายละเอียดการใช้ประโยชน์"], tipsEn: ["Show utilization details"], required: true },
      { nameTh: "รายงานผลกระทบสิ่งแวดล้อม (IEE/EIA)", nameEn: "Environmental Report (IEE/EIA)", descTh: "รายงาน IEE หรือ EIA ตามที่กฎหมายกำหนด (กรณีโครงการขนาดใหญ่)", descEn: "IEE or EIA report as required by law (for large projects)", tipsTh: ["จำเป็นเฉพาะโครงการขนาดใหญ่", "จัดทำโดยบริษัทที่ได้รับอนุญาต"], tipsEn: ["Required only for large projects", "Prepared by licensed company"], required: false },
    ],
  },
  section_17: {
    key: "section_17",
    steps: [
      { titleTh: "ตรวจสอบคุณสมบัติ", titleEn: "Check Eligibility", descTh: "ผู้ขอต้องเป็นนักวิจัย สถาบันการศึกษา หรือหน่วยงานที่เกี่ยวข้อง", descEn: "Applicant must be a researcher, educational institution, or related agency" },
      { titleTh: "เตรียมเอกสาร", titleEn: "Prepare Documents", descTh: "เตรียมโครงร่างงานวิจัย หนังสือรับรองจากสถาบัน", descEn: "Prepare research proposal, institutional endorsement letter" },
      { titleTh: "กรอกแบบฟอร์ม", titleEn: "Fill Application", descTh: "กรอกแบบฟอร์มขออนุญาตศึกษาวิจัย ม.17", descEn: "Fill out Research Permit Form Sec.17" },
      { titleTh: "ยื่นคำขอ", titleEn: "Submit", descTh: "ยื่นผ่านระบบ รอเจ้าหน้าที่พิจารณา", descEn: "Submit via system, await officer review" },
    ],
    documents: [
      { nameTh: "โครงร่างงานวิจัย (Research Proposal)", nameEn: "Research Proposal", descTh: "รายละเอียดโครงการวิจัย วัตถุประสงค์ วิธีการ ระยะเวลา", descEn: "Research details, objectives, methodology, timeline", tipsTh: ["ระบุพื้นที่วิจัยชัดเจน", "ระบุจำนวนผู้เข้าร่วม", "ระบุผลกระทบต่อป่า (ถ้ามี)"], tipsEn: ["Clearly specify research area", "Number of participants", "Impact on forest (if any)"], required: true },
      { nameTh: "หนังสือรับรองจากสถาบัน", nameEn: "Institutional Endorsement", descTh: "หนังสือรับรองจากมหาวิทยาลัยหรือสถาบันวิจัย", descEn: "Endorsement letter from university or research institute", tipsTh: ["ลงนามโดยผู้มีอำนาจ"], tipsEn: ["Signed by authorized person"], required: true },
      { nameTh: "สำเนาบัตรประจำตัว", nameEn: "ID Card Copy", descTh: "สำเนาบัตรประชาชนหรือหนังสือเดินทาง (กรณีชาวต่างชาติ)", descEn: "ID card or passport copy (for foreigners)", tipsTh: ["ชาวต่างชาติใช้หนังสือเดินทาง"], tipsEn: ["Foreigners use passport"], required: true },
      { nameTh: "แผนที่พื้นที่วิจัย", nameEn: "Research Area Map", descTh: "แผนที่แสดงพื้นที่ที่จะทำการวิจัย", descEn: "Map showing research area", tipsTh: ["ระบุพิกัด GPS"], tipsEn: ["Include GPS coordinates"], required: true },
    ],
  },
  section_18: {
    key: "section_18",
    steps: [
      { titleTh: "ตรวจสอบพื้นที่", titleEn: "Check Area", descTh: "ตรวจสอบว่าพื้นที่อยู่ในเขตป่าสงวนแห่งชาติ ตามมาตรา 18", descEn: "Verify area is in national forest reserve under Section 18" },
      { titleTh: "เตรียมเอกสาร", titleEn: "Prepare Documents", descTh: "เตรียมเอกสารตามรายการ", descEn: "Prepare documents as listed" },
      { titleTh: "กรอกแบบฟอร์ม", titleEn: "Fill Application", descTh: "กรอกแบบฟอร์มขอใช้ประโยชน์ ม.18", descEn: "Fill out Use Permit Form Sec.18" },
      { titleTh: "ยื่นคำขอ", titleEn: "Submit", descTh: "ยื่นผ่านระบบ", descEn: "Submit via system" },
    ],
    documents: [
      { nameTh: "สำเนาบัตรประจำตัวประชาชน", nameEn: "ID Card Copy", descTh: "สำเนาบัตรประชาชน", descEn: "ID card copy", tipsTh: ["รับรองสำเนาถูกต้อง"], tipsEn: ["Certified true copy"], required: true },
      { nameTh: "สำเนาทะเบียนบ้าน", nameEn: "House Registration", descTh: "สำเนาทะเบียนบ้าน", descEn: "House registration copy", tipsTh: ["หน้าที่มีชื่อผู้ขอ"], tipsEn: ["Page with applicant name"], required: true },
      { nameTh: "แผนที่แสดงพื้นที่", nameEn: "Area Map", descTh: "แผนที่แสดงตำแหน่งพื้นที่ขออนุญาต", descEn: "Map showing requested area", tipsTh: ["ระบุพิกัด GPS"], tipsEn: ["Include GPS coordinates"], required: true },
      { nameTh: "แผนผังโครงการ", nameEn: "Project Plan", descTh: "แผนผังการใช้ประโยชน์", descEn: "Utilization plan", tipsTh: ["แสดงรายละเอียดการใช้ประโยชน์"], tipsEn: ["Show utilization details"], required: true },
    ],
  },
  section_20: {
    key: "section_20",
    steps: [
      { titleTh: "ตรวจสอบพื้นที่", titleEn: "Check Area", descTh: "ตรวจสอบว่าพื้นที่เหมาะสมสำหรับการปลูกสร้างสวนป่า ตามมาตรา 20", descEn: "Verify area is suitable for forest plantation under Section 20" },
      { titleTh: "เตรียมเอกสาร", titleEn: "Prepare Documents", descTh: "เตรียมเอกสารและแผนการปลูกสร้างสวนป่า", descEn: "Prepare documents and forest plantation plan" },
      { titleTh: "กรอกแบบฟอร์ม", titleEn: "Fill Application", descTh: "กรอกแบบฟอร์มขออนุญาตปลูกสร้างสวนป่า ม.20", descEn: "Fill out Forest Plantation Permit Form Sec.20" },
      { titleTh: "ยื่นคำขอ", titleEn: "Submit", descTh: "ยื่นผ่านระบบ", descEn: "Submit via system" },
    ],
    documents: [
      { nameTh: "สำเนาบัตรประจำตัวประชาชน", nameEn: "ID Card Copy", descTh: "สำเนาบัตรประชาชน", descEn: "ID card copy", tipsTh: ["รับรองสำเนาถูกต้อง"], tipsEn: ["Certified true copy"], required: true },
      { nameTh: "สำเนาทะเบียนบ้าน", nameEn: "House Registration", descTh: "สำเนาทะเบียนบ้าน", descEn: "House registration copy", tipsTh: ["หน้าที่มีชื่อผู้ขอ"], tipsEn: ["Page with applicant name"], required: true },
      { nameTh: "แผนที่แสดงพื้นที่", nameEn: "Area Map", descTh: "แผนที่แสดงพื้นที่ที่จะปลูกสร้างสวนป่า", descEn: "Map showing forest plantation area", tipsTh: ["ระบุพิกัด GPS", "แสดงขอบเขตชัดเจน"], tipsEn: ["Include GPS coordinates", "Show clear boundaries"], required: true },
      { nameTh: "แผนการปลูกสร้างสวนป่า", nameEn: "Plantation Plan", descTh: "รายละเอียดชนิดไม้ที่จะปลูก จำนวน ระยะปลูก", descEn: "Details of tree species, quantity, spacing", tipsTh: ["ระบุชนิดไม้", "ระบุจำนวนต้นต่อไร่", "แผนการดูแลรักษา"], tipsEn: ["Specify tree species", "Trees per rai", "Maintenance plan"], required: true },
    ],
  },
};

export default function DocumentGuide() {
  const { language } = useI18n();
  const [, setLocation] = useLocation();
  const params = useParams<{ serviceType?: string }>();
  const [selectedService, setSelectedService] = useState<string>(params.serviceType || "");
  const [currentStep, setCurrentStep] = useState(0);

  const guide = selectedService ? serviceGuides[selectedService] : null;
  const isEn = language === "en";

  const serviceList = useMemo(() => [
    { key: "section_4_1_bangkok", labelTh: "ม.4(1) กรุงเทพฯ - ทำประโยชน์ในเขตป่า", labelEn: "Sec.4(1) Bangkok - Forest Utilization" },
    { key: "section_4_1_regional", labelTh: "ม.4(1) ภูมิภาค - ทำประโยชน์ในเขตป่า", labelEn: "Sec.4(1) Regional - Forest Utilization" },
    { key: "section_13_1", labelTh: "ม.13/1 - ใช้พื้นที่ป่าสงวน (ส่วนราชการ)", labelEn: "Sec.13/1 - Gov. Forest Reserve Use" },
    { key: "section_16", labelTh: "ม.16 - ทำประโยชน์ในเขตป่าสงวน", labelEn: "Sec.16 - Forest Reserve Utilization" },
    { key: "section_17", labelTh: "ม.17 - ศึกษาวิจัยในเขตป่าสงวน", labelEn: "Sec.17 - Forest Reserve Research" },
    { key: "section_18", labelTh: "ม.18 - ใช้ประโยชน์ในเขตป่าสงวน", labelEn: "Sec.18 - Forest Reserve Use" },
    { key: "section_20", labelTh: "ม.20 - ปลูกสร้างสวนป่า", labelEn: "Sec.20 - Forest Plantation" },
  ], []);

  if (!selectedService) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3 mb-2">
          <BookOpen className="h-6 w-6 text-primary" />
          <h1 className="text-2xl font-bold text-foreground">
            {isEn ? "Document Preparation Guide" : "คู่มือเตรียมเอกสาร"}
          </h1>
        </div>
        <p className="text-muted-foreground">
          {isEn
            ? "Select a service type to view the step-by-step document preparation guide"
            : "เลือกประเภทบริการเพื่อดูคู่มือเตรียมเอกสารทีละขั้นตอน"}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {serviceList.map((svc) => (
            <Card
              key={svc.key}
              className="cursor-pointer hover:shadow-md hover:border-primary/30 transition-all"
              onClick={() => { setSelectedService(svc.key); setCurrentStep(0); }}
            >
              <CardContent className="p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <ClipboardList className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">{isEn ? svc.labelEn : svc.labelTh}</h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    {serviceGuides[svc.key]?.documents.length || 0} {isEn ? "documents required" : "เอกสารที่ต้องใช้"}
                  </p>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground ml-auto" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!guide) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => { setSelectedService(""); setCurrentStep(0); }}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-xl font-bold text-foreground">
            {isEn ? "Document Guide" : "คู่มือเตรียมเอกสาร"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isEn ? serviceList.find(s => s.key === selectedService)?.labelEn : serviceList.find(s => s.key === selectedService)?.labelTh}
          </p>
        </div>
      </div>

      {/* Step Progress */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {guide.steps.map((step, i) => (
          <button
            key={i}
            onClick={() => setCurrentStep(i)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
              currentStep === i
                ? "bg-primary text-primary-foreground shadow-md"
                : currentStep > i
                ? "bg-primary/10 text-primary"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {currentStep > i ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <span className="w-5 h-5 rounded-full border-2 border-current flex items-center justify-center text-xs">{i + 1}</span>
            )}
            {isEn ? step.titleEn : step.titleTh}
          </button>
        ))}
      </div>

      {/* Step Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
        >
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                  {currentStep + 1}
                </span>
                {isEn ? guide.steps[currentStep].titleEn : guide.steps[currentStep].titleTh}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-6">
                {isEn ? guide.steps[currentStep].descEn : guide.steps[currentStep].descTh}
              </p>

              {/* Show document checklist on step 2 (Prepare Documents) */}
              {currentStep === 1 && (
                <div className="space-y-4">
                  <h3 className="font-semibold text-foreground flex items-center gap-2">
                    <ClipboardList className="h-5 w-5 text-primary" />
                    {isEn ? "Required Documents Checklist" : "รายการเอกสารที่ต้องเตรียม"}
                  </h3>
                  {guide.documents.map((doc, i) => (
                    <Card key={i} className="bg-muted/30 border-border">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${doc.required ? "bg-red-100 dark:bg-red-900/30" : "bg-blue-100 dark:bg-blue-900/30"}`}>
                            {doc.required ? (
                              <AlertCircle className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />
                            ) : (
                              <Info className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-medium text-foreground text-sm">
                                {isEn ? doc.nameEn : doc.nameTh}
                              </h4>
                              <span className={`text-[10px] px-2 py-0.5 rounded-full ${doc.required ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" : "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"}`}>
                                {doc.required ? (isEn ? "Required" : "จำเป็น") : (isEn ? "Optional" : "ถ้ามี")}
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground mb-2">
                              {isEn ? doc.descEn : doc.descTh}
                            </p>
                            <div className="bg-background rounded-lg p-3 border border-border">
                              <p className="text-xs font-medium text-foreground mb-1.5 flex items-center gap-1">
                                <Info className="h-3 w-3 text-primary" />
                                {isEn ? "Preparation Tips:" : "คำแนะนำในการเตรียม:"}
                              </p>
                              <ul className="space-y-1">
                                {(isEn ? doc.tipsEn : doc.tipsTh).map((tip, j) => (
                                  <li key={j} className="text-xs text-muted-foreground flex items-start gap-1.5">
                                    <CheckCircle2 className="h-3 w-3 text-green-500 shrink-0 mt-0.5" />
                                    {tip}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              {/* Show CTA on last step */}
              {currentStep === guide.steps.length - 1 && (
                <div className="bg-primary/5 rounded-xl p-6 text-center border border-primary/20">
                  <CheckCircle2 className="h-10 w-10 text-primary mx-auto mb-3" />
                  <h3 className="font-bold text-foreground mb-2">
                    {isEn ? "Ready to Apply!" : "พร้อมยื่นคำขอแล้ว!"}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    {isEn
                      ? "You've reviewed all the steps. Click below to start your application."
                      : "คุณได้ตรวจสอบทุกขั้นตอนแล้ว คลิกด้านล่างเพื่อเริ่มยื่นคำขอ"}
                  </p>
                  <Button
                    onClick={() => setLocation(`/apply/${selectedService}`)}
                    className="bg-gradient-to-r from-green-600 to-emerald-700 text-white"
                  >
                    {isEn ? "Start Application" : "เริ่มยื่นคำขอ"} <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
          disabled={currentStep === 0}
        >
          <ArrowLeft className="h-4 w-4 mr-2" /> {isEn ? "Previous" : "ก่อนหน้า"}
        </Button>
        <span className="text-sm text-muted-foreground">
          {currentStep + 1} / {guide.steps.length}
        </span>
        <Button
          onClick={() => setCurrentStep(Math.min(guide.steps.length - 1, currentStep + 1))}
          disabled={currentStep === guide.steps.length - 1}
        >
          {isEn ? "Next" : "ถัดไป"} <ArrowRight className="h-4 w-4 ml-2" />
        </Button>
      </div>
    </div>
  );
}
