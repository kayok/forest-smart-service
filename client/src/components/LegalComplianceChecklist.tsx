import { useState, useMemo } from "react";
import { CheckCircle2, XCircle, AlertTriangle, FileText, Shield, Scale, Clock, ChevronDown, ChevronUp, Info } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

// ─── Legal Document Requirements per Service Type ───
export type LegalDocItem = {
  key: string;
  th: string;
  en: string;
  required: boolean;
  condition?: string; // e.g., "juristic_only", "proxy_only", "area_over_50_rai", "zone_c", "watershed_1"
  legalRef: string; // กฎหมายอ้างอิง
};

export type LegalCheckSection = {
  title: { th: string; en: string };
  icon: "doc" | "area" | "env" | "legal";
  items: LegalDocItem[];
};

type OfficerResponseTemplate = {
  key: string;
  title: { th: string; en: string };
  description: { th: string; en: string };
  legalBasis: string;
  timeLimit?: string;
  template: { th: string; en: string };
};

// ─── Legal requirements by service type ───
export function getLegalRequirements(serviceType: string, applicantType?: string, areaSize?: number): LegalCheckSection[] {
  const isJuristic = applicantType === "juristic";
  const isGov = serviceType === "section_13_1";
  const isOver50Rai = (areaSize || 0) > 50;

  // Common identity documents
  const identityDocs: LegalDocItem[] = isGov ? [
    { key: "agency_request", th: "หนังสือขอใช้พื้นที่จากหัวหน้าส่วนราชการ", en: "Official Area Use Request from Agency Head", required: true, legalRef: "ม.13/1 พ.ร.บ.ป่าสงวนแห่งชาติ พ.ศ. 2507" },
    { key: "contact_id", th: "สำเนาบัตรประจำตัวเจ้าหน้าที่ของรัฐ", en: "Government Officer ID Card copy", required: true, legalRef: "กฎกระทรวง พ.ศ. 2558" },
    { key: "agency_approval", th: "หนังสืออนุมัติโครงการจากหน่วยงานต้นสังกัด", en: "Project Approval from Parent Agency", required: true, legalRef: "ม.13/1 พ.ร.บ.ป่าสงวนแห่งชาติ" },
  ] : isJuristic ? [
    { key: "company_cert", th: "หนังสือรับรองการจดทะเบียนนิติบุคคล (ออกไม่เกิน 6 เดือน)", en: "Company Registration Certificate (within 6 months)", required: true, legalRef: "กฎกระทรวง พ.ศ. 2558 ข้อ 3" },
    { key: "memorandum", th: "สำเนาหนังสือบริคณห์สนธิ/ข้อบังคับ", en: "Memorandum of Association", required: true, legalRef: "กฎกระทรวง พ.ศ. 2558 ข้อ 3" },
    { key: "shareholder_list", th: "สำเนาบัญชีรายชื่อผู้ถือหุ้น (บอจ.5)", en: "Shareholder List (Bor.Or.Jor.5)", required: true, legalRef: "กฎกระทรวง พ.ศ. 2558 ข้อ 3" },
    { key: "auth_id", th: "สำเนาบัตรประชาชนผู้มีอำนาจลงนาม", en: "Authorized Signatory's ID Card", required: true, legalRef: "กฎกระทรวง พ.ศ. 2558 ข้อ 3" },
    { key: "power_of_attorney", th: "หนังสือมอบอำนาจ พร้อมอากรแสตมป์ 30 บาท", en: "Power of Attorney with 30 THB stamp duty", required: false, condition: "proxy_only", legalRef: "กฎกระทรวง พ.ศ. 2558 ข้อ 4" },
  ] : [
    { key: "id_card", th: "สำเนาบัตรประจำตัวประชาชน (รับรองสำเนาถูกต้อง)", en: "Certified copy of National ID Card", required: true, legalRef: "กฎกระทรวง พ.ศ. 2558 ข้อ 3" },
    { key: "house_reg", th: "สำเนาทะเบียนบ้าน (รับรองสำเนาถูกต้อง)", en: "Certified copy of House Registration", required: true, legalRef: "กฎกระทรวง พ.ศ. 2558 ข้อ 3" },
    { key: "power_of_attorney", th: "หนังสือมอบอำนาจ พร้อมอากรแสตมป์ 30 บาท", en: "Power of Attorney with 30 THB stamp duty", required: false, condition: "proxy_only", legalRef: "กฎกระทรวง พ.ศ. 2558 ข้อ 4" },
  ];

  // Service-specific documents
  const serviceSpecificDocs: Record<string, LegalDocItem[]> = {
    section_4_1_bangkok: [
      { key: "application_form", th: "แบบคำขออนุญาตเข้าทำประโยชน์ในเขตป่า (ม.54)", en: "Application Form (Section 54)", required: true, legalRef: "ม.54 พ.ร.บ.ป่าไม้ พ.ศ. 2484" },
      { key: "project_detail", th: "รายละเอียดของโครงการที่ขอเข้าทำประโยชน์", en: "Project Details", required: true, legalRef: "กฎกระทรวง พ.ศ. 2558 ข้อ 5" },
      { key: "location_map", th: "แผนที่สังเขปและแผนที่มาตราส่วน 1:50,000 แสดงขอบเขตพื้นที่", en: "Sketch Map and 1:50,000 Scale Map", required: true, legalRef: "กฎกระทรวง พ.ศ. 2558 ข้อ 5" },
      { key: "area_plan", th: "แผนผังแสดงบริเวณที่ขออนุญาต", en: "Area Layout Plan", required: true, legalRef: "กฎกระทรวง พ.ศ. 2558 ข้อ 5" },
      { key: "env_measure", th: "มาตรการป้องกันและแก้ไขผลกระทบสิ่งแวดล้อม", en: "Environmental Protection Measures", required: true, legalRef: "กฎกระทรวง พ.ศ. 2558 ข้อ 6" },
      { key: "photos", th: "ภาพถ่ายสภาพพื้นที่ปัจจุบัน (ไม่น้อยกว่า 4 ภาพ)", en: "Current Site Photos (min 4)", required: true, legalRef: "กฎกระทรวง พ.ศ. 2558 ข้อ 5" },
      { key: "consent_record", th: "บันทึกยินยอมแก้ไขปัญหาเกี่ยวกับราษฎร", en: "Consent Record for Community Issues", required: true, legalRef: "ม.54 พ.ร.บ.ป่าไม้ พ.ศ. 2484" },
    ],
    section_4_1_regional: [
      { key: "application_form", th: "แบบคำขออนุญาตเข้าทำประโยชน์ในเขตป่า (ม.54)", en: "Application Form (Section 54)", required: true, legalRef: "ม.54 พ.ร.บ.ป่าไม้ พ.ศ. 2484" },
      { key: "project_detail", th: "รายละเอียดของโครงการที่ขอเข้าทำประโยชน์", en: "Project Details", required: true, legalRef: "กฎกระทรวง พ.ศ. 2558 ข้อ 5" },
      { key: "location_map", th: "แผนที่สังเขปและแผนที่มาตราส่วน 1:50,000 แสดงขอบเขตพื้นที่", en: "Sketch Map and 1:50,000 Scale Map", required: true, legalRef: "กฎกระทรวง พ.ศ. 2558 ข้อ 5" },
      { key: "area_plan", th: "แผนผังแสดงบริเวณที่ขออนุญาต", en: "Area Layout Plan", required: true, legalRef: "กฎกระทรวง พ.ศ. 2558 ข้อ 5" },
      { key: "env_measure", th: "มาตรการป้องกันและแก้ไขผลกระทบสิ่งแวดล้อม", en: "Environmental Protection Measures", required: true, legalRef: "กฎกระทรวง พ.ศ. 2558 ข้อ 6" },
      { key: "photos", th: "ภาพถ่ายสภาพพื้นที่ปัจจุบัน (ไม่น้อยกว่า 4 ภาพ)", en: "Current Site Photos (min 4)", required: true, legalRef: "กฎกระทรวง พ.ศ. 2558 ข้อ 5" },
      { key: "local_consent", th: "หนังสือยินยอมจากผู้ปกครองท้องที่ (กำนัน/ผู้ใหญ่บ้าน)", en: "Local Authority Consent Letter", required: false, legalRef: "กฎกระทรวง พ.ศ. 2558 ข้อ 7" },
      { key: "consent_record", th: "บันทึกยินยอมแก้ไขปัญหาเกี่ยวกับราษฎร", en: "Consent Record for Community Issues", required: true, legalRef: "ม.54 พ.ร.บ.ป่าไม้ พ.ศ. 2484" },
    ],
    section_13_1: [
      { key: "application_form", th: "แบบคำขอ ป.ส. 17", en: "Application Form Por.Sor.17", required: true, legalRef: "ม.13/1 พ.ร.บ.ป่าสงวนแห่งชาติ พ.ศ. 2507" },
      { key: "project_detail", th: "รายละเอียดของโครงการ", en: "Project Details", required: true, legalRef: "ม.13/1 พ.ร.บ.ป่าสงวนแห่งชาติ" },
      { key: "location_map", th: "แผนที่สังเขปและแผนที่มาตราส่วน 1:50,000", en: "Sketch Map and 1:50,000 Scale Map", required: true, legalRef: "ม.13/1 พ.ร.บ.ป่าสงวนแห่งชาติ" },
      { key: "area_plan", th: "แผนผังแสดงบริเวณที่ขอใช้พื้นที่", en: "Area Utilization Plan", required: true, legalRef: "ม.13/1 พ.ร.บ.ป่าสงวนแห่งชาติ" },
      { key: "utm_coords", th: "แผนที่แสดงพิกัดภูมิศาสตร์ UTM WGS 84 / Google Earth", en: "UTM WGS 84 Coordinates Map", required: true, legalRef: "ม.13/1 พ.ร.บ.ป่าสงวนแห่งชาติ" },
      { key: "budget_plan", th: "แผนงบประมาณโครงการ", en: "Project Budget Plan", required: true, legalRef: "ม.13/1 พ.ร.บ.ป่าสงวนแห่งชาติ" },
      { key: "rehab_plan", th: "แผนการฟื้นฟูพื้นที่หลังสิ้นสุดโครงการ", en: "Post-Project Rehabilitation Plan", required: true, legalRef: "ม.13/1 พ.ร.บ.ป่าสงวนแห่งชาติ" },
      { key: "cabinet_resolution", th: "มติ ครม./มติคณะกรรมการที่เกี่ยวข้อง (ถ้ามี)", en: "Cabinet/Committee Resolution (if any)", required: false, legalRef: "ม.13/1 พ.ร.บ.ป่าสงวนแห่งชาติ" },
    ],
    section_16: [
      { key: "application_form", th: "แบบคำขอ ป.ส. 20", en: "Application Form Por.Sor.20", required: true, legalRef: "ม.16 พ.ร.บ.ป่าสงวนแห่งชาติ พ.ศ. 2507 แก้ไข พ.ศ. 2559" },
      { key: "project_detail", th: "รายละเอียดของโครงการ", en: "Project Details", required: true, legalRef: "ม.16 พ.ร.บ.ป่าสงวนแห่งชาติ" },
      { key: "location_map", th: "แผนที่สังเขปและแผนที่มาตราส่วน 1:50,000", en: "Sketch Map and 1:50,000 Scale Map", required: true, legalRef: "ม.16 พ.ร.บ.ป่าสงวนแห่งชาติ" },
      { key: "area_plan", th: "แผนผังแสดงบริเวณที่ขออนุญาต", en: "Area Layout Plan", required: true, legalRef: "ม.16 พ.ร.บ.ป่าสงวนแห่งชาติ" },
      { key: "utm_coords", th: "พิกัดภูมิศาสตร์ UTM WGS 84 หรือ Google Earth", en: "UTM WGS 84 Coordinates", required: true, legalRef: "ม.16 พ.ร.บ.ป่าสงวนแห่งชาติ" },
      { key: "env_measure", th: "มาตรการป้องกันและแก้ไขผลกระทบสิ่งแวดล้อม", en: "Environmental Protection Measures", required: true, legalRef: "ม.16 พ.ร.บ.ป่าสงวนแห่งชาติ" },
      { key: "photos", th: "ภาพถ่ายสภาพพื้นที่ปัจจุบัน", en: "Current Site Photos", required: true, legalRef: "ม.16 พ.ร.บ.ป่าสงวนแห่งชาติ" },
      { key: "rehab_plan", th: "แผนการฟื้นฟูสภาพป่าหลังสิ้นสุดการอนุญาต", en: "Forest Rehabilitation Plan", required: true, legalRef: "ม.16 พ.ร.บ.ป่าสงวนแห่งชาติ" },
    ],
    section_17: [
      { key: "application_form", th: "แบบคำขออนุญาตศึกษาวิจัยในเขตป่าสงวน", en: "Research Permit Application Form", required: true, legalRef: "ม.17 พ.ร.บ.ป่าสงวนแห่งชาติ พ.ศ. 2507" },
      { key: "research_proposal", th: "โครงร่างการวิจัย/แผนการศึกษาวิจัยฉบับเต็ม", en: "Full Research Proposal", required: true, legalRef: "ม.17 พ.ร.บ.ป่าสงวนแห่งชาติ" },
      { key: "institution_cert", th: "หนังสือรับรองจากสถาบัน/หน่วยงานต้นสังกัด", en: "Institution Certification Letter", required: true, legalRef: "ม.17 พ.ร.บ.ป่าสงวนแห่งชาติ" },
      { key: "researcher_cv", th: "ประวัติย่อของนักวิจัย/ผู้ศึกษา", en: "Researcher's CV", required: true, legalRef: "ม.17 พ.ร.บ.ป่าสงวนแห่งชาติ" },
      { key: "location_map", th: "แผนที่แสดงพื้นที่ศึกษาวิจัย", en: "Research Area Map", required: true, legalRef: "ม.17 พ.ร.บ.ป่าสงวนแห่งชาติ" },
      { key: "methodology", th: "วิธีการเก็บข้อมูล/ตัวอย่าง (ระบุชนิดพันธุ์)", en: "Data Collection Methodology", required: true, legalRef: "ม.17 พ.ร.บ.ป่าสงวนแห่งชาติ" },
      { key: "ethics_approval", th: "หนังสืออนุมัติจริยธรรมการวิจัย (ถ้ามี)", en: "Research Ethics Approval (if any)", required: false, legalRef: "ม.17 พ.ร.บ.ป่าสงวนแห่งชาติ" },
    ],
    section_18: [
      { key: "application_form", th: "แบบคำขออนุญาตใช้ประโยชน์ในเขตป่าสงวน", en: "Forest Use Permit Application Form", required: true, legalRef: "ม.18 พ.ร.บ.ป่าสงวนแห่งชาติ พ.ศ. 2507" },
      { key: "project_detail", th: "รายละเอียดของโครงการที่จะดำเนินการ", en: "Project Details", required: true, legalRef: "ม.18 พ.ร.บ.ป่าสงวนแห่งชาติ" },
      { key: "location_map", th: "แผนที่สังเขปและแผนที่มาตราส่วน 1:50,000", en: "Sketch Map and 1:50,000 Scale Map", required: true, legalRef: "ม.18 พ.ร.บ.ป่าสงวนแห่งชาติ" },
      { key: "area_plan", th: "แผนผังแสดงการใช้ประโยชน์พื้นที่โดยละเอียด", en: "Detailed Area Utilization Plan", required: true, legalRef: "ม.18 พ.ร.บ.ป่าสงวนแห่งชาติ" },
      { key: "eia_report", th: "รายงานการวิเคราะห์ผลกระทบสิ่งแวดล้อม (EIA/IEE)", en: "Environmental Impact Assessment (EIA/IEE)", required: true, legalRef: "ม.18 พ.ร.บ.ป่าสงวนแห่งชาติ" },
      { key: "rehab_plan", th: "แผนการฟื้นฟูสภาพป่าหลังสิ้นสุดการอนุญาต", en: "Forest Rehabilitation Plan", required: true, legalRef: "ม.18 พ.ร.บ.ป่าสงวนแห่งชาติ" },
      { key: "photos", th: "ภาพถ่ายสภาพพื้นที่ปัจจุบัน", en: "Current Site Photos", required: true, legalRef: "ม.18 พ.ร.บ.ป่าสงวนแห่งชาติ" },
      { key: "financial_proof", th: "หลักฐานความสามารถทางการเงิน", en: "Financial Capability Proof", required: false, legalRef: "ม.18 พ.ร.บ.ป่าสงวนแห่งชาติ" },
    ],
    section_20: [
      { key: "application_form", th: "แบบคำขออนุญาตทำสวนป่าในเขตป่าสงวน", en: "Forest Plantation Permit Application", required: true, legalRef: "ม.20 พ.ร.บ.ป่าสงวนแห่งชาติ พ.ศ. 2507" },
      { key: "plantation_plan", th: "แผนการปลูกสร้างสวนป่าโดยละเอียด", en: "Detailed Forest Plantation Plan", required: true, legalRef: "ม.20 พ.ร.บ.ป่าสงวนแห่งชาติ" },
      { key: "species_list", th: "รายชื่อชนิดไม้ที่จะปลูก พร้อมจำนวนและระยะปลูก", en: "Tree Species List with quantities", required: true, legalRef: "ม.20 พ.ร.บ.ป่าสงวนแห่งชาติ" },
      { key: "location_map", th: "แผนที่แสดงที่ตั้งพื้นที่ปลูกสร้างสวนป่า", en: "Plantation Area Location Map", required: true, legalRef: "ม.20 พ.ร.บ.ป่าสงวนแห่งชาติ" },
      { key: "area_plan", th: "แผนผังแปลงปลูก", en: "Planting Plot Layout", required: true, legalRef: "ม.20 พ.ร.บ.ป่าสงวนแห่งชาติ" },
      { key: "maintenance_plan", th: "แผนการบำรุงรักษาสวนป่า", en: "Forest Maintenance Plan", required: true, legalRef: "ม.20 พ.ร.บ.ป่าสงวนแห่งชาติ" },
      { key: "photos", th: "ภาพถ่ายสภาพพื้นที่ปัจจุบัน", en: "Current Site Photos", required: true, legalRef: "ม.20 พ.ร.บ.ป่าสงวนแห่งชาติ" },
    ],
  };

  // Environmental documents (conditional)
  const envDocs: LegalDocItem[] = [];
  if (isOver50Rai || serviceType === "section_18") {
    envDocs.push(
      { key: "ec_report", th: "รายการข้อมูลด้านสิ่งแวดล้อม (EC - Environmental Checklist)", en: "Environmental Checklist (EC)", required: isOver50Rai, condition: "area_over_50_rai", legalRef: "มติ ครม. / Zone C" },
      { key: "ear_report", th: "รายงานข้อมูลด้านสิ่งแวดล้อม (EAR - Environmental Accounting Report)", en: "Environmental Accounting Report (EAR)", required: isOver50Rai, condition: "area_over_50_rai", legalRef: "ลุ่มน้ำชั้น 1" },
    );
  }
  if (serviceType === "section_13_1" || serviceType === "section_18") {
    envDocs.push(
      { key: "eia_full", th: "รายงานการประเมินผลกระทบสิ่งแวดล้อม (EIA) ฉบับเต็ม", en: "Full Environmental Impact Assessment (EIA)", required: false, condition: "watershed_1", legalRef: "พ.ร.บ.สิ่งแวดล้อม พ.ศ. 2535" },
    );
  }

  // Legal compliance checks
  const legalChecks: LegalDocItem[] = [
    { key: "no_overlap", th: "ตรวจสอบพื้นที่ไม่ทับซ้อนกับพื้นที่อนุรักษ์/เขตอุทยาน", en: "Verify no overlap with conservation/national park areas", required: true, legalRef: "พ.ร.บ.อุทยานแห่งชาติ / พ.ร.บ.สงวนและคุ้มครองสัตว์ป่า" },
    { key: "no_dispute", th: "ตรวจสอบไม่มีข้อพิพาทกับราษฎรในพื้นที่", en: "Verify no community disputes in the area", required: true, legalRef: "ม.54 พ.ร.บ.ป่าไม้ พ.ศ. 2484" },
    { key: "area_verified", th: "ตรวจสอบขนาดพื้นที่ตรงตามคำขอ", en: "Verify area size matches application", required: true, legalRef: "กฎกระทรวง พ.ศ. 2558" },
    { key: "purpose_valid", th: "วัตถุประสงค์การใช้พื้นที่สอดคล้องกับกฎหมาย", en: "Purpose aligns with legal requirements", required: true, legalRef: serviceType.startsWith("section_4") ? "ม.54 พ.ร.บ.ป่าไม้" : "พ.ร.บ.ป่าสงวนแห่งชาติ" },
  ];

  const sections: LegalCheckSection[] = [
    {
      title: { th: "เอกสารแสดงตน", en: "Identity Documents" },
      icon: "doc",
      items: identityDocs,
    },
    {
      title: { th: "เอกสารประกอบคำขอตามประเภทบริการ", en: "Service-Specific Documents" },
      icon: "doc",
      items: serviceSpecificDocs[serviceType] || [],
    },
  ];

  if (envDocs.length > 0) {
    sections.push({
      title: { th: "เอกสารด้านสิ่งแวดล้อม", en: "Environmental Documents" },
      icon: "env",
      items: envDocs,
    });
  }

  sections.push({
    title: { th: "การตรวจสอบตามกฎหมาย", en: "Legal Compliance Checks" },
    icon: "legal",
    items: legalChecks,
  });

  return sections;
}

// ─── Officer Response Templates ───
export function getOfficerResponseTemplates(language: string): OfficerResponseTemplate[] {
  return [
    {
      key: "docs_complete_accept",
      title: { th: "เอกสารครบถ้วน - ออกใบรับคำขอ", en: "Documents Complete - Issue Receipt" },
      description: { th: "กรณีเอกสารครบถ้วนถูกต้อง ออกใบรับคำขอภายใน 5 วันทำการ", en: "When all documents are complete, issue receipt within 5 working days" },
      legalBasis: "กฎกระทรวง พ.ศ. 2558 ข้อ 8",
      timeLimit: "5 วันทำการ",
      template: {
        th: "ตรวจสอบเอกสารประกอบคำขอครบถ้วนถูกต้องแล้ว รับเรื่องเข้าสู่กระบวนการพิจารณา จะดำเนินการตรวจสอบพื้นที่จริงภายใน 60 วัน ตามกฎกระทรวงการขออนุญาตและการอนุญาตทำประโยชน์ในเขตป่า พ.ศ. 2558",
        en: "All supporting documents have been verified as complete and correct. The application has been accepted for processing. Field inspection will be conducted within 60 days per Ministerial Regulation 2015.",
      },
    },
    {
      key: "docs_incomplete",
      title: { th: "เอกสารไม่ครบ - แจ้งส่งเพิ่ม", en: "Incomplete Documents - Request Additional" },
      description: { th: "กรณีเอกสารไม่ครบ แจ้งให้ส่งเพิ่มภายใน 15 วัน", en: "When documents are incomplete, request within 15 days" },
      legalBasis: "กฎกระทรวง พ.ศ. 2558 ข้อ 9",
      timeLimit: "15 วัน",
      template: {
        th: "จากการตรวจสอบเอกสารประกอบคำขอ พบว่าเอกสารยังไม่ครบถ้วน กรุณาจัดส่งเอกสารเพิ่มเติมดังต่อไปนี้ภายใน 15 วัน นับแต่วันที่ได้รับแจ้ง หากไม่ดำเนินการภายในกำหนดจะถือว่าสละสิทธิ์ในการยื่นคำขอ ตามกฎกระทรวง พ.ศ. 2558",
        en: "Upon reviewing the application documents, we found them to be incomplete. Please submit the following additional documents within 15 days of this notification. Failure to comply will be deemed as withdrawal of the application per Ministerial Regulation 2015.",
      },
    },
    {
      key: "approved",
      title: { th: "อนุมัติ - แจ้งผลพิจารณา", en: "Approved - Notify Result" },
      description: { th: "กรณีอนุมัติ แจ้งผลพร้อมเงื่อนไข", en: "When approved, notify with conditions" },
      legalBasis: "พ.ร.บ.ป่าไม้ / พ.ร.บ.ป่าสงวนแห่งชาติ",
      template: {
        th: "คำขออนุญาตได้รับการพิจารณาอนุมัติแล้ว ผู้ได้รับอนุญาตต้องปฏิบัติตามเงื่อนไขดังนี้: 1) ใช้พื้นที่ตามวัตถุประสงค์ที่ขออนุญาตเท่านั้น 2) ห้ามโอนสิทธิ์ให้ผู้อื่น 3) ต้องปลูกป่าทดแทนตามเงื่อนไข 4) รายงานความก้าวหน้าทุก 6 เดือน 5) เมื่อครบกำหนดต้องส่งมอบพื้นที่คืนในสภาพเดิม",
        en: "The application has been approved. The permit holder must comply with the following conditions: 1) Use the area only for the approved purpose 2) No transfer of rights 3) Reforestation as required 4) Progress reports every 6 months 5) Return the area in original condition upon expiry.",
      },
    },
    {
      key: "rejected",
      title: { th: "ไม่อนุมัติ - แจ้งเหตุผลและสิทธิ์อุทธรณ์", en: "Rejected - State Reasons & Appeal Rights" },
      description: { th: "กรณีไม่อนุมัติ ต้องแจ้งเหตุผลและสิทธิ์อุทธรณ์ภายใน 30 วัน", en: "When rejected, must state reasons and 30-day appeal right" },
      legalBasis: "พ.ร.บ.วิธีปฏิบัติราชการทางปกครอง พ.ศ. 2539 มาตรา 37, 44",
      timeLimit: "30 วัน (อุทธรณ์)",
      template: {
        th: "คำขออนุญาตไม่ได้รับการอนุมัติ เนื่องจาก [ระบุเหตุผล] ตาม [ระบุมาตราและข้อกฎหมาย] ทั้งนี้ ท่านมีสิทธิ์อุทธรณ์คำสั่งนี้ต่อผู้บังคับบัญชาของผู้ออกคำสั่งภายใน 30 วัน นับแต่วันที่ได้รับแจ้ง ตามมาตรา 44 แห่ง พ.ร.บ.วิธีปฏิบัติราชการทางปกครอง พ.ศ. 2539",
        en: "The application has been denied due to [specify reasons] under [specify legal provisions]. You have the right to appeal this decision to the superior of the issuing officer within 30 days of this notification, per Section 44 of the Administrative Procedure Act B.E. 2539.",
      },
    },
    {
      key: "forward_governor",
      title: { th: "ส่งผู้ว่าราชการจังหวัดพิจารณา", en: "Forward to Provincial Governor" },
      description: { th: "กรณีพื้นที่ขนาดใหญ่หรือต้องการอำนาจผู้ว่าฯ", en: "For large areas or governor authority required" },
      legalBasis: "กฎกระทรวง พ.ศ. 2558 ข้อ 12",
      template: {
        th: "เจ้าหน้าที่ได้ตรวจสอบเอกสารและพื้นที่เรียบร้อยแล้ว เห็นสมควรส่งเรื่องให้ผู้ว่าราชการจังหวัดพิจารณาอนุญาตต่อไป ตามอำนาจที่กำหนดในกฎกระทรวง พ.ศ. 2558",
        en: "Documents and area have been verified. The matter is being forwarded to the Provincial Governor for consideration per Ministerial Regulation 2015.",
      },
    },
    {
      key: "forward_committee",
      title: { th: "ส่งคณะกรรมการพิจารณา", en: "Forward to Committee" },
      description: { th: "กรณีต้องผ่านคณะกรรมการพิจารณาการใช้ประโยชน์ในเขตป่าสงวน", en: "When committee review is required" },
      legalBasis: "ม.16(5) พ.ร.บ.ป่าสงวนแห่งชาติ",
      template: {
        th: "คำขอนี้มีวัตถุประสงค์ที่ต้องผ่านการพิจารณาของคณะกรรมการพิจารณาการใช้ประโยชน์ในเขตป่าสงวนแห่งชาติ ตามมาตรา 16(5) แห่ง พ.ร.บ.ป่าสงวนแห่งชาติ จึงส่งเรื่องให้คณะกรรมการพิจารณาต่อไป",
        en: "This application requires review by the National Reserved Forest Utilization Committee per Section 16(5) of the National Reserved Forest Act.",
      },
    },
    {
      key: "payment_request",
      title: { th: "แจ้งชำระค่าธรรมเนียม", en: "Payment Request" },
      description: { th: "แจ้งให้ชำระค่าธรรมเนียมตามอัตราที่กำหนด", en: "Request fee payment at prescribed rates" },
      legalBasis: "กฎกระทรวง กำหนดค่าธรรมเนียม",
      template: {
        th: "คำขอได้รับการอนุมัติแล้ว กรุณาชำระค่าธรรมเนียมตามอัตราที่กำหนดในกฎกระทรวง ภายใน 30 วัน นับแต่วันที่ได้รับแจ้ง หากไม่ชำระภายในกำหนดจะถือว่าสละสิทธิ์",
        en: "The application has been approved. Please pay the prescribed fee within 30 days. Failure to pay will be deemed as withdrawal.",
      },
    },
  ];
}

// ─── Component Props ───
type LegalComplianceChecklistProps = {
  serviceType: string;
  applicantType?: string;
  areaSize?: number;
  uploadedDocKeys?: string[];
  language: string;
  mode?: "review" | "bulk"; // "review" = single app, "bulk" = batch
  onChecklistChange?: (checkedItems: Record<string, boolean>, allPassed: boolean) => void;
};

export function LegalComplianceChecklist({
  serviceType,
  applicantType,
  areaSize,
  uploadedDocKeys = [],
  language,
  mode = "review",
  onChecklistChange,
}: LegalComplianceChecklistProps) {
  const isTh = language === "th";
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [expandedSections, setExpandedSections] = useState<Set<number>>(new Set([0, 1, 2, 3]));

  const sections = useMemo(
    () => getLegalRequirements(serviceType, applicantType, areaSize),
    [serviceType, applicantType, areaSize]
  );

  const allRequiredItems = useMemo(() => {
    return sections.flatMap((s) => s.items.filter((i) => i.required));
  }, [sections]);

  const allItems = useMemo(() => {
    return sections.flatMap((s) => s.items);
  }, [sections]);

  const stats = useMemo(() => {
    const total = allRequiredItems.length;
    const checked = allRequiredItems.filter((i) => checkedItems[i.key]).length;
    const hasDoc = allItems.filter((i) => uploadedDocKeys.includes(i.key)).length;
    return { total, checked, hasDoc, allPassed: checked === total };
  }, [allRequiredItems, allItems, checkedItems, uploadedDocKeys]);

  const toggleCheck = (key: string) => {
    setCheckedItems((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      const allPassed = allRequiredItems.every((i) => next[i.key]);
      onChecklistChange?.(next, allPassed);
      return next;
    });
  };

  const toggleSection = (idx: number) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const checkAll = () => {
    const next: Record<string, boolean> = {};
    allItems.forEach((i) => { next[i.key] = true; });
    setCheckedItems(next);
    onChecklistChange?.(next, true);
  };

  const sectionIcons = {
    doc: <FileText className="h-4 w-4" />,
    area: <Shield className="h-4 w-4" />,
    env: <AlertTriangle className="h-4 w-4" />,
    legal: <Scale className="h-4 w-4" />,
  };

  const getServiceLabel = () => {
    const labels: Record<string, { th: string; en: string }> = {
      section_4_1_bangkok: { th: "ม.4(1)/ม.54 กรุงเทพฯ", en: "Sec.4(1)/54 Bangkok" },
      section_4_1_regional: { th: "ม.4(1)/ม.54 ภูมิภาค", en: "Sec.4(1)/54 Regional" },
      section_13_1: { th: "ม.13/1 ส่วนราชการ", en: "Sec.13/1 Gov Agency" },
      section_16: { th: "ม.16 เขตป่าสงวน", en: "Sec.16 Forest Reserve" },
      section_17: { th: "ม.17 ศึกษาวิจัย", en: "Sec.17 Research" },
      section_18: { th: "ม.18 ใช้ประโยชน์", en: "Sec.18 Use" },
      section_20: { th: "ม.20 สวนป่า", en: "Sec.20 Plantation" },
    };
    const label = labels[serviceType];
    if (!label) return serviceType;
    return language === "th" ? label.th : label.en;
  };

  return (
    <div className="space-y-3">
      {/* Header with progress */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg p-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-green-700" />
            <span className="font-semibold text-green-800 text-sm">
              {isTh ? "รายการตรวจสอบตามกฎหมาย" : "Legal Compliance Checklist"}
            </span>
            <Badge variant="outline" className="text-xs border-green-300 text-green-700">
              {getServiceLabel()}
            </Badge>
          </div>
          <button
            onClick={checkAll}
            className="text-xs text-green-600 hover:text-green-800 underline"
          >
            {isTh ? "เลือกทั้งหมด" : "Check All"}
          </button>
        </div>

        {/* Progress bar */}
        <div className="flex items-center gap-2">
          <div className="flex-1 bg-green-100 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${stats.allPassed ? "bg-green-500" : "bg-amber-500"}`}
              style={{ width: `${stats.total > 0 ? (stats.checked / stats.total) * 100 : 0}%` }}
            />
          </div>
          <span className={`text-xs font-medium ${stats.allPassed ? "text-green-700" : "text-amber-700"}`}>
            {stats.checked}/{stats.total}
          </span>
          {stats.allPassed && (
            <CheckCircle2 className="h-4 w-4 text-green-600" />
          )}
        </div>
      </div>

      {/* Sections */}
      {sections.map((section, idx) => (
        <div key={idx} className="border rounded-lg overflow-hidden">
          <button
            onClick={() => toggleSection(idx)}
            className="w-full flex items-center justify-between px-3 py-2 bg-gray-50 hover:bg-gray-100 transition-colors"
          >
            <div className="flex items-center gap-2">
              {sectionIcons[section.icon]}
              <span className="font-medium text-sm">{(section.title as Record<string, string>)[language] || section.title.th}</span>
              <Badge variant="secondary" className="text-xs">
                {section.items.filter((i) => checkedItems[i.key]).length}/{section.items.length}
              </Badge>
            </div>
            {expandedSections.has(idx) ? (
              <ChevronUp className="h-4 w-4 text-gray-500" />
            ) : (
              <ChevronDown className="h-4 w-4 text-gray-500" />
            )}
          </button>

          {expandedSections.has(idx) && (
            <div className="divide-y">
              {section.items.map((item) => {
                const hasUpload = uploadedDocKeys.includes(item.key);
                const isChecked = checkedItems[item.key] || false;

                return (
                  <div
                    key={item.key}
                    className={`flex items-start gap-3 px-3 py-2 text-sm ${isChecked ? "bg-green-50/50" : ""}`}
                  >
                    <Checkbox
                      checked={isChecked}
                      onCheckedChange={() => toggleCheck(item.key)}
                      className="mt-0.5 data-[state=checked]:bg-green-600 data-[state=checked]:border-green-600"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className={isChecked ? "text-green-800 line-through opacity-70" : ""}>
                          {language === "th" ? item.th : item.en}
                        </span>
                        {item.required && (
                          <Badge variant="destructive" className="text-[10px] px-1 py-0 h-4">
                            {isTh ? "จำเป็น" : "Required"}
                          </Badge>
                        )}
                        {!item.required && (
                          <Badge variant="outline" className="text-[10px] px-1 py-0 h-4 text-gray-500">
                            {isTh ? "ถ้ามี" : "Optional"}
                          </Badge>
                        )}
                        {hasUpload && (
                          <Badge className="text-[10px] px-1 py-0 h-4 bg-blue-100 text-blue-700 border-blue-200">
                            {isTh ? "มีไฟล์" : "Uploaded"}
                          </Badge>
                        )}
                      </div>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <p className="text-[11px] text-gray-400 mt-0.5 cursor-help flex items-center gap-1">
                              <Info className="h-3 w-3" />
                              {item.legalRef}
                            </p>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="text-xs">{isTh ? "อ้างอิงกฎหมาย: " : "Legal reference: "}{item.legalRef}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    {isChecked ? (
                      <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                    ) : item.required ? (
                      <XCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
                    ) : (
                      <div className="h-4 w-4 shrink-0" />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ))}

      {/* Summary */}
      {!stats.allPassed && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-2.5 flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-800">
            {isTh
              ? `ยังมีรายการที่ต้องตรวจสอบอีก ${stats.total - stats.checked} รายการ กรุณาตรวจสอบให้ครบก่อนดำเนินการ`
              : `${stats.total - stats.checked} required items remaining. Please complete all checks before proceeding.`}
          </p>
        </div>
      )}
      {stats.allPassed && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-2.5 flex items-start gap-2">
          <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0 mt-0.5" />
          <p className="text-xs text-green-800">
            {isTh
              ? "ตรวจสอบเอกสารและข้อกำหนดตามกฎหมายครบถ้วนแล้ว พร้อมดำเนินการ"
              : "All legal compliance checks passed. Ready to proceed."}
          </p>
        </div>
      )}
    </div>
  );
}

// ─── Officer Response Template Selector ───
type ResponseTemplateSelectorProps = {
  language: string;
  actionType: string; // "under_review", "officer_approved", "rejected", etc.
  onSelectTemplate: (template: string) => void;
};

export function ResponseTemplateSelector({ language, actionType, onSelectTemplate }: ResponseTemplateSelectorProps) {
  const isTh = language === "th";
  const [expanded, setExpanded] = useState(false);

  const templates = useMemo(() => getOfficerResponseTemplates(language), [language]);

  // Filter templates relevant to the action type
  const relevantTemplates = useMemo(() => {
    const mapping: Record<string, string[]> = {
      under_review: ["docs_complete_accept", "docs_incomplete"],
      officer_approved: ["approved"],
      rejected: ["rejected"],
      additional_docs_required: ["docs_incomplete"],
      governor_review: ["forward_governor"],
      committee_review: ["forward_committee"],
      governor_approved: ["approved"],
      committee_approved: ["approved"],
      payment_pending: ["payment_request"],
      permit_issued: ["approved"],
    };
    const keys = mapping[actionType] || [];
    return templates.filter((t) => keys.includes(t.key));
  }, [templates, actionType]);

  if (relevantTemplates.length === 0) return null;

  return (
    <div className="space-y-2">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-800"
      >
        <Scale className="h-3.5 w-3.5" />
        {isTh ? "ข้อความตอบกลับตามกฎหมาย" : "Legal Response Templates"}
        {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
      </button>

      {expanded && (
        <div className="space-y-2">
          {relevantTemplates.map((tmpl) => (
            <div
              key={tmpl.key}
              className="border rounded-lg p-2.5 hover:bg-blue-50/50 cursor-pointer transition-colors"
              onClick={() => onSelectTemplate(language === "th" ? tmpl.template.th : tmpl.template.en)}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-medium text-xs">{language === "th" ? tmpl.title.th : tmpl.title.en}</span>
                {tmpl.timeLimit && (
                  <Badge variant="outline" className="text-[10px] flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {tmpl.timeLimit}
                  </Badge>
                )}
              </div>
              <p className="text-[11px] text-gray-500 mb-1">
                {language === "th" ? tmpl.description.th : tmpl.description.en}
              </p>
              <p className="text-[10px] text-gray-400 flex items-center gap-1">
                <Scale className="h-3 w-3" /> {tmpl.legalBasis}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
