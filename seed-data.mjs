// Seed Data Script for Forest Smart Service Platform
// Run: node seed-data.mjs
import mysql from "mysql2/promise";

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error("DATABASE_URL not set");
  process.exit(1);
}

const conn = await mysql.createConnection(DATABASE_URL);

console.log("🌿 Forest Smart Service - Seed Data Script");
console.log("==========================================\n");

// Helper: random pick
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const padNum = (n, len) => String(n).padStart(len, "0");

// Thai provinces
const PROVINCES = [
  "เชียงใหม่", "เชียงราย", "ลำปาง", "แม่ฮ่องสอน", "น่าน", "พะเยา", "ลำพูน", "แพร่",
  "กาญจนบุรี", "นครราชสีมา", "ขอนแก่น", "อุดรธานี", "สุราษฎร์ธานี", "นครศรีธรรมราช",
  "สงขลา", "กระบี่", "ตาก", "เพชรบูรณ์", "อุทัยธานี", "ชัยภูมิ", "เลย", "สระบุรี",
  "ประจวบคีรีขันธ์", "ระนอง", "พังงา", "ตราด", "จันทบุรี", "สตูล", "ยะลา", "นราธิวาส"
];

const DISTRICTS = [
  "เมือง", "แม่แตง", "ฝาง", "เชียงดาว", "ดอยสะเก็ด", "สันทราย", "หางดง", "สารภี",
  "ท่าปลา", "น้ำปาด", "บ้านโคก", "ศรีสัชนาลัย", "ทุ่งช้าง", "เวียงสา", "ปัว", "สองแคว"
];

const SUBDISTRICTS = [
  "ช้างเผือก", "ศรีภูมิ", "หายยา", "พระสิงห์", "สุเทพ", "แม่เหียะ", "ป่าตัน", "ท่าศาลา",
  "บ้านกลาง", "ห้วยทราย", "ดอนแก้ว", "สันผีเสื้อ", "ป่าแดด", "ท่ากว้าง", "หนองหาร", "แม่โป่ง"
];

const FOREST_AREAS = [
  "ป่าสงวนแห่งชาติป่าแม่แตง", "ป่าสงวนแห่งชาติป่าเชียงดาว", "ป่าสงวนแห่งชาติป่าแม่ท่าช้าง",
  "ป่าสงวนแห่งชาติป่าลำน้ำน่านฝั่งขวา", "ป่าสงวนแห่งชาติป่าศรีสัชนาลัย", "ป่าสงวนแห่งชาติป่าแม่วงก์",
  "ป่าสงวนแห่งชาติป่าทุ่งใหญ่นเรศวร", "ป่าสงวนแห่งชาติป่าห้วยขาแข้ง", "ป่าสงวนแห่งชาติป่าแก่งกระจาน",
  "ป่าสงวนแห่งชาติป่าคลองลาน", "ป่าสงวนแห่งชาติป่าภูกระดึง", "ป่าสงวนแห่งชาติป่าเขาสก"
];

const SERVICE_TYPES = [
  "section_4_1_bangkok", "section_4_1_regional", "section_13_1",
  "section_16", "section_17", "section_18", "section_20"
];

const STATUSES = [
  "submitted", "under_review", "additional_docs_required", "officer_approved",
  "governor_review", "governor_approved", "committee_review", "committee_approved",
  "payment_pending", "payment_completed", "permit_issued", "rejected"
];

const THAI_FIRST_NAMES = [
  "สมชาย", "สมศักดิ์", "สุชาติ", "วิชัย", "ประเสริฐ", "สมบัติ", "วิรัตน์", "สุรชัย",
  "สมพร", "สุวรรณ", "ประสิทธิ์", "วิเชียร", "สมหมาย", "สุพจน์", "ประยุทธ์", "สมศรี",
  "สุภาพร", "วิไลวรรณ", "ประภาศรี", "สมจิตร", "นภาพร", "พรทิพย์", "รัตนา", "วิลาวัลย์",
  "อรุณี", "จันทร์เพ็ญ", "สุกัญญา", "ปราณี", "นิตยา", "ศิริพร"
];

const THAI_LAST_NAMES = [
  "สุขสมบูรณ์", "ศรีสวัสดิ์", "พงษ์เจริญ", "วงศ์สุวรรณ", "จันทร์แก้ว", "ทองดี",
  "แก้วมณี", "สิทธิชัย", "พรหมมา", "ใจดี", "รัตนพันธ์", "เจริญสุข", "ศรีวิชัย",
  "บุญเรือง", "ชัยวัฒน์", "มงคลชัย", "ดวงแก้ว", "สุวรรณรัตน์", "พิทักษ์", "อินทร์แก้ว"
];

const COMPANY_NAMES = [
  "บริษัท ป่าไม้เจริญ จำกัด", "บริษัท กรีนฟอเรสท์ จำกัด", "บริษัท ไม้สักทอง จำกัด",
  "บริษัท เอเชียนวู้ด จำกัด", "บริษัท ธรรมชาติพัฒนา จำกัด", "บริษัท สวนป่าสยาม จำกัด",
  "บริษัท เขียวยั่งยืน จำกัด", "บริษัท ไทยทิมเบอร์ จำกัด", "บริษัท ป่าเศรษฐกิจ จำกัด",
  "มูลนิธิอนุรักษ์ป่าไม้", "สมาคมป่าไม้แห่งประเทศไทย", "องค์การอุตสาหกรรมป่าไม้"
];

const PURPOSES = [
  "ก่อสร้างถนนเพื่อการขนส่งสินค้าเกษตร",
  "สร้างอ่างเก็บน้ำเพื่อการเกษตรในชุมชน",
  "ก่อสร้างสายส่งไฟฟ้าแรงสูง",
  "วางท่อส่งน้ำประปาภูเขา",
  "สร้างสถานีวิจัยป่าไม้",
  "ก่อสร้างรีสอร์ทเชิงนิเวศ",
  "ทำเหมืองแร่หินปูน",
  "ปลูกสวนป่าเศรษฐกิจ ไม้สัก ไม้ยูคาลิปตัส",
  "วิจัยความหลากหลายทางชีวภาพ",
  "ก่อสร้างเขื่อนกั้นน้ำขนาดเล็ก",
  "สร้างศูนย์เรียนรู้ธรรมชาติ",
  "วางสายเคเบิลใต้ดินสำหรับโทรคมนาคม",
  "ก่อสร้างสะพานข้ามลำน้ำ",
  "ทำการเกษตรผสมผสานในพื้นที่ป่าเสื่อมโทรม",
  "สร้างแนวกันไฟป่า"
];

const RESEARCH_TOPICS = [
  "การศึกษาความหลากหลายของพืชสมุนไพรในป่าดิบชื้น",
  "การฟื้นฟูป่าเสื่อมโทรมด้วยวิธีธรรมชาติ",
  "การศึกษาประชากรสัตว์ป่าในเขตป่าสงวน",
  "ผลกระทบของการเปลี่ยนแปลงสภาพภูมิอากาศต่อป่าไม้",
  "การใช้ประโยชน์จากของป่าอย่างยั่งยืน"
];

const TREE_SPECIES = [
  "สักทอง, ประดู่, แดง", "ยูคาลิปตัส, กระถินเทพา", "ไม้สัก, ไม้มะค่า",
  "ไม้ยางนา, ไม้ตะเคียน", "ไม้สน, ไม้จำปาป่า", "ไม้พะยูง, ไม้ชิงชัน"
];

// ============================================================
// 1. SEED USERS
// ============================================================
console.log("👤 Seeding users...");

const userInserts = [];

// Citizens (15)
for (let i = 1; i <= 15; i++) {
  const fn = pick(THAI_FIRST_NAMES);
  const ln = pick(THAI_LAST_NAMES);
  userInserts.push({
    openId: `citizen_${padNum(i, 3)}`,
    name: `${fn} ${ln}`,
    email: `citizen${i}@example.com`,
    phone: `08${randInt(1,9)}${padNum(randInt(0, 9999999), 7)}`,
    citizenId: `${randInt(1,5)}${padNum(randInt(0, 999999999), 9)}${padNum(randInt(0, 99), 2)}${randInt(0, 9)}`,
    role: "citizen",
    province: pick(PROVINCES),
    preferredLanguage: pick(["th", "th", "th", "en"]),
  });
}

// Officers (5)
const officerNames = [
  { name: "นายวิชัย ศรีสวัสดิ์", dept: "สำนักจัดการทรัพยากรป่าไม้ที่ 1 (เชียงใหม่)", pos: "นักวิชาการป่าไม้ชำนาญการ" },
  { name: "นางสาวพรทิพย์ จันทร์แก้ว", dept: "สำนักจัดการทรัพยากรป่าไม้ที่ 3 (ลำปาง)", pos: "นักวิชาการป่าไม้ชำนาญการพิเศษ" },
  { name: "นายประสิทธิ์ ทองดี", dept: "สำนักจัดการทรัพยากรป่าไม้ที่ 6 (อุดรธานี)", pos: "เจ้าพนักงานป่าไม้อาวุโส" },
  { name: "นางรัตนา สิทธิชัย", dept: "สำนักจัดการทรัพยากรป่าไม้ที่ 9 (ชลบุรี)", pos: "นักวิชาการป่าไม้ปฏิบัติการ" },
  { name: "นายสุรชัย พงษ์เจริญ", dept: "สำนักจัดการทรัพยากรป่าไม้ที่ 12 (นครศรีธรรมราช)", pos: "นักวิชาการป่าไม้ชำนาญการ" },
];

for (let i = 0; i < officerNames.length; i++) {
  const o = officerNames[i];
  userInserts.push({
    openId: `officer_${padNum(i + 1, 3)}`,
    name: o.name,
    email: `officer${i + 1}@rfd.go.th`,
    phone: `02${padNum(randInt(0, 9999999), 7)}`,
    citizenId: `3${padNum(randInt(0, 999999999), 9)}${padNum(randInt(0, 99), 2)}${randInt(0, 9)}`,
    role: "officer",
    department: o.dept,
    position: o.pos,
    province: pick(PROVINCES),
    preferredLanguage: "th",
  });
}

// Admin (1)
userInserts.push({
  openId: `admin_001`,
  name: "ผู้ดูแลระบบ กรมป่าไม้",
  email: "admin@rfd.go.th",
  phone: "0222614292",
  role: "admin",
  department: "ศูนย์เทคโนโลยีสารสนเทศและการสื่อสาร",
  position: "ผู้อำนวยการศูนย์เทคโนโลยีสารสนเทศ",
  province: "กรุงเทพมหานคร",
  preferredLanguage: "th",
});

// Governor (1)
userInserts.push({
  openId: `governor_001`,
  name: "นายอธิบดี วงศ์สุวรรณ",
  email: "dg@rfd.go.th",
  phone: "0225614292",
  role: "governor",
  department: "กรมป่าไม้",
  position: "อธิบดีกรมป่าไม้",
  province: "กรุงเทพมหานคร",
  preferredLanguage: "th",
});

// Committee (1)
userInserts.push({
  openId: `committee_001`,
  name: "นายประเสริฐ มงคลชัย",
  email: "committee@rfd.go.th",
  phone: "0225614293",
  role: "committee",
  department: "คณะกรรมการพิจารณาการใช้ประโยชน์ในเขตป่าสงวนแห่งชาติ",
  position: "ประธานคณะกรรมการ",
  province: "กรุงเทพมหานคร",
  preferredLanguage: "th",
});

for (const u of userInserts) {
  try {
    await conn.execute(
      `INSERT INTO users (openId, name, email, phone, citizenId, role, department, position, province, preferredLanguage, createdAt, updatedAt, lastSignedIn)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW() - INTERVAL ? DAY, NOW(), NOW() - INTERVAL ? DAY)
       ON DUPLICATE KEY UPDATE name=VALUES(name)`,
      [u.openId, u.name, u.email, u.phone, u.citizenId || null, u.role, u.department || null, u.position || null, u.province || null, u.preferredLanguage, randInt(30, 365), randInt(0, 7)]
    );
  } catch (e) {
    console.log(`  ⚠ User ${u.openId} skipped (may already exist)`);
  }
}

// Get user IDs
const [allUsers] = await conn.execute("SELECT id, openId, role, name FROM users ORDER BY id");
const citizens = allUsers.filter(u => u.role === "citizen");
const officers = allUsers.filter(u => u.role === "officer");
const admins = allUsers.filter(u => u.role === "admin");
const governors = allUsers.filter(u => u.role === "governor");

console.log(`  ✅ ${allUsers.length} users seeded (${citizens.length} citizens, ${officers.length} officers, ${admins.length} admin, ${governors.length} governor)\n`);

// ============================================================
// 2. SEED APPLICATIONS
// ============================================================
console.log("📋 Seeding applications...");

const appYear = 2568; // Buddhist year 2025
let appCounter = 0;

for (let i = 0; i < 35; i++) {
  appCounter++;
  const citizen = pick(citizens);
  const officer = pick(officers);
  const serviceType = pick(SERVICE_TYPES);
  const status = pick(STATUSES);
  const province = pick(PROVINCES);
  const district = pick(DISTRICTS);
  const subdistrict = pick(SUBDISTRICTS);
  const forestArea = pick(FOREST_AREAS);
  const areaSize = (Math.random() * 500 + 1).toFixed(2);
  const isJuristic = Math.random() > 0.6;
  const appNum = `RFD-${appYear}-${padNum(appCounter, 5)}`;
  const daysAgo = randInt(1, 180);

  const formData = JSON.stringify({
    fullName: citizen.name,
    citizenId: `${randInt(1,5)}${padNum(randInt(0, 999999999), 9)}${padNum(randInt(0, 99), 2)}${randInt(0, 9)}`,
    phone: `08${randInt(1,9)}${padNum(randInt(0, 9999999), 7)}`,
    email: `user${i}@example.com`,
    address: `${randInt(1, 999)} หมู่ ${randInt(1, 15)} ต.${subdistrict} อ.${district} จ.${province}`,
    province, district, subdistrict, forestArea, areaSize,
    purpose: pick(PURPOSES),
    duration: String(randInt(1, 15)),
    applicantType: isJuristic ? "juristic" : "individual",
    ...(isJuristic ? { companyName: pick(COMPANY_NAMES) } : {}),
    ...(serviceType === "section_17" ? { researchTopic: pick(RESEARCH_TOPICS), researchDuration: String(randInt(6, 36)) } : {}),
    ...(serviceType === "section_20" ? { treeSpecies: pick(TREE_SPECIES), plantationArea: String(randInt(10, 200)) } : {}),
  });

  try {
    await conn.execute(
      `INSERT INTO applications (applicationNumber, applicantId, serviceType, status, formData, applicantName, applicantType, companyName, purpose, locationProvince, locationDistrict, locationSubdistrict, areaSize, forestAreaName, permitDuration, currentOfficerId, submittedAt, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW() - INTERVAL ? DAY, NOW() - INTERVAL ? DAY, NOW() - INTERVAL ? DAY)
       ON DUPLICATE KEY UPDATE status=VALUES(status)`,
      [
        appNum, citizen.id, serviceType, status, formData,
        citizen.name, isJuristic ? "juristic" : "individual",
        isJuristic ? pick(COMPANY_NAMES) : null,
        pick(PURPOSES), province, district, subdistrict,
        areaSize, forestArea, randInt(1, 15), officer.id,
        daysAgo, daysAgo, randInt(0, daysAgo)
      ]
    );
  } catch (e) {
    console.log(`  ⚠ Application ${appNum} skipped: ${e.message}`);
  }
}

console.log(`  ✅ 35 applications seeded\n`);

// ============================================================
// 3. SEED WORKFLOW HISTORY
// ============================================================
console.log("📊 Seeding workflow history...");

const [allApps] = await conn.execute("SELECT id, status, applicantId FROM applications ORDER BY id");
let wfCount = 0;

for (const app of allApps) {
  const officer = pick(officers);
  const statusFlow = ["draft", "submitted", "under_review"];

  // Add more statuses based on current status
  if (["officer_approved", "governor_review", "governor_approved", "committee_review", "committee_approved", "payment_pending", "payment_completed", "permit_issued"].includes(app.status)) {
    statusFlow.push("officer_approved");
  }
  if (["governor_approved", "committee_review", "committee_approved", "payment_pending", "payment_completed", "permit_issued"].includes(app.status)) {
    statusFlow.push("governor_review", "governor_approved");
  }
  if (["payment_pending", "payment_completed", "permit_issued"].includes(app.status)) {
    statusFlow.push("payment_pending");
  }
  if (["payment_completed", "permit_issued"].includes(app.status)) {
    statusFlow.push("payment_completed");
  }
  if (app.status === "permit_issued") {
    statusFlow.push("permit_issued");
  }

  for (let j = 0; j < statusFlow.length - 1; j++) {
    const actionBy = j === 0 ? app.applicantId : officer.id;
    const role = j === 0 ? "citizen" : "officer";
    const comments = [
      "ยื่นคำขอเรียบร้อย",
      "รับเรื่องเข้าระบบแล้ว",
      "ตรวจสอบเอกสารครบถ้วน อนุมัติเบื้องต้น",
      "ส่งต่อผู้ว่าราชการจังหวัดพิจารณา",
      "ผู้ว่าราชการจังหวัดอนุมัติ",
      "รอชำระค่าธรรมเนียม",
      "ชำระเงินเรียบร้อย",
      "ออกใบอนุญาตเรียบร้อย",
    ];

    try {
      await conn.execute(
        `INSERT INTO application_workflow (applicationId, fromStatus, toStatus, actionBy, actionByRole, actionType, comments, createdAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, NOW() - INTERVAL ? DAY)`,
        [app.id, statusFlow[j], statusFlow[j + 1], actionBy, role, statusFlow[j + 1], comments[j] || "ดำเนินการ", randInt(0, 180 - j * 5)]
      );
      wfCount++;
    } catch (e) { /* skip duplicates */ }
  }
}

console.log(`  ✅ ${wfCount} workflow entries seeded\n`);

// ============================================================
// 4. SEED PAYMENTS
// ============================================================
console.log("💰 Seeding payments...");

const paymentApps = allApps.filter(a => ["payment_pending", "payment_completed", "permit_issued"].includes(a.status));
let payCount = 0;

for (const app of paymentApps) {
  const isPaid = ["payment_completed", "permit_issued"].includes(app.status);
  const fee = randInt(500, 5000);
  const royalty = randInt(1000, 50000);
  const compensation = randInt(2000, 100000);
  const total = fee + royalty + compensation;
  const payNum = `PAY-${appYear}-${padNum(payCount + 1, 5)}`;

  try {
    await conn.execute(
      `INSERT INTO payments (applicationId, paymentNumber, totalAmount, feeAmount, royaltyAmount, compensationAmount, status, paymentMethod, paidAt, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW() - INTERVAL ? DAY, NOW() - INTERVAL ? DAY)
       ON DUPLICATE KEY UPDATE status=VALUES(status)`,
      [
        app.id, payNum, total, fee, royalty, compensation,
        isPaid ? "completed" : "pending",
        isPaid ? pick(["bank_transfer", "qr_payment", "counter"]) : null,
        isPaid ? new Date(Date.now() - randInt(1, 60) * 86400000) : null,
        randInt(1, 60), randInt(0, 30)
      ]
    );
    payCount++;
  } catch (e) {
    console.log(`  ⚠ Payment ${payNum} skipped: ${e.message}`);
  }
}

console.log(`  ✅ ${payCount} payments seeded\n`);

// ============================================================
// 5. SEED PERMITS
// ============================================================
console.log("📜 Seeding permits...");

const permitApps = allApps.filter(a => a.status === "permit_issued");
let permitCount = 0;

for (const app of permitApps) {
  const officer = pick(officers);
  const [appDetail] = await conn.execute("SELECT * FROM applications WHERE id = ?", [app.id]);
  const detail = appDetail[0];
  if (!detail) continue;

  const permitNum = `PER-${appYear}-${padNum(permitCount + 1, 5)}`;
  const issuedDate = new Date(Date.now() - randInt(1, 90) * 86400000);
  const durationYears = Math.min(detail.permitDuration || 5, 10);
  const expiryDate = new Date(issuedDate.getTime() + durationYears * 365 * 86400000);
  // Ensure expiry date is within MySQL TIMESTAMP range (before 2038)
  if (expiryDate.getFullYear() > 2037) expiryDate.setFullYear(2037);

  try {
    await conn.execute(
      `INSERT INTO permits (applicationId, permitNumber, serviceType, holderName, holderId, issuedDate, expiryDate, status, issuedBy, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'active', ?, NOW(), NOW())
       ON DUPLICATE KEY UPDATE status=VALUES(status)`,
      [
        app.id, permitNum, detail.serviceType,
        detail.applicantName || "ไม่ระบุ", detail.applicantId,
        issuedDate, expiryDate, officer.id
      ]
    );
    permitCount++;
  } catch (e) {
    console.log(`  ⚠ Permit ${permitNum} skipped: ${e.message}`);
  }
}

console.log(`  ✅ ${permitCount} permits seeded\n`);

// ============================================================
// 6. SEED NOTIFICATIONS
// ============================================================
console.log("🔔 Seeding notifications...");

const notifTypes = ["status_change", "payment_due", "permit_expiry", "system", "document_request"];
let notifCount = 0;

for (const citizen of citizens) {
  const numNotifs = randInt(2, 6);
  for (let i = 0; i < numNotifs; i++) {
    const type = pick(notifTypes);
    const isRead = Math.random() > 0.4;

    const notifData = {
      status_change: {
        titleTh: "สถานะคำขอเปลี่ยนแปลง",
        titleEn: "Application Status Changed",
        messageTh: "คำขอของท่านได้รับการพิจารณาแล้ว กรุณาตรวจสอบสถานะ",
        messageEn: "Your application has been reviewed. Please check the status.",
      },
      payment_due: {
        titleTh: "แจ้งเตือนชำระเงิน",
        titleEn: "Payment Reminder",
        messageTh: "กรุณาชำระค่าธรรมเนียมภายในกำหนด",
        messageEn: "Please complete your payment before the deadline.",
      },
      permit_expiry: {
        titleTh: "ใบอนุญาตใกล้หมดอายุ",
        titleEn: "Permit Expiring Soon",
        messageTh: "ใบอนุญาตของท่านจะหมดอายุภายใน 30 วัน กรุณาดำเนินการต่ออายุ",
        messageEn: "Your permit will expire within 30 days. Please renew.",
      },
      system: {
        titleTh: "ประกาศจากระบบ",
        titleEn: "System Announcement",
        messageTh: "ระบบจะปิดปรับปรุงชั่วคราวในวันเสาร์ที่ 22 ก.พ. 2568 เวลา 22:00-06:00 น.",
        messageEn: "System maintenance scheduled for Saturday, Feb 22, 2025, 22:00-06:00.",
      },
      document_request: {
        titleTh: "ขอเอกสารเพิ่มเติม",
        titleEn: "Additional Documents Required",
        messageTh: "กรุณาส่งเอกสารเพิ่มเติมสำหรับคำขอของท่าน",
        messageEn: "Please submit additional documents for your application.",
      },
    };

    const d = notifData[type];

    try {
      await conn.execute(
        `INSERT INTO notifications (userId, type, titleTh, titleEn, messageTh, messageEn, isRead, createdAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, NOW() - INTERVAL ? DAY)`,
        [citizen.id, type, d.titleTh, d.titleEn, d.messageTh, d.messageEn, isRead, randInt(0, 60)]
      );
      notifCount++;
    } catch (e) { /* skip */ }
  }
}

console.log(`  ✅ ${notifCount} notifications seeded\n`);

// ============================================================
// 7. SEED AUDIT LOGS
// ============================================================
console.log("📝 Seeding audit logs...");

const auditActions = [
  { action: "login", resource: "auth", details: { method: "oauth" } },
  { action: "create", resource: "application", details: { serviceType: "section_4_1_regional" } },
  { action: "update_status", resource: "application", details: { from: "submitted", to: "under_review" } },
  { action: "upload_document", resource: "document", details: { fileType: "pdf" } },
  { action: "create_payment", resource: "payment", details: { amount: 25000 } },
  { action: "issue_permit", resource: "permit", details: {} },
  { action: "update_profile", resource: "user", details: { fields: ["phone", "email"] } },
  { action: "export_report", resource: "report", details: { type: "monthly" } },
];

let auditCount = 0;
for (let i = 0; i < 50; i++) {
  const user = pick(allUsers);
  const audit = pick(auditActions);
  try {
    await conn.execute(
      `INSERT INTO audit_logs (userId, userName, action, resource, resourceId, details, createdAt)
       VALUES (?, ?, ?, ?, ?, ?, NOW() - INTERVAL ? DAY)`,
      [user.id, user.name, audit.action, audit.resource, String(randInt(1, 100)), JSON.stringify(audit.details), randInt(0, 90)]
    );
    auditCount++;
  } catch (e) { /* skip */ }
}

console.log(`  ✅ ${auditCount} audit logs seeded\n`);

// ============================================================
// 8. SEED SYSTEM CONFIG
// ============================================================
console.log("⚙️ Seeding system config...");

const configs = [
  { key: "sla_days_review", value: "15", desc: "จำนวนวันสำหรับ SLA การพิจารณาคำขอ" },
  { key: "sla_days_approval", value: "30", desc: "จำนวนวันสำหรับ SLA การอนุมัติ" },
  { key: "max_file_size_mb", value: "10", desc: "ขนาดไฟล์สูงสุดที่อัปโหลดได้ (MB)" },
  { key: "maintenance_mode", value: "false", desc: "โหมดปิดปรับปรุงระบบ" },
  { key: "default_permit_duration", value: "5", desc: "ระยะเวลาใบอนุญาตเริ่มต้น (ปี)" },
  { key: "notification_email_enabled", value: "true", desc: "เปิด/ปิดการส่งอีเมลแจ้งเตือน" },
];

for (const c of configs) {
  try {
    await conn.execute(
      `INSERT INTO system_config (configKey, configValue, description, updatedAt)
       VALUES (?, ?, ?, NOW())
       ON DUPLICATE KEY UPDATE configValue=VALUES(configValue)`,
      [c.key, c.value, c.desc]
    );
  } catch (e) { /* skip */ }
}

console.log(`  ✅ ${configs.length} system configs seeded\n`);

// ============================================================
// SUMMARY
// ============================================================
const [userCount] = await conn.execute("SELECT COUNT(*) as c FROM users");
const [appCount] = await conn.execute("SELECT COUNT(*) as c FROM applications");
const [paymentCount] = await conn.execute("SELECT COUNT(*) as c FROM payments");
const [permitCountResult] = await conn.execute("SELECT COUNT(*) as c FROM permits");
const [notifCountResult] = await conn.execute("SELECT COUNT(*) as c FROM notifications");
const [auditCountResult] = await conn.execute("SELECT COUNT(*) as c FROM audit_logs");
const [wfCountResult] = await conn.execute("SELECT COUNT(*) as c FROM application_workflow");

console.log("==========================================");
console.log("🎉 Seed Data Complete!");
console.log("==========================================");
console.log(`  Users:          ${userCount[0].c}`);
console.log(`  Applications:   ${appCount[0].c}`);
console.log(`  Workflows:      ${wfCountResult[0].c}`);
console.log(`  Payments:       ${paymentCount[0].c}`);
console.log(`  Permits:        ${permitCountResult[0].c}`);
console.log(`  Notifications:  ${notifCountResult[0].c}`);
console.log(`  Audit Logs:     ${auditCountResult[0].c}`);
console.log("==========================================\n");

await conn.end();
process.exit(0);
