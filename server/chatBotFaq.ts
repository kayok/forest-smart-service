/**
 * Chat Bot FAQ System
 * Auto-responds to common questions before routing to human officers.
 * Uses keyword matching for instant FAQ responses and LLM for complex questions.
 */

import { invokeLLM } from "./_core/llm";

export type FaqEntry = {
  id: string;
  keywords: string[];
  questionTh: string;
  questionEn: string;
  answerTh: string;
  answerEn: string;
};

/**
 * Pre-defined FAQ entries covering common citizen questions
 */
export const FAQ_ENTRIES: FaqEntry[] = [
  {
    id: "service-types",
    keywords: ["บริการ", "ประเภท", "กี่ประเภท", "service", "types", "ม.4", "ม.13", "ม.16", "ม.17", "ม.18", "ม.20", "มาตรา"],
    questionTh: "ระบบมีบริการกี่ประเภท?",
    questionEn: "How many service types are available?",
    answerTh: `ระบบบริการอัจฉริยะ กรมป่าไม้ มี **7 ประเภทบริการ** ได้แก่:

1. **ม.4(1) กรุงเทพฯ** - ขออนุญาตทำประโยชน์ในเขตป่า (กรุงเทพฯ)
2. **ม.4(1) ภูมิภาค** - ขออนุญาตทำประโยชน์ในเขตป่า (ต่างจังหวัด)
3. **ม.13/1** - ขอใช้พื้นที่ป่าสงวนของส่วนราชการ
4. **ม.16** - ขออนุญาตเข้าทำประโยชน์ในเขตป่าสงวน
5. **ม.17** - ขออนุญาตศึกษาหรือวิจัยในเขตป่าสงวน
6. **ม.18** - ขออนุญาตใช้ประโยชน์ในเขตป่าสงวน
7. **ม.20** - ขออนุญาตปลูกสร้างสวนป่า

คุณสามารถเลือกบริการที่ต้องการได้จากหน้า "ยื่นคำขอใหม่"`,
    answerEn: `The Forest Smart Service system offers **7 service types**:

1. **Sec.4(1) Bangkok** - Forest area utilization permit (Bangkok)
2. **Sec.4(1) Regional** - Forest area utilization permit (provinces)
3. **Sec.13/1** - Government agency forest reserve use
4. **Sec.16** - Forest reserve utilization permit
5. **Sec.17** - Forest reserve research permit
6. **Sec.18** - Forest reserve use permit
7. **Sec.20** - Forest plantation permit

You can select the service you need from the "New Application" page.`,
  },
  {
    id: "documents-required",
    keywords: ["เอกสาร", "ต้องใช้", "แนบ", "อัปโหลด", "document", "required", "upload", "attach", "ไฟล์"],
    questionTh: "ต้องใช้เอกสารอะไรบ้าง?",
    questionEn: "What documents are required?",
    answerTh: `เอกสารที่ต้องใช้ขึ้นอยู่กับประเภทบริการ แต่โดยทั่วไปต้องมี:

📋 **เอกสารพื้นฐาน:**
- สำเนาบัตรประชาชน
- สำเนาทะเบียนบ้าน
- แผนที่แสดงพื้นที่

📋 **เอกสารเพิ่มเติม (ตามประเภท):**
- หนังสือรับรอง
- หนังสือจดทะเบียนบริษัท (กรณีนิติบุคคล)
- หนังสือมอบอำนาจ (กรณีมอบอำนาจ)
- รายงานผลกระทบสิ่งแวดล้อม
- แผนโครงการ

📎 **รูปแบบไฟล์:** PDF, JPG, PNG (ขนาดสูงสุด 10MB ต่อไฟล์)

ระบบจะแสดงรายการเอกสารที่ต้องใช้ตามประเภทบริการที่เลือก`,
    answerEn: `Required documents depend on the service type, but generally include:

📋 **Basic documents:**
- ID card copy
- House registration copy
- Area map

📋 **Additional documents (by type):**
- Certificate
- Company registration (for juristic persons)
- Power of attorney (if applicable)
- Environmental impact report
- Project plan

📎 **File formats:** PDF, JPG, PNG (max 10MB per file)

The system will show the required document list based on your selected service type.`,
  },
  {
    id: "application-status",
    keywords: ["สถานะ", "ติดตาม", "ตรวจสอบ", "คำขอ", "status", "track", "check", "application", "ดำเนินการ", "ถึงไหน"],
    questionTh: "ตรวจสอบสถานะคำขอได้อย่างไร?",
    questionEn: "How can I check my application status?",
    answerTh: `คุณสามารถตรวจสอบสถานะคำขอได้ดังนี้:

1. ไปที่เมนู **"คำขอของฉัน"** ในแถบเมนูด้านบน
2. ระบบจะแสดงรายการคำขอทั้งหมดพร้อมสถานะปัจจุบัน
3. คลิกที่คำขอเพื่อดูรายละเอียดและประวัติการดำเนินการ

📊 **สถานะที่เป็นไปได้:**
- ร่าง → ยื่นแล้ว → อยู่ระหว่างพิจารณา → อนุมัติ → ออกใบอนุญาต
- หรือ ขอเอกสารเพิ่มเติม / ปฏิเสธ

ระบบจะส่งการแจ้งเตือนเมื่อสถานะเปลี่ยนแปลง`,
    answerEn: `You can check your application status as follows:

1. Go to **"My Applications"** in the top menu
2. The system will show all your applications with current status
3. Click on an application to see details and action history

📊 **Possible statuses:**
- Draft → Submitted → Under Review → Approved → Permit Issued
- Or Additional Docs Required / Rejected

The system will send notifications when the status changes.`,
  },
  {
    id: "fees-payment",
    keywords: ["ค่าธรรมเนียม", "ชำระเงิน", "จ่าย", "เงิน", "fee", "payment", "pay", "cost", "price", "ค่าภาคหลวง", "PromptPay", "QR"],
    questionTh: "ค่าธรรมเนียมเท่าไหร่ และชำระอย่างไร?",
    questionEn: "How much are the fees and how to pay?",
    answerTh: `💰 **ค่าธรรมเนียม** แตกต่างตามประเภทบริการ:

- **ม.4(1):** ค่าธรรมเนียม 100 บาท + ค่าภาคหลวงตามพื้นที่
- **ม.13/1:** ไม่มีค่าธรรมเนียม (ส่วนราชการ)
- **ม.16:** ค่าธรรมเนียม 500 บาท + ค่าภาคหลวง
- **ม.17:** ค่าธรรมเนียม 200 บาท
- **ม.18:** ค่าธรรมเนียม 500 บาท + ค่าตอบแทน
- **ม.20:** ค่าธรรมเนียม 300 บาท

💳 **วิธีชำระเงิน:**
- ชำระผ่าน **QR Code PromptPay** ในระบบ
- รองรับการ **แบ่งชำระ** (installment)
- ใบเสร็จรับเงินอิเล็กทรอนิกส์ (e-Receipt) ดาวน์โหลดได้ทันที`,
    answerEn: `💰 **Fees** vary by service type:

- **Sec.4(1):** 100 THB fee + royalty based on area
- **Sec.13/1:** No fee (government agencies)
- **Sec.16:** 500 THB fee + royalty
- **Sec.17:** 200 THB fee
- **Sec.18:** 500 THB fee + compensation
- **Sec.20:** 300 THB fee

💳 **Payment methods:**
- Pay via **QR Code PromptPay** in the system
- **Installment** payment supported
- Electronic receipt (e-Receipt) available for immediate download`,
  },
  {
    id: "processing-time",
    keywords: ["ใช้เวลา", "กี่วัน", "นานแค่ไหน", "ระยะเวลา", "time", "how long", "duration", "days", "SLA", "รอ"],
    questionTh: "การพิจารณาใช้เวลานานเท่าไหร่?",
    questionEn: "How long does the review process take?",
    answerTh: `⏱️ **ระยะเวลาดำเนินการ** ขึ้นอยู่กับประเภทบริการ:

- **ม.4(1) กรุงเทพฯ:** ประมาณ 30-45 วันทำการ
- **ม.4(1) ภูมิภาค:** ประมาณ 45-60 วันทำการ (ผ่านผู้ว่าฯ)
- **ม.13/1:** ประมาณ 30 วันทำการ
- **ม.16, 17, 18:** ประมาณ 45-90 วันทำการ
- **ม.20:** ประมาณ 30-60 วันทำการ

📌 **หมายเหตุ:**
- ระยะเวลาอาจเพิ่มขึ้นหากต้องขอเอกสารเพิ่มเติม
- ระบบมี SLA monitoring เพื่อติดตามการดำเนินการ
- คุณจะได้รับแจ้งเตือนทุกครั้งที่สถานะเปลี่ยนแปลง`,
    answerEn: `⏱️ **Processing time** depends on the service type:

- **Sec.4(1) Bangkok:** Approximately 30-45 business days
- **Sec.4(1) Regional:** Approximately 45-60 business days (via Governor)
- **Sec.13/1:** Approximately 30 business days
- **Sec.16, 17, 18:** Approximately 45-90 business days
- **Sec.20:** Approximately 30-60 business days

📌 **Notes:**
- Processing time may increase if additional documents are requested
- The system has SLA monitoring to track processing
- You will be notified whenever the status changes`,
  },
  {
    id: "contact-officer",
    keywords: ["ติดต่อ", "เจ้าหน้าที่", "โทร", "สอบถาม", "contact", "officer", "phone", "call", "help", "ช่วย"],
    questionTh: "ติดต่อเจ้าหน้าที่ได้อย่างไร?",
    questionEn: "How can I contact an officer?",
    answerTh: `คุณสามารถติดต่อเจ้าหน้าที่ได้หลายช่องทาง:

💬 **แชทในระบบ:**
- คลิกปุ่ม "แชทกับเจ้าหน้าที่" ที่มุมขวาล่าง
- เจ้าหน้าที่จะตอบกลับในเวลาทำการ (จ.-ศ. 8:30-16:30)

📱 **ช่องทางอื่น:**
- กรมป่าไม้: 02-561-4292-3
- สายด่วน: 1310 กด 3
- อีเมล: forest@mnre.go.th
- เว็บไซต์: www.forest.go.th

🕐 **เวลาทำการ:** จันทร์-ศุกร์ 8:30-16:30 น. (ยกเว้นวันหยุดราชการ)`,
    answerEn: `You can contact officers through several channels:

💬 **In-system chat:**
- Click the "Chat with Officer" button at the bottom right
- Officers will respond during business hours (Mon-Fri 8:30-16:30)

📱 **Other channels:**
- Royal Forest Department: 02-561-4292-3
- Hotline: 1310 press 3
- Email: forest@mnre.go.th
- Website: www.forest.go.th

🕐 **Business hours:** Monday-Friday 8:30-16:30 (except public holidays)`,
  },
  {
    id: "how-to-apply",
    keywords: ["ยื่น", "สมัคร", "เริ่ม", "ขั้นตอน", "apply", "start", "how to", "step", "วิธี", "ทำอย่างไร"],
    questionTh: "ขั้นตอนการยื่นคำขอมีอย่างไร?",
    questionEn: "What are the steps to submit an application?",
    answerTh: `📝 **ขั้นตอนการยื่นคำขอ:**

1. **เข้าสู่ระบบ** - ลงชื่อเข้าใช้ด้วยบัญชีของคุณ
2. **เลือกบริการ** - คลิก "ยื่นคำขอใหม่" แล้วเลือกประเภทบริการ
3. **กรอกข้อมูล** - กรอกข้อมูลผู้ยื่น ข้อมูลพื้นที่ และวัตถุประสงค์
4. **แนบเอกสาร** - อัปโหลดเอกสารที่จำเป็นตามประเภทบริการ
5. **ตรวจสอบ** - ตรวจสอบข้อมูลทั้งหมดก่อนยื่น
6. **ยื่นคำขอ** - กดปุ่ม "ยื่นคำขอ"
7. **ติดตามสถานะ** - ตรวจสอบสถานะได้ที่ "คำขอของฉัน"

💡 คุณสามารถบันทึกร่างและกลับมาแก้ไขทีหลังได้`,
    answerEn: `📝 **Application steps:**

1. **Sign in** - Log in with your account
2. **Select service** - Click "New Application" and choose the service type
3. **Fill in details** - Enter applicant info, area details, and purpose
4. **Attach documents** - Upload required documents for the service type
5. **Review** - Check all information before submitting
6. **Submit** - Click the "Submit" button
7. **Track status** - Check status at "My Applications"

💡 You can save a draft and come back to edit later.`,
  },
  {
    id: "permit-renewal",
    keywords: ["ต่ออายุ", "หมดอายุ", "renew", "expire", "ใบอนุญาต", "permit", "ขยาย"],
    questionTh: "ใบอนุญาตหมดอายุต้องทำอย่างไร?",
    questionEn: "What to do when a permit expires?",
    answerTh: `📋 **การต่ออายุใบอนุญาต:**

- ระบบจะแจ้งเตือนล่วงหน้า **90, 60, และ 30 วัน** ก่อนใบอนุญาตหมดอายุ
- คุณต้องยื่นคำขอต่ออายุ**ก่อน**ใบอนุญาตหมดอายุ
- ขั้นตอนเหมือนการยื่นคำขอใหม่ แต่เลือก "ต่ออายุ" แทน
- แนบใบอนุญาตเดิมเป็นเอกสารประกอบ

⚠️ **สำคัญ:** หากใบอนุญาตหมดอายุแล้ว จะต้องยื่นคำขอใหม่ทั้งหมด`,
    answerEn: `📋 **Permit renewal:**

- The system will notify you **90, 60, and 30 days** before permit expiration
- You must submit a renewal application **before** the permit expires
- The process is similar to a new application, but select "Renewal" instead
- Attach the original permit as a supporting document

⚠️ **Important:** If the permit has already expired, you must submit a completely new application.`,
  },
];

/**
 * Match user message against FAQ entries using keyword matching
 * Returns the best matching FAQ entry or null
 */
export function matchFaq(message: string, language: "th" | "en"): FaqEntry | null {
  const normalizedMsg = message.toLowerCase().trim();
  if (normalizedMsg.length < 3) return null;

  let bestMatch: FaqEntry | null = null;
  let bestScore = 0;

  for (const entry of FAQ_ENTRIES) {
    let score = 0;
    for (const keyword of entry.keywords) {
      if (normalizedMsg.includes(keyword.toLowerCase())) {
        score += keyword.length; // Longer keyword matches score higher
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestMatch = entry;
    }
  }

  // Require minimum score to avoid false positives
  return bestScore >= 3 ? bestMatch : null;
}

/**
 * Get FAQ answer for a matched entry
 */
export function getFaqAnswer(entry: FaqEntry, language: "th" | "en"): string {
  return language === "th" ? entry.answerTh : entry.answerEn;
}

/**
 * Get all FAQ entries as suggested questions
 */
export function getFaqSuggestions(language: "th" | "en"): { id: string; question: string }[] {
  return FAQ_ENTRIES.map((entry) => ({
    id: entry.id,
    question: language === "th" ? entry.questionTh : entry.questionEn,
  }));
}

/**
 * Generate a bot response using LLM for questions not covered by FAQ
 */
export async function generateBotResponse(message: string): Promise<string> {
  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: `คุณคือ "ป่าไม้ Bot" ผู้ช่วยตอบคำถามอัตโนมัติของกรมป่าไม้ ประเทศไทย
คุณมีความรู้เรื่องการขออนุญาตใช้ประโยชน์ในพื้นที่ป่าไม้ 7 ประเภทบริการ ตาม พ.ร.บ. ป่าไม้ 2484 และ พ.ร.บ. ป่าสงวนแห่งชาติ 2507

ตอบสั้นกระชับ (ไม่เกิน 200 คำ) เป็นภาษาเดียวกับที่ผู้ใช้ถาม
หากคำถามซับซ้อนเกินไปหรือต้องการข้อมูลเฉพาะเจาะจง ให้แนะนำให้ติดต่อเจ้าหน้าที่โดยตรง
อย่าสร้างข้อมูลที่ไม่แน่ใจ`,
        },
        { role: "user", content: message },
      ],
    });
    const content = response.choices?.[0]?.message?.content;
    return typeof content === "string" ? content : "ขออภัย ไม่สามารถตอบได้ในขณะนี้";
  } catch (error) {
    console.error("[ChatBot] LLM error:", error);
    return "ขออภัย ระบบตอบอัตโนมัติไม่สามารถตอบได้ในขณะนี้ กรุณาส่งข้อความเพื่อติดต่อเจ้าหน้าที่โดยตรง";
  }
}
