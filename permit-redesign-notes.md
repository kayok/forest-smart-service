# Permit Redesign Notes

## CDN URLs
- Garuda emblem: https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/nbXxyHsbmkvthfTR.png
- Garuda emblem 2: https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/mXggopafZpVQyTsc.jpg
- Forest dept logo: https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/NNwaEiSxPEOKskHi.PNG

## Service Types → Official Form Numbers
- section_4_1_bangkok → ป.84-1 (ม.4(1) กรุงเทพฯ)
- section_4_1_regional → ป.84-1 (ม.4(1) ภูมิภาค)
- section_13_1 → ป.ส.23 (ม.13/1 ส่วนราชการ)
- section_16 → ป.ส.24 (ม.16 เข้าทำประโยชน์)
- section_17 → ป.ส.25 (ม.17 ศึกษาวิจัย)
- section_18 → ป.ส.26 (ม.18 ใช้ประโยชน์)
- section_20 → ป.ส.27 (ม.20 สวนป่า)

## Official Document Structure (from research)
1. ตราครุฑ (centered, top)
2. เลขที่หนังสือ (right-aligned)
3. ชื่อส่วนราชการ (กรมป่าไม้)
4. วันที่ออก
5. เรื่อง: ใบอนุญาต...
6. อ้างอิงกฎหมาย
7. ข้อมูลผู้ได้รับอนุญาต
8. รายละเอียดพื้นที่
9. ตารางอาณาเขต (ทิศเหนือ/ใต้/ตะวันออก/ตะวันตก)
10. เงื่อนไข
11. ลายเซ็น

## Files to Update
1. Permits.tsx - PermitPreview component + generatePermitHTML function
2. DigitalLicense.tsx - citizen-facing digital license card
3. VerifyPermit.tsx - verification result display

## Available data from enriched endpoint
- permit.*, application.applicationNumber, purpose, locationProvince, locationDistrict, locationSubdistrict
- areaSize, areaSizeUnit, forestAreaName, permitDuration, permitDurationUnit
- applicantName, applicantType, companyName
