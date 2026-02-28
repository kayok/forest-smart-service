# Forest Permit Application Workflow Design
## ระบบ Pending/Blocking สำหรับการตรวจสอบจากหน่วยงานภายนอก

### Flow ตามกฎหมายป่าไม้ (พ.ร.บ. ป่าสงวนแห่งชาติ พ.ศ. 2507)

```
draft → submitted → under_review
                         │
                         ├── [GATE 1] ตรวจสอบคุณสมบัติ (External Verification)
                         │   ├── ThaID: ยืนยันตัวตน (Digital ID)
                         │   ├── DBD: ตรวจสอบนิติบุคคล (ถ้าเป็นนิติบุคคล)
                         │   ├── ศาลยุติธรรม: ตรวจประวัติอาชญากรรม
                         │   └── กรมบังคับคดี: ตรวจหนี้สิน/ทรัพย์สินถูกยึด
                         │   → ต้องผ่านทั้งหมดก่อนไปขั้นตอนถัดไป
                         │
                         ├── [GATE 2] ตรวจสอบพื้นที่ (Field Inspection)
                         │   ├── มอบหมายเจ้าหน้าที่ตรวจสอบ
                         │   ├── นัดหมายวันตรวจสอบ
                         │   ├── ลงพื้นที่ตรวจสอบ
                         │   └── บันทึกผลตรวจสอบ (ผ่าน/ไม่ผ่าน/มีเงื่อนไข)
                         │   → ต้องผ่านก่อนเจ้าหน้าที่อนุมัติ
                         │
                         ▼
                    officer_approved
                         │
                         ├── [GATE 3] ผู้ว่าราชการจังหวัด (สำหรับ Regional)
                         │   → governor_review → governor_approved
                         │
                         ├── [GATE 4] คณะกรรมการ
                         │   → committee_review → committee_approved
                         │
                         ▼
                    payment_pending → payment_completed → permit_issued
```

### สถานะใหม่ที่ต้องเพิ่ม

| สถานะ | ความหมาย | เงื่อนไขการเข้า | เงื่อนไขการออก |
|--------|----------|-----------------|----------------|
| `pending_verification` | รอผลตรวจสอบคุณสมบัติจากหน่วยงานภายนอก | เจ้าหน้าที่กดส่งตรวจ | ผ่านทุกหน่วยงาน |
| `pending_inspection` | รอผลตรวจสอบพื้นที่ | มอบหมายเจ้าหน้าที่ตรวจ | ผลตรวจ = passed |

### Gate Logic (Flow Blocking Rules)

#### Gate 1: External Verification
- **เมื่อไหร่:** หลังจากเจ้าหน้าที่ตรวจสอบเอกสารเบื้องต้น (under_review)
- **ต้องตรวจ:**
  - ThaID (ทุกคำขอ)
  - DBD (เฉพาะนิติบุคคล)
  - ศาลยุติธรรม (ทุกคำขอ)
  - กรมบังคับคดี (ทุกคำขอ)
- **Blocking:** ไม่สามารถเปลี่ยนสถานะเป็น officer_approved ได้ จนกว่าจะผ่านทุกรายการ
- **สถานะ:** under_review → pending_verification → (ผ่าน) → กลับ under_review

#### Gate 2: Field Inspection
- **เมื่อไหร่:** หลังจากผ่าน Gate 1 แล้ว (ก่อน officer_approved)
- **ต้องทำ:**
  - มอบหมายเจ้าหน้าที่ตรวจสอบพื้นที่
  - กำหนดวันนัดตรวจ
  - ลงพื้นที่ตรวจสอบ
  - บันทึกผล (passed/failed/conditional)
- **Blocking:** ไม่สามารถเปลี่ยนสถานะเป็น officer_approved ได้ จนกว่าผลตรวจ = passed
- **สถานะ:** under_review → pending_inspection → (ผ่าน) → กลับ under_review

#### Gate 3 & 4: Governor & Committee (มีอยู่แล้ว)
- governor_review → governor_approved (ผู้ว่าฯ ลงนาม)
- committee_review → committee_approved (มติคณะกรรมการ)

### Database: external_verifications table

ตารางใหม่สำหรับเก็บผลตรวจสอบจากหน่วยงานภายนอกแต่ละรายการ:

```
external_verifications
├── id
├── applicationId
├── agencyCode (thaid, dbd, court, led)
├── agencyName
├── status (pending, in_progress, passed, failed, error, expired)
├── requestedAt
├── respondedAt
├── requestData (JSON)
├── responseData (JSON)
├── expiresAt (ผลตรวจมีอายุ)
├── requestedById
├── notes
└── createdAt, updatedAt
```

### UI Changes

1. **ApplicationDetail (Officer View):**
   - แสดง "External Verification Gate" panel
   - แสดงสถานะตรวจสอบแต่ละหน่วยงาน (pending/passed/failed)
   - ปุ่ม "ส่งตรวจสอบ" สำหรับแต่ละหน่วยงาน
   - ปุ่ม "อนุมัติ" จะ disabled จนกว่าจะผ่านทุก Gate

2. **Inspection Panel:**
   - แสดงข้อมูลการนัดตรวจพื้นที่
   - ฟอร์มบันทึกผลตรวจ
   - ปุ่ม "อนุมัติ" จะ disabled จนกว่าผลตรวจ = passed

3. **WorkflowProgress:**
   - เพิ่มขั้นตอน pending_verification และ pending_inspection
   - แสดง Gate indicators

### Service Type Requirements

| Service Type | Gate 1 (Verification) | Gate 2 (Inspection) | Gate 3 (Governor) | Gate 4 (Committee) |
|---|---|---|---|---|
| section_4_1_bangkok | ✅ | ✅ | ❌ | ✅ |
| section_4_1_regional | ✅ | ✅ | ✅ | ✅ |
| section_13_1 | ✅ | ✅ | ✅ | ✅ |
| section_16 | ✅ | ✅ | ✅ | ✅ |
| section_17 | ✅ | ✅ | ❌ | ❌ |
| section_18 | ✅ | ✅ | ✅ | ✅ |
| section_20 | ✅ | ✅ | ✅ | ✅ |
