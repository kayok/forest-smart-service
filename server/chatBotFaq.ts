/**
 * Chat Bot FAQ System
 * Auto-responds to common questions before routing to human officers.
 * Uses keyword matching for instant FAQ responses and LLM for complex questions.
 */

import { invokeLLM } from "./_core/llm";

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
 * Pre-defined FAQ entries covering common citizen questions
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
    category: "general",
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
    category: "general",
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

  // ─── Category: Permit Renewal ───
  {
    id: "permit-renewal",
    category: "renewal",
    keywords: ["ต่ออายุ", "หมดอายุ", "renew", "expire", "ใบอนุญาต", "permit", "ขยาย", "renewal", "วันหมดอายุ", "ต่อใบอนุญาต"],
    questionTh: "ใบอนุญาตหมดอายุต้องทำอย่างไร?",
    questionEn: "What to do when a permit expires?",
    answerTh: `📋 **การต่ออายุใบอนุญาต:**

ใบอนุญาตแต่ละประเภทมีอายุแตกต่างกัน:
- **ม.4(1):** อายุไม่เกิน 5 ปี
- **ม.16:** อายุไม่เกิน 30 ปี (ตามวัตถุประสงค์)
- **ม.18:** อายุไม่เกิน 30 ปี
- **ม.20:** อายุไม่เกิน 30 ปี

🔔 **ระบบแจ้งเตือนอัตโนมัติ:**
- แจ้งเตือนล่วงหน้า **90, 60, และ 30 วัน** ก่อนหมดอายุ
- ผ่านการแจ้งเตือนในระบบและอีเมล

📝 **ขั้นตอนการต่ออายุ:**
1. ยื่นคำขอต่ออายุ**ก่อน**ใบอนุญาตหมดอายุ
2. เลือกประเภทบริการเดิม แล้วระบุว่าเป็น "ต่ออายุ"
3. แนบใบอนุญาตเดิมเป็นเอกสารประกอบ
4. ชำระค่าธรรมเนียมต่ออายุ

⚠️ **สำคัญ:** หากใบอนุญาตหมดอายุแล้ว จะต้องยื่นคำขอใหม่ทั้งหมด ไม่สามารถต่ออายุย้อนหลังได้`,
    answerEn: `📋 **Permit Renewal:**

Each permit type has a different validity period:
- **Sec.4(1):** Up to 5 years
- **Sec.16:** Up to 30 years (depending on purpose)
- **Sec.18:** Up to 30 years
- **Sec.20:** Up to 30 years

🔔 **Automatic reminders:**
- Notifications sent **90, 60, and 30 days** before expiration
- Via in-system notifications and email

📝 **Renewal steps:**
1. Submit a renewal application **before** the permit expires
2. Select the same service type and indicate "Renewal"
3. Attach the original permit as a supporting document
4. Pay the renewal fee

⚠️ **Important:** If the permit has already expired, you must submit a completely new application. Retroactive renewal is not possible.`,
  },
  {
    id: "permit-renewal-conditions",
    category: "renewal",
    keywords: ["เงื่อนไข", "ต่ออายุ", "condition", "renewal", "ข้อกำหนด", "คุณสมบัติ", "ต่อได้ไหม"],
    questionTh: "เงื่อนไขการต่ออายุใบอนุญาตมีอะไรบ้าง?",
    questionEn: "What are the conditions for permit renewal?",
    answerTh: `📌 **เงื่อนไขการต่ออายุใบอนุญาต:**

✅ **ผู้ขอต้องมีคุณสมบัติ:**
- เป็นผู้ถือใบอนุญาตเดิม หรือผู้รับมอบอำนาจ
- ไม่เคยถูกเพิกถอนใบอนุญาตจากการกระทำผิด
- ปฏิบัติตามเงื่อนไขในใบอนุญาตเดิมครบถ้วน
- ไม่มีหนี้ค้างชำระค่าภาคหลวงหรือค่าตอบแทน

📋 **เอกสารเพิ่มเติมสำหรับต่ออายุ:**
- สำเนาใบอนุญาตเดิม
- รายงานผลการดำเนินงานตามใบอนุญาตเดิม
- แผนการดำเนินงานในระยะต่อไป
- หลักฐานการชำระค่าภาคหลวง/ค่าตอบแทนครบถ้วน

⏰ **กำหนดเวลา:** ยื่นคำขอต่ออายุอย่างน้อย **90 วัน** ก่อนใบอนุญาตหมดอายุ`,
    answerEn: `📌 **Conditions for permit renewal:**

✅ **Applicant must:**
- Be the original permit holder or authorized representative
- Have no history of permit revocation due to violations
- Have fully complied with all conditions of the original permit
- Have no outstanding royalty or compensation payments

📋 **Additional documents for renewal:**
- Copy of the original permit
- Report on activities under the original permit
- Plan for the next period
- Proof of full royalty/compensation payments

⏰ **Deadline:** Submit renewal application at least **90 days** before permit expiration.`,
  },

  // ─── Category: Appeal Process ───
  {
    id: "appeal-process",
    category: "appeal",
    keywords: ["อุทธรณ์", "ร้องเรียน", "appeal", "complaint", "ไม่เห็นด้วย", "คัดค้าน", "ปฏิเสธ", "reject", "ถูกปฏิเสธ", "ไม่อนุมัติ"],
    questionTh: "ถูกปฏิเสธคำขอ สามารถอุทธรณ์ได้อย่างไร?",
    questionEn: "How to appeal a rejected application?",
    answerTh: `⚖️ **การอุทธรณ์คำสั่งปฏิเสธ:**

หากคำขอถูกปฏิเสธ คุณมีสิทธิ์อุทธรณ์ตามกฎหมาย:

📝 **ขั้นตอนการอุทธรณ์:**
1. **ยื่นอุทธรณ์ภายใน 15 วัน** นับจากวันที่ได้รับแจ้งผลการพิจารณา
2. ทำหนังสืออุทธรณ์ระบุเหตุผลที่ไม่เห็นด้วย พร้อมหลักฐานสนับสนุน
3. ยื่นต่อ**ผู้บังคับบัญชาเหนือขึ้นไปหนึ่งชั้น**ของผู้ออกคำสั่ง
4. ผู้พิจารณาอุทธรณ์จะพิจารณาภายใน **30 วัน**

📋 **เอกสารที่ต้องใช้:**
- หนังสืออุทธรณ์ (ระบุเลขที่คำขอ วันที่ถูกปฏิเสธ เหตุผลอุทธรณ์)
- สำเนาหนังสือแจ้งผลการปฏิเสธ
- หลักฐานเพิ่มเติมที่สนับสนุนคำขอ
- สำเนาบัตรประชาชน

⚖️ **ตาม พ.ร.บ. วิธีปฏิบัติราชการทางปกครอง พ.ศ. 2539:**
- มาตรา 44: สิทธิ์ในการอุทธรณ์คำสั่งทางปกครอง
- หากอุทธรณ์ไม่สำเร็จ สามารถฟ้องต่อ**ศาลปกครอง**ภายใน 90 วัน`,
    answerEn: `⚖️ **Appealing a rejected application:**

If your application is rejected, you have the legal right to appeal:

📝 **Appeal process:**
1. **File an appeal within 15 days** from the date of notification
2. Prepare an appeal letter stating reasons for disagreement with supporting evidence
3. Submit to the **immediate superior** of the official who issued the rejection
4. The appeal reviewer will decide within **30 days**

📋 **Required documents:**
- Appeal letter (include application number, rejection date, reasons for appeal)
- Copy of the rejection notice
- Additional supporting evidence
- ID card copy

⚖️ **Under the Administrative Procedure Act B.E. 2539:**
- Section 44: Right to appeal administrative orders
- If the appeal fails, you can file a case with the **Administrative Court** within 90 days`,
  },
  {
    id: "complaint-channels",
    category: "appeal",
    keywords: ["ร้องเรียน", "ร้องทุกข์", "complaint", "grievance", "ไม่พอใจ", "ปัญหา", "ล่าช้า", "delay", "ทุจริต", "corruption"],
    questionTh: "ช่องทางร้องเรียนปัญหาหรือความล่าช้ามีอะไรบ้าง?",
    questionEn: "What are the complaint channels for issues or delays?",
    answerTh: `📢 **ช่องทางร้องเรียน:**

🔹 **ร้องเรียนผ่านระบบ:**
- แชทกับเจ้าหน้าที่ผ่านระบบนี้ (ปุ่มมุมขวาล่าง)
- ระบุเลขที่คำขอและรายละเอียดปัญหา

🔹 **ร้องเรียนตรงต่อกรมป่าไม้:**
- ศูนย์รับเรื่องร้องเรียน กรมป่าไม้: 02-561-4292-3 ต่อ 5555
- อีเมล: complaint@forest.go.th
- จดหมาย: กรมป่าไม้ 61 ถ.พหลโยธิน แขวงลาดยาว เขตจตุจักร กรุงเทพฯ 10900

🔹 **ร้องเรียนผ่านหน่วยงานภายนอก:**
- สายด่วนรัฐบาล: **1111**
- สำนักงาน ป.ป.ช. (กรณีทุจริต): **1205**
- ศูนย์ดำรงธรรม กระทรวงมหาดไทย: **1567**
- ผู้ตรวจการแผ่นดิน: **1676**

📌 ทุกเรื่องร้องเรียนจะได้รับการตอบกลับภายใน **15 วันทำการ**`,
    answerEn: `📢 **Complaint channels:**

🔹 **Through the system:**
- Chat with officers via this system (bottom-right button)
- Specify your application number and issue details

🔹 **Direct to Royal Forest Department:**
- Complaint Center: 02-561-4292-3 ext. 5555
- Email: complaint@forest.go.th
- Mail: Royal Forest Department, 61 Phaholyothin Rd, Chatuchak, Bangkok 10900

🔹 **External agencies:**
- Government Hotline: **1111**
- NACC (corruption cases): **1205**
- Damrongtham Center: **1567**
- Ombudsman: **1676**

📌 All complaints will receive a response within **15 business days**.`,
  },

  // ─── Category: Legal Provisions ───
  {
    id: "forest-act-2484",
    category: "legal",
    keywords: ["พ.ร.บ.ป่าไม้", "2484", "forest act", "กฎหมายป่าไม้", "พรบป่าไม้", "พ.ร.บ. ป่าไม้"],
    questionTh: "พ.ร.บ. ป่าไม้ พ.ศ. 2484 มีสาระสำคัญอะไร?",
    questionEn: "What are the key provisions of the Forest Act B.E. 2484?",
    answerTh: `📜 **พ.ร.บ. ป่าไม้ พ.ศ. 2484** (แก้ไขเพิ่มเติม):

เป็นกฎหมายหลักในการควบคุมและจัดการทรัพยากรป่าไม้ของประเทศไทย

📌 **สาระสำคัญ:**
- **มาตรา 4(1):** ห้ามทำไม้หรือเก็บหาของป่าในเขตป่า เว้นแต่ได้รับอนุญาต
- **มาตรา 7:** ไม้หวงห้ามประเภท ก. (ไม้สัก ไม้ยาง) ต้องได้รับอนุญาตจากรัฐมนตรี
- **มาตรา 11:** การทำไม้ต้องมีใบอนุญาตและเสียค่าภาคหลวง
- **มาตรา 48:** ผู้ฝ่าฝืนมีโทษจำคุกไม่เกิน 5 ปี ปรับไม่เกิน 50,000 บาท

🌿 **ขอบเขตบังคับใช้:**
- ป่าทั่วไป (ไม่ใช่ป่าสงวน ป่าอุทยาน หรือเขตรักษาพันธุ์สัตว์ป่า)
- ครอบคลุมทั้งไม้หวงห้ามและของป่า

💡 บริการ **ม.4(1)** ในระบบนี้อ้างอิงจากมาตรา 4(1) ของ พ.ร.บ. นี้`,
    answerEn: `📜 **Forest Act B.E. 2484** (as amended):

The primary law governing forest resource management in Thailand.

📌 **Key provisions:**
- **Section 4(1):** Prohibits logging or collecting forest products without permission
- **Section 7:** Reserved timber Category A (teak, yang) requires ministerial permission
- **Section 11:** Logging requires a permit and royalty payment
- **Section 48:** Violators face up to 5 years imprisonment and/or 50,000 THB fine

🌿 **Scope:**
- General forests (not national reserves, parks, or wildlife sanctuaries)
- Covers both reserved timber and forest products

💡 The **Sec.4(1)** service in this system references Section 4(1) of this Act.`,
  },
  {
    id: "national-reserve-act-2507",
    category: "legal",
    keywords: ["พ.ร.บ.ป่าสงวน", "2507", "ป่าสงวนแห่งชาติ", "national reserve", "reserve forest", "พรบป่าสงวน", "กฎหมายป่าสงวน"],
    questionTh: "พ.ร.บ. ป่าสงวนแห่งชาติ พ.ศ. 2507 เกี่ยวข้องอย่างไร?",
    questionEn: "How does the National Reserved Forest Act B.E. 2507 apply?",
    answerTh: `📜 **พ.ร.บ. ป่าสงวนแห่งชาติ พ.ศ. 2507** (แก้ไขเพิ่มเติม):

กฎหมายเฉพาะสำหรับการคุ้มครองและจัดการพื้นที่ป่าสงวนแห่งชาติ

📌 **มาตราที่เกี่ยวข้องกับบริการในระบบ:**
- **ม.13/1:** อนุญาตให้ส่วนราชการใช้พื้นที่ป่าสงวนเพื่อกิจการของรัฐ
- **ม.16:** อนุญาตให้บุคคลเข้าทำประโยชน์ในเขตป่าสงวน (เช่น เกษตรกรรม)
- **ม.17:** อนุญาตให้ศึกษาวิจัยทางวิชาการในเขตป่าสงวน
- **ม.18:** อนุญาตให้ใช้ประโยชน์ในเขตป่าสงวน (เช่น ท่องเที่ยว พาณิชย์)
- **ม.20:** อนุญาตให้ปลูกสร้างสวนป่าในเขตป่าสงวน

⚖️ **บทลงโทษ:**
- **ม.31:** ผู้บุกรุกป่าสงวน จำคุก 1-10 ปี ปรับ 20,000-200,000 บาท
- **ม.35:** ผู้ทำลายป่าสงวน จำคุก 2-15 ปี ปรับ 20,000-150,000 บาท

🏔️ ปัจจุบันมีป่าสงวนแห่งชาติ **1,221 แห่ง** ทั่วประเทศ`,
    answerEn: `📜 **National Reserved Forest Act B.E. 2507** (as amended):

Specific law for protection and management of national reserved forests.

📌 **Sections related to system services:**
- **Sec.13/1:** Allows government agencies to use reserved forest land
- **Sec.16:** Allows individuals to utilize reserved forest (e.g., agriculture)
- **Sec.17:** Allows academic study/research in reserved forests
- **Sec.18:** Allows utilization of reserved forest (e.g., tourism, commerce)
- **Sec.20:** Allows forest plantation in reserved forests

⚖️ **Penalties:**
- **Sec.31:** Encroachment: 1-10 years imprisonment, 20,000-200,000 THB fine
- **Sec.35:** Destruction: 2-15 years imprisonment, 20,000-150,000 THB fine

🏔️ Currently there are **1,221 national reserved forests** across Thailand.`,
  },
  {
    id: "royalty-compensation",
    category: "legal",
    keywords: ["ค่าภาคหลวง", "ค่าตอบแทน", "royalty", "compensation", "อัตรา", "rate", "กฎกระทรวง", "ค่าบำรุง"],
    questionTh: "อัตราค่าภาคหลวงและค่าตอบแทนเป็นอย่างไร?",
    questionEn: "What are the royalty and compensation rates?",
    answerTh: `💰 **อัตราค่าภาคหลวงและค่าตอบแทน:**

📊 **ค่าภาคหลวง (ม.16):**
- คำนวณตามชนิดไม้และปริมาณ
- ไม้สัก: 400-600 บาท/ลูกบาศก์เมตร
- ไม้ยาง: 200-400 บาท/ลูกบาศก์เมตร
- ไม้อื่นๆ: ตามบัญชีแนบท้ายกฎกระทรวง

📊 **ค่าตอบแทน (ม.18, ม.20):**
- กำหนดตามประกาศกระทรวงทรัพยากรธรรมชาติฯ
- คำนวณตาม**ขนาดพื้นที่** × **อัตราต่อไร่ต่อปี**
- อัตราแตกต่างตามประเภทการใช้ประโยชน์:
  - เกษตรกรรม: 50-200 บาท/ไร่/ปี
  - ท่องเที่ยว/พาณิชย์: 500-2,000 บาท/ไร่/ปี
  - อุตสาหกรรม: 1,000-5,000 บาท/ไร่/ปี

📌 อัตราจริงจะคำนวณอัตโนมัติในระบบเมื่อกรอกข้อมูลพื้นที่และวัตถุประสงค์`,
    answerEn: `💰 **Royalty and compensation rates:**

📊 **Royalty (Sec.16):**
- Calculated by timber type and volume
- Teak: 400-600 THB/cubic meter
- Yang: 200-400 THB/cubic meter
- Other timber: Per ministerial regulation schedule

📊 **Compensation (Sec.18, Sec.20):**
- Set by Ministry of Natural Resources announcement
- Calculated as **area size** × **rate per rai per year**
- Rates vary by utilization type:
  - Agriculture: 50-200 THB/rai/year
  - Tourism/Commerce: 500-2,000 THB/rai/year
  - Industry: 1,000-5,000 THB/rai/year

📌 Actual rates are automatically calculated in the system when you enter area and purpose details.`,
  },

  // ─── Category: Area & Survey ───
  {
    id: "area-measurement",
    category: "survey",
    keywords: ["รังวัด", "วัดพื้นที่", "survey", "measurement", "แผนที่", "map", "พิกัด", "GPS", "coordinate", "ขนาดพื้นที่"],
    questionTh: "การรังวัดและวัดพื้นที่ทำอย่างไร?",
    questionEn: "How is area measurement and surveying done?",
    answerTh: `📐 **การรังวัดและวัดพื้นที่:**

🗺️ **ระบบแผนที่ในคำขอ:**
- ระบบมีแผนที่ GIS ให้คลิกเลือกพื้นที่ที่ต้องการ
- แสดงพิกัด GPS (ละติจูด/ลองจิจูด) อัตโนมัติ
- ตรวจสอบการทับซ้อนกับเขตป่าสงวนอัตโนมัติ

📋 **เอกสารแผนที่ที่ต้องแนบ:**
- แผนที่แสดงที่ตั้งพื้นที่ (มาตราส่วน 1:50,000 หรือ 1:4,000)
- แผนผังแสดงขอบเขตพื้นที่ที่ขออนุญาต
- พิกัดมุมเขตที่ดิน (UTM หรือ ภูมิศาสตร์)

📐 **การรังวัดโดยเจ้าหน้าที่:**
- หลังยื่นคำขอ เจ้าหน้าที่จะนัดหมายตรวจสอบพื้นที่จริง
- ใช้เครื่อง GPS สำรวจและรังวัดพื้นที่
- จัดทำแผนที่รังวัดเป็นเอกสารประกอบการพิจารณา

💡 **เคล็ดลับ:** ใช้แผนที่ในระบบเพื่อระบุพื้นที่เบื้องต้น จะช่วยให้การพิจารณาเร็วขึ้น`,
    answerEn: `📐 **Area measurement and surveying:**

🗺️ **In-system map:**
- The system provides a GIS map to click and select your area
- GPS coordinates (latitude/longitude) are displayed automatically
- Automatic overlap detection with forest reserve boundaries

📋 **Map documents to attach:**
- Location map (scale 1:50,000 or 1:4,000)
- Area boundary plan showing the requested area
- Corner coordinates (UTM or geographic)

📐 **Official survey by officers:**
- After submission, officers will schedule a site inspection
- GPS equipment is used for surveying and measurement
- A survey map is prepared as part of the review documentation

💡 **Tip:** Use the in-system map to identify the area initially — this helps speed up the review process.`,
  },

  // ─── Category: Environmental Impact ───
  {
    id: "environmental-impact",
    category: "environment",
    keywords: ["สิ่งแวดล้อม", "EIA", "ผลกระทบ", "environment", "impact", "assessment", "IEE", "รายงาน", "ประเมิน"],
    questionTh: "ต้องทำรายงานผลกระทบสิ่งแวดล้อม (EIA) หรือไม่?",
    questionEn: "Is an Environmental Impact Assessment (EIA) required?",
    answerTh: `🌍 **รายงานผลกระทบสิ่งแวดล้อม (EIA/IEE):**

📋 **กรณีที่ต้องทำ EIA:**
- พื้นที่ขออนุญาต **เกิน 500 ไร่**
- โครงการที่อยู่ในบัญชีประเภทกิจการตามประกาศ สผ.
- โครงการในพื้นที่ลุ่มน้ำชั้น 1A, 1B
- โครงการอุตสาหกรรมหรือเหมืองแร่ในเขตป่า

📋 **กรณีที่ต้องทำ IEE (รายงานเบื้องต้น):**
- พื้นที่ **50-500 ไร่** ในบางประเภทกิจการ
- โครงการท่องเที่ยวในเขตป่าสงวน

📋 **กรณีที่ไม่ต้องทำ:**
- พื้นที่ขนาดเล็ก (ไม่เกิน 50 ไร่)
- การศึกษาวิจัย (ม.17)
- การใช้พื้นที่ของส่วนราชการ (ม.13/1) บางกรณี

📌 ระบบจะแจ้งให้ทราบเมื่อกรอกข้อมูลพื้นที่ว่าต้องทำ EIA/IEE หรือไม่
💡 การจัดทำ EIA ใช้เวลาประมาณ 6-12 เดือน ควรเตรียมการล่วงหน้า`,
    answerEn: `🌍 **Environmental Impact Assessment (EIA/IEE):**

📋 **EIA required when:**
- Requested area **exceeds 500 rai**
- Project is listed in ONEP's designated project types
- Project in Watershed Class 1A, 1B areas
- Industrial or mining projects in forest areas

📋 **IEE (Initial Environmental Examination) required when:**
- Area **50-500 rai** for certain project types
- Tourism projects in reserved forests

📋 **Not required when:**
- Small areas (not exceeding 50 rai)
- Research/study purposes (Sec.17)
- Some government agency uses (Sec.13/1)

📌 The system will indicate whether EIA/IEE is needed when you enter area details.
💡 EIA preparation takes approximately 6-12 months — plan ahead.`,
  },

  // ─── Category: Penalties & Violations ───
  {
    id: "penalties-violations",
    category: "penalty",
    keywords: ["โทษ", "บทลงโทษ", "ฝ่าฝืน", "penalty", "violation", "ผิดกฎหมาย", "จำคุก", "ปรับ", "บุกรุก", "ลักลอบ", "ตัดไม้"],
    questionTh: "บทลงโทษสำหรับการฝ่าฝืนกฎหมายป่าไม้มีอะไรบ้าง?",
    questionEn: "What are the penalties for forest law violations?",
    answerTh: `⚖️ **บทลงโทษตามกฎหมายป่าไม้:**

🔴 **พ.ร.บ. ป่าไม้ พ.ศ. 2484:**
- **ทำไม้โดยไม่ได้รับอนุญาต:** จำคุก 1-5 ปี ปรับ 5,000-50,000 บาท
- **เก็บของป่าโดยไม่ได้รับอนุญาต:** จำคุกไม่เกิน 1 ปี ปรับไม่เกิน 10,000 บาท
- **แปรรูปไม้โดยไม่ได้รับอนุญาต:** จำคุก 1-5 ปี ปรับ 5,000-50,000 บาท
- **มีไม้หวงห้ามไว้ในครอบครอง:** จำคุกไม่เกิน 5 ปี ปรับไม่เกิน 50,000 บาท

🔴 **พ.ร.บ. ป่าสงวนแห่งชาติ พ.ศ. 2507:**
- **บุกรุกป่าสงวน:** จำคุก 1-10 ปี ปรับ 20,000-200,000 บาท
- **ทำลายป่าสงวน (เผา ถาง):** จำคุก 2-15 ปี ปรับ 20,000-150,000 บาท
- **ทำไม้ในป่าสงวนโดยไม่ได้รับอนุญาต:** จำคุก 1-10 ปี ปรับ 20,000-200,000 บาท

⚠️ **หมายเหตุ:**
- โทษทั้งจำทั้งปรับ หรืออย่างใดอย่างหนึ่ง
- กรณีเป็นนิติบุคคล กรรมการผู้จัดการต้องรับผิดด้วย
- ต้องชดใช้ค่าเสียหายและฟื้นฟูสภาพป่าด้วย`,
    answerEn: `⚖️ **Penalties under forest laws:**

🔴 **Forest Act B.E. 2484:**
- **Unauthorized logging:** 1-5 years imprisonment, 5,000-50,000 THB fine
- **Unauthorized forest product collection:** Up to 1 year, up to 10,000 THB fine
- **Unauthorized timber processing:** 1-5 years imprisonment, 5,000-50,000 THB fine
- **Possession of reserved timber:** Up to 5 years, up to 50,000 THB fine

🔴 **National Reserved Forest Act B.E. 2507:**
- **Encroachment:** 1-10 years imprisonment, 20,000-200,000 THB fine
- **Forest destruction (burning, clearing):** 2-15 years, 20,000-150,000 THB fine
- **Unauthorized logging in reserves:** 1-10 years, 20,000-200,000 THB fine

⚠️ **Notes:**
- Penalties may include imprisonment, fine, or both
- Corporate directors are personally liable for company violations
- Offenders must also pay damages and forest restoration costs`,
  },

  // ─── Category: Forest Plantation ───
  {
    id: "forest-plantation",
    category: "plantation",
    keywords: ["สวนป่า", "ปลูกป่า", "plantation", "reforestation", "ปลูกต้นไม้", "ม.20", "สร้างสวนป่า", "ไม้เศรษฐกิจ"],
    questionTh: "การขออนุญาตปลูกสร้างสวนป่า (ม.20) มีรายละเอียดอย่างไร?",
    questionEn: "How to apply for a forest plantation permit (Sec.20)?",
    answerTh: `🌲 **การขออนุญาตปลูกสร้างสวนป่า (มาตรา 20):**

📋 **คุณสมบัติผู้ขอ:**
- บุคคลธรรมดาหรือนิติบุคคล
- มีแผนการปลูกสร้างสวนป่าที่ชัดเจน
- มีทุนและความสามารถในการดำเนินการ

🌿 **ชนิดไม้ที่นิยมปลูก:**
- **ไม้เศรษฐกิจ:** ยูคาลิปตัส, สัก, ประดู่, พะยูง
- **ไม้โตเร็ว:** กระถินเทพา, สะเดาเทียม, กระถินณรงค์
- **ไม้ผล/ไม้ป่า:** มะค่า, แดง, ตะเคียน

📝 **เอกสารเพิ่มเติม:**
- แผนการปลูกสร้างสวนป่า (ชนิดไม้ ระยะปลูก จำนวนต้น)
- แผนการดูแลรักษาและตัดฟันไม้
- แผนผังพื้นที่ปลูก
- แผนการลงทุนและแหล่งเงินทุน

💰 **ค่าธรรมเนียม:** 300 บาท + ค่าตอบแทนรายปีตามขนาดพื้นที่
⏱️ **ระยะเวลาอนุญาต:** ไม่เกิน 30 ปี (ต่ออายุได้)`,
    answerEn: `🌲 **Forest Plantation Permit (Section 20):**

📋 **Applicant qualifications:**
- Individual or juristic person
- Clear forest plantation plan
- Sufficient capital and capability

🌿 **Popular tree species:**
- **Economic timber:** Eucalyptus, Teak, Padauk, Rosewood
- **Fast-growing:** Acacia, Neem, Leucaena
- **Fruit/Forest trees:** Maka, Daeng, Takian

📝 **Additional documents:**
- Plantation plan (species, spacing, number of trees)
- Maintenance and harvesting plan
- Planting area layout
- Investment plan and funding sources

💰 **Fee:** 300 THB + annual compensation based on area size
⏱️ **Permit duration:** Up to 30 years (renewable)`,
  },

  // ─── Category: Community Forest ───
  {
    id: "community-forest",
    category: "community",
    keywords: ["ป่าชุมชน", "community forest", "ชุมชน", "หมู่บ้าน", "สิทธิชุมชน", "พ.ร.บ.ป่าชุมชน", "2562"],
    questionTh: "ป่าชุมชนคืออะไร และขอจัดตั้งอย่างไร?",
    questionEn: "What is a community forest and how to establish one?",
    answerTh: `🏘️ **ป่าชุมชน ตาม พ.ร.บ. ป่าชุมชน พ.ศ. 2562:**

📌 **ป่าชุมชนคืออะไร:**
- พื้นที่ป่าที่ชุมชนร่วมกันดูแลรักษาและใช้ประโยชน์อย่างยั่งยืน
- จัดตั้งโดยชุมชนท้องถิ่นร่วมกับกรมป่าไม้
- มุ่งเน้นการอนุรักษ์ควบคู่กับการใช้ประโยชน์

📝 **ขั้นตอนการจัดตั้ง:**
1. ชุมชนจัดตั้ง**คณะกรรมการจัดการป่าชุมชน** (ไม่น้อยกว่า 5 คน)
2. จัดทำ**แผนการจัดการป่าชุมชน** (ระยะ 5 ปี)
3. ยื่นคำขอจัดตั้งต่อ**นายทะเบียนประจำจังหวัด** (ป่าไม้จังหวัด)
4. คณะกรรมการป่าชุมชนประจำจังหวัดพิจารณา
5. ประกาศจัดตั้งป่าชุมชน

🌿 **สิทธิประโยชน์:**
- เก็บหาของป่าเพื่อยังชีพ (ไม่ใช่เชิงพาณิชย์)
- ใช้ประโยชน์ตามแผนที่ได้รับอนุมัติ
- ได้รับการสนับสนุนจากกรมป่าไม้

📊 ปัจจุบันมีป่าชุมชนทั่วประเทศกว่า **11,000 แห่ง**`,
    answerEn: `🏘️ **Community Forest under the Community Forest Act B.E. 2562:**

📌 **What is a community forest:**
- Forest area managed and sustainably utilized by local communities
- Established jointly by communities and the Royal Forest Department
- Focuses on conservation alongside utilization

📝 **Establishment process:**
1. Community forms a **Forest Management Committee** (minimum 5 members)
2. Prepare a **Community Forest Management Plan** (5-year term)
3. Submit application to the **Provincial Registrar** (Provincial Forest Office)
4. Provincial Community Forest Committee reviews
5. Official community forest declaration

🌿 **Benefits:**
- Collect forest products for subsistence (non-commercial)
- Utilize according to the approved plan
- Receive support from the Royal Forest Department

📊 Currently there are over **11,000 community forests** nationwide.`,
  },

  // ─── Category: Timber Transport ───
  {
    id: "timber-transport",
    category: "timber",
    keywords: ["ขนส่งไม้", "ขนไม้", "timber transport", "logging", "ใบเบิกทาง", "ตัดไม้", "แปรรูป", "ค้าไม้", "โรงเลื่อย"],
    questionTh: "การขนส่งไม้และแปรรูปไม้ต้องขออนุญาตอย่างไร?",
    questionEn: "How to get permits for timber transport and processing?",
    answerTh: `🪵 **การขนส่งและแปรรูปไม้:**

📋 **การขนส่งไม้:**
- ไม้หวงห้ามทุกชนิดต้องมี**ใบเบิกทาง** (ม.38-39 พ.ร.บ.ป่าไม้)
- ขอใบเบิกทางจาก**สำนักงานป่าไม้จังหวัด**
- ระบุชนิดไม้ ปริมาณ ต้นทาง-ปลายทาง
- ใบเบิกทางมีอายุ **30 วัน** นับจากวันออก

📋 **การแปรรูปไม้:**
- ต้องมี**ใบอนุญาตตั้งโรงงานแปรรูปไม้** (ม.48 พ.ร.บ.ป่าไม้)
- ยื่นขอต่อ**อธิบดีกรมป่าไม้**หรือผู้ว่าราชการจังหวัด
- ต้องมีสถานที่ตั้งโรงงานที่ถูกต้อง

📋 **การค้าไม้:**
- ต้องมี**ใบอนุญาตค้าไม้แปรรูป** (ม.48 ทวิ)
- จดทะเบียนร้านค้าไม้กับกรมป่าไม้

⚠️ **ข้อยกเว้น:**
- ไม้ที่ปลูกในที่ดินกรรมสิทธิ์ (มีโฉนด) ไม่ต้องขอใบเบิกทาง
- ไม้สวนป่าที่ได้รับอนุญาตตาม ม.20 มีขั้นตอนเฉพาะ

💡 สอบถามรายละเอียดเพิ่มเติมได้ที่สำนักงานป่าไม้จังหวัดใกล้บ้าน`,
    answerEn: `🪵 **Timber transport and processing:**

📋 **Timber transport:**
- All reserved timber requires a **transport permit** (Sec.38-39 Forest Act)
- Apply at the **Provincial Forest Office**
- Specify timber type, quantity, origin and destination
- Transport permit valid for **30 days** from issuance

📋 **Timber processing:**
- Requires a **sawmill/processing factory license** (Sec.48 Forest Act)
- Apply to the **Director-General** or Provincial Governor
- Must have a proper factory location

📋 **Timber trading:**
- Requires a **processed timber trading license** (Sec.48 bis)
- Register timber shop with the Royal Forest Department

⚠️ **Exceptions:**
- Timber from titled private land (with title deed) doesn't need transport permit
- Plantation timber under Sec.20 has specific procedures

💡 Contact your nearest Provincial Forest Office for more details.`,
  },

  // ─── Category: Digital Services ───
  {
    id: "digital-signature",
    category: "digital",
    keywords: ["ลายเซ็น", "ดิจิทัล", "QR", "ตรวจสอบ", "digital signature", "verify", "verification", "ยืนยัน", "ปลอม", "ของจริง"],
    questionTh: "ใบอนุญาตดิจิทัลตรวจสอบความถูกต้องได้อย่างไร?",
    questionEn: "How to verify a digital permit's authenticity?",
    answerTh: `🔐 **การตรวจสอบใบอนุญาตดิจิทัล:**

ใบอนุญาตที่ออกผ่านระบบมีการรับรองด้วยลายเซ็นดิจิทัล:

✅ **วิธีตรวจสอบ:**
1. **สแกน QR Code** บนใบอนุญาต
2. ระบบจะเปิดหน้าตรวจสอบอัตโนมัติ
3. แสดงข้อมูลใบอนุญาต: เลขที่ ชื่อผู้ถือ วันออก วันหมดอายุ
4. แสดงสถานะ: **✅ ถูกต้อง** หรือ **❌ ไม่ถูกต้อง**

🔑 **รหัสตรวจสอบ:**
- ทุกใบอนุญาตมีรหัส **RFD-XXXX-XXXX-XXXX**
- สามารถพิมพ์รหัสเพื่อตรวจสอบได้ที่หน้าตรวจสอบของระบบ
- ใช้ SHA-256 hash เพื่อป้องกันการปลอมแปลง

📌 **ข้อมูลที่แสดง:**
- เลขที่ใบอนุญาต
- ชื่อผู้ถือใบอนุญาต
- ประเภทบริการ
- วันที่ออก / วันหมดอายุ
- ผู้ลงนาม
- สถานะ (ใช้งานได้ / หมดอายุ / ถูกเพิกถอน)`,
    answerEn: `🔐 **Digital permit verification:**

Permits issued through the system are certified with digital signatures:

✅ **How to verify:**
1. **Scan the QR Code** on the permit
2. The system opens a verification page automatically
3. Shows permit details: number, holder, issue date, expiry date
4. Displays status: **✅ Valid** or **❌ Invalid**

🔑 **Verification code:**
- Every permit has a code **RFD-XXXX-XXXX-XXXX**
- You can enter the code on the system's verification page
- Uses SHA-256 hash to prevent forgery

📌 **Information displayed:**
- Permit number
- Permit holder name
- Service type
- Issue date / Expiry date
- Signatory
- Status (Active / Expired / Revoked)`,
  },
  {
    id: "account-registration",
    category: "digital",
    keywords: ["สมัคร", "ลงทะเบียน", "register", "account", "บัญชี", "เข้าสู่ระบบ", "login", "ล็อกอิน", "รหัสผ่าน", "password"],
    questionTh: "สมัครใช้งานระบบได้อย่างไร?",
    questionEn: "How to register for the system?",
    answerTh: `👤 **การสมัครและเข้าใช้งานระบบ:**

📝 **ขั้นตอนการสมัคร:**
1. คลิกปุ่ม **"คำขอของฉัน"** ที่มุมขวาบน
2. ระบบจะนำไปยังหน้าลงชื่อเข้าใช้
3. เข้าสู่ระบบด้วย **บัญชี Manus** ของคุณ
4. ระบบจะสร้างบัญชีอัตโนมัติเมื่อเข้าสู่ระบบครั้งแรก

🔑 **การเข้าสู่ระบบ:**
- ใช้ระบบ Single Sign-On (SSO) ผ่าน Manus
- ไม่ต้องจำรหัสผ่านแยก
- ปลอดภัยด้วยการยืนยันตัวตนสองชั้น

📱 **รองรับทุกอุปกรณ์:**
- คอมพิวเตอร์ (Windows, Mac)
- แท็บเล็ต
- โทรศัพท์มือถือ (iOS, Android)

💡 หากมีปัญหาในการเข้าสู่ระบบ สามารถแชทสอบถามเจ้าหน้าที่ได้`,
    answerEn: `👤 **System registration and login:**

📝 **Registration steps:**
1. Click **"My Applications"** button at the top right
2. The system will redirect to the login page
3. Sign in with your **Manus account**
4. The system automatically creates an account on first login

🔑 **Login:**
- Uses Single Sign-On (SSO) via Manus
- No separate password to remember
- Secured with two-factor authentication

📱 **Supported devices:**
- Desktop (Windows, Mac)
- Tablet
- Mobile phone (iOS, Android)

💡 If you have login issues, chat with an officer for assistance.`,
  },

  // ─── Category: Specific Section Details ───
  {
    id: "section-4-1-detail",
    category: "sections",
    keywords: ["ม.4(1)", "มาตรา 4", "section 4", "ทำประโยชน์ในเขตป่า", "เขตป่า", "ป่าทั่วไป"],
    questionTh: "รายละเอียดการขอ ม.4(1) ทำประโยชน์ในเขตป่า?",
    questionEn: "Details about Section 4(1) forest utilization permit?",
    answerTh: `🌳 **มาตรา 4(1) - ขออนุญาตทำประโยชน์ในเขตป่า:**

📌 **ขอบเขต:**
- ใช้สำหรับพื้นที่ **"ป่า"** ตามนิยาม พ.ร.บ.ป่าไม้ (ไม่ใช่ป่าสงวน)
- ครอบคลุมการทำไม้ เก็บของป่า หรือใช้ประโยชน์อื่น

📋 **แบ่งเป็น 2 ช่องทาง:**
1. **ม.4(1) กรุงเทพฯ** - ยื่นต่ออธิบดีกรมป่าไม้โดยตรง
2. **ม.4(1) ภูมิภาค** - ยื่นผ่านผู้ว่าราชการจังหวัด

📝 **เอกสารสำคัญ:**
- สำเนาบัตรประชาชน + ทะเบียนบ้าน
- แผนที่แสดงพื้นที่ (มาตราส่วน 1:50,000)
- แผนผังพื้นที่ขออนุญาต
- วัตถุประสงค์การใช้ประโยชน์
- หนังสือจดทะเบียนบริษัท (กรณีนิติบุคคล)

💰 **ค่าธรรมเนียม:** 100 บาท + ค่าภาคหลวงตามชนิดไม้
⏱️ **ระยะเวลาอนุญาต:** ไม่เกิน 5 ปี
⏱️ **ระยะเวลาพิจารณา:** 30-60 วันทำการ`,
    answerEn: `🌳 **Section 4(1) - Forest Area Utilization Permit:**

📌 **Scope:**
- For **"forest"** areas as defined by the Forest Act (not reserved forests)
- Covers logging, forest product collection, or other utilization

📋 **Two submission channels:**
1. **Sec.4(1) Bangkok** - Submit directly to the Director-General
2. **Sec.4(1) Regional** - Submit through the Provincial Governor

📝 **Key documents:**
- ID card + house registration copies
- Location map (scale 1:50,000)
- Area plan of the requested area
- Purpose of utilization
- Company registration (for juristic persons)

💰 **Fee:** 100 THB + royalty based on timber type
⏱️ **Permit duration:** Up to 5 years
⏱️ **Processing time:** 30-60 business days`,
  },
  {
    id: "section-13-1-detail",
    category: "sections",
    keywords: ["ม.13/1", "มาตรา 13", "section 13", "ส่วนราชการ", "government", "หน่วยงานรัฐ"],
    questionTh: "รายละเอียดการขอ ม.13/1 สำหรับส่วนราชการ?",
    questionEn: "Details about Section 13/1 for government agencies?",
    answerTh: `🏛️ **มาตรา 13/1 - ขอใช้พื้นที่ป่าสงวนของส่วนราชการ:**

📌 **ผู้มีสิทธิ์ขอ:**
- ส่วนราชการ (กระทรวง กรม กอง)
- รัฐวิสาหกิจ
- องค์กรปกครองส่วนท้องถิ่น (อบจ. อบต. เทศบาล)

📋 **วัตถุประสงค์ที่อนุญาต:**
- สร้างถนน ทางหลวง
- สร้างอ่างเก็บน้ำ เขื่อน
- สร้างสถานีไฟฟ้า สายส่งไฟฟ้า
- สร้างสถานที่ราชการ
- กิจการสาธารณูปโภค

💰 **ค่าธรรมเนียม:** ไม่มี (เป็นกิจการของรัฐ)
⏱️ **ระยะเวลาพิจารณา:** ประมาณ 30 วันทำการ

📝 **เอกสารสำคัญ:**
- หนังสือขอใช้พื้นที่จากหัวหน้าส่วนราชการ
- แผนผังโครงการ
- รายงานผลกระทบสิ่งแวดล้อม (กรณีพื้นที่ใหญ่)
- แผนการฟื้นฟูสภาพป่าหลังสิ้นสุดโครงการ`,
    answerEn: `🏛️ **Section 13/1 - Government Agency Forest Reserve Use:**

📌 **Eligible applicants:**
- Government agencies (ministries, departments)
- State enterprises
- Local administrative organizations (PAO, TAO, municipalities)

📋 **Permitted purposes:**
- Road and highway construction
- Reservoir and dam construction
- Power stations and transmission lines
- Government buildings
- Public utilities

💰 **Fee:** None (government projects)
⏱️ **Processing time:** Approximately 30 business days

📝 **Key documents:**
- Official request letter from agency head
- Project plan/layout
- Environmental impact report (for large areas)
- Forest restoration plan after project completion`,
  },
  {
    id: "section-16-17-18-detail",
    category: "sections",
    keywords: ["ม.16", "ม.17", "ม.18", "มาตรา 16", "มาตรา 17", "มาตรา 18", "section 16", "section 17", "section 18"],
    questionTh: "ม.16, ม.17, ม.18 ต่างกันอย่างไร?",
    questionEn: "What are the differences between Sec.16, 17, and 18?",
    answerTh: `📊 **เปรียบเทียบ มาตรา 16, 17, 18:**

| รายการ | **ม.16** | **ม.17** | **ม.18** |
|--------|----------|----------|----------|
| **วัตถุประสงค์** | ทำประโยชน์ (เกษตร อยู่อาศัย) | ศึกษาวิจัย | ใช้ประโยชน์ (ท่องเที่ยว พาณิชย์) |
| **ผู้ขอ** | บุคคลทั่วไป | นักวิจัย สถาบัน | บุคคล/นิติบุคคล |
| **ค่าธรรมเนียม** | 500 บาท + ค่าภาคหลวง | 200 บาท | 500 บาท + ค่าตอบแทน |
| **อายุอนุญาต** | ไม่เกิน 30 ปี | ตามโครงการ | ไม่เกิน 30 ปี |
| **ระยะเวลา** | 45-90 วัน | 45-90 วัน | 45-90 วัน |

📌 **ม.16** - เหมาะสำหรับเกษตรกรที่ต้องการทำกินในเขตป่าสงวน
📌 **ม.17** - เหมาะสำหรับนักวิจัย มหาวิทยาลัย สถาบันวิจัย
📌 **ม.18** - เหมาะสำหรับธุรกิจท่องเที่ยว รีสอร์ท โรงแรม

💡 เลือกประเภทที่ตรงกับวัตถุประสงค์ของคุณ ระบบจะแนะนำเอกสารที่ต้องใช้`,
    answerEn: `📊 **Comparison of Section 16, 17, 18:**

| Item | **Sec.16** | **Sec.17** | **Sec.18** |
|------|-----------|-----------|-----------|
| **Purpose** | Utilization (agriculture, residence) | Study/Research | Commercial use (tourism, business) |
| **Applicant** | General public | Researchers, institutions | Individuals/companies |
| **Fee** | 500 THB + royalty | 200 THB | 500 THB + compensation |
| **Duration** | Up to 30 years | Per project | Up to 30 years |
| **Processing** | 45-90 days | 45-90 days | 45-90 days |

📌 **Sec.16** - Suitable for farmers needing to farm in reserved forests
📌 **Sec.17** - Suitable for researchers, universities, research institutes
📌 **Sec.18** - Suitable for tourism businesses, resorts, hotels

💡 Choose the type matching your purpose — the system will recommend required documents.`,
  },
];

/**
 * FAQ categories for organized display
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
 * Get all FAQ entries as suggested questions, optionally filtered by category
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
 * Get FAQ categories for display
 */
export function getFaqCategories(language: "th" | "en"): { id: string; label: string }[] {
  return FAQ_CATEGORIES.map((cat) => ({
    id: cat.id,
    label: language === "th" ? cat.labelTh : cat.labelEn,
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
