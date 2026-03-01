import { useI18n } from "@/lib/i18n";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Search, HelpCircle, FileText, CreditCard, Shield, Users,
  ChevronDown, ChevronUp, BookOpen, TreePine, Phone, Mail,
  Clock, MapPin, ExternalLink, CheckCircle2, AlertCircle, Bookmark, Calendar,
} from "lucide-react";
import { useState, useMemo } from "react";
import { SubNavTabs } from "@/components/SubNavTabs";

interface FAQItem {
  id: string;
  category: string;
  question: { th: string; en: string };
  answer: { th: string; en: string };
}

const FAQ_DATA: FAQItem[] = [
  // General
  {
    id: "g1", category: "general",
    question: { th: "ระบบบริการอัจฉริยะ กรมป่าไม้ คืออะไร?", en: "What is the Forest Smart Service Platform?" },
    answer: {
      th: "ระบบบริการอัจฉริยะ กรมป่าไม้ เป็นแพลตฟอร์มออนไลน์สำหรับยื่นคำขออนุญาตเกี่ยวกับป่าไม้ ติดตามสถานะคำขอ ชำระค่าธรรมเนียม และรับใบอนุญาตแบบดิจิทัล โดยไม่ต้องเดินทางไปสำนักงาน",
      en: "The Forest Smart Service Platform is an online system for submitting forest-related permit applications, tracking application status, paying fees, and receiving digital permits without visiting the office."
    },
  },
  {
    id: "g2", category: "general",
    question: { th: "ใครสามารถใช้ระบบนี้ได้บ้าง?", en: "Who can use this system?" },
    answer: {
      th: "ประชาชนทั่วไป นิติบุคคล หน่วยงานราชการ และผู้ประกอบการที่ต้องการขออนุญาตเกี่ยวกับการใช้ประโยชน์ในพื้นที่ป่าไม้ สามารถลงทะเบียนและใช้งานระบบได้ฟรี",
      en: "Citizens, legal entities, government agencies, and businesses who need forest utilization permits can register and use the system for free."
    },
  },
  {
    id: "g3", category: "general",
    question: { th: "ต้องลงทะเบียนก่อนใช้งานหรือไม่?", en: "Do I need to register first?" },
    answer: {
      th: "ใช่ คุณต้องเข้าสู่ระบบเพื่อยืนยันตัวตนก่อนยื่นคำขอ แต่สามารถเรียกดูข้อมูลบริการและตรวจสอบใบอนุญาตได้โดยไม่ต้องเข้าสู่ระบบ",
      en: "Yes, you need to sign in to verify your identity before submitting applications. However, you can browse service information and verify permits without signing in."
    },
  },
  // Application Process
  {
    id: "a1", category: "application",
    question: { th: "ขั้นตอนการยื่นคำขอมีอะไรบ้าง?", en: "What are the application steps?" },
    answer: {
      th: "1. เข้าสู่ระบบ → 2. เลือกประเภทบริการ → 3. กรอกข้อมูลในแบบฟอร์ม → 4. อัปโหลดเอกสารประกอบ → 5. ตรวจสอบและยื่นคำขอ → 6. รอเจ้าหน้าที่พิจารณา → 7. ชำระค่าธรรมเนียม (ถ้ามี) → 8. รับใบอนุญาต",
      en: "1. Sign in → 2. Select service type → 3. Fill in the form → 4. Upload supporting documents → 5. Review and submit → 6. Wait for officer review → 7. Pay fees (if any) → 8. Receive permit"
    },
  },
  {
    id: "a2", category: "application",
    question: { th: "สามารถยื่นคำขอโดยไม่แนบเอกสารครบได้หรือไม่?", en: "Can I submit without all documents?" },
    answer: {
      th: "ได้ ระบบอนุญาตให้ยื่นคำขอได้แม้เอกสารยังไม่ครบ โดยคำขอจะมีสถานะ \"รอเอกสารเพิ่มเติม\" คุณสามารถกลับมาอัปโหลดเอกสารที่เหลือได้ภายหลังผ่านเมนู \"ส่งเอกสารเพิ่มเติม\"",
      en: "Yes, you can submit even with incomplete documents. The application will have \"Pending Documents\" status. You can upload remaining documents later through the \"Continue Documents\" menu."
    },
  },
  {
    id: "a3", category: "application",
    question: { th: "ใช้เวลาพิจารณาคำขอนานเท่าไร?", en: "How long does the review process take?" },
    answer: {
      th: "ระยะเวลาพิจารณาขึ้นอยู่กับประเภทคำขอ โดยทั่วไป:\n• คำขอ ม.4(1): 30-60 วัน\n• คำขอ ม.13/1: 45-90 วัน\n• คำขอ ม.16, 17, 18: 30-90 วัน\n• คำขอ ม.20: 30-60 วัน\nระบบจะแจ้งเตือนทุกครั้งที่สถานะเปลี่ยนแปลง",
      en: "Processing time depends on application type. Generally:\n• Sec.4(1): 30-60 days\n• Sec.13/1: 45-90 days\n• Sec.16, 17, 18: 30-90 days\n• Sec.20: 30-60 days\nThe system notifies you whenever the status changes."
    },
  },
  {
    id: "a4", category: "application",
    question: { th: "เอกสารที่ต้องใช้มีอะไรบ้าง?", en: "What documents are required?" },
    answer: {
      th: "เอกสารหลักที่ต้องใช้ทุกประเภทคำขอ:\n• สำเนาบัตรประชาชน\n• สำเนาทะเบียนบ้าน\n• แผนที่แสดงที่ตั้งพื้นที่\n\nเอกสารเพิ่มเติมจะแตกต่างตามประเภทคำขอ ระบบจะแสดงรายการเอกสารที่ต้องใช้ในแต่ละแบบฟอร์ม",
      en: "Core documents required for all types:\n• ID card copy\n• House registration copy\n• Location map\n\nAdditional documents vary by application type. The system shows the required document list in each form."
    },
  },
  // Documents
  {
    id: "d1", category: "documents",
    question: { th: "รองรับไฟล์ประเภทใดบ้าง?", en: "What file types are supported?" },
    answer: {
      th: "เอกสาร: PDF, DOC, DOCX, JPG, PNG (สูงสุด 10MB ต่อไฟล์)\nรูปภาพ: JPG, JPEG, PNG, WebP (สูงสุด 10MB ต่อไฟล์, อัปโหลดได้หลายรูปต่อรายการ)\n\nแนะนำให้สแกนเอกสารเป็น PDF เพื่อความชัดเจน",
      en: "Documents: PDF, DOC, DOCX, JPG, PNG (max 10MB per file)\nImages: JPG, JPEG, PNG, WebP (max 10MB per file, multiple images per item)\n\nWe recommend scanning documents as PDF for clarity."
    },
  },
  {
    id: "d2", category: "documents",
    question: { th: "อัปโหลดเอกสารไม่สำเร็จ ทำอย่างไร?", en: "Upload failed, what should I do?" },
    answer: {
      th: "ตรวจสอบสิ่งต่อไปนี้:\n1. ขนาดไฟล์ไม่เกิน 10MB\n2. ประเภทไฟล์ถูกต้อง (PDF, JPG, PNG, DOC)\n3. การเชื่อมต่ออินเทอร์เน็ตเสถียร\n4. ลองรีเฟรชหน้าเว็บแล้วอัปโหลดใหม่\n\nหากยังไม่สำเร็จ กรุณาติดต่อเจ้าหน้าที่",
      en: "Check the following:\n1. File size under 10MB\n2. Correct file type (PDF, JPG, PNG, DOC)\n3. Stable internet connection\n4. Try refreshing the page and re-uploading\n\nIf still unsuccessful, please contact support."
    },
  },
  // Payment
  {
    id: "p1", category: "payment",
    question: { th: "ค่าธรรมเนียมชำระอย่างไร?", en: "How do I pay the fees?" },
    answer: {
      th: "เมื่อคำขอได้รับการอนุมัติ ระบบจะแจ้งยอดค่าธรรมเนียมพร้อมช่องทางชำระเงิน คุณสามารถชำระผ่านเมนู \"ชำระเงิน\" ในระบบ โดยรองรับการชำระผ่าน QR Code, โอนเงิน และบัตรเครดิต",
      en: "When your application is approved, the system will notify you of the fee amount and payment options. You can pay through the \"Payments\" menu, supporting QR Code, bank transfer, and credit card."
    },
  },
  {
    id: "p2", category: "payment",
    question: { th: "ชำระเงินแล้วแต่สถานะยังไม่เปลี่ยน?", en: "Paid but status hasn't changed?" },
    answer: {
      th: "การอัปเดตสถานะหลังชำระเงินอาจใช้เวลา 1-3 วันทำการ หากเกิน 3 วันทำการแล้วสถานะยังไม่เปลี่ยน กรุณาติดต่อเจ้าหน้าที่พร้อมหลักฐานการชำระเงิน",
      en: "Status updates after payment may take 1-3 business days. If the status hasn't changed after 3 business days, please contact support with your payment receipt."
    },
  },
  // Permits
  {
    id: "pe1", category: "permits",
    question: { th: "ใบอนุญาตดิจิทัลมีผลทางกฎหมายหรือไม่?", en: "Are digital permits legally valid?" },
    answer: {
      th: "ใบอนุญาตดิจิทัลที่ออกผ่านระบบมี QR Code สำหรับตรวจสอบความถูกต้อง สามารถใช้อ้างอิงได้ตามกฎหมาย ผู้ตรวจสอบสามารถสแกน QR Code เพื่อยืนยันความถูกต้องได้ทันที",
      en: "Digital permits issued through the system include a QR code for verification and are legally valid. Inspectors can scan the QR code to instantly verify authenticity."
    },
  },
  {
    id: "pe2", category: "permits",
    question: { th: "ใบอนุญาตหมดอายุแล้วต้องทำอย่างไร?", en: "What to do when a permit expires?" },
    answer: {
      th: "คุณสามารถยื่นคำขอต่ออายุใบอนุญาตผ่านระบบก่อนวันหมดอายุอย่างน้อย 30 วัน โดยเลือกประเภทบริการเดิมและระบุว่าเป็นการต่ออายุ พร้อมแนบใบอนุญาตเดิม",
      en: "You can submit a renewal application through the system at least 30 days before expiration. Select the same service type, indicate it's a renewal, and attach the existing permit."
    },
  },
  // Account
  {
    id: "ac1", category: "account",
    question: { th: "จะตั้งค่าการแจ้งเตือน LINE ได้อย่างไร?", en: "How to set up LINE notifications?" },
    answer: {
      th: "1. ไปที่หน้า \"โปรไฟล์\" ของคุณ\n2. ในส่วน \"การแจ้งเตือน LINE\" เปิดสวิตช์\n3. ไปที่ notify-bot.line.me/my เพื่อสร้าง Token\n4. วาง Token ในช่องที่กำหนดแล้วกดบันทึก\n\nระบบจะส่งแจ้งเตือนผ่าน LINE เมื่อสถานะคำขอเปลี่ยนแปลง",
      en: "1. Go to your \"Profile\" page\n2. In the \"LINE Notifications\" section, toggle the switch on\n3. Visit notify-bot.line.me/my to create a Token\n4. Paste the Token and save\n\nThe system will send LINE notifications when your application status changes."
    },
  },
  {
    id: "ac2", category: "account",
    question: { th: "ลืมรหัสผ่านหรือเข้าสู่ระบบไม่ได้?", en: "Forgot password or can't sign in?" },
    answer: {
      th: "ระบบใช้การเข้าสู่ระบบผ่าน OAuth ดังนั้นการจัดการรหัสผ่านจะอยู่ที่ระบบบัญชีกลาง หากเข้าสู่ระบบไม่ได้ กรุณาตรวจสอบบัญชีของคุณ หรือติดต่อฝ่ายสนับสนุน",
      en: "The system uses OAuth for authentication. Password management is handled by the central account system. If you can't sign in, please check your account or contact support."
    },
  },
];

const CATEGORIES = [
  { key: "all", icon: HelpCircle, label: { th: "ทั้งหมด", en: "All" } },
  { key: "general", icon: BookOpen, label: { th: "ทั่วไป", en: "General" } },
  { key: "application", icon: FileText, label: { th: "การยื่นคำขอ", en: "Applications" } },
  { key: "documents", icon: Shield, label: { th: "เอกสาร", en: "Documents" } },
  { key: "payment", icon: CreditCard, label: { th: "การชำระเงิน", en: "Payment" } },
  { key: "permits", icon: TreePine, label: { th: "ใบอนุญาต", en: "Permits" } },
  { key: "account", icon: Users, label: { th: "บัญชีผู้ใช้", en: "Account" } },
];

export default function FAQ() {
  const { language } = useI18n();
  const isTh = language === "th";
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const filtered = useMemo(() => {
    let items = FAQ_DATA;
    if (category !== "all") items = items.filter(f => f.category === category);
    if (search.trim()) {
      const q = search.toLowerCase();
      items = items.filter(f =>
        f.question.th.toLowerCase().includes(q) ||
        f.question.en.toLowerCase().includes(q) ||
        f.answer.th.toLowerCase().includes(q) ||
        f.answer.en.toLowerCase().includes(q)
      );
    }
    return items;
  }, [category, search]);

  const toggle = (id: string) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  return (
    <div>
      <SubNavTabs tabs={[
        { labelKey: "nav.faq", path: "/faq", icon: HelpCircle },
        { labelKey: "nav.myTemplates", path: "/my-templates", icon: Bookmark },
        { labelKey: "nav.queueBooking", path: "/queue-booking", icon: Calendar },
      ]} />
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-sm">
          <HelpCircle className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isTh ? "คำถามที่พบบ่อย & คู่มือ" : "FAQ & User Guide"}
          </h1>
          <p className="text-sm text-gray-500">
            {isTh ? "ค้นหาคำตอบและคู่มือการใช้งานระบบ" : "Find answers and system usage guides"}
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          placeholder={isTh ? "ค้นหาคำถาม..." : "Search questions..."}
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Category Tabs */}
      <Tabs value={category} onValueChange={setCategory} className="mb-6">
        <TabsList className="flex flex-wrap h-auto gap-1 bg-transparent p-0">
          {CATEGORIES.map(cat => (
            <TabsTrigger
              key={cat.key}
              value={cat.key}
              className="data-[state=active]:bg-green-100 data-[state=active]:text-green-800 rounded-full px-3 py-1.5 text-xs border"
            >
              <cat.icon className="h-3.5 w-3.5 mr-1.5" />
              {isTh ? cat.label.th : cat.label.en}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {/* FAQ Items */}
      <div className="space-y-2">
        {filtered.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <Search className="h-10 w-10 text-gray-300 mb-3" />
              <p className="text-sm text-gray-500">
                {isTh ? "ไม่พบคำถามที่ตรงกัน" : "No matching questions found"}
              </p>
            </CardContent>
          </Card>
        ) : (
          filtered.map(faq => {
            const isOpen = expandedIds.has(faq.id);
            return (
              <Card
                key={faq.id}
                className={`transition-all cursor-pointer ${isOpen ? "border-green-200 shadow-sm" : "hover:border-green-100"}`}
                onClick={() => toggle(faq.id)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${isOpen ? "bg-green-100" : "bg-gray-100"}`}>
                      <HelpCircle className={`h-3.5 w-3.5 ${isOpen ? "text-green-600" : "text-gray-400"}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className={`text-sm font-medium ${isOpen ? "text-green-800" : "text-gray-800"}`}>
                          {isTh ? faq.question.th : faq.question.en}
                        </h3>
                        {isOpen ? (
                          <ChevronUp className="h-4 w-4 text-green-600 shrink-0" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-gray-400 shrink-0" />
                        )}
                      </div>
                      {isOpen && (
                        <div className="mt-3 text-sm text-gray-600 whitespace-pre-line leading-relaxed border-t pt-3">
                          {isTh ? faq.answer.th : faq.answer.en}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* User Guide Section */}
      <div className="mt-10">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-green-600" />
          {isTh ? "คู่มือการใช้งานระบบ" : "System User Guide"}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Guide Card 1 */}
          <Card className="hover:shadow-md transition-all">
            <CardContent className="p-5">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center shrink-0">
                  <FileText className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-gray-900 mb-1">
                    {isTh ? "สำหรับประชาชน" : "For Citizens"}
                  </h3>
                  <p className="text-xs text-gray-500 mb-3">
                    {isTh ? "วิธียื่นคำขอ ติดตามสถานะ และรับใบอนุญาต" : "How to submit applications, track status, and receive permits"}
                  </p>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />
                      {isTh ? "ลงทะเบียนและเข้าสู่ระบบ" : "Register and sign in"}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />
                      {isTh ? "เลือกบริการและกรอกแบบฟอร์ม" : "Select service and fill forms"}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />
                      {isTh ? "อัปโหลดเอกสารประกอบ" : "Upload supporting documents"}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />
                      {isTh ? "ติดตามสถานะและรับแจ้งเตือน" : "Track status and receive notifications"}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />
                      {isTh ? "ชำระค่าธรรมเนียมออนไลน์" : "Pay fees online"}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Guide Card 2 */}
          <Card className="hover:shadow-md transition-all">
            <CardContent className="p-5">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center shrink-0">
                  <Shield className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-gray-900 mb-1">
                    {isTh ? "สำหรับเจ้าหน้าที่" : "For Officers"}
                  </h3>
                  <p className="text-xs text-gray-500 mb-3">
                    {isTh ? "วิธีพิจารณาคำขอ ออกใบอนุญาต และจัดการระบบ" : "How to review applications, issue permits, and manage the system"}
                  </p>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <CheckCircle2 className="h-3.5 w-3.5 text-blue-500" />
                      {isTh ? "เข้าสู่ระบบเจ้าหน้าที่" : "Access officer portal"}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <CheckCircle2 className="h-3.5 w-3.5 text-blue-500" />
                      {isTh ? "ตรวจสอบและพิจารณาคำขอ" : "Review and process applications"}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <CheckCircle2 className="h-3.5 w-3.5 text-blue-500" />
                      {isTh ? "ขอเอกสารเพิ่มเติมจากผู้ยื่น" : "Request additional documents"}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <CheckCircle2 className="h-3.5 w-3.5 text-blue-500" />
                      {isTh ? "อนุมัติและออกใบอนุญาต" : "Approve and issue permits"}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <CheckCircle2 className="h-3.5 w-3.5 text-blue-500" />
                      {isTh ? "ดูรายงานและสถิติ" : "View reports and statistics"}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Contact Section */}
      <Card className="mt-8 bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
        <CardContent className="p-6">
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-green-600" />
            {isTh ? "ยังมีคำถามเพิ่มเติม?" : "Still have questions?"}
          </h3>
          <p className="text-sm text-gray-600 mb-4">
            {isTh
              ? "หากไม่พบคำตอบที่ต้องการ สามารถติดต่อเจ้าหน้าที่ได้ตามช่องทางด้านล่าง"
              : "If you can't find the answer you need, contact our support through the channels below"}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="flex items-center gap-2 text-sm">
              <Phone className="h-4 w-4 text-green-600" />
              <span className="text-gray-700">02-561-4292-3</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Mail className="h-4 w-4 text-green-600" />
              <span className="text-gray-700">info@forest.go.th</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Clock className="h-4 w-4 text-green-600" />
              <span className="text-gray-700">{isTh ? "จ-ศ 8:30-16:30 น." : "Mon-Fri 8:30-16:30"}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
