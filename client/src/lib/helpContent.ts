export interface HelpStep {
  title: { th: string; en: string };
  description: { th: string; en: string };
  icon?: string; // emoji
}

export interface PageHelp {
  title: { th: string; en: string };
  description: { th: string; en: string };
  steps: HelpStep[];
  tips?: { th: string; en: string }[];
}

export const helpContent: Record<string, PageHelp> = {
  // ==================== CITIZEN PAGES ====================
  "/": {
    title: { th: "หน้าแรก", en: "Home Page" },
    description: {
      th: "หน้าแรกของระบบบริการยื่นคำขออนุญาตใช้พื้นที่ป่าไม้ออนไลน์ กรมป่าไม้",
      en: "Landing page of the Royal Forest Department Online Permit Application System",
    },
    steps: [
      {
        title: { th: "เลือกประเภทบริการ", en: "Select Service Type" },
        description: {
          th: "เลือกประเภทคำขอที่ต้องการจากหมวด \"เขตป่า\" หรือ \"เขตป่าสงวน\" แล้วกดปุ่ม \"ยื่นขอใบอนุญาต\"",
          en: "Choose your permit type from \"Forest Zone\" or \"National Forest Reserve\" category, then click \"Apply for Permit\"",
        },
        icon: "📋",
      },
      {
        title: { th: "เข้าสู่ระบบ", en: "Sign In" },
        description: {
          th: "กดปุ่ม \"เข้าสู่ระบบ\" ที่มุมขวาบน เพื่อเข้าสู่ระบบด้วยบัญชี Manus",
          en: "Click \"Sign In\" at the top right corner to log in with your Manus account",
        },
        icon: "🔑",
      },
      {
        title: { th: "ระบบงานเจ้าหน้าที่", en: "Officer Portal" },
        description: {
          th: "เจ้าหน้าที่สามารถกดปุ่ม \"เข้าสู่ระบบเจ้าหน้าที่\" ด้านล่างเพื่อเข้าสู่ระบบพิจารณาคำขอ",
          en: "Officers can click \"Officer Login\" at the bottom to access the review system",
        },
        icon: "👤",
      },
    ],
    tips: [
      { th: "ศึกษาเอกสารที่ต้องเตรียมก่อนยื่นคำขอ โดยกดที่ \"คู่มือเตรียมเอกสาร\"", en: "Review required documents before applying by clicking \"Document Guide\"" },
      { th: "สามารถเปลี่ยนภาษาได้ที่มุมขวาบน", en: "You can switch language at the top right corner" },
    ],
  },

  "/apply": {
    title: { th: "เลือกประเภทคำขอ", en: "Select Application Type" },
    description: {
      th: "เลือกประเภทคำขออนุญาตที่ต้องการยื่น จากทั้ง 7 ประเภทบริการ",
      en: "Select the type of permit application you want to submit from 7 service types",
    },
    steps: [
      {
        title: { th: "เลือกหมวดหมู่", en: "Choose Category" },
        description: {
          th: "เลือกระหว่าง \"เขตป่า\" (มาตรา 4(1)) หรือ \"เขตป่าสงวนแห่งชาติ\" (มาตรา 13/1, 16, 17, 18, 20)",
          en: "Choose between \"Forest Zone\" (Section 4(1)) or \"National Forest Reserve\" (Section 13/1, 16, 17, 18, 20)",
        },
        icon: "🌲",
      },
      {
        title: { th: "อ่านรายละเอียด", en: "Read Details" },
        description: {
          th: "อ่านรายละเอียดของแต่ละประเภทคำขอ เพื่อเลือกประเภทที่ตรงกับความต้องการ",
          en: "Read the details of each application type to select the one that matches your needs",
        },
        icon: "📖",
      },
      {
        title: { th: "กดยื่นคำขอ", en: "Click Apply" },
        description: {
          th: "กดปุ่ม \"ยื่นคำขอ\" ที่ประเภทบริการที่ต้องการ ระบบจะนำไปยังแบบฟอร์มกรอกข้อมูล",
          en: "Click \"Apply\" on your desired service type. The system will take you to the application form",
        },
        icon: "✅",
      },
    ],
  },

  "/apply/:serviceType": {
    title: { th: "แบบฟอร์มยื่นคำขอ", en: "Application Form" },
    description: {
      th: "กรอกข้อมูลคำขออนุญาตตามขั้นตอน 5 ขั้นตอน",
      en: "Fill in the application form following 5 steps",
    },
    steps: [
      {
        title: { th: "ขั้นตอนที่ 1: ข้อมูลผู้ยื่นคำขอ", en: "Step 1: Applicant Information" },
        description: {
          th: "กรอกชื่อ-นามสกุล, เลขบัตรประชาชน, ที่อยู่, เบอร์โทรศัพท์ และอีเมล",
          en: "Fill in name, ID number, address, phone number, and email",
        },
        icon: "1️⃣",
      },
      {
        title: { th: "ขั้นตอนที่ 2: รายละเอียดพื้นที่", en: "Step 2: Area Details" },
        description: {
          th: "ระบุตำแหน่งพื้นที่บนแผนที่ ขนาดพื้นที่ วัตถุประสงค์การใช้ประโยชน์ และระยะเวลา",
          en: "Specify location on map, area size, purpose of use, and duration",
        },
        icon: "2️⃣",
      },
      {
        title: { th: "ขั้นตอนที่ 3: แนบเอกสาร", en: "Step 3: Upload Documents" },
        description: {
          th: "แนบเอกสารที่จำเป็น เช่น สำเนาบัตรประชาชน, สำเนาทะเบียนบ้าน, แผนที่แสดงพื้นที่, หนังสือยินยอม",
          en: "Upload required documents such as ID copy, house registration, area map, consent letter",
        },
        icon: "3️⃣",
      },
      {
        title: { th: "ขั้นตอนที่ 4: ตรวจสอบข้อมูล", en: "Step 4: Review Information" },
        description: {
          th: "ตรวจสอบข้อมูลทั้งหมดให้ถูกต้องก่อนยื่น สามารถย้อนกลับแก้ไขได้",
          en: "Review all information for accuracy before submitting. You can go back to edit",
        },
        icon: "4️⃣",
      },
      {
        title: { th: "ขั้นตอนที่ 5: ยืนยันและยื่นคำขอ", en: "Step 5: Confirm and Submit" },
        description: {
          th: "กดปุ่ม \"ยื่นคำขอ\" เพื่อส่งคำขอเข้าสู่ระบบ ท่านจะได้รับเลขที่คำขอสำหรับติดตามสถานะ",
          en: "Click \"Submit Application\" to send your request. You will receive a tracking number",
        },
        icon: "5️⃣",
      },
    ],
    tips: [
      { th: "เตรียมเอกสารให้ครบก่อนเริ่มกรอกแบบฟอร์ม", en: "Prepare all documents before starting the form" },
      { th: "ไฟล์เอกสารรองรับ PDF, JPG, PNG ขนาดไม่เกิน 10MB", en: "Documents support PDF, JPG, PNG up to 10MB" },
      { th: "ระบบจะบันทึกข้อมูลอัตโนมัติ สามารถกลับมาแก้ไขภายหลังได้", en: "System auto-saves. You can return to edit later" },
    ],
  },

  "/applications": {
    title: { th: "คำขอของฉัน", en: "My Applications" },
    description: {
      th: "ดูรายการคำขอทั้งหมดที่ท่านยื่นไว้ พร้อมติดตามสถานะ",
      en: "View all your submitted applications and track their status",
    },
    steps: [
      {
        title: { th: "ดูรายการคำขอ", en: "View Applications" },
        description: {
          th: "คำขอทั้งหมดจะแสดงเป็นรายการ พร้อมสถานะปัจจุบัน (รอพิจารณา, อนุมัติ, ไม่อนุมัติ ฯลฯ)",
          en: "All applications are listed with current status (pending, approved, rejected, etc.)",
        },
        icon: "📋",
      },
      {
        title: { th: "กรองและค้นหา", en: "Filter and Search" },
        description: {
          th: "ใช้ตัวกรองสถานะ ประเภทบริการ หรือค้นหาด้วยเลขที่คำขอ",
          en: "Use status filter, service type filter, or search by application number",
        },
        icon: "🔍",
      },
      {
        title: { th: "ดูรายละเอียด", en: "View Details" },
        description: {
          th: "กดที่คำขอเพื่อดูรายละเอียด ไทม์ไลน์ เอกสาร และข้อความจากเจ้าหน้าที่",
          en: "Click on an application to view details, timeline, documents, and officer messages",
        },
        icon: "📄",
      },
    ],
  },

  "/applications/:id": {
    title: { th: "รายละเอียดคำขอ", en: "Application Details" },
    description: {
      th: "ดูรายละเอียดคำขอ ไทม์ไลน์การดำเนินงาน เอกสาร และสื่อสารกับเจ้าหน้าที่",
      en: "View application details, processing timeline, documents, and communicate with officers",
    },
    steps: [
      {
        title: { th: "ไทม์ไลน์", en: "Timeline" },
        description: {
          th: "ดูลำดับขั้นตอนการดำเนินงานตั้งแต่ยื่นคำขอจนถึงปัจจุบัน",
          en: "View the processing steps from submission to current status",
        },
        icon: "📅",
      },
      {
        title: { th: "เอกสาร", en: "Documents" },
        description: {
          th: "ดูเอกสารที่แนบ สถานะการตรวจสอบ และส่งเอกสารเพิ่มเติมตามที่เจ้าหน้าที่ร้องขอ",
          en: "View attached documents, verification status, and submit additional documents as requested",
        },
        icon: "📎",
      },
      {
        title: { th: "ข้อความ", en: "Messages" },
        description: {
          th: "สื่อสารกับเจ้าหน้าที่ผ่านระบบข้อความ สอบถามความคืบหน้าหรือส่งข้อมูลเพิ่มเติม",
          en: "Communicate with officers via messaging. Ask about progress or send additional information",
        },
        icon: "💬",
      },
    ],
  },

  "/payments": {
    title: { th: "ชำระเงิน", en: "Payments" },
    description: {
      th: "ชำระค่าธรรมเนียมออนไลน์ผ่าน QR PromptPay และดูใบเสร็จ",
      en: "Pay fees online via QR PromptPay and view receipts",
    },
    steps: [
      {
        title: { th: "ดูรายการค้างชำระ", en: "View Pending Payments" },
        description: {
          th: "รายการที่มีสถานะ \"รอชำระ\" จะแสดงปุ่ม \"ชำระเงิน\" สีเขียว",
          en: "Items with \"Pending\" status will show a green \"Pay Now\" button",
        },
        icon: "💰",
      },
      {
        title: { th: "สแกน QR PromptPay", en: "Scan QR PromptPay" },
        description: {
          th: "กดปุ่ม \"ชำระเงิน\" จะแสดง QR Code สำหรับสแกนผ่านแอปธนาคาร",
          en: "Click \"Pay Now\" to display a QR code for scanning with your banking app",
        },
        icon: "📱",
      },
      {
        title: { th: "ยืนยันการชำระ", en: "Confirm Payment" },
        description: {
          th: "หลังสแกนจ่ายเรียบร้อย กดปุ่ม \"ยืนยันการชำระเงิน\" เพื่อบันทึกรายการ",
          en: "After scanning and paying, click \"Confirm Payment\" to record the transaction",
        },
        icon: "✅",
      },
      {
        title: { th: "ดูใบเสร็จ", en: "View Receipt" },
        description: {
          th: "รายการที่ชำระแล้วจะแสดงปุ่ม \"ใบเสร็จ\" สามารถดูและพิมพ์ใบเสร็จอิเล็กทรอนิกส์ได้",
          en: "Paid items show a \"Receipt\" button. You can view and print electronic receipts",
        },
        icon: "🧾",
      },
    ],
  },

  "/notifications": {
    title: { th: "การแจ้งเตือน", en: "Notifications" },
    description: {
      th: "ดูการแจ้งเตือนทั้งหมดเกี่ยวกับคำขอ การชำระเงิน และข้อความจากเจ้าหน้าที่",
      en: "View all notifications about applications, payments, and messages from officers",
    },
    steps: [
      {
        title: { th: "อ่านการแจ้งเตือน", en: "Read Notifications" },
        description: {
          th: "กดที่การแจ้งเตือนเพื่ออ่านรายละเอียด ระบบจะทำเครื่องหมายว่าอ่านแล้ว",
          en: "Click a notification to read details. The system will mark it as read",
        },
        icon: "🔔",
      },
      {
        title: { th: "ทำเครื่องหมายอ่านทั้งหมด", en: "Mark All as Read" },
        description: {
          th: "กดปุ่ม \"อ่านทั้งหมด\" เพื่อทำเครื่องหมายการแจ้งเตือนทั้งหมดว่าอ่านแล้ว",
          en: "Click \"Mark All as Read\" to mark all notifications as read",
        },
        icon: "✔️",
      },
    ],
  },

  "/forest-ai": {
    title: { th: "ผู้ช่วย AI ป่าไม้", en: "Forest AI Assistant" },
    description: {
      th: "สอบถามข้อมูลเกี่ยวกับการขออนุญาต เอกสารที่ต้องเตรียม หรือสถานะคำขอผ่าน AI",
      en: "Ask about permit applications, required documents, or application status via AI",
    },
    steps: [
      {
        title: { th: "พิมพ์คำถาม", en: "Type Your Question" },
        description: {
          th: "พิมพ์คำถามในช่องข้อความ เช่น \"ต้องเตรียมเอกสารอะไรบ้างสำหรับ ม.4(1)?\"",
          en: "Type your question, e.g., \"What documents do I need for Section 4(1)?\"",
        },
        icon: "💬",
      },
      {
        title: { th: "ถามสถานะคำขอ", en: "Ask Application Status" },
        description: {
          th: "ถามเกี่ยวกับสถานะคำขอของท่าน เช่น \"คำขอของฉันอยู่ขั้นตอนไหน?\"",
          en: "Ask about your application status, e.g., \"What stage is my application at?\"",
        },
        icon: "📊",
      },
      {
        title: { th: "ขอคำแนะนำ", en: "Get Advice" },
        description: {
          th: "ขอคำแนะนำเกี่ยวกับขั้นตอน กฎหมาย หรือข้อกำหนดต่างๆ",
          en: "Get advice about procedures, regulations, or requirements",
        },
        icon: "💡",
      },
    ],
  },

  "/profile": {
    title: { th: "โปรไฟล์ของฉัน", en: "My Profile" },
    description: {
      th: "จัดการข้อมูลส่วนตัว การแจ้งเตือน LINE Notify และการตั้งค่าบัญชี",
      en: "Manage personal information, LINE Notify settings, and account preferences",
    },
    steps: [
      {
        title: { th: "แก้ไขข้อมูลส่วนตัว", en: "Edit Personal Info" },
        description: {
          th: "แก้ไขชื่อ เบอร์โทรศัพท์ ที่อยู่ และข้อมูลอื่นๆ",
          en: "Edit name, phone number, address, and other information",
        },
        icon: "✏️",
      },
      {
        title: { th: "ตั้งค่า LINE Notify", en: "Setup LINE Notify" },
        description: {
          th: "เชื่อมต่อ LINE Notify เพื่อรับแจ้งเตือนสถานะคำขอผ่าน LINE ทำตามขั้นตอนในหน้าโปรไฟล์",
          en: "Connect LINE Notify to receive application status updates via LINE. Follow steps on profile page",
        },
        icon: "📲",
      },
      {
        title: { th: "ตั้งค่าการแจ้งเตือน", en: "Notification Settings" },
        description: {
          th: "เลือกประเภทการแจ้งเตือนที่ต้องการรับ เช่น สถานะเปลี่ยน, การชำระเงิน, ใบอนุญาตหมดอายุ",
          en: "Choose notification types: status changes, payments, permit expiry, etc.",
        },
        icon: "⚙️",
      },
    ],
  },

  "/chat": {
    title: { th: "ข้อความ", en: "Messages" },
    description: {
      th: "สื่อสารกับเจ้าหน้าที่ผ่านระบบข้อความ สอบถามหรือส่งข้อมูลเพิ่มเติม",
      en: "Communicate with officers via messaging. Ask questions or send additional information",
    },
    steps: [
      {
        title: { th: "เลือกการสนทนา", en: "Select Conversation" },
        description: {
          th: "เลือกการสนทนาจากรายการด้านซ้าย แต่ละคำขอจะมีห้องสนทนาแยก",
          en: "Select a conversation from the left panel. Each application has its own chat room",
        },
        icon: "💬",
      },
      {
        title: { th: "ส่งข้อความ", en: "Send Message" },
        description: {
          th: "พิมพ์ข้อความและกดส่ง สามารถแนบไฟล์ได้",
          en: "Type your message and send. You can attach files",
        },
        icon: "📤",
      },
    ],
  },

  "/feedback": {
    title: { th: "ให้คะแนนและความคิดเห็น", en: "Feedback" },
    description: {
      th: "ให้คะแนนความพึงพอใจและเสนอแนะเพื่อปรับปรุงบริการ",
      en: "Rate your satisfaction and provide suggestions to improve our service",
    },
    steps: [
      {
        title: { th: "เลือกหมวดหมู่", en: "Select Category" },
        description: {
          th: "เลือกหมวดหมู่ที่ต้องการให้ความคิดเห็น เช่น ระบบ, บริการ, เจ้าหน้าที่",
          en: "Select a category for your feedback: system, service, staff, etc.",
        },
        icon: "📝",
      },
      {
        title: { th: "ให้คะแนนและเขียนความคิดเห็น", en: "Rate and Comment" },
        description: {
          th: "ให้คะแนนดาว 1-5 และเขียนความคิดเห็นเพิ่มเติม",
          en: "Give a 1-5 star rating and write additional comments",
        },
        icon: "⭐",
      },
    ],
  },

  "/faq": {
    title: { th: "คำถามที่พบบ่อย", en: "FAQ" },
    description: {
      th: "ค้นหาคำตอบสำหรับคำถามที่พบบ่อยเกี่ยวกับการขออนุญาตใช้พื้นที่ป่าไม้",
      en: "Find answers to frequently asked questions about forest land permit applications",
    },
    steps: [
      {
        title: { th: "ค้นหาคำถาม", en: "Search Questions" },
        description: {
          th: "พิมพ์คำค้นหาในช่องค้นหา หรือเลือกหมวดหมู่ที่สนใจ",
          en: "Type keywords in the search box or browse by category",
        },
        icon: "🔍",
      },
      {
        title: { th: "อ่านคำตอบ", en: "Read Answers" },
        description: {
          th: "กดที่คำถามเพื่อดูคำตอบ หากไม่พบคำตอบ สามารถถาม AI ได้",
          en: "Click a question to view the answer. If not found, you can ask the AI assistant",
        },
        icon: "📖",
      },
    ],
  },

  "/templates": {
    title: { th: "แบบร่างคำขอ", en: "My Templates" },
    description: {
      th: "บันทึกและจัดการแบบร่างคำขอเพื่อใช้ซ้ำในการยื่นคำขอครั้งถัดไป",
      en: "Save and manage application drafts for reuse in future submissions",
    },
    steps: [
      {
        title: { th: "ดูแบบร่าง", en: "View Drafts" },
        description: {
          th: "แบบร่างที่บันทึกไว้จะแสดงเป็นรายการ สามารถกดเพื่อดำเนินการต่อ",
          en: "Saved drafts are listed. Click to continue editing",
        },
        icon: "📑",
      },
      {
        title: { th: "ใช้แบบร่าง", en: "Use Template" },
        description: {
          th: "กดปุ่ม \"ใช้แบบร่าง\" เพื่อสร้างคำขอใหม่จากข้อมูลที่บันทึกไว้",
          en: "Click \"Use Template\" to create a new application from saved data",
        },
        icon: "📋",
      },
    ],
  },

  "/queue-booking": {
    title: { th: "จองคิวตรวจพื้นที่", en: "Queue Booking" },
    description: {
      th: "จองวันเวลาสำหรับเจ้าหน้าที่ลงตรวจพื้นที่ เพื่อความสะดวกในการนัดหมาย",
      en: "Book a date and time for officer site inspection for your convenience",
    },
    steps: [
      {
        title: { th: "เลือกคำขอ", en: "Select Application" },
        description: {
          th: "เลือกคำขอที่อยู่ในขั้นตอนรอตรวจพื้นที่",
          en: "Select an application that is in the inspection-pending stage",
        },
        icon: "📋",
      },
      {
        title: { th: "เลือกวันเวลา", en: "Choose Date & Time" },
        description: {
          th: "เลือกวันที่และช่วงเวลาที่สะดวกจากปฏิทิน",
          en: "Choose your preferred date and time slot from the calendar",
        },
        icon: "📅",
      },
      {
        title: { th: "ยืนยันการจอง", en: "Confirm Booking" },
        description: {
          th: "ตรวจสอบข้อมูลและกดยืนยัน เจ้าหน้าที่จะได้รับแจ้งเตือน",
          en: "Review details and confirm. The officer will be notified",
        },
        icon: "✅",
      },
    ],
  },

  "/digital-license": {
    title: { th: "ใบอนุญาตดิจิทัล", en: "Digital License" },
    description: {
      th: "ดูใบอนุญาตในรูปแบบดิจิทัล พร้อม QR Code สำหรับตรวจสอบความถูกต้อง",
      en: "View digital permits with QR code for verification",
    },
    steps: [
      {
        title: { th: "ดูใบอนุญาต", en: "View License" },
        description: {
          th: "ใบอนุญาตที่ได้รับอนุมัติจะแสดงในรูปแบบการ์ด พร้อมรายละเอียดครบถ้วน",
          en: "Approved permits are displayed as cards with complete details",
        },
        icon: "🪪",
      },
      {
        title: { th: "แสดง QR Code", en: "Show QR Code" },
        description: {
          th: "กดที่ใบอนุญาตเพื่อแสดง QR Code สำหรับให้เจ้าหน้าที่สแกนตรวจสอบ",
          en: "Click a permit to show QR code for officer verification scanning",
        },
        icon: "📱",
      },
    ],
  },

  "/complaints": {
    title: { th: "ร้องเรียน/อุทธรณ์", en: "Complaints/Appeals" },
    description: {
      th: "ยื่นเรื่องร้องเรียนหรืออุทธรณ์คำสั่ง พร้อมติดตามสถานะ",
      en: "File complaints or appeals and track their status",
    },
    steps: [
      {
        title: { th: "เลือกประเภท", en: "Select Type" },
        description: {
          th: "เลือกประเภทเรื่อง: ร้องเรียนบริการ, อุทธรณ์คำสั่ง, หรือแจ้งปัญหาระบบ",
          en: "Select type: service complaint, appeal decision, or report system issue",
        },
        icon: "📝",
      },
      {
        title: { th: "กรอกรายละเอียด", en: "Fill Details" },
        description: {
          th: "อธิบายรายละเอียดของเรื่องร้องเรียน พร้อมแนบหลักฐาน (ถ้ามี)",
          en: "Describe the complaint details and attach evidence (if any)",
        },
        icon: "📋",
      },
      {
        title: { th: "ติดตามสถานะ", en: "Track Status" },
        description: {
          th: "ได้รับเลขที่เรื่องร้องเรียนสำหรับติดตามผล",
          en: "Receive a ticket number to track the progress",
        },
        icon: "🔍",
      },
    ],
  },

  "/document-guide": {
    title: { th: "คู่มือเตรียมเอกสาร", en: "Document Guide" },
    description: {
      th: "คู่มือเตรียมเอกสารสำหรับแต่ละประเภทคำขอ พร้อมตัวอย่างและคำแนะนำ",
      en: "Document preparation guide for each application type with examples and tips",
    },
    steps: [
      {
        title: { th: "เลือกประเภทบริการ", en: "Select Service Type" },
        description: {
          th: "เลือกประเภทคำขอที่ต้องการดูรายการเอกสาร",
          en: "Select the application type to view required documents",
        },
        icon: "📋",
      },
      {
        title: { th: "ดูรายการเอกสาร", en: "View Document List" },
        description: {
          th: "ดูรายการเอกสารที่ต้องเตรียม พร้อมคำอธิบายและตัวอย่าง",
          en: "View required documents with descriptions and examples",
        },
        icon: "📄",
      },
    ],
  },

  "/continue-documents": {
    title: { th: "ส่งเอกสารเพิ่มเติม", en: "Continue Documents" },
    description: {
      th: "ส่งเอกสารเพิ่มเติมตามที่เจ้าหน้าที่ร้องขอ",
      en: "Submit additional documents as requested by officers",
    },
    steps: [
      {
        title: { th: "ดูรายการที่ต้องส่งเพิ่ม", en: "View Required Documents" },
        description: {
          th: "ดูรายการเอกสารที่เจ้าหน้าที่ร้องขอเพิ่มเติม พร้อมเหตุผล",
          en: "View the list of additional documents requested by officers with reasons",
        },
        icon: "📋",
      },
      {
        title: { th: "อัปโหลดเอกสาร", en: "Upload Documents" },
        description: {
          th: "อัปโหลดเอกสารที่เตรียมไว้ แล้วกดส่ง",
          en: "Upload prepared documents and submit",
        },
        icon: "📤",
      },
    ],
  },

  "/pdpa": {
    title: { th: "นโยบายคุ้มครองข้อมูลส่วนบุคคล", en: "PDPA Privacy Policy" },
    description: {
      th: "ข้อมูลเกี่ยวกับนโยบายคุ้มครองข้อมูลส่วนบุคคลตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562",
      en: "Information about personal data protection policy under PDPA B.E. 2562",
    },
    steps: [
      {
        title: { th: "อ่านนโยบาย", en: "Read Policy" },
        description: {
          th: "อ่านรายละเอียดการเก็บรวบรวม ใช้ และเปิดเผยข้อมูลส่วนบุคคล",
          en: "Read details about data collection, usage, and disclosure",
        },
        icon: "📖",
      },
      {
        title: { th: "สิทธิของเจ้าของข้อมูล", en: "Data Subject Rights" },
        description: {
          th: "ทราบสิทธิของท่านในฐานะเจ้าของข้อมูล เช่น ขอเข้าถึง แก้ไข ลบข้อมูล",
          en: "Know your rights as a data subject: access, correct, delete data",
        },
        icon: "🛡️",
      },
    ],
  },

  // ==================== OFFICER PAGES ====================
  "/officer": {
    title: { th: "คำขอรอพิจารณา", en: "Pending Applications" },
    description: {
      th: "รายการคำขอที่รอการพิจารณาจากเจ้าหน้าที่ จัดเรียงตามลำดับความสำคัญ",
      en: "Applications awaiting officer review, sorted by priority",
    },
    steps: [
      {
        title: { th: "ดูรายการคำขอ", en: "View Applications" },
        description: {
          th: "คำขอที่ได้รับมอบหมายจะแสดงเป็นรายการ พร้อมสถานะ SLA",
          en: "Assigned applications are listed with SLA status indicators",
        },
        icon: "📋",
      },
      {
        title: { th: "เลือกคำขอเพื่อพิจารณา", en: "Select to Review" },
        description: {
          th: "กดที่คำขอเพื่อเข้าสู่หน้าพิจารณา ตรวจสอบเอกสาร และอนุมัติ/ไม่อนุมัติ",
          en: "Click an application to enter review page, verify documents, and approve/reject",
        },
        icon: "🔍",
      },
      {
        title: { th: "อัปเดตสถานะ", en: "Update Status" },
        description: {
          th: "เปลี่ยนสถานะคำขอ เช่น รับเรื่อง, ส่งตรวจเอกสาร, ส่งตรวจพื้นที่, อนุมัติ",
          en: "Change status: received, document review, site inspection, approved",
        },
        icon: "✅",
      },
    ],
  },

  "/dashboard": {
    title: { th: "แดชบอร์ด", en: "Dashboard" },
    description: {
      th: "ภาพรวมสถิติคำขอ ประสิทธิภาพการทำงาน และ SLA ของระบบ",
      en: "Overview of application statistics, performance, and system SLA",
    },
    steps: [
      {
        title: { th: "ดูสถิติภาพรวม", en: "View Statistics" },
        description: {
          th: "ดูจำนวนคำขอทั้งหมด, อนุมัติ, รอพิจารณา, และอัตรา SLA",
          en: "View total applications, approved, pending, and SLA compliance rate",
        },
        icon: "📊",
      },
      {
        title: { th: "ดูกราฟแนวโน้ม", en: "View Trends" },
        description: {
          th: "ดูกราฟแนวโน้มคำขอรายเดือน แยกตามประเภทบริการ",
          en: "View monthly application trends by service type",
        },
        icon: "📈",
      },
    ],
  },

  "/permits": {
    title: { th: "จัดการใบอนุญาต", en: "Manage Permits" },
    description: {
      th: "ค้นหา ดู และจัดการใบอนุญาตทั้งหมดในระบบ",
      en: "Search, view, and manage all permits in the system",
    },
    steps: [
      {
        title: { th: "ค้นหาใบอนุญาต", en: "Search Permits" },
        description: {
          th: "ค้นหาด้วยเลขที่ใบอนุญาต ชื่อผู้ได้รับอนุญาต หรือกรองตามสถานะ",
          en: "Search by permit number, holder name, or filter by status",
        },
        icon: "🔍",
      },
      {
        title: { th: "ดูรายละเอียด", en: "View Details" },
        description: {
          th: "กดที่ใบอนุญาตเพื่อดูรายละเอียดครบถ้วน รวมถึงประวัติการต่ออายุ",
          en: "Click a permit to view full details including renewal history",
        },
        icon: "📄",
      },
    ],
  },

  "/executive": {
    title: { th: "รายงานผู้บริหาร", en: "Executive Report" },
    description: {
      th: "รายงานสรุปสำหรับผู้บริหาร แสดง KPI, แนวโน้ม, ภูมิศาสตร์ และประสิทธิภาพทีม",
      en: "Executive summary report showing KPIs, trends, geography, and team performance",
    },
    steps: [
      {
        title: { th: "ดู KPI หลัก", en: "View Key KPIs" },
        description: {
          th: "ดูตัวชี้วัดหลัก เช่น จำนวนคำขอ, อัตราอนุมัติ, เวลาเฉลี่ย, SLA compliance",
          en: "View key metrics: application count, approval rate, average time, SLA compliance",
        },
        icon: "📊",
      },
      {
        title: { th: "สลับแท็บ", en: "Switch Tabs" },
        description: {
          th: "สลับระหว่างแท็บ: ภาพรวม, แนวโน้ม, ภูมิศาสตร์, ทีม",
          en: "Switch between tabs: Overview, Trends, Geography, Team",
        },
        icon: "📑",
      },
    ],
  },

  "/inspections": {
    title: { th: "ตรวจพื้นที่", en: "Site Inspections" },
    description: {
      th: "จัดการการตรวจพื้นที่ นัดหมาย บันทึกผล และรายงาน",
      en: "Manage site inspections, schedule, record results, and report",
    },
    steps: [
      {
        title: { th: "ดูรายการตรวจ", en: "View Inspections" },
        description: {
          th: "ดูรายการตรวจพื้นที่ที่ได้รับมอบหมาย พร้อมวันที่นัดหมาย",
          en: "View assigned inspections with scheduled dates",
        },
        icon: "📋",
      },
      {
        title: { th: "บันทึกผลตรวจ", en: "Record Results" },
        description: {
          th: "บันทึกผลการตรวจพื้นที่ แนบรูปภาพ และให้ความเห็น",
          en: "Record inspection results, attach photos, and provide comments",
        },
        icon: "📝",
      },
    ],
  },

  "/admin": {
    title: { th: "จัดการระบบ", en: "System Administration" },
    description: {
      th: "จัดการผู้ใช้ สิทธิ์การเข้าถึง และการตั้งค่าระบบ",
      en: "Manage users, access permissions, and system settings",
    },
    steps: [
      {
        title: { th: "จัดการผู้ใช้", en: "Manage Users" },
        description: {
          th: "ดูรายชื่อผู้ใช้ เปลี่ยน Role (admin/officer/user) และจัดการสิทธิ์",
          en: "View user list, change roles (admin/officer/user), and manage permissions",
        },
        icon: "👥",
      },
      {
        title: { th: "ดู Audit Log", en: "View Audit Log" },
        description: {
          th: "ตรวจสอบประวัติการใช้งานระบบ เพื่อความปลอดภัย",
          en: "Review system usage history for security purposes",
        },
        icon: "📜",
      },
    ],
  },

  "/officer/sla-monitor": {
    title: { th: "ติดตาม SLA", en: "SLA Monitor" },
    description: {
      th: "ติดตามและจัดการ SLA ของคำขอทั้งหมด แจ้งเตือนเมื่อใกล้เกินกำหนด",
      en: "Monitor and manage SLA for all applications. Alert when nearing deadline",
    },
    steps: [
      {
        title: { th: "ดูสถานะ SLA", en: "View SLA Status" },
        description: {
          th: "ดูคำขอที่จัดกลุ่มตามระดับความเสี่ยง SLA: ปกติ, เตือน, วิกฤต",
          en: "View applications grouped by SLA risk level: normal, warning, critical",
        },
        icon: "⏱️",
      },
      {
        title: { th: "Escalate", en: "Escalate" },
        description: {
          th: "กดปุ่ม Escalate เพื่อส่งแจ้งเตือนไปยังผู้บังคับบัญชา",
          en: "Click Escalate to send alerts to supervisors",
        },
        icon: "🚨",
      },
    ],
  },

  "/officer/batch-verify": {
    title: { th: "ตรวจเอกสารแบบกลุ่ม", en: "Batch Document Verification" },
    description: {
      th: "ตรวจสอบเอกสารหลายรายการพร้อมกัน เพื่อเพิ่มประสิทธิภาพ",
      en: "Verify multiple documents at once for improved efficiency",
    },
    steps: [
      {
        title: { th: "เลือกรายการ", en: "Select Items" },
        description: {
          th: "เลือกเอกสารที่ต้องการตรวจสอบ โดยกดเลือกหลายรายการ",
          en: "Select documents to verify by checking multiple items",
        },
        icon: "☑️",
      },
      {
        title: { th: "ตรวจสอบและอนุมัติ", en: "Verify and Approve" },
        description: {
          th: "ตรวจสอบเอกสารแต่ละรายการ แล้วกดอนุมัติ/ไม่อนุมัติ ทั้งกลุ่ม",
          en: "Review each document, then approve/reject the entire batch",
        },
        icon: "✅",
      },
    ],
  },

  "/officer/auto-assign": {
    title: { th: "มอบหมายงานอัตโนมัติ", en: "Auto Assignment" },
    description: {
      th: "ตั้งค่าการมอบหมายคำขอให้เจ้าหน้าที่อัตโนมัติตามเงื่อนไข",
      en: "Configure automatic application assignment to officers based on rules",
    },
    steps: [
      {
        title: { th: "ดูการตั้งค่า", en: "View Settings" },
        description: {
          th: "ดูกฎการมอบหมายงานปัจจุบัน เช่น ตามพื้นที่, ตามประเภทคำขอ",
          en: "View current assignment rules: by area, by application type, etc.",
        },
        icon: "⚙️",
      },
      {
        title: { th: "มอบหมายทันที", en: "Assign Now" },
        description: {
          th: "กดปุ่มมอบหมายเพื่อจัดสรรคำขอที่ยังไม่มีผู้รับผิดชอบ",
          en: "Click assign to distribute unassigned applications",
        },
        icon: "🔄",
      },
    ],
  },

  "/officer/announcements": {
    title: { th: "ประกาศ", en: "Announcements" },
    description: {
      th: "สร้างและส่งประกาศไปยังเจ้าหน้าที่หรือประชาชน",
      en: "Create and send announcements to officers or citizens",
    },
    steps: [
      {
        title: { th: "สร้างประกาศ", en: "Create Announcement" },
        description: {
          th: "กดปุ่ม \"สร้างประกาศ\" กรอกหัวข้อ เนื้อหา และเลือกผู้รับ",
          en: "Click \"Create Announcement\", fill in subject, content, and select recipients",
        },
        icon: "📢",
      },
    ],
  },

  "/officer/canned-responses": {
    title: { th: "ข้อความสำเร็จรูป", en: "Canned Responses" },
    description: {
      th: "จัดการข้อความสำเร็จรูปสำหรับตอบกลับประชาชนอย่างรวดเร็ว",
      en: "Manage pre-written responses for quick citizen replies",
    },
    steps: [
      {
        title: { th: "สร้างข้อความ", en: "Create Response" },
        description: {
          th: "สร้างข้อความสำเร็จรูปใหม่ ตั้งชื่อและหมวดหมู่",
          en: "Create new canned response with name and category",
        },
        icon: "✏️",
      },
      {
        title: { th: "ใช้งาน", en: "Use in Chat" },
        description: {
          th: "เลือกข้อความสำเร็จรูปเมื่อตอบกลับในระบบแชท",
          en: "Select canned response when replying in chat",
        },
        icon: "💬",
      },
    ],
  },

  "/officer/verification-stats": {
    title: { th: "สถิติการตรวจเอกสาร", en: "Verification Statistics" },
    description: {
      th: "ดูสถิติการตรวจสอบเอกสาร แยกตามเจ้าหน้าที่และประเภทเอกสาร",
      en: "View document verification statistics by officer and document type",
    },
    steps: [
      {
        title: { th: "ดูสถิติ", en: "View Stats" },
        description: {
          th: "ดูจำนวนเอกสารที่ตรวจสอบ อัตราผ่าน/ไม่ผ่าน แยกตามเจ้าหน้าที่",
          en: "View verified document count, pass/fail rate by officer",
        },
        icon: "📊",
      },
    ],
  },

  "/officer/unresolved-comments": {
    title: { th: "ความคิดเห็นที่ยังไม่ได้ตอบ", en: "Unresolved Comments" },
    description: {
      th: "ดูรายการความคิดเห็นจากประชาชนที่ยังไม่ได้ตอบกลับ",
      en: "View citizen comments that haven't been responded to yet",
    },
    steps: [
      {
        title: { th: "ดูรายการ", en: "View List" },
        description: {
          th: "ดูรายการความคิดเห็นที่รอตอบ จัดเรียงตามความเร่งด่วน",
          en: "View pending comments sorted by urgency",
        },
        icon: "💬",
      },
      {
        title: { th: "ตอบกลับ", en: "Reply" },
        description: {
          th: "กดที่รายการเพื่อตอบกลับ สามารถใช้ข้อความสำเร็จรูปได้",
          en: "Click to reply. You can use canned responses",
        },
        icon: "📤",
      },
    ],
  },

  "/officer/legal-check-stats": {
    title: { th: "สถิติตรวจสอบกฎหมาย", en: "Legal Check Statistics" },
    description: {
      th: "ดูสถิติการตรวจสอบข้อกฎหมายของคำขอแต่ละประเภท",
      en: "View legal compliance check statistics by application type",
    },
    steps: [
      {
        title: { th: "ดูรายงาน", en: "View Report" },
        description: {
          th: "ดูสถิติการตรวจสอบกฎหมาย แยกตามมาตราและผลการตรวจ",
          en: "View legal check statistics by section and result",
        },
        icon: "⚖️",
      },
    ],
  },

  "/admin/permissions": {
    title: { th: "จัดการสิทธิ์", en: "Permission Management" },
    description: {
      th: "จัดการสิทธิ์การเข้าถึงของเจ้าหน้าที่แต่ละคน",
      en: "Manage access permissions for each officer",
    },
    steps: [
      {
        title: { th: "ดูตารางสิทธิ์", en: "View Permission Table" },
        description: {
          th: "ดูตารางสิทธิ์ของเจ้าหน้าที่แต่ละคน แยกตามฟังก์ชัน",
          en: "View permission table for each officer by function",
        },
        icon: "📊",
      },
      {
        title: { th: "แก้ไขสิทธิ์", en: "Edit Permissions" },
        description: {
          th: "กดที่เจ้าหน้าที่เพื่อแก้ไขสิทธิ์การเข้าถึง",
          en: "Click an officer to edit access permissions",
        },
        icon: "✏️",
      },
    ],
  },

  "/admin/audit-log": {
    title: { th: "บันทึกการใช้งาน", en: "Audit Log" },
    description: {
      th: "ตรวจสอบประวัติการใช้งานระบบทั้งหมด เพื่อความปลอดภัย",
      en: "Review complete system usage history for security",
    },
    steps: [
      {
        title: { th: "ค้นหาบันทึก", en: "Search Logs" },
        description: {
          th: "ค้นหาตามผู้ใช้ ประเภทกิจกรรม หรือช่วงเวลา",
          en: "Search by user, activity type, or time range",
        },
        icon: "🔍",
      },
    ],
  },

  "/admin/security-audit": {
    title: { th: "ตรวจสอบความปลอดภัย", en: "Security Audit" },
    description: {
      th: "ตรวจสอบความปลอดภัยของระบบ รวมถึงการเข้าสู่ระบบที่ผิดปกติ",
      en: "Review system security including suspicious login attempts",
    },
    steps: [
      {
        title: { th: "ดูรายงาน", en: "View Report" },
        description: {
          th: "ดูรายงานความปลอดภัย การเข้าสู่ระบบ และกิจกรรมที่ผิดปกติ",
          en: "View security report, login activity, and suspicious activities",
        },
        icon: "🛡️",
      },
    ],
  },

  "/admin/faq": {
    title: { th: "จัดการ FAQ", en: "FAQ Management" },
    description: {
      th: "เพิ่ม แก้ไข และจัดการคำถามที่พบบ่อย",
      en: "Add, edit, and manage frequently asked questions",
    },
    steps: [
      {
        title: { th: "เพิ่มคำถาม", en: "Add Question" },
        description: {
          th: "กดปุ่ม \"เพิ่ม\" เพื่อสร้างคำถาม-คำตอบใหม่",
          en: "Click \"Add\" to create a new Q&A pair",
        },
        icon: "➕",
      },
      {
        title: { th: "แก้ไข/ลบ", en: "Edit/Delete" },
        description: {
          th: "กดที่คำถามเพื่อแก้ไขหรือลบ",
          en: "Click a question to edit or delete",
        },
        icon: "✏️",
      },
    ],
  },

  "/admin/permission-matrix": {
    title: { th: "ตาราง Permission Matrix", en: "Permission Matrix" },
    description: {
      th: "ดูตารางสิทธิ์การเข้าถึงทั้งหมดในรูปแบบ Matrix",
      en: "View complete access permission table in Matrix format",
    },
    steps: [
      {
        title: { th: "ดูตาราง", en: "View Matrix" },
        description: {
          th: "ดูตารางแสดงสิทธิ์ของแต่ละ Role ต่อแต่ละฟังก์ชัน",
          en: "View table showing permissions for each role per function",
        },
        icon: "📊",
      },
    ],
  },

  "/officer/scheduled-reports": {
    title: { th: "รายงานอัตโนมัติ", en: "Scheduled Reports" },
    description: {
      th: "ตั้งค่าและดูรายงานที่สร้างอัตโนมัติ รายสัปดาห์/รายเดือน",
      en: "Configure and view automatically generated weekly/monthly reports",
    },
    steps: [
      {
        title: { th: "ดูรายงาน", en: "View Reports" },
        description: {
          th: "ดูรายงานที่สร้างอัตโนมัติ เลือกดูรายสัปดาห์หรือรายเดือน",
          en: "View auto-generated reports. Choose weekly or monthly",
        },
        icon: "📊",
      },
    ],
  },

  "/officer/performance": {
    title: { th: "ประสิทธิภาพเจ้าหน้าที่", en: "Officer Performance" },
    description: {
      th: "ดูรายงานประสิทธิภาพการทำงานของเจ้าหน้าที่แต่ละคน",
      en: "View performance report for each officer",
    },
    steps: [
      {
        title: { th: "ดูรายงาน", en: "View Report" },
        description: {
          th: "ดูจำนวนคำขอที่พิจารณา เวลาเฉลี่ย และอัตรา SLA ของแต่ละคน",
          en: "View reviewed applications count, average time, and SLA rate per officer",
        },
        icon: "📊",
      },
    ],
  },
};

/**
 * Find help content for a given path.
 * Supports exact match and pattern match (e.g., /apply/:serviceType)
 */
export function getHelpForPath(path: string): PageHelp | null {
  // Exact match first
  if (helpContent[path]) return helpContent[path];

  // Pattern matching for dynamic routes
  if (path.startsWith("/apply/") && path !== "/apply") {
    return helpContent["/apply/:serviceType"] || null;
  }
  if (path.startsWith("/applications/") && path !== "/applications") {
    return helpContent["/applications/:id"] || null;
  }
  if (path.startsWith("/officer/applications/")) {
    return helpContent["/applications/:id"] || null;
  }
  if (path.startsWith("/document-guide/")) {
    return helpContent["/document-guide"] || null;
  }
  if (path.startsWith("/chat/")) {
    return helpContent["/chat"] || null;
  }
  if (path.startsWith("/officer/chat")) {
    return helpContent["/chat"] || null;
  }

  return null;
}
