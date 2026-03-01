# ข้อเสนอแนะสำหรับพัฒนาเพิ่มเติม — ระบบบริการอัจฉริยะ กรมป่าไม้

**วันที่รวบรวม:** 1 มีนาคม 2569  
**สถานะ:** รอตรวจสอบ Flow ก่อนดำเนินการ  
**จำนวนรายการทั้งหมด:** 36 รายการ (จาก todo.md + ข้อเสนอแนะจากแต่ละ Phase)

---

## สารบัญ

| หมวด | จำนวน |
|------|--------|
| A. ฟีเจอร์ค้างจาก todo.md (ยังไม่ได้ทำ) | 18 |
| B. ข้อเสนอแนะใหม่จาก Phase ล่าสุด | 6 |
| C. การปรับปรุง UX/UI | 5 |
| D. การเชื่อมต่อระบบภายนอก | 4 |
| E. ความปลอดภัยและ Compliance | 3 |

---

## A. ฟีเจอร์ค้างจาก todo.md (ยังไม่ได้ทำ)

### A1. ThaID Digital ID Integration (จาก Phase 191)

เชื่อมต่อ ThaID OAuth จริง แทนระบบ Mock ที่ใช้อยู่ในปัจจุบัน เพื่อยืนยันตัวตนผู้ยื่นคำขอผ่าน ThaID ของ DOPA

- Research ThaID API documentation และ OAuth flow
- สร้าง ThaID OAuth backend endpoints (authorize, callback, verify)
- เก็บผลยืนยัน ThaID ลงฐานข้อมูล
- แทนที่ Mock verification ด้วย ThaID flow จริงใน VerificationPanel
- แสดง ThaID verification badge บนหน้า Application Detail

> **หมายเหตุ:** โครงสร้าง ThaID callback, DB table, และ API config มีอยู่แล้ว รอเพียงเชื่อมต่อ API จริง

---

### A2. DBD Auto-Lookup for Juristic Person Data (จาก Phase 208)

เชื่อมต่อ GDX API ของกรมพัฒนาธุรกิจการค้า (DBD) เพื่อดึงข้อมูลนิติบุคคลอัตโนมัติ

- สร้าง DBD lookup service (mock + real GDX API)
- ค้นหาด้วยเลขทะเบียนนิติบุคคล (DBD-001-04 format)
- ค้นหาด้วยชื่อบริษัท (DBD-021-04 format)
- สร้าง tRPC endpoints สำหรับ DBD lookup
- Auto-complete dropdown ในฟอร์มนิติบุคคล
- Auto-fill ข้อมูลบริษัท (ชื่อ, ที่อยู่, ทุนจดทะเบียน, กรรมการ)

> **หมายเหตุ:** DbdAutoFill component และ mock mode มีอยู่แล้ว รอเชื่อมต่อ GDX API จริง

---

### A3. Address Chain Select — เพิ่มเติม (จาก Phase 51)

- เพิ่ม AddressChainSelect ในหน้า UserProfile (ส่วนที่อยู่)
- เพิ่ม AddressChainSelect ใน Admin/PermissionManagement (กำหนดจังหวัดเจ้าหน้าที่)

---

### A4. Document Manager Simplification (จาก Phase 142)

- ลดความซ้ำซ้อนของ DocumentManager section (เนื่องจากเอกสารแสดงใน checklist แล้ว) หรือปรับให้ใช้สำหรับ upload อย่างเดียว

---

### A5. Inspection Timeout Tests (จาก Phase 178)

- แก้ไข inspection-audit.test.ts 2 tests ที่ยัง timeout (pre-existing issue)

---

### A6. Animated Step Transitions (จาก Phase 220)

- เพิ่ม CSS animations สำหรับ step status changes (pulse, slide-in, fade)
- Animate current step indicator ด้วย ring pulse effect
- Smooth expand/collapse transitions สำหรับ collapsible steps

---

### A7. Step Duration Analytics (จาก Phase 220)

- สร้าง step_duration_logs table สำหรับติดตามเวลาแต่ละขั้นตอน
- Backend: บันทึก step transitions พร้อม timestamps
- Backend: คำนวณ average duration per step เทียบกับ SLA
- Frontend: แสดง duration analytics ใน WorkflowProgress

---

### A8. Push Notification per Step Change (จาก Phase 220)

- Backend: ส่ง push notification เมื่อคำขอเปลี่ยนขั้นตอน
- ระบุชื่อขั้นตอนและเลขที่คำขอใน notification
- แจ้งทั้งผู้ยื่นคำขอและเจ้าหน้าที่ที่รับผิดชอบ

---

### A9. Redesign Home Page — Authenticated Dashboard (จาก Phase 220)

- Research in-app dashboard designs จากระบบราชการ/enterprise จริง
- สร้าง authenticated dashboard home พร้อม quick stats และ actions
- แสดง pending tasks, recent applications, quick links
- คงหน้า landing page สำหรับผู้ที่ยังไม่ login เท่านั้น
- ทำให้หน้า home รู้สึกเป็นส่วนหนึ่งของระบบ ไม่ใช่หน้า marketing

---

### A10. Quick-Create Inspection from Calendar (จาก Phase 196)

- เพิ่ม dialog สร้างนัดตรวจจากการคลิกวันว่างในปฏิทิน (deferred จาก Phase 196)

---

### A11. Batch Review Legal Compliance Checklist — Original (จาก Phase 132)

- ปรับปรุง batch review popup ให้แสดง legal compliance checklist ต่อคำขอ
- แสดงเอกสารที่ต้องการตาม พ.ร.บ. ป่าไม้
- แสดงสถานะเอกสาร (submitted/missing/verified/rejected)
- สรุป compliance status ก่อน batch approve/reject

> **หมายเหตุ:** Phase 132 ที่สอง (ที่ทำแล้ว) ครอบคลุมส่วนใหญ่แล้ว แต่ Phase 132 แรกยังมีบางรายการที่ยังไม่ครบ

---

### A12. Sync to GitHub — Phase 115 (ค้าง)

- Sync latest changes จาก Phase 115 ไป GitHub (อาจ sync แล้วใน checkpoint ถัดไป)

---

### A13. Save Checkpoint — Phase 192 (ค้าง)

- Save checkpoint และ sync to GitHub สำหรับ Phase 192

---

### A14. OfficerPending Grouping (จาก Phase 53)

- จัดกลุ่มคำขอตามจังหวัด (collapsible section)
- ภายในจังหวัด จัดกลุ่มตามประเภทบริการ
- ภายในประเภทบริการ จัดกลุ่มตามสถานะ
- สรุปจำนวนต่อจังหวัด

> **หมายเหตุ:** Phase 58 ได้ทำ service type filter + province grouping + search แล้ว แต่ยังไม่มี nested grouping 3 ชั้น

---

### A15. Permits Page Advanced Filtering (จาก Phase 54)

- Filter permits ตามจังหวัด
- Filter permits ตามประเภทบริการ
- Filter permits ตามสถานะ (active/expired/revoked)
- Central officers เห็นทุกจังหวัด
- Provincial officers เห็นเฉพาะจังหวัดตนเอง

> **หมายเหตุ:** Phase 59 ได้ทำ search + service type + status filter แล้ว แต่ยังไม่มี province filter

---

### A16. Pending Documents Flow — เพิ่มเติม (จาก Phase 55)

- ผู้ใช้ login กลับมาอัปโหลดเอกสารเพิ่มเติมบนคำขอเดิมได้
- ปุ่ม Resubmit เปลี่ยนสถานะจาก pending_documents เป็น pending เมื่อเอกสารครบ

> **หมายเหตุ:** ContinueDocuments page มีอยู่แล้ว แต่ flow อาจต้องตรวจสอบเพิ่มเติม

---

### A17. S3 Document Upload System — Full (จาก Phase 38/46)

- สร้าง documents table พร้อม S3 storage references
- Document upload tRPC endpoint พร้อม storagePut
- File type validation (PDF, JPG, PNG, DOC) และ 10MB limit
- Document list per application พร้อม download links
- Document delete functionality
- Document upload UI ใน ApplicationForm
- Document viewer ใน ApplicationDetail

> **หมายเหตุ:** Phase 78 ยืนยันว่า S3 upload ทำงานแล้ว แต่ Phase 46 ยังมี unchecked items — ต้องตรวจสอบว่าครบหรือไม่

---

### A18. Email/SMS Notification System (จาก Phase 47)

- สร้าง notification_preferences table
- Email notification เมื่อสถานะเปลี่ยน
- SMS notification placeholder พร้อม Thai mobile validation
- Notification preference settings ใน User Profile
- Auto-notify ผู้ยื่นคำขอเมื่อสถานะเปลี่ยน

> **หมายเหตุ:** Email notification และ notification preferences ทำแล้วหลาย phase แต่ SMS ยังเป็น placeholder

---

## B. ข้อเสนอแนะใหม่จาก Phase ล่าสุด

### B1. Service Worker สำหรับ PWA Offline เต็มรูปแบบ

ปรับปรุง Service Worker ให้ cache หน้าเว็บทั้งหมดแบบ offline เพื่อให้เจ้าหน้าที่เปิดแอปได้แม้ไม่มีสัญญาณอินเทอร์เน็ต รวมถึง cache ข้อมูลคำขอที่กำลังดำเนินการ

---

### B2. แผนที่ใน PDF Report

ใช้ Google Maps Static API สร้างรูปแผนที่จากพิกัด GPS แล้วฝังลงในรายงาน PDF ตรวจสอบพื้นที่ เพื่อให้เห็นตำแหน่งตรวจสอบบนแผนที่ในเอกสาร

---

### B3. Batch PDF Export

ให้เจ้าหน้าที่ดาวน์โหลดรายงานตรวจสอบหลายรายการพร้อมกันเป็น ZIP file แทนที่จะต้องดาวน์โหลดทีละรายการ

---

### B4. Offline Mode สำหรับหน้าอื่น ๆ

ขยาย Offline Mode ให้ครอบคลุมหน้าอื่นนอกจาก Field Inspection เช่น การบันทึกผลตรวจเอกสาร, การอัปเดตสถานะคำขอ

---

### B5. Inspection Report Template Customization

ให้เจ้าหน้าที่ปรับแต่ง template ของรายงาน PDF ตรวจสอบพื้นที่ เช่น เพิ่ม/ลดหัวข้อ, เปลี่ยนโลโก้, เพิ่มข้อความท้ายเอกสาร

---

### B6. Offline Sync Conflict Resolution

เพิ่มระบบจัดการ conflict เมื่อข้อมูลที่ sync จาก offline ขัดแย้งกับข้อมูลที่เปลี่ยนแปลงไปแล้วบน server (เช่น เจ้าหน้าที่ 2 คนบันทึกผลตรวจเดียวกัน)

---

## C. การปรับปรุง UX/UI

### C1. Authenticated Dashboard Home

เมื่อผู้ใช้ login แล้ว หน้า Home ควรแสดง dashboard ส่วนตัว (pending tasks, recent apps, quick links) แทนหน้า landing page ปัจจุบัน

---

### C2. OfficerPending 3-Level Grouping

จัดกลุ่มคำขอแบบ 3 ชั้น (จังหวัด → ประเภทบริการ → สถานะ) พร้อม collapsible sections และ summary counts

---

### C3. Permits Province Filter

เพิ่ม province filter ในหน้า Permits ให้ central officers กรองตามจังหวัดได้

---

### C4. Step Duration Visualization

แสดงระยะเวลาที่ใช้ในแต่ละขั้นตอน workflow เทียบกับ SLA ในรูปแบบ visual (progress bar, color coding)

---

### C5. Animated Workflow Steps

เพิ่ม animation ให้ workflow progress (pulse, slide-in, fade) เพื่อ UX ที่ดีขึ้น

---

## D. การเชื่อมต่อระบบภายนอก

### D1. ThaID OAuth จริง

เชื่อมต่อ ThaID ของ DOPA เพื่อยืนยันตัวตนจริง (โครงสร้างพร้อมแล้ว รอ API credentials)

---

### D2. GDX/DBD API จริง

เชื่อมต่อ GDX API ของกรมพัฒนาธุรกิจการค้าเพื่อดึงข้อมูลนิติบุคคลอัตโนมัติ (โครงสร้างพร้อมแล้ว รอ API credentials)

---

### D3. SMS Gateway Integration

เชื่อมต่อ SMS gateway (เช่น ThaiBulkSMS, SMSMKT) สำหรับส่ง SMS แจ้งเตือนผู้ยื่นคำขอ

---

### D4. Google Maps Static API ใน PDF

ใช้ Google Maps Static API สร้างรูปแผนที่ฝังในรายงาน PDF

---

## E. ความปลอดภัยและ Compliance

### E1. Audit Log System — เพิ่มเติม (จาก Phase 48)

- Log CRUD operations ทั้งหมด (create, update, delete)
- Log status changes พร้อม before/after values
- Log user actions (login, role change, permission change)
- Audit log timeline ใน ApplicationDetail

> **หมายเหตุ:** Audit log system ทำแล้วหลาย phase แต่ Phase 48 ยังมี unchecked items — ต้องตรวจสอบว่าครบหรือไม่

---

### E2. Data Retention Policy

กำหนดนโยบายเก็บรักษาข้อมูล (data retention) ตาม PDPA เช่น ลบข้อมูลส่วนบุคคลหลังหมดอายุ, archive คำขอเก่า

---

### E3. Two-Factor Authentication (2FA)

เพิ่ม 2FA สำหรับเจ้าหน้าที่ระดับสูง (admin, director, governor) เพื่อความปลอดภัยเพิ่มเติม

---

## สรุปลำดับความสำคัญ (แนะนำ)

| ลำดับ | รายการ | ความสำคัญ | ความยาก |
|-------|--------|-----------|---------|
| 1 | A9. Authenticated Dashboard Home | สูง | ปานกลาง |
| 2 | A1. ThaID Integration จริง | สูง | สูง (ต้องมี API) |
| 3 | A2. DBD/GDX Integration จริง | สูง | สูง (ต้องมี API) |
| 4 | A7. Step Duration Analytics | สูง | ปานกลาง |
| 5 | A8. Push Notification per Step | สูง | ต่ำ |
| 6 | B1. PWA Offline เต็มรูปแบบ | สูง | ปานกลาง |
| 7 | B2. แผนที่ใน PDF Report | ปานกลาง | ต่ำ |
| 8 | B3. Batch PDF Export | ปานกลาง | ต่ำ |
| 9 | A6. Animated Step Transitions | ต่ำ | ต่ำ |
| 10 | C2. OfficerPending 3-Level Grouping | ปานกลาง | ปานกลาง |
| 11 | D3. SMS Gateway | ปานกลาง | ปานกลาง (ต้องมี API) |
| 12 | E2. Data Retention Policy | สูง | ปานกลาง |
| 13 | E3. Two-Factor Authentication | สูง | สูง |

> **หมายเหตุ:** ลำดับความสำคัญเป็นข้อเสนอแนะเบื้องต้น ควรปรับตามผลการตรวจสอบ Flow และความต้องการของผู้ใช้จริง

---

*เอกสารนี้รวบรวมจาก todo.md และข้อเสนอแนะจากทุก Phase ที่ผ่านมา เพื่อใช้เป็นข้อมูลอ้างอิงสำหรับการพัฒนาเพิ่มเติมในอนาคต*
