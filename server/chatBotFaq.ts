/**
 * Chat Bot FAQ System
 * Auto-responds to common questions before routing to human officers.
 * Uses database entries with hardcoded fallback, keyword matching for instant FAQ responses,
 * and LLM for complex questions.
 */

import { invokeLLM } from "./_core/llm";
import { getAllFaqEntries, getAllFaqCategories } from "./db";

export type FaqEntry = {
  id: string;
  category: string;
  keywords: string[];
  questionTh: string;
  questionEn: string;
  answerTh: string;
  answerEn: string;
};

/**
 * Pre-defined FAQ entries (hardcoded fallback when DB is empty)
 * Organized by category for better management and display
 */
export const FAQ_ENTRIES: FaqEntry[] = [
  // ─── Category: General Services ───
  {
    id: "service-types",
    category: "general",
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
    category: "general",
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
    id: "how-to-apply",
    category: "general",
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
    id: "application-status",
    category: "general",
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
    category: "general",
    keywords: ["ค่าธรรมเนียม", "ชำระเงิน", "จ่าย", "เงิน", "fee", "payment", "pay", "cost", "price", "PromptPay", "QR"],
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
    category: "general",
    keywords: ["ใช้เวลา", "กี่วัน", "นานแค่ไหน", "ระยะเวลา", "time", "how long", "duration", "days", "SLA", "รอ"],
    questionTh: "การพิจารณาใช้เวลานานเท่าไหร่?",
    questionEn: "How long does the review process take?",
    answerTh: `⏱️ **ระยะเวลาดำเนินการ** ขึ้นอยู่กับประเภทบริการ:

- **ม.4(1) กรุงเทพฯ:** ประมาณ 30-45 วันทำการ
- **ม.4(1) ภูมิภาค:** ประมาณ 45-60 วันทำการ
- **ม.13/1:** ประมาณ 30 วันทำการ
- **ม.16, 17, 18:** ประมาณ 45-90 วันทำการ
- **ม.20:** ประมาณ 30-60 วันทำการ

📌 ระยะเวลาอาจเพิ่มขึ้นหากต้องขอเอกสารเพิ่มเติม`,
    answerEn: `⏱️ **Processing time** depends on the service type:

- **Sec.4(1) Bangkok:** Approximately 30-45 business days
- **Sec.4(1) Regional:** Approximately 45-60 business days
- **Sec.13/1:** Approximately 30 business days
- **Sec.16, 17, 18:** Approximately 45-90 business days
- **Sec.20:** Approximately 30-60 business days

📌 Processing time may increase if additional documents are requested.`,
  },
  {
    id: "contact-officer",
    category: "general",
    keywords: ["ติดต่อ", "เจ้าหน้าที่", "โทร", "สอบถาม", "contact", "officer", "phone", "call", "help", "ช่วย"],
    questionTh: "ติดต่อเจ้าหน้าที่ได้อย่างไร?",
    questionEn: "How can I contact an officer?",
    answerTh: `คุณสามารถติดต่อเจ้าหน้าที่ได้หลายช่องทาง:

💬 **แชทในระบบ:** คลิกปุ่ม "แชทกับเจ้าหน้าที่" ที่มุมขวาล่าง
📱 **โทรศัพท์:** กรมป่าไม้ 02-561-4292-3, สายด่วน 1310 กด 3
📧 **อีเมล:** forest@mnre.go.th
🕐 **เวลาทำการ:** จันทร์-ศุกร์ 8:30-16:30 น.`,
    answerEn: `You can contact officers through several channels:

💬 **In-system chat:** Click "Chat with Officer" at bottom right
📱 **Phone:** Royal Forest Department 02-561-4292-3, Hotline 1310 press 3
📧 **Email:** forest@mnre.go.th
🕐 **Business hours:** Monday-Friday 8:30-16:30`,
  },
  // ─── Category: Permit Renewal ───
  {
    id: "permit-renewal",
    category: "renewal",
    keywords: ["ต่ออายุ", "หมดอายุ", "renew", "expire", "ใบอนุญาต", "permit", "ขยาย", "renewal", "วันหมดอายุ", "ต่อใบอนุญาต"],
    questionTh: "ใบอนุญาตหมดอายุต้องทำอย่างไร?",
    questionEn: "What to do when a permit expires?",
    answerTh: `📋 **การต่ออายุใบอนุญาต:**

อายุใบอนุญาต: ม.4(1) ไม่เกิน 5 ปี, ม.16/18/20 ไม่เกิน 30 ปี

🔔 ระบบแจ้งเตือนล่วงหน้า 90, 60, 30 วัน

📝 **ขั้นตอน:** ยื่นคำขอต่ออายุ**ก่อน**หมดอายุ → เลือกประเภทเดิม → แนบใบอนุญาตเดิม → ชำระค่าธรรมเนียม

⚠️ หากหมดอายุแล้ว ต้องยื่นคำขอใหม่ทั้งหมด`,
    answerEn: `📋 **Permit Renewal:**

Validity: Sec.4(1) up to 5 years, Sec.16/18/20 up to 30 years

🔔 Automatic reminders 90, 60, 30 days before expiration

📝 **Steps:** Submit renewal **before** expiry → Select same type → Attach old permit → Pay fee

⚠️ If already expired, must submit a completely new application.`,
  },
  {
    id: "permit-renewal-conditions",
    category: "renewal",
    keywords: ["เงื่อนไข", "คุณสมบัติ", "ต่ออายุ", "condition", "eligibility", "qualify", "ข้อกำหนด", "หลักเกณฑ์"],
    questionTh: "เงื่อนไขการต่ออายุใบอนุญาตมีอะไรบ้าง?",
    questionEn: "What are the conditions for permit renewal?",
    answerTh: `✅ **เงื่อนไขการต่ออายุ:**

1. ใบอนุญาตเดิม**ยังไม่หมดอายุ**
2. ปฏิบัติตามเงื่อนไขใบอนุญาตเดิมครบถ้วน
3. ไม่มีการฝ่าฝืนกฎหมายป่าไม้
4. ชำระค่าภาคหลวง/ค่าตอบแทนครบถ้วน
5. ผ่านการตรวจสอบพื้นที่ (กรณีจำเป็น)

📌 ยื่นคำขอล่วงหน้าอย่างน้อย 90 วัน`,
    answerEn: `✅ **Renewal conditions:**

1. Current permit **not yet expired**
2. Full compliance with original permit conditions
3. No forest law violations
4. All royalties/compensation paid in full
5. Site inspection passed (if required)

📌 Submit renewal at least 90 days in advance.`,
  },
  // ─── Category: Appeal ───
  {
    id: "appeal-process",
    category: "appeal",
    keywords: ["อุทธรณ์", "ปฏิเสธ", "ไม่อนุมัติ", "appeal", "reject", "denied", "คัดค้าน", "ไม่เห็นด้วย"],
    questionTh: "คำขอถูกปฏิเสธ จะอุทธรณ์ได้อย่างไร?",
    questionEn: "How to appeal a rejected application?",
    answerTh: `⚖️ **การอุทธรณ์คำสั่งปฏิเสธ:**

ตาม พ.ร.บ.วิธีปฏิบัติราชการทางปกครอง พ.ศ.2539:

📝 **ขั้นตอน:**
1. ยื่นอุทธรณ์ภายใน **15 วัน** นับจากวันที่ได้รับแจ้ง
2. ยื่นต่อเจ้าหน้าที่ผู้ทำคำสั่ง
3. แนบเอกสารหลักฐานเพิ่มเติม
4. รอผลพิจารณาภายใน 30 วัน

📌 หากไม่พอใจผลอุทธรณ์ สามารถฟ้องศาลปกครองภายใน 90 วัน`,
    answerEn: `⚖️ **Appealing a rejection:**

Under the Administrative Procedure Act B.E.2539:

📝 **Steps:**
1. File appeal within **15 days** of notification
2. Submit to the issuing officer
3. Attach additional evidence
4. Wait for decision within 30 days

📌 If unsatisfied, can file with Administrative Court within 90 days.`,
  },
  {
    id: "complaint-channels",
    category: "appeal",
    keywords: ["ร้องเรียน", "ร้องทุกข์", "ล่าช้า", "complaint", "delay", "slow", "ไม่พอใจ", "ปัญหา"],
    questionTh: "ร้องเรียนความล่าช้าหรือปัญหาได้ที่ไหน?",
    questionEn: "Where to file complaints about delays or issues?",
    answerTh: `📢 **ช่องทางร้องเรียน:**

1. **ศูนย์บริการประชาชน กรมป่าไม้** - โทร 02-561-4292-3 ต่อ 5555
2. **สายด่วน 1310** กด 3
3. **เว็บไซต์** www.forest.go.th > ร้องเรียน
4. **แชทในระบบ** - แจ้งเจ้าหน้าที่โดยตรง
5. **สำนักงาน ก.พ.ร.** - ร้องเรียนออนไลน์

📌 แนบหมายเลขคำขอเพื่อให้ตรวจสอบได้รวดเร็ว`,
    answerEn: `📢 **Complaint channels:**

1. **RFD Public Service Center** - Call 02-561-4292-3 ext.5555
2. **Hotline 1310** press 3
3. **Website** www.forest.go.th > Complaints
4. **In-system chat** - Contact officer directly
5. **OPDC** - Online complaint

📌 Include your application number for faster processing.`,
  },
  // ─── Category: Legal ───
  {
    id: "forest-act-2484",
    category: "legal",
    keywords: ["พ.ร.บ.ป่าไม้", "2484", "forest act", "กฎหมาย", "law", "พระราชบัญญัติ"],
    questionTh: "พ.ร.บ.ป่าไม้ พ.ศ.2484 คืออะไร?",
    questionEn: "What is the Forest Act B.E.2484?",
    answerTh: `📜 **พ.ร.บ.ป่าไม้ พ.ศ.2484** เป็นกฎหมายหลักที่ควบคุมการใช้ประโยชน์จากป่าไม้

**สาระสำคัญ:**
- กำหนดนิยาม "ป่า" = ที่ดินที่ไม่มีบุคคลได้มาตามกฎหมาย
- **ม.4(1)** - ห้ามทำไม้/เก็บหาของป่าโดยไม่ได้รับอนุญาต
- ควบคุมการค้าไม้ แปรรูปไม้ ขนส่งไม้
- กำหนดบทลงโทษผู้ฝ่าฝืน`,
    answerEn: `📜 **Forest Act B.E.2484** is the primary law governing forest resource utilization.

**Key provisions:**
- Defines "forest" = land not legally acquired by any person
- **Sec.4(1)** - Prohibits logging/gathering forest products without permit
- Controls timber trade, processing, and transport
- Establishes penalties for violations`,
  },
  {
    id: "national-reserve-act-2507",
    category: "legal",
    keywords: ["พ.ร.บ.ป่าสงวน", "ป่าสงวนแห่งชาติ", "2507", "national reserve", "reserved forest"],
    questionTh: "พ.ร.บ.ป่าสงวนแห่งชาติ พ.ศ.2507 คืออะไร?",
    questionEn: "What is the National Reserved Forest Act B.E.2507?",
    answerTh: `📜 **พ.ร.บ.ป่าสงวนแห่งชาติ พ.ศ.2507**

ควบคุมพื้นที่ป่าสงวนแห่งชาติ ซึ่งมีมาตราสำคัญ:
- **ม.13/1** - ส่วนราชการขอใช้พื้นที่
- **ม.16** - ขออนุญาตทำประโยชน์ (เกษตร, ที่อยู่อาศัย)
- **ม.17** - ขออนุญาตศึกษาวิจัย
- **ม.18** - ขออนุญาตใช้ประโยชน์เชิงพาณิชย์
- **ม.20** - ขออนุญาตปลูกสร้างสวนป่า`,
    answerEn: `📜 **National Reserved Forest Act B.E.2507**

Governs national reserved forest areas with key sections:
- **Sec.13/1** - Government agency use
- **Sec.16** - Utilization permit (agriculture, residence)
- **Sec.17** - Research permit
- **Sec.18** - Commercial use permit
- **Sec.20** - Forest plantation permit`,
  },
  {
    id: "royalty-compensation",
    category: "legal",
    keywords: ["ค่าภาคหลวง", "ค่าตอบแทน", "royalty", "compensation", "อัตรา", "rate"],
    questionTh: "อัตราค่าภาคหลวงและค่าตอบแทนเป็นอย่างไร?",
    questionEn: "What are the royalty and compensation rates?",
    answerTh: `💰 **ค่าภาคหลวงและค่าตอบแทน:**

**ค่าภาคหลวง** (ม.16): คำนวณตามประเภทไม้ × ปริมาณ
**ค่าตอบแทน** (ม.18): คำนวณตามพื้นที่ × อัตราต่อไร่ต่อปี

📌 อัตราเป็นไปตามกฎกระทรวงและประกาศกระทรวง
📌 สามารถแบ่งชำระได้ในบางกรณี`,
    answerEn: `💰 **Royalty and compensation:**

**Royalty** (Sec.16): Calculated by timber type × volume
**Compensation** (Sec.18): Calculated by area × rate per rai per year

📌 Rates follow ministerial regulations
📌 Installment payment available in some cases`,
  },
  // ─── Category: Survey ───
  {
    id: "area-measurement",
    category: "survey",
    keywords: ["รังวัด", "วัดพื้นที่", "แผนที่", "survey", "measure", "GPS", "พิกัด", "ขอบเขต"],
    questionTh: "การรังวัดพื้นที่ทำอย่างไร?",
    questionEn: "How is the area survey conducted?",
    answerTh: `📐 **การรังวัดพื้นที่:**

1. เจ้าหน้าที่ใช้ GPS สำรวจพิกัดขอบเขตพื้นที่
2. จัดทำแผนที่ตามมาตราส่วน
3. คำนวณเนื้อที่เป็นไร่-งาน-ตารางวา
4. ตรวจสอบกับแผนที่ป่าสงวน/ป่าไม้

📌 ผู้ยื่นคำขอต้องนำชี้แนวเขตพื้นที่ด้วยตนเอง`,
    answerEn: `📐 **Area survey process:**

1. Officers use GPS to survey boundary coordinates
2. Create scaled maps
3. Calculate area in rai-ngan-square wah
4. Cross-check with forest reserve/forest maps

📌 Applicant must personally guide the boundary survey.`,
  },
  // ─── Category: Environment ───
  {
    id: "environmental-impact",
    category: "environment",
    keywords: ["สิ่งแวดล้อม", "EIA", "IEE", "ผลกระทบ", "environment", "impact", "assessment", "รายงาน"],
    questionTh: "ต้องทำรายงานผลกระทบสิ่งแวดล้อมหรือไม่?",
    questionEn: "Is an environmental impact report required?",
    answerTh: `🌿 **รายงานผลกระทบสิ่งแวดล้อม:**

**ต้องทำ EIA** เมื่อ:
- พื้นที่ขนาดใหญ่ (ตามประกาศกระทรวง)
- โครงการที่มีผลกระทบสูง
- อยู่ใกล้พื้นที่อนุรักษ์

**ต้องทำ IEE** เมื่อ:
- โครงการขนาดกลาง
- พื้นที่ที่มีความอ่อนไหวทางนิเวศ

📌 เจ้าหน้าที่จะแจ้งว่าต้องทำรายงานหรือไม่`,
    answerEn: `🌿 **Environmental impact reports:**

**EIA required** when:
- Large area (per ministerial announcement)
- High-impact projects
- Near conservation areas

**IEE required** when:
- Medium-sized projects
- Ecologically sensitive areas

📌 Officers will advise if a report is needed.`,
  },
  // ─── Category: Penalty ───
  {
    id: "penalties-violations",
    category: "penalty",
    keywords: ["บทลงโทษ", "ฝ่าฝืน", "ผิดกฎหมาย", "penalty", "violation", "fine", "จำคุก", "ปรับ", "โทษ"],
    questionTh: "บทลงโทษการฝ่าฝืนกฎหมายป่าไม้มีอะไรบ้าง?",
    questionEn: "What are the penalties for forest law violations?",
    answerTh: `⚠️ **บทลงโทษ:**

**บุกรุกป่า:** จำคุกไม่เกิน 5 ปี ปรับไม่เกิน 50,000 บาท หรือทั้งจำทั้งปรับ
**ทำไม้โดยไม่ได้รับอนุญาต:** จำคุกไม่เกิน 5 ปี ปรับไม่เกิน 50,000 บาท
**ฝ่าฝืนเงื่อนไขใบอนุญาต:** ปรับไม่เกิน 10,000 บาท และอาจถูกเพิกถอนใบอนุญาต

📌 ผู้แจ้งเบาะแสอาจได้รับส่วนแบ่งค่าปรับ`,
    answerEn: `⚠️ **Penalties:**

**Forest encroachment:** Up to 5 years imprisonment, up to 50,000 THB fine, or both
**Unauthorized logging:** Up to 5 years imprisonment, up to 50,000 THB fine
**Permit condition violations:** Up to 10,000 THB fine, permit may be revoked

📌 Informants may receive a share of the fine.`,
  },
  // ─── Category: Plantation ───
  {
    id: "forest-plantation",
    category: "plantation",
    keywords: ["สวนป่า", "ปลูกสร้าง", "ม.20", "plantation", "reforestation", "ปลูกป่า", "ปลูกต้นไม้"],
    questionTh: "การขออนุญาตปลูกสร้างสวนป่า (ม.20) มีขั้นตอนอย่างไร?",
    questionEn: "How to apply for a forest plantation permit (Sec.20)?",
    answerTh: `🌳 **การขออนุญาตปลูกสร้างสวนป่า (ม.20):**

**คุณสมบัติ:** บุคคลธรรมดาหรือนิติบุคคล

📝 **ขั้นตอน:**
1. ยื่นคำขอพร้อมแผนการปลูก
2. เจ้าหน้าที่ตรวจสอบพื้นที่
3. อนุมัติ → ออกใบอนุญาต
4. ปลูกตามแผนที่กำหนด
5. รายงานผลการปลูกประจำปี

📌 ค่าธรรมเนียม 300 บาท, อายุไม่เกิน 30 ปี`,
    answerEn: `🌳 **Forest plantation permit (Sec.20):**

**Eligibility:** Individuals or juristic persons

📝 **Steps:**
1. Submit application with planting plan
2. Officer inspects the area
3. Approval → Permit issued
4. Plant according to plan
5. Annual planting report

📌 Fee: 300 THB, validity up to 30 years`,
  },
  // ─── Category: Community Forest ───
  {
    id: "community-forest",
    category: "community",
    keywords: ["ป่าชุมชน", "community forest", "พ.ร.บ.ป่าชุมชน", "2562", "ชุมชน", "หมู่บ้าน"],
    questionTh: "ป่าชุมชนคืออะไร?",
    questionEn: "What is a community forest?",
    answerTh: `🌲 **ป่าชุมชน** ตาม พ.ร.บ.ป่าชุมชน พ.ศ.2562:

ชุมชนสามารถจัดตั้งป่าชุมชนเพื่อ:
- อนุรักษ์ทรัพยากรป่าไม้
- ใช้ประโยชน์อย่างยั่งยืน
- เก็บหาของป่าตามข้อกำหนด

📝 **ขั้นตอนจัดตั้ง:**
1. ชุมชนประชุมลงมติ
2. ยื่นคำขอต่อกรมป่าไม้
3. ตรวจสอบพื้นที่
4. ประกาศจัดตั้ง (อายุ 20 ปี ต่ออายุได้)`,
    answerEn: `🌲 **Community Forest** under Community Forest Act B.E.2562:

Communities can establish community forests to:
- Conserve forest resources
- Sustainable utilization
- Gather forest products per regulations

📝 **Establishment steps:**
1. Community vote
2. Submit application to RFD
3. Area inspection
4. Official establishment (20-year term, renewable)`,
  },
  // ─── Category: Timber ───
  {
    id: "timber-transport",
    category: "timber",
    keywords: ["ขนส่งไม้", "ใบเบิกทาง", "transport", "timber", "logging", "แปรรูป", "ค้าไม้"],
    questionTh: "การขนส่งไม้ต้องมีเอกสารอะไร?",
    questionEn: "What documents are needed for timber transport?",
    answerTh: `🪵 **เอกสารขนส่งไม้:**

1. **ใบเบิกทาง** - ออกโดยเจ้าหน้าที่ป่าไม้
2. **ใบกำกับไม้** - ระบุชนิด ปริมาณ ต้นทาง ปลายทาง
3. **ใบอนุญาตแปรรูปไม้** (กรณีแปรรูป)

📌 ขนส่งโดยไม่มีเอกสาร = ผิดกฎหมาย
📌 ไม้หวงห้ามต้องมีตราประทับ`,
    answerEn: `🪵 **Timber transport documents:**

1. **Transport permit** - Issued by forest officer
2. **Timber manifest** - Species, volume, origin, destination
3. **Processing permit** (if processing)

📌 Transport without documents = illegal
📌 Restricted timber must have official stamp`,
  },
  // ─── Category: Digital Services ───
  {
    id: "digital-signature",
    category: "digital",
    keywords: ["ลายเซ็น", "ดิจิทัล", "ตรวจสอบ", "digital signature", "verify", "QR", "ยืนยัน"],
    questionTh: "ตรวจสอบลายเซ็นดิจิทัลได้อย่างไร?",
    questionEn: "How to verify a digital signature?",
    answerTh: `🔐 **การตรวจสอบลายเซ็นดิจิทัล:**

1. สแกน **QR Code** บนใบอนุญาต
2. ระบบจะแสดงข้อมูลใบอนุญาตและสถานะ
3. ตรวจสอบว่าข้อมูลตรงกับเอกสาร

📌 ใบอนุญาตทุกฉบับมี QR Code และรหัสตรวจสอบ`,
    answerEn: `🔐 **Digital signature verification:**

1. Scan the **QR Code** on the permit
2. System displays permit info and status
3. Verify data matches the document

📌 Every permit has a QR Code and verification code`,
  },
  {
    id: "account-registration",
    category: "digital",
    keywords: ["สมัคร", "ลงทะเบียน", "เข้าสู่ระบบ", "register", "sign up", "login", "บัญชี", "account"],
    questionTh: "สมัครใช้งานระบบอย่างไร?",
    questionEn: "How to register for the system?",
    answerTh: `👤 **การสมัครใช้งาน:**

1. คลิก **"คำขอของฉัน"** ที่หน้าแรก
2. เลือก **"เข้าสู่ระบบ"**
3. สร้างบัญชีใหม่ด้วยอีเมล
4. ยืนยันตัวตน
5. เริ่มใช้งานได้ทันที

📌 ใช้บัญชีเดียวสำหรับทุกบริการ`,
    answerEn: `👤 **Registration:**

1. Click **"My Applications"** on the homepage
2. Select **"Sign in"**
3. Create new account with email
4. Verify identity
5. Start using immediately

📌 One account for all services`,
  },
  // ─── Category: Section Details ───
  {
    id: "section-4-1-detail",
    category: "sections",
    keywords: ["ม.4(1)", "ม.4", "มาตรา 4", "section 4", "ทำประโยชน์", "เขตป่า", "รายละเอียด"],
    questionTh: "รายละเอียด ม.4(1) ทำประโยชน์ในเขตป่ามีอะไรบ้าง?",
    questionEn: "What are the details of Section 4(1)?",
    answerTh: `📋 **มาตรา 4(1) - ขออนุญาตทำประโยชน์ในเขตป่า:**

**วัตถุประสงค์:** เกษตรกรรม, ที่อยู่อาศัย, อื่นๆ
**ค่าธรรมเนียม:** 100 บาท + ค่าภาคหลวง
**อายุ:** ไม่เกิน 5 ปี (ต่ออายุได้)
**ผู้อนุมัติ:** กรุงเทพฯ = อธิบดีกรมป่าไม้, ภูมิภาค = ผู้ว่าราชการจังหวัด`,
    answerEn: `📋 **Section 4(1) - Forest area utilization permit:**

**Purpose:** Agriculture, residence, others
**Fee:** 100 THB + royalty
**Validity:** Up to 5 years (renewable)
**Approver:** Bangkok = Director-General, Regional = Provincial Governor`,
  },
  {
    id: "section-13-1-detail",
    category: "sections",
    keywords: ["ม.13/1", "มาตรา 13", "section 13", "ส่วนราชการ", "government", "หน่วยงาน"],
    questionTh: "รายละเอียด ม.13/1 สำหรับส่วนราชการ?",
    questionEn: "What are the details of Section 13/1 for government agencies?",
    answerTh: `📋 **มาตรา 13/1 - ส่วนราชการขอใช้พื้นที่ป่าสงวน:**

**ผู้มีสิทธิ์:** ส่วนราชการ, รัฐวิสาหกิจ, องค์กรมหาชน
**ค่าธรรมเนียม:** ไม่มี
**เงื่อนไข:** ต้องเป็นโครงการเพื่อประโยชน์สาธารณะ
**ผู้อนุมัติ:** อธิบดีกรมป่าไม้`,
    answerEn: `📋 **Section 13/1 - Government agency forest reserve use:**

**Eligible:** Government agencies, state enterprises, public organizations
**Fee:** None
**Condition:** Must be a public benefit project
**Approver:** Director-General of RFD`,
  },
  {
    id: "section-16-17-18-comparison",
    category: "sections",
    keywords: ["ม.16", "ม.17", "ม.18", "เปรียบเทียบ", "compare", "ต่างกัน", "difference"],
    questionTh: "ม.16, ม.17, ม.18 ต่างกันอย่างไร?",
    questionEn: "What are the differences between Sec.16, 17, and 18?",
    answerTh: `📊 **เปรียบเทียบ ม.16, ม.17, ม.18:**

| | ม.16 | ม.17 | ม.18 |
|---|---|---|---|
| **วัตถุประสงค์** | เกษตร, ที่อยู่ | ศึกษาวิจัย | พาณิชย์ |
| **ค่าธรรมเนียม** | 500 + ภาคหลวง | 200 | 500 + ค่าตอบแทน |
| **อายุ** | ไม่เกิน 30 ปี | ตามโครงการ | ไม่เกิน 30 ปี |

📌 เลือกตามวัตถุประสงค์ของคุณ`,
    answerEn: `📊 **Comparison of Sec.16, 17, 18:**

| | Sec.16 | Sec.17 | Sec.18 |
|---|---|---|---|
| **Purpose** | Agriculture | Research | Commercial |
| **Fee** | 500 + royalty | 200 | 500 + compensation |
| **Duration** | Up to 30 years | Per project | Up to 30 years |

📌 Choose based on your purpose.`,
  },
];

/**
 * FAQ categories for organized display (hardcoded fallback)
 */
export const FAQ_CATEGORIES = [
  { id: "general", labelTh: "ทั่วไป", labelEn: "General" },
  { id: "renewal", labelTh: "ต่ออายุ", labelEn: "Renewal" },
  { id: "appeal", labelTh: "อุทธรณ์/ร้องเรียน", labelEn: "Appeal/Complaint" },
  { id: "legal", labelTh: "กฎหมาย", labelEn: "Legal" },
  { id: "survey", labelTh: "รังวัด/แผนที่", labelEn: "Survey/Map" },
  { id: "environment", labelTh: "สิ่งแวดล้อม", labelEn: "Environment" },
  { id: "penalty", labelTh: "บทลงโทษ", labelEn: "Penalties" },
  { id: "plantation", labelTh: "สวนป่า", labelEn: "Plantation" },
  { id: "community", labelTh: "ป่าชุมชน", labelEn: "Community Forest" },
  { id: "timber", labelTh: "ขนส่ง/แปรรูปไม้", labelEn: "Timber" },
  { id: "digital", labelTh: "ระบบดิจิทัล", labelEn: "Digital Services" },
  { id: "sections", labelTh: "รายละเอียดมาตรา", labelEn: "Section Details" },
];

// ─── Database-aware functions ───

/**
 * Get FAQ entries - from database if available, otherwise hardcoded fallback
 */
async function getActiveFaqEntries(): Promise<FaqEntry[]> {
  try {
    const dbEntries = await getAllFaqEntries(true);
    if (dbEntries.length > 0) {
      return dbEntries.map((e) => ({
        id: e.faqId,
        category: e.categoryCode,
        keywords: (e.keywords as string[]) || [],
        questionTh: e.questionTh,
        questionEn: e.questionEn,
        answerTh: e.answerTh,
        answerEn: e.answerEn,
      }));
    }
  } catch {
    // DB not available, use fallback
  }
  return FAQ_ENTRIES;
}

/**
 * Get FAQ categories - from database if available, otherwise hardcoded fallback
 */
async function getActiveFaqCategories(language: "th" | "en"): Promise<{ id: string; label: string }[]> {
  try {
    const dbCats = await getAllFaqCategories(true);
    if (dbCats.length > 0) {
      return dbCats.map((c) => ({
        id: c.code,
        label: language === "th" ? c.labelTh : c.labelEn,
      }));
    }
  } catch {
    // DB not available, use fallback
  }
  return FAQ_CATEGORIES.map((cat) => ({
    id: cat.id,
    label: language === "th" ? cat.labelTh : cat.labelEn,
  }));
}

/**
 * Match user message against FAQ entries using keyword matching
 * Returns the best matching FAQ entry or null
 */
export function matchFaq(message: string, language: "th" | "en"): FaqEntry | null {
  return matchFaqFromEntries(message, language, FAQ_ENTRIES);
}

/**
 * Match against a specific set of entries (used for both hardcoded and DB entries)
 */
function matchFaqFromEntries(message: string, _language: "th" | "en", entries: FaqEntry[]): FaqEntry | null {
  const normalizedMsg = message.toLowerCase().trim();
  if (normalizedMsg.length < 3) return null;

  let bestMatch: FaqEntry | null = null;
  let bestScore = 0;

  for (const entry of entries) {
    let score = 0;
    for (const keyword of entry.keywords) {
      if (normalizedMsg.includes(keyword.toLowerCase())) {
        score += keyword.length;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestMatch = entry;
    }
  }

  return bestScore >= 3 ? bestMatch : null;
}

/**
 * Async match that uses database entries
 */
export async function matchFaqAsync(message: string, language: "th" | "en"): Promise<FaqEntry | null> {
  const entries = await getActiveFaqEntries();
  return matchFaqFromEntries(message, language, entries);
}

/**
 * Get FAQ answer for a matched entry
 */
export function getFaqAnswer(entry: FaqEntry, language: "th" | "en"): string {
  return language === "th" ? entry.answerTh : entry.answerEn;
}

/**
 * Get all FAQ entries as suggested questions, optionally filtered by category
 * Uses database if available
 */
export function getFaqSuggestions(
  language: "th" | "en",
  category?: string
): { id: string; question: string; category: string }[] {
  const entries = category
    ? FAQ_ENTRIES.filter((e) => e.category === category)
    : FAQ_ENTRIES;

  return entries.map((entry) => ({
    id: entry.id,
    question: language === "th" ? entry.questionTh : entry.questionEn,
    category: entry.category,
  }));
}

/**
 * Async version that uses database
 */
export async function getFaqSuggestionsAsync(
  language: "th" | "en",
  category?: string
): Promise<{ id: string; question: string; category: string }[]> {
  const allEntries = await getActiveFaqEntries();
  const entries = category
    ? allEntries.filter((e) => e.category === category)
    : allEntries;

  return entries.map((entry) => ({
    id: entry.id,
    question: language === "th" ? entry.questionTh : entry.questionEn,
    category: entry.category,
  }));
}

/**
 * Get FAQ categories for display (sync - hardcoded fallback)
 */
export function getFaqCategories(language: "th" | "en"): { id: string; label: string }[] {
  return FAQ_CATEGORIES.map((cat) => ({
    id: cat.id,
    label: language === "th" ? cat.labelTh : cat.labelEn,
  }));
}

/**
 * Async version that uses database
 */
export async function getFaqCategoriesAsync(language: "th" | "en"): Promise<{ id: string; label: string }[]> {
  return getActiveFaqCategories(language);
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
รวมถึง พ.ร.บ. ป่าชุมชน 2562, กฎกระทรวงค่าภาคหลวง, ประกาศกระทรวงค่าตอบแทน, การอุทธรณ์ตาม พ.ร.บ. วิธีปฏิบัติราชการทางปกครอง 2539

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
