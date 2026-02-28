import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocation } from "wouter";
import {
  Shield, Lock, Eye, FileText, Database, Trash2, Download, ArrowLeft,
  CheckCircle2, AlertCircle, Info, ExternalLink,
} from "lucide-react";

export default function PDPADashboard() {
  const { language } = useI18n();
  const [, setLocation] = useLocation();
  const isEn = language === "en";

  const sections = [
    {
      icon: FileText,
      titleTh: "นโยบายความเป็นส่วนตัว",
      titleEn: "Privacy Policy",
      contentTh: "กรมป่าไม้ให้ความสำคัญกับการคุ้มครองข้อมูลส่วนบุคคลของผู้ใช้บริการ ตามพระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (PDPA) ข้อมูลที่เก็บรวบรวมจะใช้เพื่อการให้บริการตามภารกิจของกรมป่าไม้เท่านั้น",
      contentEn: "The Royal Forest Department values the protection of personal data of service users in accordance with the Personal Data Protection Act B.E. 2562 (PDPA). Data collected will be used solely for the Department's service missions.",
    },
    {
      icon: Database,
      titleTh: "ข้อมูลที่เก็บรวบรวม",
      titleEn: "Data We Collect",
      contentTh: "ข้อมูลที่เก็บรวบรวมประกอบด้วย: ชื่อ-นามสกุล, เลขบัตรประชาชน, ที่อยู่, เบอร์โทรศัพท์, อีเมล, ข้อมูลพื้นที่ขออนุญาต, เอกสารประกอบคำขอ, ข้อมูลการชำระเงิน, และประวัติการใช้งานระบบ",
      contentEn: "Data collected includes: name, ID number, address, phone number, email, permit area information, supporting documents, payment information, and system usage history.",
    },
    {
      icon: Lock,
      titleTh: "วัตถุประสงค์การใช้ข้อมูล",
      titleEn: "Purpose of Data Use",
      contentTh: "ข้อมูลจะถูกใช้เพื่อ: (1) ดำเนินการตามคำขออนุญาต (2) ติดต่อสื่อสารเกี่ยวกับคำขอ (3) ปรับปรุงคุณภาพการให้บริการ (4) ปฏิบัติตามกฎหมายที่เกี่ยวข้อง (5) จัดทำสถิติและรายงาน (ไม่ระบุตัวบุคคล)",
      contentEn: "Data will be used to: (1) Process permit applications (2) Communicate about applications (3) Improve service quality (4) Comply with relevant laws (5) Generate statistics and reports (anonymized).",
    },
    {
      icon: Shield,
      titleTh: "มาตรการรักษาความปลอดภัย",
      titleEn: "Security Measures",
      contentTh: "ระบบใช้มาตรการรักษาความปลอดภัยตามมาตรฐานสากล ได้แก่: การเข้ารหัสข้อมูล (TLS/SSL), การควบคุมการเข้าถึงตามบทบาท (RBAC), การบันทึก Audit Log, การสำรองข้อมูล, และลายเซ็นดิจิทัลสำหรับเอกสารสำคัญ",
      contentEn: "The system employs international security standards including: data encryption (TLS/SSL), Role-Based Access Control (RBAC), Audit Logging, data backup, and digital signatures for important documents.",
    },
  ];

  const rights = [
    { titleTh: "สิทธิในการเข้าถึง", titleEn: "Right of Access", descTh: "ขอดูข้อมูลส่วนบุคคลของคุณที่เราเก็บรวบรวม", descEn: "Request to view your personal data we collect", icon: Eye },
    { titleTh: "สิทธิในการแก้ไข", titleEn: "Right to Rectification", descTh: "ขอแก้ไขข้อมูลส่วนบุคคลที่ไม่ถูกต้อง", descEn: "Request correction of inaccurate personal data", icon: FileText },
    { titleTh: "สิทธิในการลบ", titleEn: "Right to Erasure", descTh: "ขอลบข้อมูลส่วนบุคคล (ภายใต้เงื่อนไขที่กฎหมายกำหนด)", descEn: "Request deletion of personal data (subject to legal conditions)", icon: Trash2 },
    { titleTh: "สิทธิในการโอนย้าย", titleEn: "Right to Portability", descTh: "ขอรับข้อมูลส่วนบุคคลในรูปแบบที่อ่านได้ด้วยเครื่อง", descEn: "Request personal data in machine-readable format", icon: Download },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-8 py-8 px-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/")}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Shield className="h-6 w-6 text-primary" />
            {isEn ? "Privacy Policy (PDPA)" : "นโยบายความเป็นส่วนตัว (PDPA)"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isEn
              ? "Personal Data Protection Act B.E. 2562 Compliance"
              : "การปฏิบัติตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562"}
          </p>
        </div>
      </div>

      {/* Compliance Badge */}
      <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4 flex items-center gap-3">
        <CheckCircle2 className="h-6 w-6 text-green-600 shrink-0" />
        <div>
          <p className="font-medium text-green-800 dark:text-green-300 text-sm">
            {isEn ? "PDPA Compliant" : "ปฏิบัติตาม PDPA"}
          </p>
          <p className="text-xs text-green-600 dark:text-green-400">
            {isEn
              ? "This system complies with Thailand's Personal Data Protection Act B.E. 2562"
              : "ระบบนี้ปฏิบัติตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562"}
          </p>
        </div>
      </div>

      {/* Main Sections */}
      {sections.map((section, i) => (
        <Card key={i} className="bg-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <section.icon className="h-5 w-5 text-primary" />
              {isEn ? section.titleEn : section.titleTh}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {isEn ? section.contentEn : section.contentTh}
            </p>
          </CardContent>
        </Card>
      ))}

      {/* Your Rights */}
      <div>
        <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
          <Info className="h-5 w-5 text-primary" />
          {isEn ? "Your Rights Under PDPA" : "สิทธิของคุณตาม PDPA"}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {rights.map((right, i) => (
            <Card key={i} className="bg-card border-border">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <right.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-medium text-foreground text-sm">{isEn ? right.titleEn : right.titleTh}</h3>
                    <p className="text-xs text-muted-foreground mt-1">{isEn ? right.descEn : right.descTh}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Contact DPO */}
      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="p-6 text-center">
          <h3 className="font-bold text-foreground mb-2">
            {isEn ? "Data Protection Officer (DPO)" : "เจ้าหน้าที่คุ้มครองข้อมูลส่วนบุคคล (DPO)"}
          </h3>
          <p className="text-sm text-muted-foreground mb-4">
            {isEn
              ? "For questions about your personal data or to exercise your rights, contact:"
              : "สำหรับคำถามเกี่ยวกับข้อมูลส่วนบุคคล หรือใช้สิทธิตาม PDPA ติดต่อ:"}
          </p>
          <p className="text-sm text-foreground font-medium">
            {isEn ? "Royal Forest Department" : "กรมป่าไม้"}
          </p>
          <p className="text-xs text-muted-foreground">
            {isEn
              ? "61 Phaholyothin Road, Chatuchak, Bangkok 10900"
              : "61 ถ.พหลโยธิน แขวงลาดยาว เขตจตุจักร กรุงเทพฯ 10900"}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {isEn ? "Tel: 02-561-4292-3 ext. 5555" : "โทร: 02-561-4292-3 ต่อ 5555"}
          </p>
          <Button variant="outline" size="sm" className="mt-4" onClick={() => setLocation("/chat")}>
            <ExternalLink className="h-3 w-3 mr-2" /> {isEn ? "Contact via Chat" : "ติดต่อผ่านแชท"}
          </Button>
        </CardContent>
      </Card>

      {/* Last Updated */}
      <p className="text-center text-xs text-muted-foreground">
        {isEn ? "Last updated: February 2025" : "ปรับปรุงล่าสุด: กุมภาพันธ์ 2568"}
      </p>
    </div>
  );
}
