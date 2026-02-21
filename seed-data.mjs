// Forest Smart Service - Seed Data Script v4
// Aligned with PDF structure: HQ (5 types), Regional (3 types), FieldCenter, External
// Run: node seed-data.mjs
import mysql from "mysql2/promise";

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) { console.error("DATABASE_URL not set"); process.exit(1); }

const conn = await mysql.createConnection(DATABASE_URL);
console.log("🌿 Forest Smart Service - Seed Data Script v4");
console.log("==============================================\n");

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const padNum = (n, len) => String(n).padStart(len, "0");

const PROVINCES = [
  "กรุงเทพมหานคร","เชียงใหม่","เชียงราย","ลำปาง","แม่ฮ่องสอน","น่าน",
  "กาญจนบุรี","นครราชสีมา","ขอนแก่น","อุดรธานี","สุราษฎร์ธานี","นครศรีธรรมราช",
  "สงขลา","กระบี่","ตาก","เพชรบูรณ์","ชัยภูมิ","เลย","ระยอง","ตราด"
];
const DISTRICTS_MAP = {
  "กรุงเทพมหานคร":["บางเขน","จตุจักร","ลาดพร้าว","บางกะปิ","หลักสี่"],
  "เชียงใหม่":["เมืองเชียงใหม่","แม่แตง","ฝาง","เชียงดาว","ดอยสะเก็ด"],
  "เชียงราย":["เมืองเชียงราย","แม่สาย","เชียงแสน","แม่จัน","เวียงป่าเป้า"],
  "ลำปาง":["เมืองลำปาง","แจ้ห่ม","วังเหนือ","เถิน","งาว"],
  "แม่ฮ่องสอน":["เมืองแม่ฮ่องสอน","ปาย","แม่สะเรียง","ขุนยวม","แม่ลาน้อย"],
  "น่าน":["เมืองน่าน","ปัว","เชียงกลาง","ท่าวังผา","ทุ่งช้าง"],
  "กาญจนบุรี":["เมืองกาญจนบุรี","ไทรโยค","ศรีสวัสดิ์","ทองผาภูมิ","สังขละบุรี"],
  "นครราชสีมา":["เมืองนครราชสีมา","ปากช่อง","วังน้ำเขียว","ครบุรี","พิมาย"],
  "ขอนแก่น":["เมืองขอนแก่น","ชุมแพ","ภูเวียง","น้ำพอง","หนองเรือ"],
  "อุดรธานี":["เมืองอุดรธานี","หนองหาน","กุมภวาปี","บ้านดุง","น้ำโสม"],
  "สุราษฎร์ธานี":["เมืองสุราษฎร์ธานี","เกาะสมุย","พุนพิน","บ้านตาขุน","คีรีรัฐนิคม"],
  "นครศรีธรรมราช":["เมืองนครศรีธรรมราช","ทุ่งสง","ท่าศาลา","ลานสกา","พรหมคีรี"],
  "สงขลา":["เมืองสงขลา","หาดใหญ่","สะเดา","นาทวี","จะนะ"],
  "กระบี่":["เมืองกระบี่","อ่าวลึก","เหนือคลอง","คลองท่อม","เกาะลันตา"],
  "ตาก":["เมืองตาก","แม่สอด","ท่าสองยาง","อุ้มผาง","พบพระ"],
  "เพชรบูรณ์":["เมืองเพชรบูรณ์","หล่มสัก","หล่มเก่า","เขาค้อ","น้ำหนาว"],
  "ชัยภูมิ":["เมืองชัยภูมิ","ภูเขียว","คอนสาร","หนองบัวแดง","เทพสถิต"],
  "เลย":["เมืองเลย","ภูกระดึง","ด่านซ้าย","เชียงคาน","ภูเรือ"],
  "ระยอง":["เมืองระยอง","บ้านค่าย","แกลง","วังจันทร์","เขาชะเมา"],
  "ตราด":["เมืองตราด","คลองใหญ่","เขาสมิง","บ่อไร่","แหลมงอบ"],
};
const SUBDISTRICTS = ["ตำบลเมือง","ตำบลช้างเผือก","ตำบลศรีภูมิ","ตำบลหายยา","ตำบลพระสิงห์","ตำบลสุเทพ","ตำบลแม่เหียะ","ตำบลป่าตัน","ตำบลท่าศาลา","ตำบลบ้านกลาง","ตำบลห้วยทราย","ตำบลดอนแก้ว","ตำบลสันผีเสื้อ","ตำบลป่าแดด","ตำบลท่ากว้าง"];
const FOREST_AREAS = ["ป่าสงวนแห่งชาติป่าแม่แตง","ป่าสงวนแห่งชาติป่าเชียงดาว","ป่าสงวนแห่งชาติป่าแม่ท่าช้าง","ป่าสงวนแห่งชาติป่าลำน้ำน่านฝั่งขวา","ป่าสงวนแห่งชาติป่าศรีสัชนาลัย","ป่าสงวนแห่งชาติป่าทุ่งใหญ่นเรศวร","ป่าสงวนแห่งชาติป่าห้วยขาแข้ง","ป่าสงวนแห่งชาติป่าแก่งกระจาน","ป่าสงวนแห่งชาติป่าคลองลาน","ป่าสงวนแห่งชาติป่าภูกระดึง","ป่าสงวนแห่งชาติป่าเขาสก","ป่าสงวนแห่งชาติป่าแม่วงก์","ป่าสงวนแห่งชาติป่าน้ำหนาว","ป่าสงวนแห่งชาติป่าภูหลวง"];
const SERVICE_TYPES = ["section_4_1_bangkok","section_4_1_regional","section_13_1","section_16","section_17","section_18","section_20"];
const PURPOSES = ["ขออนุญาตเข้าทำประโยชน์ในเขตป่าเพื่อทำการเกษตรกรรม","ขออนุญาตใช้พื้นที่ป่าเพื่อก่อสร้างถนน","ขออนุญาตเข้าทำประโยชน์ในเขตป่าเพื่อสร้างอ่างเก็บน้ำ","ขออนุญาตใช้พื้นที่ป่าเพื่อวางท่อส่งน้ำ","ขออนุญาตทำการวิจัยทางวิทยาศาสตร์ในพื้นที่ป่า","ขออนุญาตเก็บหาของป่าเพื่อการค้า","ขออนุญาตทำไม้หวงห้ามเพื่อใช้สอยส่วนตัว","ขออนุญาตปลูกสร้างสวนป่าเพื่อการค้า","ขออนุญาตใช้พื้นที่ป่าเพื่อทำเหมืองแร่","ขออนุญาตใช้พื้นที่ป่าเพื่อสร้างสายส่งไฟฟ้า","ขออนุญาตเข้าทำประโยชน์ในเขตป่าเพื่อสร้างโรงเรียน","ขออนุญาตทำการศึกษาวิจัยความหลากหลายทางชีวภาพ","ขออนุญาตปลูกสร้างสวนป่าเศรษฐกิจ","ขออนุญาตเข้าทำประโยชน์ในเขตป่าเพื่อสร้างแหล่งท่องเที่ยวเชิงนิเวศ"];
const FIRST_NAMES = ["สมชาย","สมหญิง","วิชัย","สุภาพร","ประเสริฐ","นิภา","ธนากร","พิมพ์ใจ","อนุชา","ศิริพร","กิตติ","วรรณา","ชัยวัฒน์","สุวรรณี","ภาณุ","จันทร์เพ็ญ","เกรียงไกร","มาลี","ปรีชา","อรุณี","สุรชัย","พรทิพย์","วิทยา","รัตนา","สมศักดิ์","นงลักษณ์","อภิชาติ","กัลยา","ธีรศักดิ์","ปราณี"];
const LAST_NAMES = ["สุขสวัสดิ์","ทองดี","แก้วมณี","พงษ์พันธ์","ศรีสุข","วงศ์สกุล","จันทร์แก้ว","บุญมา","สิทธิชัย","เพชรรัตน์","ชัยวงศ์","ดวงแก้ว","ภูมิพัฒน์","ลิ้มสกุล","ธนะวัฒน์","ศรีวิลัย","พิทักษ์","รุ่งเรือง","สมบูรณ์","ประดิษฐ์"];
const COMPANY_NAMES = ["บริษัท ป่าไม้สยาม จำกัด","บริษัท กรีนฟอเรสท์ จำกัด","บริษัท ไทยทิมเบอร์ จำกัด","บริษัท เอเชียวู้ด จำกัด","บริษัท สยามพลังงาน จำกัด","มูลนิธิอนุรักษ์ป่าไม้ไทย","สมาคมป่าชุมชน","สหกรณ์การเกษตรป่าไม้","บริษัท ธรรมชาติพัฒนา จำกัด","บริษัท เขียวสะอาด จำกัด","มหาวิทยาลัยเชียงใหม่","มหาวิทยาลัยเกษตรศาสตร์","กรมทางหลวง","การไฟฟ้าส่วนภูมิภาค","องค์การบริหารส่วนจังหวัด"];
const DOC_TYPES = ["id_card","house_registration","location_map","utilization_plan","environmental_report","company_registration","power_of_attorney","land_title","tax_certificate","research_proposal","budget_plan","photos","other"];

const randName = () => `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`;
const randPhone = () => `0${randInt(6,9)}${padNum(randInt(0,99999999),8)}`;
const randCitizenId = () => `${randInt(1,5)}${padNum(randInt(0,9999999999),10)}${randInt(0,9)}${randInt(0,9)}`;

// ═══════════════════════════════════════════════════════════════
// Regional Office → Province Mapping (ตาม PDF)
// ═══════════════════════════════════════════════════════════════
const REG_PROVINCE_MAP = {
  "สจป.1": { name: "สจป.ที่ 1 (เชียงใหม่)", provinces: ["เชียงใหม่","ลำพูน","แม่ฮ่องสอน"], orgCode: "REG-01" },
  "สจป.3": { name: "สจป.ที่ 3 (ลำปาง)", provinces: ["ลำปาง","สุโขทัย","อุตรดิตถ์","แพร่","น่าน"], orgCode: "REG-03" },
  "สจป.4": { name: "สจป.ที่ 4 (ตาก)", provinces: ["ตาก","อุทัยธานี","กำแพงเพชร","พิษณุโลก","เพชรบูรณ์"], orgCode: "REG-04" },
  "สจป.7": { name: "สจป.ที่ 7 (ขอนแก่น)", provinces: ["ขอนแก่น","มหาสารคาม","กาฬสินธุ์","ร้อยเอ็ด"], orgCode: "REG-07" },
  "สจป.8": { name: "สจป.ที่ 8 (นครราชสีมา)", provinces: ["นครราชสีมา","สุรินทร์","บุรีรัมย์","ชัยภูมิ"], orgCode: "REG-08" },
  "สจป.6": { name: "สจป.ที่ 6 (อุดรธานี)", provinces: ["อุดรธานี","เลย","หนองบัวลำภู","หนองคาย"], orgCode: "REG-06" },
  "สจป.10": { name: "สจป.ที่ 10 (ราชบุรี)", provinces: ["ราชบุรี","กาญจนบุรี","นครปฐม","สุพรรณบุรี"], orgCode: "REG-10" },
  "สจป.11": { name: "สจป.ที่ 11 (สุราษฎร์ธานี)", provinces: ["สุราษฎร์ธานี","ชุมพร","ระนอง"], orgCode: "REG-11" },
  "สจป.12": { name: "สจป.ที่ 12 (นครศรีธรรมราช)", provinces: ["นครศรีธรรมราช","ตรัง","พัทลุง","กระบี่"], orgCode: "REG-12" },
  "สจป.13": { name: "สจป.ที่ 13 (สงขลา)", provinces: ["สงขลา","ยะลา","ปัตตานี","นราธิวาส"], orgCode: "REG-13" },
  "สจป.9": { name: "สจป.ที่ 9 (ชลบุรี)", provinces: ["ชลบุรี","ระยอง","จันทบุรี","ตราด"], orgCode: "REG-09" },
};

// HQ Division Mapping (ตาม PDF)
const HQ_DIV_MAP = {
  "DIV-ADMIN": { name: "ฝ่ายบริหารทั่วไป", regOffices: [] },
  "DIV-NORTH": { name: "ฝ่ายอนุญาตฯ ภาคเหนือ", regOffices: ["สจป.1","สจป.2","สจป.3","สจป.4"] },
  "DIV-CENTRAL": { name: "ฝ่ายอนุญาตฯ ภาคกลาง", regOffices: ["สจป.5","สจป.9","สจป.10"] },
  "DIV-NORTHEAST": { name: "ฝ่ายอนุญาตฯ ภาคตะวันออกเฉียงเหนือ", regOffices: ["สจป.6","สจป.7","สจป.8"] },
  "DIV-SOUTH": { name: "ฝ่ายอนุญาตฯ ภาคใต้", regOffices: ["สจป.11","สจป.12","สจป.13"] },
};

// ===== 1. SEED USERS =====
console.log("👤 Creating seed users...");
const seedUsers = [];

// --- 10 Citizens (External) ---
for (let i = 1; i <= 10; i++) {
  seedUsers.push({
    openId: `seed_citizen_${padNum(i,3)}`,
    name: randName(),
    email: `citizen${i}@forest-demo.th`,
    phone: randPhone(),
    citizenId: randCitizenId(),
    role: i <= 8 ? "EXT-CITIZEN" : "EXT-BUSINESS-REP",
    department: null,
    position: null,
    province: PROVINCES[i % PROVINCES.length],
    orgUnitCode: null,
    regionCode: null,
    division: null,
    regionalOffice: null,
    isCentralOfficer: false,
    isActive: true,
    preferredLanguage: "th"
  });
}

// --- HQ Officers (กรมป่าไม้ ส่วนกลาง) ---
// 1 System Admin
seedUsers.push({
  openId: "seed_admin_001",
  name: "ผู้ดูแลระบบ (Demo)",
  email: "admin@forest-demo.th",
  phone: randPhone(),
  citizenId: randCitizenId(),
  role: "RFD-SYS-ADMIN",
  department: "ศูนย์เทคโนโลยีสารสนเทศและการสื่อสาร",
  position: "ผู้ดูแลระบบ",
  province: "กรุงเทพมหานคร",
  orgUnitCode: "HQ-ICT",
  regionCode: null,
  division: "DIV-ADMIN",
  regionalOffice: null,
  isCentralOfficer: true,
  isActive: true,
  preferredLanguage: "th"
});

// 5 HQ Operational Officers (1 per type, ตาม PDF หน้า 6)
const hqOfficerTypes = [
  { role: "RFD-HQ-RECEIVER", position: "นักวิชาการป่าไม้ชำนาญการ", division: "DIV-NORTH" },
  { role: "RFD-HQ-FOREST-INSPECTOR", position: "นักวิชาการป่าไม้ชำนาญการพิเศษ", division: "DIV-NORTHEAST" },
  { role: "RFD-HQ-AGENDA-OFFICER", position: "นักวิชาการป่าไม้ชำนาญการ", division: "DIV-CENTRAL" },
  { role: "RFD-HQ-FINANCE", position: "นักวิชาการเงินและบัญชีชำนาญการ", division: "DIV-ADMIN" },
  { role: "RFD-HQ-PERMIT-ISSUER", position: "นักวิชาการป่าไม้ชำนาญการพิเศษ", division: "DIV-SOUTH" },
];
for (let i = 0; i < hqOfficerTypes.length; i++) {
  const t = hqOfficerTypes[i];
  seedUsers.push({
    openId: `seed_hq_officer_${padNum(i+1,3)}`,
    name: randName(),
    email: `hq-officer${i+1}@forest-demo.th`,
    phone: randPhone(),
    citizenId: randCitizenId(),
    role: t.role,
    department: "สำนักจัดการที่ดินป่าไม้",
    position: t.position,
    province: "กรุงเทพมหานคร",
    orgUnitCode: "HQ-PERMIT",
    regionCode: null,
    division: t.division,
    regionalOffice: null,
    isCentralOfficer: true,
    isActive: true,
    preferredLanguage: "th"
  });
}

// 2 HQ Approvers/Committee
for (let i = 1; i <= 2; i++) {
  seedUsers.push({
    openId: `seed_hq_approver_${padNum(i,3)}`,
    name: randName(),
    email: `hq-approver${i}@forest-demo.th`,
    phone: randPhone(),
    citizenId: randCitizenId(),
    role: "RFD-HQ-PERMIT-APPROVER",
    department: "สำนักจัดการที่ดินป่าไม้",
    position: pick(["ผู้อำนวยการส่วนอนุญาตใช้ประโยชน์พื้นที่ป่าไม้", "หัวหน้ากลุ่มงานพิจารณาคำขอ"]),
    province: "กรุงเทพมหานคร",
    orgUnitCode: "HQ-PERMIT",
    regionCode: null,
    division: ["DIV-NORTH", "DIV-SOUTH"][i-1],
    regionalOffice: null,
    isCentralOfficer: true,
    isActive: true,
    preferredLanguage: "th"
  });
}

// --- Regional Officers (สจป.) ---
// 4 Regional Directors (ผอ.สจป.)
const regDirectorOffices = ["สจป.1", "สจป.7", "สจป.11", "สจป.13"];
for (let i = 0; i < regDirectorOffices.length; i++) {
  const regId = regDirectorOffices[i];
  const reg = REG_PROVINCE_MAP[regId];
  seedUsers.push({
    openId: `seed_reg_director_${padNum(i+1,3)}`,
    name: randName(),
    email: `reg-director${i+1}@forest-demo.th`,
    phone: randPhone(),
    citizenId: randCitizenId(),
    role: "RFD-REG-DIRECTOR",
    department: `สำนักจัดการทรัพยากรป่าไม้`,
    position: "ผู้อำนวยการสำนักจัดการทรัพยากรป่าไม้",
    province: reg.provinces[0],
    orgUnitCode: reg.orgCode,
    regionCode: reg.orgCode,
    division: null,
    regionalOffice: regId,
    isCentralOfficer: false,
    isActive: true,
    preferredLanguage: "th"
  });
}

// 6 Regional Officers (3 types × 2 regions: สจป.1 and สจป.7)
const regOfficerRegions = ["สจป.1", "สจป.7"];
const regOfficerTypes = [
  { role: "RFD-REG-RECEIVER", position: "นักวิชาการป่าไม้ชำนาญการ" },
  { role: "RFD-REG-FOREST-INSPECTOR", position: "เจ้าพนักงานป่าไม้ชำนาญงาน" },
  { role: "RFD-REG-PERMIT-ISSUER", position: "นักวิชาการป่าไม้ชำนาญการพิเศษ" },
];
let regOfficerIdx = 1;
for (const regId of regOfficerRegions) {
  const reg = REG_PROVINCE_MAP[regId];
  for (const t of regOfficerTypes) {
    seedUsers.push({
      openId: `seed_reg_officer_${padNum(regOfficerIdx,3)}`,
      name: randName(),
      email: `reg-officer${regOfficerIdx}@forest-demo.th`,
      phone: randPhone(),
      citizenId: randCitizenId(),
      role: t.role,
      department: `สำนักจัดการทรัพยากรป่าไม้`,
      position: t.position,
      province: reg.provinces[0],
      orgUnitCode: reg.orgCode,
      regionCode: reg.orgCode,
      division: null,
      regionalOffice: regId,
      isCentralOfficer: false,
      isActive: true,
      preferredLanguage: "th"
    });
    regOfficerIdx++;
  }
}

// --- FieldCenter Officers (ศูนย์ป่าไม้) ---
const fcProvinces = ["เชียงใหม่", "ขอนแก่น", "สุราษฎร์ธานี", "สงขลา"];
const fcRegOffices = ["สจป.1", "สจป.7", "สจป.11", "สจป.13"];
for (let i = 0; i < fcProvinces.length; i++) {
  // 1 Head per center
  seedUsers.push({
    openId: `seed_fc_head_${padNum(i+1,3)}`,
    name: randName(),
    email: `fc-head${i+1}@forest-demo.th`,
    phone: randPhone(),
    citizenId: randCitizenId(),
    role: "RFD-FC-HEAD",
    department: `ศูนย์ป่าไม้${fcProvinces[i]}`,
    position: "หัวหน้าศูนย์ป่าไม้",
    province: fcProvinces[i],
    orgUnitCode: null,
    regionCode: REG_PROVINCE_MAP[fcRegOffices[i]]?.orgCode || null,
    division: null,
    regionalOffice: fcRegOffices[i],
    isCentralOfficer: false,
    isActive: true,
    preferredLanguage: "th"
  });
  // 1 Officer per center
  seedUsers.push({
    openId: `seed_fc_officer_${padNum(i+1,3)}`,
    name: randName(),
    email: `fc-officer${i+1}@forest-demo.th`,
    phone: randPhone(),
    citizenId: randCitizenId(),
    role: "RFD-FC-OFFICER",
    department: `ศูนย์ป่าไม้${fcProvinces[i]}`,
    position: "เจ้าหน้าที่ศูนย์ป่าไม้",
    province: fcProvinces[i],
    orgUnitCode: null,
    regionCode: REG_PROVINCE_MAP[fcRegOffices[i]]?.orgCode || null,
    division: null,
    regionalOffice: fcRegOffices[i],
    isCentralOfficer: false,
    isActive: true,
    preferredLanguage: "th"
  });
}

// Insert all seed users
for (const u of seedUsers) {
  try {
    await conn.execute(
      `INSERT INTO users (openId,name,email,phone,citizenId,role,department,position,province,orgUnitCode,regionCode,division,regionalOffice,isCentralOfficer,isActive,preferredLanguage,createdAt,updatedAt,lastSignedIn) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,DATE_SUB(NOW(),INTERVAL ? DAY),DATE_SUB(NOW(),INTERVAL ? DAY),DATE_SUB(NOW(),INTERVAL ? DAY))`,
      [u.openId,u.name,u.email,u.phone,u.citizenId,u.role,u.department,u.position,u.province,u.orgUnitCode,u.regionCode,u.division,u.regionalOffice,u.isCentralOfficer?1:0,u.isActive?1:0,u.preferredLanguage,randInt(30,365),randInt(0,14),randInt(0,7)]
    );
    console.log(`  ✅ ${u.role}: ${u.name} [${u.province||'ส่วนกลาง'}]${u.division?` (${u.division})`:''}${u.regionalOffice?` (${u.regionalOffice})`:''}`);
  } catch(e) { console.log(`  ⚠ ${u.openId}: ${e.message.slice(0,80)}`); }
}

const [allUsers] = await conn.execute("SELECT id,openId,role,name,province,isCentralOfficer,orgUnitCode,regionCode,division,regionalOffice FROM users WHERE openId LIKE 'seed_%' ORDER BY id");
const citizens = allUsers.filter(u => u.role === "EXT-CITIZEN" || u.role === "EXT-BUSINESS-REP" || u.role === "citizen");
const hqOfficers = allUsers.filter(u => u.role?.startsWith("RFD-HQ-"));
const regOfficers = allUsers.filter(u => u.role?.startsWith("RFD-REG-"));
const fcOfficers = allUsers.filter(u => u.role?.startsWith("RFD-FC-"));
const directors = allUsers.filter(u => u.role === "RFD-REG-DIRECTOR");
const approvers = allUsers.filter(u => u.role === "RFD-HQ-PERMIT-APPROVER");
const allOfficerLike = [...hqOfficers, ...regOfficers, ...fcOfficers, ...directors, ...approvers];
console.log(`\n  Total: ${allUsers.length} users (${citizens.length} citizens, ${hqOfficers.length} HQ, ${regOfficers.length} Regional, ${fcOfficers.length} FieldCenter, ${directors.length} directors, ${approvers.length} approvers)\n`);

// ===== 2. SEED ORG UNITS =====
console.log("🏢 Creating org units...");
const orgUnitData = [
  { code:"HQ", unitType:"HQ", name:"กรมป่าไม้ (ส่วนกลาง)", coverage:"ทั่วประเทศ", parentCode:null },
  { code:"HQ-PERMIT", unitType:"HQ", name:"สำนักจัดการที่ดินป่าไม้", coverage:"นโยบายอนุญาตทั่วประเทศ", parentCode:"HQ" },
  { code:"HQ-ICT", unitType:"HQ", name:"ศูนย์เทคโนโลยีสารสนเทศและการสื่อสาร", coverage:"ระบบสารสนเทศ", parentCode:"HQ" },
  { code:"HQ-LEGAL", unitType:"HQ", name:"กลุ่มนิติการ", coverage:"กฎหมายและระเบียบ", parentCode:"HQ" },
  { code:"HQ-FINANCE", unitType:"HQ", name:"กลุ่มการเงินและบัญชี", coverage:"การเงินและบัญชี", parentCode:"HQ" },
  { code:"REG-01", unitType:"Regional", name:"สำนักจัดการทรัพยากรป่าไม้ที่ 1 (เชียงใหม่)", coverage:"เชียงใหม่,ลำพูน,แม่ฮ่องสอน", parentCode:"HQ" },
  { code:"REG-03", unitType:"Regional", name:"สำนักจัดการทรัพยากรป่าไม้ที่ 3 (ลำปาง)", coverage:"ลำปาง,สุโขทัย,อุตรดิตถ์,แพร่,น่าน", parentCode:"HQ" },
  { code:"REG-04", unitType:"Regional", name:"สำนักจัดการทรัพยากรป่าไม้ที่ 4 (ตาก)", coverage:"ตาก,อุทัยธานี,กำแพงเพชร,พิษณุโลก,เพชรบูรณ์", parentCode:"HQ" },
  { code:"REG-06", unitType:"Regional", name:"สำนักจัดการทรัพยากรป่าไม้ที่ 6 (อุดรธานี)", coverage:"อุดรธานี,เลย,หนองบัวลำภู,หนองคาย", parentCode:"HQ" },
  { code:"REG-07", unitType:"Regional", name:"สำนักจัดการทรัพยากรป่าไม้ที่ 7 (ขอนแก่น)", coverage:"ขอนแก่น,มหาสารคาม,กาฬสินธุ์,ร้อยเอ็ด", parentCode:"HQ" },
  { code:"REG-08", unitType:"Regional", name:"สำนักจัดการทรัพยากรป่าไม้ที่ 8 (นครราชสีมา)", coverage:"นครราชสีมา,สุรินทร์,บุรีรัมย์,ชัยภูมิ", parentCode:"HQ" },
  { code:"REG-09", unitType:"Regional", name:"สำนักจัดการทรัพยากรป่าไม้ที่ 9 (ชลบุรี)", coverage:"ชลบุรี,ระยอง,จันทบุรี,ตราด", parentCode:"HQ" },
  { code:"REG-10", unitType:"Regional", name:"สำนักจัดการทรัพยากรป่าไม้ที่ 10 (ราชบุรี)", coverage:"ราชบุรี,กาญจนบุรี,นครปฐม,สุพรรณบุรี", parentCode:"HQ" },
  { code:"REG-11", unitType:"Regional", name:"สำนักจัดการทรัพยากรป่าไม้ที่ 11 (สุราษฎร์ธานี)", coverage:"สุราษฎร์ธานี,ชุมพร,ระนอง", parentCode:"HQ" },
  { code:"REG-12", unitType:"Regional", name:"สำนักจัดการทรัพยากรป่าไม้ที่ 12 (นครศรีธรรมราช)", coverage:"นครศรีธรรมราช,ตรัง,พัทลุง,กระบี่", parentCode:"HQ" },
  { code:"REG-13", unitType:"Regional", name:"สำนักจัดการทรัพยากรป่าไม้ที่ 13 (สงขลา)", coverage:"สงขลา,ยะลา,ปัตตานี,นราธิวาส", parentCode:"HQ" },
  // FieldCenter (ศูนย์ป่าไม้)
  { code:"FC-CM", unitType:"FieldCenter", name:"ศูนย์ป่าไม้เชียงใหม่", coverage:"เชียงใหม่", parentCode:"REG-01" },
  { code:"FC-KK", unitType:"FieldCenter", name:"ศูนย์ป่าไม้ขอนแก่น", coverage:"ขอนแก่น", parentCode:"REG-07" },
  { code:"FC-SNI", unitType:"FieldCenter", name:"ศูนย์ป่าไม้สุราษฎร์ธานี", coverage:"สุราษฎร์ธานี", parentCode:"REG-11" },
  { code:"FC-SK", unitType:"FieldCenter", name:"ศูนย์ป่าไม้สงขลา", coverage:"สงขลา", parentCode:"REG-13" },
];
for (const ou of orgUnitData) {
  try {
    await conn.execute(`INSERT INTO org_units (code,unitType,name,coverage,parentCode,createdAt) VALUES (?,?,?,?,?,NOW()) ON DUPLICATE KEY UPDATE name=VALUES(name),coverage=VALUES(coverage)`, [ou.code,ou.unitType,ou.name,ou.coverage,ou.parentCode]);
  } catch(e) { console.log(`  ⚠ ${ou.code}: ${e.message.slice(0,60)}`); }
}
console.log(`  ✅ ${orgUnitData.length} org units\n`);

// ===== 3. SEED APPLICATIONS =====
console.log("📝 Creating applications...");
let appSeq = 1;
const appIds = [];
const appMap = {};

for (let i = 0; i < 40; i++) {
  const citizen = pick(citizens);
  const serviceType = SERVICE_TYPES[i%SERVICE_TYPES.length];
  const isJuristic = i%5===0;
  const province = pick(PROVINCES);
  const districts = DISTRICTS_MAP[province]||["เมือง"];
  const district = pick(districts);
  const subdistrict = pick(SUBDISTRICTS);
  const forestArea = pick(FOREST_AREAS);
  const areaRai = randInt(1,500);
  const status = pick(["draft","pending_documents","submitted","under_review","additional_docs_required","officer_approved","governor_review","governor_approved","committee_review","committee_approved","payment_pending","payment_completed","permit_issued","rejected","cancelled"]);
  const appNum = `RFD-${new Date().getFullYear()}-${padNum(appSeq++,5)}`;
  const purpose = pick(PURPOSES);

  // Find matching officer from regional or HQ
  const matchingOfficer = pick(allOfficerLike.length > 0 ? allOfficerLike : [{ id: 1, name: "Demo Officer" }]);

  try {
    const formData = JSON.stringify({
      fullName: citizen.name,
      citizenId: randCitizenId(),
      address: `${randInt(1,999)} หมู่ ${randInt(1,15)} ${subdistrict} ${district} ${province}`,
      phone: randPhone(),
      province, district, subdistrict,
      forestArea, areaRai, areaNgan: randInt(0,3), areaSqWa: randInt(0,99),
      purpose,
      ...(isJuristic ? { companyName: pick(COMPANY_NAMES), registrationNumber: `0${randInt(100000000000,999999999999)}` } : {}),
      coordinates: { lat: 13.5+Math.random()*6, lng: 99+Math.random()*5 },
    });

    const [result] = await conn.execute(
      `INSERT INTO applications (applicationNumber,applicantId,serviceType,status,formData,applicantName,applicantType,companyName,province,district,subdistrict,forestArea,areaRai,purpose,assignedOfficerId,slaDeadline,createdAt,updatedAt,submittedAt) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,DATE_ADD(NOW(),INTERVAL ? DAY),DATE_SUB(NOW(),INTERVAL ? DAY),NOW(),${status!=="draft"?`DATE_SUB(NOW(),INTERVAL ${randInt(1,60)} DAY)`:"NULL"})`,
      [appNum,citizen.id,serviceType,status,formData,citizen.name,isJuristic?"juristic":"individual",isJuristic?pick(COMPANY_NAMES):null,province,district,subdistrict,forestArea,areaRai,purpose,matchingOfficer.id,randInt(30,120),randInt(1,180)]
    );
    const appId = result.insertId;
    appIds.push(appId);
    appMap[appId] = { serviceType, status, province, matchingOfficer, citizen };
  } catch(e) { console.log(`  ⚠ App ${appNum}: ${e.message.slice(0,80)}`); }
}
console.log(`  ✅ ${appIds.length} applications\n`);

// ===== 4. SEED DOCUMENTS =====
console.log("📎 Creating documents...");
let docCount = 0;
const docIdsByApp = {};
for (const appId of appIds) {
  const app = appMap[appId];
  if(app.status==="draft") continue;
  const numDocs = randInt(2,6);
  docIdsByApp[appId] = [];
  for (let d = 0; d < numDocs; d++) {
    const docType = DOC_TYPES[d%DOC_TYPES.length];
    const status = ["submitted","under_review","officer_approved","governor_review","governor_approved","committee_review","committee_approved","payment_pending","payment_completed","permit_issued"].includes(app.status) ? pick(["approved","approved","approved","pending","rejected"]) : "pending";
    try {
      const [r] = await conn.execute(
        `INSERT INTO documents (applicationId,documentType,fileName,fileUrl,fileSize,mimeType,status,uploadedBy,createdAt,updatedAt) VALUES (?,?,?,?,?,?,?,?,DATE_SUB(NOW(),INTERVAL ? DAY),NOW())`,
        [appId,docType,`${docType}_${appId}_${d}.pdf`,`https://storage.example.com/docs/${docType}_${appId}_${d}.pdf`,randInt(100000,5000000),"application/pdf",status,app.citizen.id,randInt(5,120)]
      );
      docIdsByApp[appId].push(r.insertId);
      docCount++;
    } catch(e) {}
  }
}
console.log(`  ✅ ${docCount} documents\n`);

// ===== 5. SEED WORKFLOWS =====
console.log("🔄 Creating workflow steps...");
let wfCount = 0;
const WORKFLOW_STEPS = [
  { step:1, name:"ร่างคำขอ", nameEn:"Draft Application" },
  { step:2, name:"ยื่นคำขอ", nameEn:"Submit Application" },
  { step:3, name:"ตรวจสอบเอกสาร", nameEn:"Document Review" },
  { step:4, name:"เจ้าหน้าที่อนุมัติ", nameEn:"Officer Approval" },
  { step:5, name:"ส่งผู้ว่าราชการจังหวัด", nameEn:"Send to Governor" },
  { step:6, name:"ผู้ว่าฯ อนุมัติ", nameEn:"Governor Approval" },
  { step:7, name:"ส่งคณะกรรมการ", nameEn:"Send to Committee" },
  { step:8, name:"คณะกรรมการอนุมัติ", nameEn:"Committee Approval" },
  { step:9, name:"รอชำระเงิน", nameEn:"Pending Payment" },
  { step:10, name:"ชำระเงินแล้ว", nameEn:"Payment Completed" },
  { step:11, name:"ออกใบอนุญาต", nameEn:"Permit Issued" },
];
const STATUS_TO_STEP = {
  "draft":1,"pending_documents":1,"submitted":2,"under_review":3,"additional_docs_required":3,
  "officer_approved":4,"governor_review":5,"governor_approved":6,"committee_review":7,
  "committee_approved":8,"payment_pending":9,"payment_completed":10,"permit_issued":11,"rejected":3,"cancelled":1
};
for (const appId of appIds) {
  const app = appMap[appId];
  const currentStep = STATUS_TO_STEP[app.status]||1;
  for (let s = 1; s <= 11; s++) {
    const isCompleted = s < currentStep;
    const isCurrent = s === currentStep;
    const officer = pick(allOfficerLike);
    try {
      await conn.execute(
        `INSERT INTO workflow_steps (applicationId,stepNumber,stepName,stepNameEn,status,assignedTo,assignedToName,completedAt,remarks,createdAt,updatedAt) VALUES (?,?,?,?,?,?,?,${isCompleted?`DATE_SUB(NOW(),INTERVAL ${randInt(1,90)} DAY)`:"NULL"},?,DATE_SUB(NOW(),INTERVAL ? DAY),NOW())`,
        [appId,s,WORKFLOW_STEPS[s-1].name,WORKFLOW_STEPS[s-1].nameEn,isCompleted?"completed":(isCurrent?"in_progress":"pending"),isCompleted||isCurrent?officer.id:null,isCompleted||isCurrent?officer.name:null,isCompleted?pick(["ดำเนินการเรียบร้อย","ตรวจสอบแล้ว","อนุมัติ","ผ่านเกณฑ์",null]):null,randInt(5,180)]
      );
      wfCount++;
    } catch(e) {}
  }
}
console.log(`  ✅ ${wfCount} workflow steps\n`);

// ===== 6-10. SEED PAYMENTS, PERMITS, NOTIFICATIONS, AUDIT LOGS, PREFERENCES =====
console.log("💰 Creating payments...");
let payCount = 0;
for (const appId of appIds) {
  const app = appMap[appId];
  if(!["payment_pending","payment_completed","permit_issued"].includes(app.status)) continue;
  const isPaid = ["payment_completed","permit_issued"].includes(app.status);
  try {
    await conn.execute(
      `INSERT INTO payments (applicationId,amount,paymentMethod,status,transactionRef,paidAt,createdAt,updatedAt) VALUES (?,?,?,?,?,${isPaid?`DATE_SUB(NOW(),INTERVAL ${randInt(1,30)} DAY)`:"NULL"},DATE_SUB(NOW(),INTERVAL ? DAY),NOW())`,
      [appId,randInt(500,50000)*100,isPaid?pick(["bank_transfer","qr_payment","counter"]):"pending",isPaid?"completed":"pending",isPaid?`TXN${padNum(randInt(1,999999),6)}`:null,randInt(5,60)]
    );
    payCount++;
  } catch(e) {}
}
console.log(`  ✅ ${payCount} payments\n`);

console.log("📜 Creating permits...");
let permitCount = 0;
for (const appId of appIds) {
  const app = appMap[appId];
  if(app.status!=="permit_issued") continue;
  try {
    await conn.execute(
      `INSERT INTO permits (applicationId,permitNumber,issuedDate,expiryDate,issuedBy,issuedByName,status,createdAt,updatedAt) VALUES (?,?,DATE_SUB(NOW(),INTERVAL ? DAY),DATE_ADD(NOW(),INTERVAL ? YEAR),?,?,?,DATE_SUB(NOW(),INTERVAL ? DAY),NOW())`,
      [appId,`PERMIT-${new Date().getFullYear()}-${padNum(randInt(1,9999),5)}`,randInt(1,30),randInt(1,5),pick(allOfficerLike).id,pick(allOfficerLike).name,"active",randInt(1,30)]
    );
    permitCount++;
  } catch(e) {}
}
console.log(`  ✅ ${permitCount} permits\n`);

console.log("🔔 Creating notifications...");
let notifCount = 0;
const notifTypes = ["status_update","document_request","payment_reminder","approval_needed","permit_ready","sla_warning"];
for (const appId of appIds) {
  const app = appMap[appId];
  const numNotifs = randInt(1,3);
  for (let n = 0; n < numNotifs; n++) {
    const target = Math.random()>0.5 ? app.citizen : pick(allOfficerLike);
    try {
      await conn.execute(
        `INSERT INTO notifications (userId,titleTh,titleEn,messageTh,messageEn,type,isRead,relatedId,relatedType,createdAt) VALUES (?,?,?,?,?,?,?,?,?,DATE_SUB(NOW(),INTERVAL ? DAY))`,
        [target.id,`แจ้งเตือน: ${pick(notifTypes)}`,`Notification: ${pick(notifTypes)}`,`คำขอหมายเลข ${appId} มีการอัปเดตสถานะ`,`Application ${appId} status updated`,pick(notifTypes),Math.random()>0.3?1:0,appId,"application",randInt(0,60)]
      );
      notifCount++;
    } catch(e) {}
  }
}
console.log(`  ✅ ${notifCount} notifications\n`);

console.log("📋 Creating audit logs...");
let auditCount = 0;
const auditActions = ["create","update","approve","reject","assign","review","upload","verify","sign","reverify"];
for (const appId of appIds) {
  const numLogs = randInt(2,5);
  for (let l = 0; l < numLogs; l++) {
    const actor = pick(allOfficerLike);
    try {
      await conn.execute(
        `INSERT INTO audit_logs (userId,userName,userRole,action,resourceType,resourceId,details,ipAddress,createdAt) VALUES (?,?,?,?,?,?,?,?,DATE_SUB(NOW(),INTERVAL ? DAY))`,
        [actor.id,actor.name,actor.role||"officer",pick(auditActions),"application",String(appId),JSON.stringify({status:"updated",note:"Seed data"}),`192.168.${randInt(1,254)}.${randInt(1,254)}`,randInt(0,180)]
      );
      auditCount++;
    } catch(e) {}
  }
}
console.log(`  ✅ ${auditCount} audit logs\n`);

console.log("⚙️ Creating user preferences...");
let prefCount = 0;
for (const u of allUsers) {
  try {
    await conn.execute(
      `INSERT INTO user_preferences (userId,notifyEmail,notifySms,notifyPush,language,theme,createdAt,updatedAt) VALUES (?,?,?,?,?,?,NOW(),NOW())`,
      [u.id,Math.random()>0.2?1:0,Math.random()>0.7?1:0,Math.random()>0.3?1:0,"th",pick(["light","dark","system"])]
    );
    prefCount++;
  } catch(e) {}
}
console.log(`  ✅ ${prefCount} user preferences\n`);

// ===== 11-14. INSPECTIONS, MESSAGES, FEEDBACK, TEMPLATES =====
console.log("🔍 Creating inspections...");
let inspCount = 0;
const inspectors = [...hqOfficers.filter(u=>u.role==="RFD-HQ-FOREST-INSPECTOR"), ...regOfficers.filter(u=>u.role==="RFD-REG-FOREST-INSPECTOR"), ...fcOfficers];
for (const appId of appIds) {
  const app = appMap[appId];
  if(!["officer_approved","governor_review","governor_approved","committee_review","committee_approved","payment_pending","payment_completed","permit_issued"].includes(app.status)) continue;
  const inspector = inspectors.length > 0 ? pick(inspectors) : pick(allOfficerLike);
  try {
    await conn.execute(
      `INSERT INTO inspections (applicationId,inspectorId,inspectorName,inspectionDate,status,findings,recommendation,coordinates,photos,createdAt,updatedAt) VALUES (?,?,?,DATE_SUB(NOW(),INTERVAL ? DAY),?,?,?,?,?,DATE_SUB(NOW(),INTERVAL ? DAY),NOW())`,
      [appId,inspector.id,inspector.name,randInt(5,60),pick(["completed","completed","scheduled","in_progress"]),JSON.stringify({forestCondition:pick(["สภาพป่าสมบูรณ์","มีการบุกรุกบางส่วน","ป่าเสื่อมโทรม"]),soilType:pick(["ดินร่วน","ดินเหนียว","ดินทราย"]),waterSource:pick(["มีแหล่งน้ำใกล้เคียง","ไม่มีแหล่งน้ำ"])}),pick(["อนุญาต","อนุญาตแบบมีเงื่อนไข","ไม่อนุญาต"]),JSON.stringify({lat:13.5+Math.random()*6,lng:99+Math.random()*5}),JSON.stringify([]),randInt(5,90)]
    );
    inspCount++;
  } catch(e) {}
}
console.log(`  ✅ ${inspCount} inspections\n`);

console.log("💬 Creating messages...");
let msgCount = 0;
const msgContents = ["สอบถามเรื่องเอกสารเพิ่มเติม","ได้รับเอกสารแล้ว","กรุณาติดต่อสำนักงาน","ขอบคุณครับ","เอกสารครบถ้วนแล้ว","รอผลการพิจารณา","กรุณาส่งเอกสารเพิ่มเติม","ดำเนินการเรียบร้อยแล้ว"];
for (const appId of appIds) {
  const app = appMap[appId];
  const numMsgs = randInt(0,4);
  for (let m = 0; m < numMsgs; m++) {
    const sender = Math.random()>0.5 ? app.citizen : pick(allOfficerLike);
    try {
      await conn.execute(
        `INSERT INTO messages (applicationId,senderId,senderName,senderRole,content,isRead,createdAt) VALUES (?,?,?,?,?,?,DATE_SUB(NOW(),INTERVAL ? DAY))`,
        [appId,sender.id,sender.name,sender.role||"citizen",pick(msgContents),Math.random()>0.3?1:0,randInt(0,90)]
      );
      msgCount++;
    } catch(e) {}
  }
}
console.log(`  ✅ ${msgCount} messages\n`);

console.log("⭐ Creating feedback...");
let fbCount = 0;
for (const appId of appIds) {
  const app = appMap[appId];
  if(!["permit_issued","rejected"].includes(app.status)) continue;
  if(Math.random()>0.6) continue;
  try {
    await conn.execute(
      `INSERT INTO feedback (applicationId,userId,rating,comment,category,createdAt) VALUES (?,?,?,?,?,DATE_SUB(NOW(),INTERVAL ? DAY))`,
      [appId,app.citizen.id,randInt(1,5),pick(["บริการดีมาก","รวดเร็ว","ล่าช้ามาก","พอใจ","ต้องปรับปรุง","เจ้าหน้าที่สุภาพ","ระบบใช้งานง่าย",null]),pick(["service_quality","speed","staff","system","other"]),randInt(0,30)]
    );
    fbCount++;
  } catch(e) {}
}
console.log(`  ✅ ${fbCount} feedback entries\n`);

console.log("📄 Creating document templates...");
let tmplCount = 0;
const templates = [
  { name:"แบบคำขออนุญาตเข้าทำประโยชน์ในเขตป่า ม.4(1)", code:"FORM-4-1", serviceType:"section_4_1_bangkok", version:"2.0" },
  { name:"แบบคำขออนุญาตเข้าทำประโยชน์ในเขตป่า ม.4(1) ส่วนภูมิภาค", code:"FORM-4-1-REG", serviceType:"section_4_1_regional", version:"2.0" },
  { name:"แบบคำขออนุญาตตามมาตรา 13(1)", code:"FORM-13-1", serviceType:"section_13_1", version:"1.5" },
  { name:"แบบคำขออนุญาตตามมาตรา 16", code:"FORM-16", serviceType:"section_16", version:"1.5" },
  { name:"แบบคำขออนุญาตตามมาตรา 17", code:"FORM-17", serviceType:"section_17", version:"1.0" },
  { name:"แบบคำขออนุญาตตามมาตรา 18", code:"FORM-18", serviceType:"section_18", version:"1.0" },
  { name:"แบบคำขออนุญาตตามมาตรา 20", code:"FORM-20", serviceType:"section_20", version:"1.0" },
];
for (const t of templates) {
  try {
    await conn.execute(`INSERT INTO document_templates (name,code,serviceType,version,isActive,fileUrl,createdAt,updatedAt) VALUES (?,?,?,?,1,?,NOW(),NOW())`, [t.name,t.code,t.serviceType,t.version,`https://storage.example.com/templates/${t.code}.pdf`]);
    tmplCount++;
  } catch(e) {}
}
console.log(`  ✅ ${tmplCount} templates\n`);

// ===== 15-17. CANNED RESPONSES, FAQ, AUTO-ASSIGN =====
console.log("💬 Creating canned responses...");
const cannedData = [
  { cat:"document_review", title:"เอกสารครบถ้วน", content:"เอกสารที่ส่งมาครบถ้วนและถูกต้อง ดำเนินการขั้นตอนต่อไป" },
  { cat:"document_review", title:"ขอเอกสารเพิ่มเติม", content:"กรุณาส่งเอกสารเพิ่มเติมดังนี้: [ระบุเอกสาร]" },
  { cat:"document_review", title:"เอกสารไม่ถูกต้อง", content:"เอกสารที่ส่งมาไม่ถูกต้อง กรุณาตรวจสอบและส่งใหม่" },
  { cat:"approval", title:"อนุมัติคำขอ", content:"คำขอได้รับการอนุมัติเรียบร้อยแล้ว" },
  { cat:"approval", title:"ปฏิเสธคำขอ", content:"คำขอไม่ผ่านการพิจารณา เนื่องจาก: [ระบุเหตุผล]" },
  { cat:"general", title:"ขอบคุณ", content:"ขอบคุณสำหรับการติดต่อ เราจะดำเนินการโดยเร็วที่สุด" },
  { cat:"payment", title:"แจ้งชำระเงิน", content:"กรุณาชำระค่าธรรมเนียมตามรายละเอียดที่แนบ" },
  { cat:"inspection", title:"นัดตรวจพื้นที่", content:"ขอนัดตรวจสอบพื้นที่ในวันที่ [ระบุวันที่] เวลา [ระบุเวลา]" },
];
for (const c of cannedData) {
  try { await conn.execute(`INSERT INTO canned_responses (category,title,content,isActive,usageCount,createdAt,updatedAt) VALUES (?,?,?,1,?,NOW(),NOW())`, [c.cat,c.title,c.content,randInt(0,50)]); } catch(e) {}
}
console.log(`  ✅ ${cannedData.length} canned responses\n`);

console.log("❓ Creating FAQ...");
const faqCats = [
  { name:"การยื่นคำขอ", slug:"application", order:1 },
  { name:"เอกสารที่ต้องใช้", slug:"documents", order:2 },
  { name:"ค่าธรรมเนียม", slug:"fees", order:3 },
  { name:"ระยะเวลาดำเนินการ", slug:"timeline", order:4 },
  { name:"การติดต่อ", slug:"contact", order:5 },
];
const faqCatIds = {};
for (const cat of faqCats) {
  try {
    const [r] = await conn.execute(`INSERT INTO faq_categories (name,slug,sortOrder,isActive,createdAt,updatedAt) VALUES (?,?,?,1,NOW(),NOW())`, [cat.name,cat.slug,cat.order]);
    faqCatIds[cat.slug] = r.insertId;
  } catch(e) {}
}
const faqData = [
  { cat:"application", q:"วิธีการยื่นคำขออนุญาตเข้าทำประโยชน์ในเขตป่า", a:"สามารถยื่นคำขอผ่านระบบออนไลน์ได้ โดยลงทะเบียนและกรอกข้อมูลตามแบบฟอร์ม" },
  { cat:"application", q:"ใครสามารถยื่นคำขอได้บ้าง", a:"บุคคลธรรมดาหรือนิติบุคคลที่มีความจำเป็นต้องใช้พื้นที่ป่าสงวนแห่งชาติ" },
  { cat:"documents", q:"เอกสารที่ต้องใช้ในการยื่นคำขอ", a:"1. สำเนาบัตรประชาชน 2. สำเนาทะเบียนบ้าน 3. แผนที่แสดงที่ตั้ง 4. แผนการใช้ประโยชน์" },
  { cat:"fees", q:"ค่าธรรมเนียมในการขออนุญาต", a:"ค่าธรรมเนียมขึ้นอยู่กับประเภทการขออนุญาตและขนาดพื้นที่" },
  { cat:"timeline", q:"ระยะเวลาในการพิจารณาคำขอ", a:"ตาม พ.ร.บ.อำนวยความสะดวก กำหนด 90 วันทำการ นับจากวันที่เอกสารครบถ้วน" },
  { cat:"contact", q:"ช่องทางการติดต่อสอบถาม", a:"สำนักจัดการที่ดินป่าไม้ กรมป่าไม้ โทร 02-561-4292-3 ต่อ 5551" },
];
for (const f of faqData) {
  try { await conn.execute(`INSERT INTO faq_entries (categoryId,question,answer,sortOrder,isActive,viewCount,createdAt,updatedAt) VALUES (?,?,?,?,1,?,NOW(),NOW())`, [faqCatIds[f.cat]||1,f.q,f.a,randInt(1,10),randInt(0,500)]); } catch(e) {}
}
console.log(`  ✅ ${faqCats.length} FAQ categories, ${faqData.length} FAQ entries\n`);

console.log("🔀 Creating auto-assign rules...");
let assignCount = 0;
// Auto-assign based on province → regional office mapping
for (const [regId, regInfo] of Object.entries(REG_PROVINCE_MAP)) {
  for (const prov of regInfo.provinces) {
    try {
      await conn.execute(`INSERT INTO auto_assign_rules (province,serviceType,assignToRole,assignToOrgUnit,priority,isActive,createdAt,updatedAt) VALUES (?,?,?,?,?,1,NOW(),NOW())`, [prov,null,"RFD-REG-RECEIVER",regInfo.orgCode,1]);
      assignCount++;
    } catch(e) {}
  }
}
console.log(`  ✅ ${assignCount} auto-assign rules\n`);

// ===== 18. SEED PERMISSIONS & ROLE PERMISSIONS =====
console.log("🔐 Creating permissions...");
const permData = [
  { code:"app.create", resource:"application", action:"create", desc:"สร้างคำขอใหม่", sens:"Normal", audit:"Standard" },
  { code:"app.view.own", resource:"application", action:"view", desc:"ดูคำขอของตนเอง", sens:"Normal", audit:"Standard" },
  { code:"app.view.all", resource:"application", action:"view_all", desc:"ดูคำขอทั้งหมด", sens:"High", audit:"Full" },
  { code:"app.review", resource:"application", action:"review", desc:"พิจารณาคำขอ", sens:"High", audit:"Full" },
  { code:"app.approve", resource:"application", action:"approve", desc:"อนุมัติคำขอ", sens:"Critical", audit:"Full" },
  { code:"app.reject", resource:"application", action:"reject", desc:"ปฏิเสธคำขอ", sens:"Critical", audit:"Full" },
  { code:"app.assign", resource:"application", action:"assign", desc:"มอบหมายคำขอ", sens:"High", audit:"Full" },
  { code:"doc.upload", resource:"document", action:"upload", desc:"อัปโหลดเอกสาร", sens:"Normal", audit:"Standard" },
  { code:"doc.verify", resource:"document", action:"verify", desc:"ตรวจสอบเอกสาร", sens:"High", audit:"Full" },
  { code:"permit.issue", resource:"permit", action:"issue", desc:"ออกใบอนุญาต", sens:"Critical", audit:"Full" },
  { code:"permit.revoke", resource:"permit", action:"revoke", desc:"เพิกถอนใบอนุญาต", sens:"Critical", audit:"Full" },
  { code:"permit.sign", resource:"permit", action:"sign", desc:"ลงนามใบอนุญาต", sens:"Critical", audit:"Full" },
  { code:"user.manage", resource:"user", action:"manage", desc:"จัดการผู้ใช้งาน", sens:"Critical", audit:"Full" },
  { code:"report.view", resource:"report", action:"view", desc:"ดูรายงาน", sens:"Normal", audit:"Standard" },
  { code:"report.export", resource:"report", action:"export", desc:"ส่งออกรายงาน", sens:"High", audit:"Full" },
  { code:"system.config", resource:"system", action:"configure", desc:"ตั้งค่าระบบ", sens:"Critical", audit:"Full" },
  { code:"inspection.create", resource:"inspection", action:"create", desc:"สร้างการตรวจสอบพื้นที่", sens:"Normal", audit:"Standard" },
  { code:"inspection.complete", resource:"inspection", action:"complete", desc:"บันทึกผลตรวจสอบ", sens:"High", audit:"Full" },
  { code:"checklist.verify", resource:"checklist", action:"verify", desc:"ตรวจสอบรายการ checklist", sens:"High", audit:"Full" },
  { code:"finance.manage", resource:"finance", action:"manage", desc:"จัดการการเงินและค่าธรรมเนียม", sens:"Critical", audit:"Full" },
  { code:"agenda.manage", resource:"agenda", action:"manage", desc:"จัดวาระการประชุม", sens:"High", audit:"Full" },
  { code:"sla.monitor", resource:"sla", action:"monitor", desc:"ตรวจสอบ SLA", sens:"Normal", audit:"Standard" },
];
for (const p of permData) {
  try {
    await conn.execute(`INSERT INTO permissions (code,resource,action,description,sensitivity,auditLevel,createdAt) VALUES (?,?,?,?,?,?,NOW()) ON DUPLICATE KEY UPDATE description=VALUES(description)`, [p.code,p.resource,p.action,p.desc,p.sens,p.audit]);
  } catch(e) {}
}

// ═══════════════════════════════════════════════════════════════
// Role-Permission Mapping (aligned with PDF structure)
// ═══════════════════════════════════════════════════════════════
const rolePermMap = {
  // External
  "EXT-CITIZEN": ["app.create","app.view.own","doc.upload"],
  "EXT-BUSINESS-REP": ["app.create","app.view.own","doc.upload"],
  "citizen": ["app.create","app.view.own","doc.upload"],

  // HQ - System Admin (all permissions)
  "RFD-SYS-ADMIN": permData.map(p => p.code),
  "admin": permData.map(p => p.code),

  // HQ - เจ้าหน้าที่รับเรื่อง
  "RFD-HQ-RECEIVER": ["app.view.all","app.review","app.assign","doc.verify","checklist.verify","sla.monitor","report.view"],

  // HQ - เจ้าหน้าที่ตรวจป่า
  "RFD-HQ-FOREST-INSPECTOR": ["app.view.all","doc.verify","checklist.verify","inspection.create","inspection.complete","report.view"],

  // HQ - เจ้าหน้าที่จัดวาระ
  "RFD-HQ-AGENDA-OFFICER": ["app.view.all","agenda.manage","sla.monitor","report.view","report.export"],

  // HQ - เจ้าหน้าที่การเงิน
  "RFD-HQ-FINANCE": ["app.view.all","finance.manage","report.view","report.export"],

  // HQ - เจ้าหน้าที่ออกใบอนุญาต
  "RFD-HQ-PERMIT-ISSUER": ["app.view.all","permit.issue","permit.sign","doc.verify","checklist.verify","report.view"],

  // HQ - ผู้อนุมัติ/คณะกรรมการ
  "RFD-HQ-PERMIT-APPROVER": ["app.view.all","app.approve","app.reject","permit.issue","permit.revoke","permit.sign","doc.verify","checklist.verify","report.view","report.export","sla.monitor"],
  "committee": ["app.view.all","app.approve","app.reject","report.view"],

  // Regional - ผอ.สจป.
  "RFD-REG-DIRECTOR": ["app.view.all","app.approve","app.reject","app.assign","permit.issue","permit.revoke","permit.sign","doc.verify","checklist.verify","report.view","report.export","sla.monitor"],
  "governor": ["app.view.all","app.approve","app.reject","permit.issue","permit.revoke","report.view","report.export"],

  // Regional - เจ้าหน้าที่รับเรื่อง (สจป.)
  "RFD-REG-RECEIVER": ["app.view.all","app.review","app.assign","doc.verify","checklist.verify","sla.monitor","report.view"],

  // Regional - เจ้าหน้าที่ตรวจป่า (สจป.)
  "RFD-REG-FOREST-INSPECTOR": ["app.view.all","doc.verify","checklist.verify","inspection.create","inspection.complete","report.view"],

  // Regional - เจ้าหน้าที่ออกใบอนุญาต (สจป.)
  "RFD-REG-PERMIT-ISSUER": ["app.view.all","permit.issue","permit.sign","doc.verify","checklist.verify","report.view"],

  // FieldCenter - หัวหน้าศูนย์ป่าไม้
  "RFD-FC-HEAD": ["app.view.all","inspection.create","inspection.complete","doc.verify","checklist.verify","report.view"],

  // FieldCenter - เจ้าหน้าที่ศูนย์ป่าไม้
  "RFD-FC-OFFICER": ["app.view.all","inspection.create","inspection.complete","doc.verify","report.view"],

  // Legacy
  "officer": ["app.view.all","app.review","doc.verify","checklist.verify","inspection.create","report.view"],
};

let rpCount = 0;
for (const [roleId, perms] of Object.entries(rolePermMap)) {
  for (const pc of perms) {
    try {
      await conn.execute(`INSERT INTO role_permissions (roleId,permissionCode,isGranted,createdAt) VALUES (?,?,1,NOW())`, [roleId,pc]);
      rpCount++;
    } catch(e) {}
  }
}
console.log(`  ✅ ${permData.length} permissions, ${rpCount} role-permission mappings\n`);

// ===== 19. SEED VERIFICATION CHECKLIST ITEMS =====
console.log("✅ Creating verification checklist items...");
let checkCount = 0;
const SERVICE_LEGAL_CHECKS = {
  section_4_1_bangkok: ["no_overlap","no_dispute","area_verified","purpose_valid"],
  section_4_1_regional: ["no_overlap","no_dispute","area_verified","purpose_valid","watershed_class"],
  section_13_1: ["no_overlap","no_dispute","area_verified","purpose_valid","cabinet_resolution","watershed_class"],
  section_16: ["no_overlap","no_dispute","area_verified","purpose_valid","watershed_class","community_rights"],
  section_17: ["no_overlap","area_verified","purpose_valid","ecosystem_impact","research_ethics"],
  section_18: ["no_overlap","no_dispute","area_verified","purpose_valid","watershed_class","eia_required","cabinet_resolution","zone_c_check"],
  section_20: ["no_overlap","no_dispute","area_verified","purpose_valid","tree_species_allowed","reforestation_plan"],
};
const LEGAL_CHECK_LABELS = {
  no_overlap: "ไม่ทับซ้อนกับพื้นที่อนุรักษ์/เขตรักษาพันธุ์สัตว์ป่า",
  no_dispute: "ไม่มีข้อพิพาทเรื่องแนวเขตกับชุมชน/หน่วยงาน",
  area_verified: "ตรวจสอบแนวเขตและขนาดพื้นที่ตรงตามคำขอ",
  purpose_valid: "วัตถุประสงค์สอดคล้องกับกฎหมายที่เกี่ยวข้อง",
  watershed_class: "ตรวจสอบชั้นคุณภาพลุ่มน้ำ (ชั้น 1A ห้ามใช้ประโยชน์)",
  cabinet_resolution: "ตรวจสอบมติ ครม. ที่เกี่ยวข้อง",
  community_rights: "ตรวจสอบสิทธิชุมชนท้องถิ่นดั้งเดิม",
  eia_required: "ตรวจสอบความจำเป็นในการจัดทำ EIA/IEE",
  zone_c_check: "ตรวจสอบพื้นที่ Zone C ตามมติ ครม.",
  ecosystem_impact: "ประเมินผลกระทบต่อระบบนิเวศ",
  research_ethics: "ตรวจสอบจริยธรรมการวิจัย",
  tree_species_allowed: "ตรวจสอบชนิดไม้ที่อนุญาตปลูก",
  reforestation_plan: "ตรวจสอบแผนฟื้นฟูป่าหลังสิ้นสุดอนุญาต",
};
const DOC_CHECK_ITEMS = [
  { key:"id_card_valid", label:"บัตรประชาชนถูกต้องและไม่หมดอายุ", cat:"identity_docs" },
  { key:"house_reg_valid", label:"ทะเบียนบ้านถูกต้อง", cat:"identity_docs" },
  { key:"location_map_valid", label:"แผนที่แสดงที่ตั้งชัดเจน", cat:"service_docs" },
  { key:"utilization_plan_valid", label:"แผนการใช้ประโยชน์ครบถ้วน", cat:"service_docs" },
  { key:"env_report_valid", label:"รายงานผลกระทบสิ่งแวดล้อม (ถ้ามี)", cat:"env_docs" },
];

for (const appId of appIds) {
  const app = appMap[appId];
  if(app.status==="draft"||app.status==="pending_documents") continue;
  const reviewer = app.matchingOfficer || pick(allOfficerLike);
  
  const legalChecks = SERVICE_LEGAL_CHECKS[app.serviceType] || SERVICE_LEGAL_CHECKS.section_4_1_bangkok;
  for (const key of legalChecks) {
    const isReviewed = ["officer_approved","governor_review","governor_approved","committee_review","committee_approved","payment_pending","payment_completed","permit_issued"].includes(app.status);
    const status = isReviewed ? pick(["passed","passed","passed","failed"]) : "pending";
    try {
      await conn.execute(
        `INSERT INTO verification_checklist_items (applicationId,checkItemKey,checkItemLabel,category,status,remarks,reviewerId,reviewerName,reviewerPosition,reviewedAt,createdAt,updatedAt) VALUES (?,?,?,?,?,?,?,?,?,${isReviewed?`DATE_SUB(NOW(),INTERVAL ${randInt(1,60)} DAY)`:"NULL"},DATE_SUB(NOW(),INTERVAL ? DAY),NOW())`,
        [appId,key,LEGAL_CHECK_LABELS[key]||key,"legal_checks",status,isReviewed?pick(["ตรวจสอบแล้ว","ผ่านเกณฑ์","ต้องตรวจสอบเพิ่มเติม",null]):null,isReviewed?reviewer.id:null,isReviewed?reviewer.name:null,isReviewed?"นักวิชาการป่าไม้":null,randInt(5,100)]
      );
      checkCount++;
    } catch(e) {}
  }
  
  for (const item of DOC_CHECK_ITEMS) {
    const isReviewed = ["officer_approved","governor_review","governor_approved","committee_review","committee_approved","payment_pending","payment_completed","permit_issued"].includes(app.status);
    const status = isReviewed ? pick(["passed","passed","passed","failed"]) : "pending";
    try {
      await conn.execute(
        `INSERT INTO verification_checklist_items (applicationId,checkItemKey,checkItemLabel,category,status,remarks,reviewerId,reviewerName,reviewerPosition,reviewedAt,createdAt,updatedAt) VALUES (?,?,?,?,?,?,?,?,?,${isReviewed?`DATE_SUB(NOW(),INTERVAL ${randInt(1,60)} DAY)`:"NULL"},DATE_SUB(NOW(),INTERVAL ? DAY),NOW())`,
        [appId,item.key,item.label,item.cat,status,isReviewed?pick(["ตรวจสอบแล้ว","เอกสารครบถ้วน","ต้องแก้ไข",null]):null,isReviewed?reviewer.id:null,isReviewed?reviewer.name:null,isReviewed?"นักวิชาการป่าไม้":null,randInt(5,100)]
      );
      checkCount++;
    } catch(e) {}
  }
}
console.log(`  ✅ Total: ${checkCount} checklist items\n`);

// ===== 20. SEED DOCUMENT COMMENTS =====
console.log("💬 Creating document comments...");
let commentCount = 0;
const commentContents = [
  "เอกสารชัดเจน ครบถ้วน","กรุณาแก้ไขวันที่ให้เป็นปัจจุบัน","ลายเซ็นไม่ตรงกับบัตรประชาชน",
  "แผนที่ไม่ชัดเจน กรุณาส่งใหม่","เอกสารหมดอายุ กรุณาส่งฉบับใหม่","ตรวจสอบแล้ว ถูกต้อง",
  "ขาดหน้าที่ 3 ของเอกสาร","รายละเอียดโครงการไม่ครบ","ต้องมีลายเซ็นผู้มีอำนาจ",
  "เอกสารนี้ผ่านการตรวจสอบแล้ว"
];
const commentTypes = ["note","revision_request","approval_note","rejection_reason"];
for (const appId of appIds) {
  const app = appMap[appId];
  const docs = docIdsByApp[appId];
  if(!docs || docs.length===0) continue;
  const numComments = randInt(0,3);
  for (let c = 0; c < numComments; c++) {
    const docId = pick(docs);
    const reviewer = app.matchingOfficer || pick(allOfficerLike);
    const cType = pick(commentTypes);
    const isResolved = cType==="revision_request" ? Math.random()>0.5 : false;
    try {
      await conn.execute(
        `INSERT INTO document_comments (applicationId,documentId,userId,userName,userRole,content,commentType,isResolved,resolvedBy,resolvedAt,createdAt,updatedAt) VALUES (?,?,?,?,?,?,?,?,${isResolved?reviewer.id:"NULL"},${isResolved?`DATE_SUB(NOW(),INTERVAL ${randInt(1,30)} DAY)`:"NULL"},DATE_SUB(NOW(),INTERVAL ? DAY),NOW())`,
        [appId,docId,reviewer.id,reviewer.name,reviewer.role||"officer",pick(commentContents),cType,isResolved?1:0,randInt(1,90)]
      );
      commentCount++;
    } catch(e) {}
  }
}
console.log(`  ✅ Total: ${commentCount} document comments\n`);

// ===== 21. SYSTEM CONFIG =====
console.log("🔧 Creating system config...");
const configs = [
  {key:"sla_default_days",value:"90",desc:"Default SLA deadline in days"},
  {key:"max_file_size_mb",value:"10",desc:"Maximum file upload size in MB"},
  {key:"allowed_file_types",value:"pdf,jpg,jpeg,png,doc,docx",desc:"Allowed file types for upload"},
  {key:"max_images_per_doc",value:"5",desc:"Maximum images per document item"},
  {key:"auto_assign_officer",value:"true",desc:"Auto-assign officer based on province"},
  {key:"notification_email_enabled",value:"true",desc:"Enable email notifications"},
  {key:"notification_sms_enabled",value:"false",desc:"Enable SMS notifications"},
  {key:"permit_validity_years",value:"5",desc:"Default permit validity in years"},
  {key:"maintenance_mode",value:"false",desc:"System maintenance mode"},
  {key:"system_version",value:"4.0.0",desc:"Current system version"},
];
for (const c of configs) {
  try { await conn.execute(`INSERT INTO system_config (configKey,configValue,description,updatedAt) VALUES (?,?,?,NOW()) ON DUPLICATE KEY UPDATE configValue=VALUES(configValue),updatedAt=NOW()`,[c.key,c.value,c.desc]); } catch(e) {}
}
console.log(`  ✅ ${configs.length} system configs\n`);

// ===== SUMMARY =====
console.log("==============================================");
console.log("🎉 Seed data creation complete! (v4 - PDF aligned)");
console.log("==============================================");
console.log(`  👤 Users:              ${allUsers.length}`);
console.log(`     - Citizens:         ${citizens.length}`);
console.log(`     - HQ Officers:      ${hqOfficers.length}`);
console.log(`     - Regional Officers: ${regOfficers.length}`);
console.log(`     - FieldCenter:      ${fcOfficers.length}`);
console.log(`     - Directors:        ${directors.length}`);
console.log(`     - Approvers:        ${approvers.length}`);
console.log(`  🏢 Org Units:          ${orgUnitData.length}`);
console.log(`  📝 Applications:       ${appIds.length}`);
console.log(`  📎 Documents:          ${docCount}`);
console.log(`  🔄 Workflows:          ${wfCount}`);
console.log(`  💰 Payments:           ${payCount}`);
console.log(`  📜 Permits:            ${permitCount}`);
console.log(`  🔔 Notifications:      ${notifCount}`);
console.log(`  📋 Audit Logs:         ${auditCount}`);
console.log(`  ⚙️  Preferences:        ${prefCount}`);
console.log(`  🔍 Inspections:        ${inspCount}`);
console.log(`  💬 Messages:           ${msgCount}`);
console.log(`  ⭐ Feedback:           ${fbCount}`);
console.log(`  📄 Templates:          ${tmplCount}`);
console.log(`  💬 Canned Responses:   ${cannedData.length}`);
console.log(`  ❓ FAQ:                ${faqCats.length} cats, ${faqData.length} entries`);
console.log(`  🔀 Auto-assign Rules:  ${assignCount}`);
console.log(`  🔐 Permissions:        ${permData.length} perms, ${rpCount} role mappings`);
console.log(`  ✅ Checklist Items:     ${checkCount}`);
console.log(`  💬 Doc Comments:       ${commentCount}`);
console.log(`  🔧 System Config:      ${configs.length}`);
console.log("==============================================\n");
console.log("💡 Seed users have openId prefix 'seed_' for easy cleanup");
console.log("💡 Run: node cleanup-seed.mjs to remove all seed data\n");

await conn.end();
