import { createContext, useContext, useState, useCallback, ReactNode, useEffect } from "react";

export type Language = "th" | "en";

type TranslationMap = Record<string, Record<Language, string>>;

const translations: TranslationMap = {
  // App
  "app.title": { th: "ระบบบริการอัจฉริยะ กรมป่าไม้", en: "Forest Smart Service Platform" },
  "app.subtitle": { th: "กรมป่าไม้ กระทรวงทรัพยากรธรรมชาติและสิ่งแวดล้อม", en: "Royal Forest Department, Ministry of Natural Resources and Environment" },
  "app.version": { th: "เวอร์ชัน 1.0", en: "Version 1.0" },

  // Navigation
  "nav.home": { th: "หน้าหลัก", en: "Home" },
  "nav.services": { th: "บริการ", en: "Services" },
  "nav.myApplications": { th: "คำขอของฉัน", en: "My Applications" },
  "nav.newApplication": { th: "ยื่นคำขอใหม่", en: "New Application" },
  "nav.payments": { th: "ชำระเงิน", en: "Payments" },
  "nav.notifications": { th: "การแจ้งเตือน", en: "Notifications" },
  "nav.dashboard": { th: "แดชบอร์ด", en: "Dashboard" },
  "nav.dashboardAndReports": { th: "แดชบอร์ดและรายงาน", en: "Dashboard & Reports" },
  "nav.analyticsDashboard": { th: "แดชบอร์ดวิเคราะห์", en: "Analytics Dashboard" },
  "nav.officerPanel": { th: "ระบบเจ้าหน้าที่", en: "Officer Panel" },
  "nav.pendingReview": { th: "รอพิจารณา", en: "Pending Review" },
  "nav.allApplications": { th: "คำขอทั้งหมด", en: "All Applications" },
  "nav.permits": { th: "ใบอนุญาต", en: "Permits" },
  "nav.admin": { th: "จัดการระบบ", en: "Administration" },
  "nav.users": { th: "จัดการผู้ใช้", en: "User Management" },
  "nav.roles": { th: "สิทธิ์และบทบาท", en: "Roles & Permissions" },
  "nav.auditLog": { th: "บันทึกการใช้งาน", en: "Audit Log" },
  "nav.securityAudit": { th: "ตรวจสอบความปลอดภัย", en: "Security Audit" },
  "nav.auditTrail": { th: "Audit Trail ลายเซ็น", en: "Signature Audit Trail" },
  "nav.faqManagement": { th: "จัดการ FAQ Bot", en: "FAQ Bot Management" },
  "nav.apiIntegrations": { th: "เชื่อมต่อระบบภายนอก", en: "API Integrations" },
  "nav.verificationDashboard": { th: "แดชบอร์ดการตรวจสอบ", en: "Verification Dashboard" },
  "nav.permitTemplates": { th: "แม่แบบเงื่อนไขใบอนุญาต", en: "Permit Condition Templates" },
  "nav.eSignature": { th: "ลายเซ็นดิจิทัล", en: "E-Signature" },
  "nav.bulkSigning": { th: "เซ็นเอกสารแบบกลุ่ม", en: "Bulk Signing" },
  "nav.caConfig": { th: "จัดการ CA / คีย์ลายเซ็น", en: "CA & Key Management" },
  "nav.crlManagement": { th: "จัดการ CRL", en: "CRL Management" },
  "nav.bulkKeyProvisioning": { th: "สร้างคีย์แบบกลุ่ม", en: "Bulk Key Provisioning" },
  "nav.bulkKeys": { th: "สร้างคีย์แบบกลุ่ม", en: "Bulk Key Provisioning" },
  "nav.caHealthDashboard": { th: "สถานะ CA Provider", en: "CA Health Dashboard" },
  "nav.caHealth": { th: "สถานะ CA Provider", en: "CA Health Dashboard" },
  "nav.emailTemplates": { th: "เทมเพลตอีเมล", en: "Email Templates" },
  "nav.settings": { th: "ตั้งค่าระบบ", en: "System Settings" },
  "nav.reports": { th: "รายงาน", en: "Reports" },
  "nav.citizenPortal": { th: "ระบบประชาชน", en: "Citizen Portal" },
  "nav.officerPortal": { th: "ระบบเจ้าหน้าที่", en: "Officer Portal" },
  "nav.backToHome": { th: "กลับหน้าหลัก", en: "Back to Home" },
  "nav.faq": { th: "คำถามที่พบบ่อย", en: "FAQ & Guide" },
  "nav.feedback": { th: "ประเมินความพึงพอใจ", en: "Feedback" },

  // Auth
  "auth.signIn": { th: "เข้าสู่ระบบ", en: "Sign In" },
  "auth.signOut": { th: "ออกจากระบบ", en: "Sign Out" },
  "auth.signInTitle": { th: "เข้าสู่ระบบเพื่อดำเนินการต่อ", en: "Sign in to continue" },
  "auth.signInDesc": { th: "กรุณาเข้าสู่ระบบเพื่อเข้าถึงบริการของกรมป่าไม้", en: "Please sign in to access Royal Forest Department services" },
  "auth.profile": { th: "โปรไฟล์", en: "Profile" },

  // Services
  "service.section_4_1_bangkok": { th: "ขออนุญาตทำประโยชน์ในเขตป่า - ม.4(1) กรุงเทพฯ", en: "Forest Area Utilization Permit - Sec.4(1) Bangkok" },
  "service.section_4_1_regional": { th: "ขออนุญาตทำประโยชน์ในเขตป่า - ม.4(1) ภูมิภาค", en: "Forest Area Utilization Permit - Sec.4(1) Regional" },
  "service.section_13_1": { th: "ขอใช้พื้นที่ป่าสงวนของส่วนราชการ - ม.13/1", en: "Government Agency Forest Reserve Use - Sec.13/1" },
  "service.section_16": { th: "ขออนุญาตเข้าทำประโยชน์ในเขตป่าสงวน - ม.16", en: "Forest Reserve Utilization Permit - Sec.16" },
  "service.section_17": { th: "ขออนุญาตศึกษาหรือวิจัยในเขตป่าสงวน - ม.17", en: "Forest Reserve Research Permit - Sec.17" },
  "service.section_18": { th: "ขออนุญาตใช้ประโยชน์ในเขตป่าสงวน - ม.18", en: "Forest Reserve Use Permit - Sec.18" },
  "service.section_20": { th: "ขออนุญาตปลูกสร้างสวนป่า - ม.20", en: "Forest Plantation Permit - Sec.20" },
  "service.section_4_1_bangkok.short": { th: "ม.4(1) กรุงเทพฯ - ทำประโยชน์ในเขตป่า", en: "Sec.4(1) BKK - Forest Utilization" },
  "service.section_4_1_regional.short": { th: "ม.4(1) ภูมิภาค - ทำประโยชน์ในเขตป่า", en: "Sec.4(1) Regional - Forest Utilization" },
  "service.section_13_1.short": { th: "ม.13/1 - ใช้พื้นที่ป่าสงวน (ส่วนราชการ)", en: "Sec.13/1 - Gov. Forest Reserve Use" },
  "service.section_16.short": { th: "ม.16 - ทำประโยชน์ในเขตป่าสงวน", en: "Sec.16 - Forest Reserve Utilization" },
  "service.section_17.short": { th: "ม.17 - ศึกษาวิจัยในเขตป่าสงวน", en: "Sec.17 - Forest Reserve Research" },
  "service.section_18.short": { th: "ม.18 - ใช้ประโยชน์ในเขตป่าสงวน", en: "Sec.18 - Forest Reserve Use" },
  "service.section_20.short": { th: "ม.20 - ปลูกสร้างสวนป่า", en: "Sec.20 - Forest Plantation" },

  // Status
  "status.draft": { th: "ร่าง", en: "Draft" },
  "status.pending_documents": { th: "รอเอกสารเพิ่มเติม", en: "Pending Documents" },
  "status.submitted": { th: "ยื่นแล้ว", en: "Submitted" },
  "status.under_review": { th: "อยู่ระหว่างพิจารณา", en: "Under Review" },
  "status.pending_verification": { th: "รอตรวจสอบหน่วยงานภายนอก", en: "Pending External Verification" },
  "status.pending_inspection": { th: "รอตรวจสอบพื้นที่", en: "Pending Field Inspection" },
  "status.additional_docs_required": { th: "ขอเอกสารเพิ่มเติม", en: "Additional Docs Required" },
  "status.officer_approved": { th: "เจ้าหน้าที่อนุมัติ", en: "Officer Approved" },
  "status.governor_review": { th: "ผู้ว่าฯ พิจารณา", en: "Governor Review" },
  "status.governor_approved": { th: "ผู้ว่าฯ อนุมัติ", en: "Governor Approved" },
  "status.committee_review": { th: "คณะกรรมการพิจารณา", en: "Committee Review" },
  "status.committee_approved": { th: "คณะกรรมการอนุมัติ", en: "Committee Approved" },
  "status.payment_pending": { th: "รอชำระเงิน", en: "Payment Pending" },
  "status.payment_completed": { th: "ชำระเงินแล้ว", en: "Payment Completed" },
  "status.permit_issued": { th: "ออกใบอนุญาตแล้ว", en: "Permit Issued" },
  "status.rejected": { th: "ปฏิเสธ", en: "Rejected" },
  "status.cancelled": { th: "ยกเลิก", en: "Cancelled" },
  "status.expired": { th: "หมดอายุ", en: "Expired" },
  "nav.continueDocuments": { th: "ส่งเอกสารเพิ่มเติม", en: "Continue Documents" },

  // Common
  "common.search": { th: "ค้นหา", en: "Search" },
  "common.filter": { th: "กรอง", en: "Filter" },
  "common.save": { th: "บันทึก", en: "Save" },
  "common.cancel": { th: "ยกเลิก", en: "Cancel" },
  "common.submit": { th: "ยื่นคำขอ", en: "Submit" },
  "common.approve": { th: "อนุมัติ", en: "Approve" },
  "common.reject": { th: "ปฏิเสธ", en: "Reject" },
  "common.return": { th: "ส่งกลับแก้ไข", en: "Return for Revision" },
  "common.delete": { th: "ลบ", en: "Delete" },
  "common.edit": { th: "แก้ไข", en: "Edit" },
  "common.view": { th: "ดูรายละเอียด", en: "View Details" },
  "common.download": { th: "ดาวน์โหลด", en: "Download" },
  "common.upload": { th: "อัปโหลด", en: "Upload" },
  "common.back": { th: "กลับ", en: "Back" },
  "common.next": { th: "ถัดไป", en: "Next" },
  "common.previous": { th: "ก่อนหน้า", en: "Previous" },
  "common.loading": { th: "กำลังโหลด...", en: "Loading..." },
  "common.noData": { th: "ไม่มีข้อมูล", en: "No data" },
  "common.all": { th: "ทั้งหมด", en: "All" },
  "common.export": { th: "ส่งออก", en: "Export" },
  "common.print": { th: "พิมพ์", en: "Print" },
  "common.date": { th: "วันที่", en: "Date" },
  "common.actions": { th: "การดำเนินการ", en: "Actions" },
  "common.status": { th: "สถานะ", en: "Status" },
  "common.type": { th: "ประเภท", en: "Type" },
  "common.comingSoon": { th: "เร็วๆ นี้", en: "Coming Soon" },

  // Form
  "form.applicantInfo": { th: "ข้อมูลผู้ยื่นคำขอ", en: "Applicant Information" },
  "form.applicantType": { th: "ประเภทผู้ยื่น", en: "Applicant Type" },
  "form.individual": { th: "บุคคลธรรมดา", en: "Individual" },
  "form.juristic": { th: "นิติบุคคล", en: "Juristic Person" },
  "form.fullName": { th: "ชื่อ-นามสกุล", en: "Full Name" },
  "form.citizenId": { th: "เลขประจำตัวประชาชน", en: "Citizen ID" },
  "form.companyName": { th: "ชื่อนิติบุคคล/บริษัท/ห้างหุ้นส่วน", en: "Company/Partnership Name" },
  "form.taxId": { th: "เลขประจำตัวผู้เสียภาษี", en: "Tax ID" },
  "form.registrationNumber": { th: "เลขทะเบียนนิติบุคคล", en: "Registration Number" },
  "form.registrationDate": { th: "วันที่จดทะเบียน", en: "Registration Date" },
  "form.juristicType": { th: "ประเภทนิติบุคคล", en: "Juristic Person Type" },
  "form.authorizedPerson": { th: "ชื่อผู้มีอำนาจลงนาม", en: "Authorized Signatory" },
  "form.authorizedPosition": { th: "ตำแหน่ง", en: "Position" },
  "form.companyAddress": { th: "ที่อยู่สำนักงาน", en: "Office Address" },
  "form.contactPerson": { th: "ชื่อผู้ประสานงาน", en: "Contact Person" },
  "form.contactPhone": { th: "เบอร์โทรผู้ประสานงาน", en: "Contact Phone" },
  "form.contactEmail": { th: "อีเมลผู้ประสานงาน", en: "Contact Email" },
  "form.phone": { th: "เบอร์โทรศัพท์", en: "Phone Number" },
  "form.email": { th: "อีเมล", en: "Email" },
  "form.address": { th: "ที่อยู่", en: "Address" },
  "form.locationInfo": { th: "ข้อมูลพื้นที่", en: "Location Information" },
  "form.province": { th: "จังหวัด", en: "Province" },
  "form.district": { th: "อำเภอ", en: "District" },
  "form.subdistrict": { th: "ตำบล", en: "Sub-district" },
  "form.forestArea": { th: "ชื่อป่า/เขตป่า", en: "Forest Area Name" },
  "form.areaSize": { th: "ขนาดพื้นที่ (ไร่)", en: "Area Size (Rai)" },
  "form.purpose": { th: "วัตถุประสงค์", en: "Purpose" },
  "form.duration": { th: "ระยะเวลา (ปี)", en: "Duration (Years)" },
  "form.attachments": { th: "เอกสารแนบ", en: "Attachments" },
  "form.requiredDocs": { th: "เอกสารที่ต้องแนบ", en: "Required Documents" },

  // Dashboard
  "dashboard.title": { th: "แดชบอร์ดผู้บริหาร", en: "Executive Dashboard" },
  "dashboard.totalApplications": { th: "คำขอทั้งหมด", en: "Total Applications" },
  "dashboard.pendingReview": { th: "รอพิจารณา", en: "Pending Review" },
  "dashboard.approved": { th: "อนุมัติแล้ว", en: "Approved" },
  "dashboard.activePermits": { th: "ใบอนุญาตที่ใช้งาน", en: "Active Permits" },
  "dashboard.revenueCollected": { th: "รายได้ที่จัดเก็บ", en: "Revenue Collected" },
  "dashboard.applicationTrend": { th: "แนวโน้มคำขอ", en: "Application Trend" },
  "dashboard.byServiceType": { th: "ตามประเภทบริการ", en: "By Service Type" },
  "dashboard.byProvince": { th: "ตามจังหวัด", en: "By Province" },
  "dashboard.recentApplications": { th: "คำขอล่าสุด", en: "Recent Applications" },
  "dashboard.slaCompliance": { th: "การปฏิบัติตาม SLA", en: "SLA Compliance" },

  // Payment
  "payment.title": { th: "ชำระค่าธรรมเนียม", en: "Fee Payment" },
  "payment.fee": { th: "ค่าธรรมเนียม", en: "Fee" },
  "payment.royalty": { th: "ค่าภาคหลวง", en: "Royalty" },
  "payment.compensation": { th: "ค่าตอบแทน", en: "Compensation" },
  "payment.total": { th: "ยอดรวม", en: "Total" },
  "payment.qrCode": { th: "ชำระผ่าน QR Code", en: "Pay via QR Code" },
  "payment.installment": { th: "แบ่งชำระ", en: "Installment" },
  "payment.fullPayment": { th: "ชำระเต็มจำนวน", en: "Full Payment" },
  "payment.receipt": { th: "ใบเสร็จรับเงิน", en: "Receipt" },
  "payment.downloadReceipt": { th: "ดาวน์โหลดใบเสร็จ", en: "Download Receipt" },
  "payment.baht": { th: "บาท", en: "THB" },

  // Roles
  "role.citizen": { th: "ประชาชน", en: "Citizen" },
  "role.officer": { th: "เจ้าหน้าที่", en: "Officer" },
  "role.governor": { th: "ผู้ว่าราชการจังหวัด", en: "Governor" },
  "role.committee": { th: "คณะกรรมการ", en: "Committee" },
  "role.admin": { th: "ผู้ดูแลระบบ", en: "Administrator" },

  // Landing
  "landing.hero.title": { th: "ระบบบริการอัจฉริยะ", en: "Smart Service Platform" },
  "landing.hero.subtitle": { th: "กรมป่าไม้", en: "Royal Forest Department" },
  "landing.hero.desc": { th: "ยื่นคำขออนุญาตใช้ประโยชน์ในพื้นที่ป่าไม้ออนไลน์ ครบทุกบริการในที่เดียว สะดวก รวดเร็ว โปร่งใส", en: "Apply for forest area utilization permits online. All services in one place - convenient, fast, and transparent." },
  "landing.hero.cta": { th: "เริ่มยื่นคำขอ", en: "Start Application" },
  "landing.hero.learnMore": { th: "ดูบริการทั้งหมด", en: "View All Services" },
  "landing.services.title": { th: "บริการทั้ง 7 ประเภท", en: "All 7 Service Types" },
  "landing.services.subtitle": { th: "ครอบคลุมทุกการขออนุญาตตามกฎหมายป่าไม้", en: "Covering all permits under forest law" },
  "landing.features.title": { th: "ทำไมต้องใช้ระบบนี้", en: "Why Use This System" },
  "landing.features.online": { th: "ยื่นออนไลน์ 24/7", en: "Online 24/7" },
  "landing.features.onlineDesc": { th: "ยื่นคำขอได้ทุกที่ทุกเวลา ไม่ต้องเดินทาง", en: "Apply anytime, anywhere without travel" },
  "landing.features.track": { th: "ติดตามสถานะ", en: "Track Status" },
  "landing.features.trackDesc": { th: "ตรวจสอบความคืบหน้าแบบเรียลไทม์", en: "Check progress in real-time" },
  "landing.features.payment": { th: "ชำระเงินออนไลน์", en: "Online Payment" },
  "landing.features.paymentDesc": { th: "ชำระค่าธรรมเนียมผ่าน QR Code PromptPay", en: "Pay fees via QR Code PromptPay" },
  "landing.features.secure": { th: "ปลอดภัย", en: "Secure" },
  "landing.features.secureDesc": { th: "ระบบรักษาความปลอดภัยตามมาตรฐานสากล", en: "International standard security" },
  "landing.stats.applications": { th: "คำขอที่ดำเนินการ", en: "Applications Processed" },
  "landing.stats.permits": { th: "ใบอนุญาตที่ออก", en: "Permits Issued" },
  "landing.stats.users": { th: "ผู้ใช้งานระบบ", en: "System Users" },
  "landing.stats.provinces": { th: "จังหวัดที่ให้บริการ", en: "Provinces Served" },

  // Officer
  "officer.inbox": { th: "กล่องงาน", en: "Inbox" },
  "officer.review": { th: "ตรวจสอบคำขอ", en: "Review Application" },
  "officer.assignTo": { th: "มอบหมายให้", en: "Assign To" },
  "officer.forward": { th: "ส่งต่อ", en: "Forward" },
  "officer.forwardGovernor": { th: "ส่งผู้ว่าฯ พิจารณา", en: "Forward to Governor" },
  "officer.forwardCommittee": { th: "ส่งคณะกรรมการพิจารณา", en: "Forward to Committee" },
  "officer.comment": { th: "ความเห็น", en: "Comment" },
  "officer.history": { th: "ประวัติการดำเนินการ", en: "Action History" },

  // Admin
  "admin.userManagement": { th: "จัดการผู้ใช้", en: "User Management" },
  "admin.roleManagement": { th: "จัดการบทบาท", en: "Role Management" },
  "admin.auditLog": { th: "บันทึกการใช้งาน", en: "Audit Log" },
  "admin.systemConfig": { th: "ตั้งค่าระบบ", en: "System Configuration" },
  "admin.addUser": { th: "เพิ่มผู้ใช้", en: "Add User" },
  "admin.editUser": { th: "แก้ไขผู้ใช้", en: "Edit User" },
  "admin.title": { th: "จัดการระบบ", en: "Administration" },
  "admin.users": { th: "ผู้ใช้งาน", en: "Users" },
  "admin.role": { th: "บทบาท", en: "Role" },
  "admin.actions": { th: "การดำเนินการ", en: "Actions" },
  "notification.title": { th: "การแจ้งเตือน", en: "Notifications" },
  "payment.payNow": { th: "ชำระเงิน", en: "Pay Now" },
  "payment.qrPromptPay": { th: "ชำระผ่าน QR PromptPay", en: "Pay via QR PromptPay" },
  "common.close": { th: "ปิด", en: "Close" },

  // Document Upload
  "doc.upload": { th: "อัปโหลดเอกสาร", en: "Upload Document" },
  "doc.uploadDesc": { th: "อัปโหลดเอกสารประกอบคำขอ", en: "Upload supporting documents" },
  "doc.idCard": { th: "สำเนาบัตรประชาชน", en: "ID Card Copy" },
  "doc.houseReg": { th: "สำเนาทะเบียนบ้าน", en: "House Registration" },
  "doc.map": { th: "แผนที่แสดงพื้นที่", en: "Area Map" },
  "doc.certificate": { th: "หนังสือรับรอง", en: "Certificate" },
  "doc.companyReg": { th: "หนังสือจดทะเบียนบริษัท", en: "Company Registration" },
  "doc.powerOfAttorney": { th: "หนังสือมอบอำนาจ", en: "Power of Attorney" },
  "doc.environmentalReport": { th: "รายงานผลกระทบสิ่งแวดล้อม", en: "Environmental Impact Report" },
  "doc.projectPlan": { th: "แผนโครงการ", en: "Project Plan" },
  "doc.other": { th: "เอกสารอื่นๆ", en: "Other Documents" },
  "doc.maxSize": { th: "ขนาดไฟล์สูงสุด 10MB", en: "Max file size 10MB" },
  "doc.allowedTypes": { th: "รองรับ PDF, JPG, PNG", en: "Supports PDF, JPG, PNG" },
  "doc.uploaded": { th: "อัปโหลดแล้ว", en: "Uploaded" },
  "doc.noDocuments": { th: "ยังไม่มีเอกสาร", en: "No documents yet" },
  "doc.deleteConfirm": { th: "ต้องการลบเอกสารนี้?", en: "Delete this document?" },

  // Export
  "export.title": { th: "ส่งออกรายงาน", en: "Export Report" },
  "export.csv": { th: "ส่งออก CSV", en: "Export CSV" },
  "export.excel": { th: "ส่งออก Excel", en: "Export Excel" },
  "export.pdf": { th: "ส่งออก PDF", en: "Export PDF" },
  "export.success": { th: "ส่งออกสำเร็จ", en: "Export successful" },

  // Verification
  "verify.title": { th: "ตรวจสอบคุณสมบัติ", en: "Qualification Verification" },
  "verify.thaId": { th: "ตรวจสอบ ThaID", en: "ThaID Verification" },
  "verify.dbd": { th: "ตรวจสอบ DBD", en: "DBD Verification" },

  // DBD Auto-Lookup
  "dbd.searchPlaceholder": { th: "พิมพ์ชื่อบริษัทหรือเลขทะเบียนนิติบุคคล 13 หลัก", en: "Type company name or 13-digit juristic ID" },
  "dbd.searching": { th: "กำลังค้นหาข้อมูลจาก DBD...", en: "Searching DBD database..." },
  "dbd.noResults": { th: "ไม่พบข้อมูลนิติบุคคล", en: "No juristic person found" },
  "dbd.selectCompany": { th: "เลือกบริษัท", en: "Select company" },
  "dbd.autoFilled": { th: "ดึงข้อมูลจาก DBD สำเร็จ", en: "Data auto-filled from DBD" },
  "dbd.companyInfo": { th: "ข้อมูลจากกรมพัฒนาธุรกิจการค้า (DBD)", en: "Data from Department of Business Development (DBD)" },
  "dbd.status.active": { th: "ยังดำเนินกิจการอยู่", en: "Active" },
  "dbd.status.dissolved": { th: "เลิกกิจการ", en: "Dissolved" },
  "dbd.status.liquidated": { th: "เสร็จการชำระบัญชี", en: "Liquidated" },
  "dbd.status.bankrupt": { th: "ล้มละลาย", en: "Bankrupt" },
  "dbd.status.dormant": { th: "หยุดดำเนินกิจการ", en: "Dormant" },
  "dbd.mockMode": { th: "โหมดจำลอง (Mock)", en: "Simulation Mode (Mock)" },
  "dbd.gdxMode": { th: "เชื่อมต่อ GDX จริง", en: "Connected to GDX" },
  "dbd.directors": { th: "กรรมการ/หุ้นส่วน", en: "Directors/Partners" },
  "dbd.capital": { th: "ทุนจดทะเบียน", en: "Registered Capital" },
  "dbd.registered": { th: "จดทะเบียนเมื่อ", en: "Registered on" },
  "dbd.clearSelection": { th: "ล้างข้อมูลที่ดึงมา", en: "Clear auto-filled data" },
  "dbd.fillForm": { th: "กรอกข้อมูลอัตโนมัติ", en: "Auto-fill form" },
  "dbd.lookupTitle": { th: "ค้นหาข้อมูลนิติบุคคลอัตโนมัติ", en: "Auto-lookup Juristic Person" },
  "dbd.lookupDesc": { th: "ค้นหาจากชื่อบริษัทหรือเลขทะเบียน 13 หลัก เพื่อกรอกข้อมูลอัตโนมัติ", en: "Search by company name or 13-digit registration number to auto-fill" },
  "verify.court": { th: "ตรวจสอบศาลยุติธรรม", en: "Court Verification" },
  "verify.legal": { th: "ตรวจสอบกรมบังคับคดี", en: "Legal Execution Verification" },
  "verify.status.pass": { th: "ผ่าน", en: "Passed" },
  "verify.status.fail": { th: "ไม่ผ่าน", en: "Failed" },
  "verify.status.pending": { th: "รอตรวจสอบ", en: "Pending" },
  "verify.runAll": { th: "ตรวจสอบทั้งหมด", en: "Verify All" },
  "verify.description": { th: "ระบบจะตรวจสอบคุณสมบัติผู้ยื่นคำขอจากหน่วยงานที่เกี่ยวข้อง", en: "System will verify applicant qualifications from relevant agencies" },

  // Tools & AI
  "nav.tools": { th: "เครื่องมือ", en: "Tools" },
  "nav.forestAI": { th: "ป่าไม้ AI", en: "Forest AI" },
  "ai.title": { th: "ป่าไม้ AI - ผู้ช่วยอัจฉริยะ", en: "Forest AI - Smart Assistant" },
  "ai.subtitle": { th: "ถามคำถามเกี่ยวกับกฎหมายป่าไม้และขั้นตอนการยื่นคำขอ", en: "Ask about forest law and application procedures" },
  "ai.placeholder": { th: "พิมพ์คำถามของคุณ...", en: "Type your question..." },
  "ai.send": { th: "ส่ง", en: "Send" },
  "ai.thinking": { th: "กำลังคิด...", en: "Thinking..." },
  "ai.welcome": { th: "สวัสดีครับ! ผมคือ ป่าไม้ AI ผู้ช่วยอัจฉริยะของกรมป่าไม้ สามารถช่วยตอบคำถามเกี่ยวกับกฎหมายป่าไม้ ขั้นตอนการยื่นคำขอ ค่าธรรมเนียม และอื่นๆ ได้ครับ", en: "Hello! I'm Forest AI, the smart assistant of the Royal Forest Department. I can help answer questions about forest law, application procedures, fees, and more." },
  "ai.suggestQ1": { th: "ขั้นตอนการยื่นคำขอ ม.4(1) มีอะไรบ้าง?", en: "What are the steps for Sec.4(1) application?" },
  "ai.suggestQ2": { th: "เอกสารที่ต้องใช้ยื่นคำขอ ม.16 มีอะไรบ้าง?", en: "What documents are needed for Sec.16?" },
  "ai.suggestQ3": { th: "ค่าธรรมเนียมและค่าภาคหลวงคิดอย่างไร?", en: "How are fees and royalties calculated?" },
  "ai.suggestQ4": { th: "ม.20 การปลูกสร้างสวนป่าคืออะไร?", en: "What is Sec.20 forest plantation about?" },

  // Map
  "map.title": { th: "แผนที่พื้นที่ป่าสงวน", en: "Forest Reserve Map" },
  "map.subtitle": { th: "แสดงตำแหน่งพื้นที่ป่าสงวนแห่งชาติและพื้นที่ที่ขออนุญาต", en: "Showing national forest reserve locations and permitted areas" },
  "map.legend": { th: "คำอธิบายสัญลักษณ์", en: "Legend" },
  "map.forestReserve": { th: "ป่าสงวนแห่งชาติ", en: "National Forest Reserve" },
  "map.permittedArea": { th: "พื้นที่ได้รับอนุญาต", en: "Permitted Area" },
  "map.pendingArea": { th: "พื้นที่รออนุญาต", en: "Pending Area" },

  // Theme
  "theme.light": { th: "สว่าง", en: "Light" },
  "theme.dark": { th: "มืด", en: "Dark" },

  // Reports Center
  "nav.reportsCenter": { th: "ศูนย์รายงาน", en: "Reports Center" },
  "nav.executive": { th: "แดชบอร์ดผู้บริหาร", en: "Executive Dashboard" },
  "nav.reportsAndAnalytics": { th: "รายงานและวิเคราะห์", en: "Reports & Analytics" },
  "nav.verificationStats": { th: "สถิติการตรวจเอกสาร", en: "Verification Statistics" },
  "nav.systemManagement": { th: "จัดการระบบ", en: "System Management" },
  "nav.inspections": { th: "นัดตรวจพื้นที่", en: "Site Inspections" },
  "nav.inspectionCalendar": { th: "ปฏิทินตรวจพื้นที่", en: "Inspection Calendar" },
  "nav.myInspections": { th: "นัดหมายของฉัน", en: "My Inspections" },
  "nav.userManagement": { th: "จัดการผู้ใช้", en: "User Management" },
  "nav.rolePermissions": { th: "สิทธิ์และบทบาท", en: "Roles & Permissions" },
  "nav.inspectionDashboard": { th: "สรุปผลตรวจพื้นที่", en: "Inspection Dashboard" },
  "nav.messages": { th: "ข้อความ", en: "Messages" },
  "nav.inspectionReport": { th: "รายงานตรวจพื้นที่", en: "Inspection Report" },
  "nav.announcements": { th: "ประกาศ/แจ้งข่าว", en: "Announcements" },
  "nav.workflowAutomation": { th: "ระบบอัตโนมัติ", en: "Workflow Automation" },
  "nav.autoAssign": { th: "จัดสรรงานอัตโนมัติ", en: "Auto-Assign" },
  "nav.slaMonitor": { th: "ติดตาม SLA", en: "SLA Monitor" },
  "nav.templates": { th: "แบบร่างคำขอ", en: "My Templates" },
  "nav.myTemplates": { th: "แบบร่างคำขอ", en: "My Templates" },
  "nav.digitalLicense": { th: "ใบอนุญาตดิจิทัล", en: "Digital License" },
  "nav.queueBooking": { th: "จองคิวตรวจ", en: "Queue Booking" },
  "nav.complaints": { th: "ร้องเรียน/อุทธรณ์", en: "Complaints" },
  "nav.savedDrafts": { th: "แบบร่างที่บันทึก", en: "Saved Drafts" },
  "nav.batchVerify": { th: "ตรวจสอบเอกสารแบบกลุ่ม", en: "Batch Verification" },
  "nav.officerPerformance": { th: "ผลงานเจ้าหน้าที่", en: "Officer Performance" },
  "nav.cannedResponses": { th: "ข้อความสำเร็จรูป", en: "Canned Responses" },
  "nav.unresolvedComments": { th: "ความคิดเห็นค้าง", en: "Unresolved Comments" },
  "nav.commentTemplates": { th: "จัดการ Template ความคิดเห็น", en: "Comment Templates" },
  "nav.communication": { th: "การสื่อสาร", en: "Communication" },
  "nav.scheduledReports": { th: "รายงานอัตโนมัติ", en: "Scheduled Reports" },
  "nav.chat": { th: "แชท", en: "Chat" },
  "nav.recurringInspections": { th: "นัดตรวจซ้ำ", en: "Recurring Inspections" },
  "nav.inspectorAvailability": { th: "ตารางเจ้าหน้าที่", en: "Inspector Availability" },
  "nav.inspectionMap": { th: "แผนที่ตรวจพื้นที่", en: "Inspection Map" },
  "nav.inspectionAnalytics": { th: "วิเคราะห์การตรวจพื้นที่", en: "Inspection Analytics" },
  "nav.permitRenewal": { th: "ต่ออายุใบอนุญาต", en: "Permit Renewal" },
  "nav.permitsAndRenewal": { th: "ใบอนุญาต", en: "Permits" },
  "nav.inspectionsHub": { th: "ตรวจพื้นที่", en: "Inspections" },
  "nav.workflowHub": { th: "ระบบอัตโนมัติ", en: "Automation" },
  "nav.reportsHub": { th: "รายงาน & สถิติ", en: "Reports & Analytics" },
  "nav.communicationHub": { th: "สื่อสาร", en: "Communication" },
  "nav.adminHub": { th: "จัดการระบบ", en: "System Admin" },
  "nav.myDocuments": { th: "คำขอ & เอกสาร", en: "Applications & Docs" },
  "nav.paymentsAndLicense": { th: "ชำระเงิน & ใบอนุญาต", en: "Payments & License" },
  "nav.contactAndReport": { th: "ติดต่อ & แจ้งเรื่อง", en: "Contact & Report" },
  "nav.helpCenter": { th: "ช่วยเหลือ", en: "Help Center" },
  "reports.title": { th: "ศูนย์รายงาน", en: "Reports Center" },
  "reports.subtitle": { th: "รายงานสรุปข้อมูลคำขอ ใบอนุญาต และรายได้ สำหรับผู้บริหาร", en: "Comprehensive reports on applications, permits, and revenue for executives" },
  "reports.overview": { th: "ภาพรวม", en: "Overview" },
  "reports.byService": { th: "ตามประเภทบริการ", en: "By Service Type" },
  "reports.byProvince": { th: "ตามจังหวัด", en: "By Province" },
  "reports.monthly": { th: "รายเดือน", en: "Monthly" },
  "reports.revenue": { th: "รายได้", en: "Revenue" },
  "reports.totalApplications": { th: "คำขอทั้งหมด", en: "Total Applications" },
  "reports.permitsIssued": { th: "ใบอนุญาตออกแล้ว", en: "Permits Issued" },
  "reports.totalRevenue": { th: "รายได้รวม", en: "Total Revenue" },
  "reports.approvalRate": { th: "อัตราอนุมัติ", en: "Approval Rate" },
  "reports.avgProcessing": { th: "ระยะเวลาเฉลี่ย", en: "Avg. Processing" },
  "reports.exportCSV": { th: "ส่งออก CSV", en: "Export CSV" },
  "reports.exportExcel": { th: "ส่งออก Excel", en: "Export Excel" },
  "reports.print": { th: "พิมพ์", en: "Print" },

  // Activity Timeline
  "timeline.title": { th: "ประวัติการดำเนินการ", en: "Activity Timeline" },
  "timeline.noHistory": { th: "ยังไม่มีประวัติการดำเนินการ", en: "No activity history yet" },
  "timeline.submitted": { th: "ยื่นคำขอ", en: "Submitted" },
  "timeline.approved": { th: "อนุมัติ", en: "Approved" },
  "timeline.rejected": { th: "ปฏิเสธ", en: "Rejected" },
  "timeline.underReview": { th: "กำลังพิจารณา", en: "Under Review" },
  "timeline.by": { th: "โดย", en: "by" },

  // E-Signature
  "esign.title": { th: "ลายเซ็นดิจิทัล", en: "E-Signature" },
  "esign.subtitle": { th: "จัดการลายเซ็นดิจิทัลสำหรับการลงนามในเอกสาร", en: "Manage digital signatures for document signing" },
  "esign.draw": { th: "วาดลายเซ็น", en: "Draw Signature" },
  "esign.upload": { th: "อัปโหลดลายเซ็น", en: "Upload Signature" },
  "esign.clear": { th: "ล้าง", en: "Clear" },
  "esign.save": { th: "บันทึกลายเซ็น", en: "Save Signature" },
  "esign.preview": { th: "ตัวอย่างลายเซ็น", en: "Signature Preview" },
  "esign.current": { th: "ลายเซ็นปัจจุบัน", en: "Current Signature" },
  "esign.noSignature": { th: "ยังไม่มีลายเซ็น", en: "No signature yet" },
  "esign.active": { th: "ใช้งานอยู่", en: "Active" },
  "esign.setDefault": { th: "ตั้งเป็นค่าเริ่มต้น", en: "Set as Default" },
  "esign.delete": { th: "ลบลายเซ็น", en: "Delete Signature" },
  "esign.signedBy": { th: "ลงนามโดย", en: "Signed by" },
  "esign.signedAt": { th: "ลงนามเมื่อ", en: "Signed at" },

  // Analytics Dashboard
  "analytics.title": { th: "สถิติเชิงลึก", en: "Analytics Dashboard" },
  "analytics.subtitle": { th: "วิเคราะห์ข้อมูลเชิงลึกแบบครบวงจร", en: "Comprehensive data analytics" },
  "analytics.monthlyApplications": { th: "คำขอรายเดือน", en: "Monthly Applications" },
  "analytics.avgProcessingTime": { th: "เวลาเฉลี่ยในการพิจารณา", en: "Avg. Processing Time" },
  "analytics.approvalRate": { th: "อัตราการอนุมัติ", en: "Approval Rate" },
  "analytics.rejectionRate": { th: "อัตราการปฏิเสธ", en: "Rejection Rate" },
  "analytics.byServiceType": { th: "ตามประเภทบริการ", en: "By Service Type" },
  "analytics.byProvince": { th: "ตามจังหวัด", en: "By Province" },
  "analytics.byMonth": { th: "รายเดือน", en: "Monthly" },
  "analytics.trend": { th: "แนวโน้ม", en: "Trend" },
  "analytics.days": { th: "วัน", en: "days" },
  "analytics.applications": { th: "คำขอ", en: "applications" },
  "analytics.topProvinces": { th: "จังหวัดที่มีคำขอมากที่สุด", en: "Top Provinces" },
  "analytics.processingTimeTrend": { th: "แนวโน้มเวลาพิจารณา", en: "Processing Time Trend" },
  "analytics.statusDistribution": { th: "การกระจายตามสถานะ", en: "Status Distribution" },
  "analytics.revenueByMonth": { th: "รายได้รายเดือน", en: "Monthly Revenue" },
  "analytics.period": { th: "ช่วงเวลา", en: "Period" },
  "analytics.last30days": { th: "30 วันล่าสุด", en: "Last 30 Days" },
  "analytics.last90days": { th: "90 วันล่าสุด", en: "Last 90 Days" },
  "analytics.last6months": { th: "6 เดือนล่าสุด", en: "Last 6 Months" },
  "analytics.lastYear": { th: "1 ปีล่าสุด", en: "Last Year" },
  "analytics.allTime": { th: "ทั้งหมด", en: "All Time" },

  // Permit Renewal
  "renewal.title": { th: "ต่ออายุใบอนุญาต", en: "Permit Renewal" },
  "renewal.subtitle": { th: "ยื่นคำขอต่ออายุใบอนุญาตที่ใกล้หมดอายุ", en: "Submit renewal requests for expiring permits" },
  "renewal.request": { th: "ยื่นคำขอต่ออายุ", en: "Request Renewal" },
  "renewal.expiresIn": { th: "หมดอายุใน", en: "Expires in" },
  "renewal.expired": { th: "หมดอายุแล้ว", en: "Expired" },
  "renewal.pending": { th: "รอพิจารณา", en: "Pending" },
  "renewal.approved": { th: "อนุมัติแล้ว", en: "Approved" },
  "renewal.rejected": { th: "ปฏิเสธ", en: "Rejected" },

  // Inspection
  "inspection.title": { th: "นัดตรวจพื้นที่", en: "Site Inspection" },
  "inspection.schedule": { th: "นัดหมายตรวจ", en: "Schedule Inspection" },
  "inspection.inspector": { th: "ผู้ตรวจ", en: "Inspector" },
  "inspection.result": { th: "ผลการตรวจ", en: "Inspection Result" },
  "inspection.pass": { th: "ผ่าน", en: "Passed" },
  "inspection.fail": { th: "ไม่ผ่าน", en: "Failed" },

  // PDPA
  "pdpa.title": { th: "ความยินยอมข้อมูลส่วนบุคคล", en: "Personal Data Consent" },
  "pdpa.accept": { th: "ยินยอม", en: "Accept" },
  "pdpa.decline": { th: "ไม่ยินยอม", en: "Decline" },
  "pdpa.readMore": { th: "อ่านเพิ่มเติม", en: "Read More" },
  "pdpa.privacyPolicy": { th: "นโยบายคุ้มครองข้อมูลส่วนบุคคล", en: "Privacy Policy" },
  "pdpa.termsOfService": { th: "ข้อกำหนดการใช้บริการ", en: "Terms of Service" },

  // Permit Document
  "permit.title": { th: "หนังสืออนุญาต", en: "Permit Document" },
  "permit.preview": { th: "ตัวอย่างใบอนุญาต", en: "Permit Preview" },
  "permit.print": { th: "พิมพ์ใบอนุญาต", en: "Print Permit" },
  "permit.copy": { th: "สำเนา", en: "Copy" },
  "permit.original": { th: "ต้นฉบับ", en: "Original" },
  "permit.conditions": { th: "เงื่อนไข", en: "Conditions" },
  "permit.issuer": { th: "ผู้อนุมัติ", en: "Approver" },
  "permit.recipient": { th: "ผู้ได้รับอนุมัติ", en: "Permit Holder" },
  "permit.zoomIn": { th: "ขยาย", en: "Zoom In" },
  "permit.zoomOut": { th: "ย่อ", en: "Zoom Out" },
  "permit.fullPage": { th: "เต็มหน้า", en: "Full Page" },

  // Bulk Export
  "bulk.export": { th: "ส่งออกทั้งหมด", en: "Export All" },
  "bulk.selected": { th: "เลือกแล้ว", en: "Selected" },
  "bulk.selectAll": { th: "เลือกทั้งหมด", en: "Select All" },
  "bulk.deselectAll": { th: "ยกเลิกทั้งหมด", en: "Deselect All" },

  // Permission Matrix
  "permission.title": { th: "ตารางสิทธิ์การเข้าถึง", en: "Permission Matrix" },
  "permission.subtitle": { th: "กำหนดสิทธิ์การเข้าถึงตามบทบาท", en: "Define access permissions by role" },
  "permission.module": { th: "โมดูล", en: "Module" },
  "permission.read": { th: "อ่าน", en: "Read" },
  "permission.write": { th: "เขียน", en: "Write" },

  // Recurring Inspections
  "recurring.title": { th: "นัดตรวจซ้ำ", en: "Recurring Inspections" },
  "recurring.subtitle": { th: "จัดการตารางนัดตรวจพื้นที่ซ้ำ", en: "Manage recurring inspection schedules" },
  "recurring.frequency": { th: "ความถี่", en: "Frequency" },
  "recurring.monthly": { th: "รายเดือน", en: "Monthly" },
  "recurring.quarterly": { th: "รายไตรมาส", en: "Quarterly" },
  "recurring.yearly": { th: "รายปี", en: "Yearly" },
};

type I18nContextType = {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
};

const I18nContext = createContext<I18nContextType>({
  language: "th",
  setLanguage: () => {},
  t: (key: string) => key,
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem("forest-lang");
    return (saved === "en" ? "en" : "th") as Language;
  });

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("forest-lang", lang);
    document.documentElement.lang = lang;
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const t = useCallback(
    (key: string): string => {
      const entry = translations[key];
      if (!entry) return key;
      return entry[language] || entry.th || key;
    },
    [language]
  );

  return (
    <I18nContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}

export { translations };
