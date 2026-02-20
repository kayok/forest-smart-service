// Seed Data Script for Forest Smart Service Platform (v3)
// Covers ALL 29 tables in the current schema
// Run: node seed-data.mjs
import mysql from "mysql2/promise";

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) { console.error("DATABASE_URL not set"); process.exit(1); }

const conn = await mysql.createConnection(DATABASE_URL);
console.log("🌿 Forest Smart Service - Seed Data Script v3");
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

// ===== 1. SEED USERS =====
console.log("👤 Creating seed users...");
const seedUsers = [];

// 10 Citizens
for (let i = 1; i <= 10; i++) {
  seedUsers.push({ openId:`seed_citizen_${padNum(i,3)}`, name:randName(), email:`citizen${i}@forest-demo.th`, phone:randPhone(), citizenId:randCitizenId(), role:"citizen", department:null, position:null, province:PROVINCES[i%PROVINCES.length], orgUnitCode:null, regionCode:null, isCentralOfficer:false, isActive:true, preferredLanguage:"th" });
}

// 8 Provincial Officers with specific roles
const offProv = ["เชียงใหม่","ลำปาง","ขอนแก่น","นครราชสีมา","สุราษฎร์ธานี","สงขลา","กาญจนบุรี","เพชรบูรณ์"];
const offRoles = ["RFD-PROV-PERMIT-RECEIVER","RFD-PROV-PERMIT-APPROVER","RFD-PROV-INSPECTOR","RFD-PROV-LAND-REVIEWER","RFD-PROV-PERMIT-RECEIVER","RFD-PROV-PERMIT-APPROVER","RFD-PROV-INSPECTOR","RFD-PROV-LEGAL"];
const offPos = ["นักวิชาการป่าไม้ชำนาญการ","นักวิชาการป่าไม้ปฏิบัติการ","เจ้าพนักงานป่าไม้ชำนาญงาน","นักวิชาการป่าไม้ชำนาญการพิเศษ"];
const offOrgUnits = ["PROV-CM","PROV-LP","PROV-KK","PROV-NM","PROV-SNI","PROV-SK","PROV-KRI","PROV-PNB"];
const offRegions = ["REG-01","REG-01","REG-06","REG-05","REG-11","REG-12","REG-10","REG-07"];
for (let i = 0; i < 8; i++) {
  seedUsers.push({ openId:`seed_officer_${padNum(i+1,3)}`, name:randName(), email:`officer${i+1}@forest-demo.th`, phone:randPhone(), citizenId:randCitizenId(), role:offRoles[i], department:"กรมป่าไม้", position:pick(offPos), province:offProv[i], orgUnitCode:offOrgUnits[i], regionCode:offRegions[i], isCentralOfficer:false, isActive:true, preferredLanguage:"th" });
}

// 2 Regional supervisors
for (let i = 0; i < 2; i++) {
  seedUsers.push({ openId:`seed_regsup_${padNum(i+1,3)}`, name:randName(), email:`regsup${i+1}@forest-demo.th`, phone:randPhone(), citizenId:randCitizenId(), role:"RFD-REG-PERMIT-SUPERVISOR", department:"สำนักจัดการทรัพยากรป่าไม้", position:"ผู้อำนวยการส่วนอนุญาตใช้ประโยชน์", province:["เชียงใหม่","ขอนแก่น"][i], orgUnitCode:["REG-01","REG-06"][i], regionCode:["REG-01","REG-06"][i], isCentralOfficer:false, isActive:true, preferredLanguage:"th" });
}

// 2 Central Officers (HQ)
for (let i = 1; i <= 2; i++) {
  seedUsers.push({ openId:`seed_central_${padNum(i,3)}`, name:randName(), email:`central${i}@forest-demo.th`, phone:randPhone(), citizenId:randCitizenId(), role:["RFD-HQ-PERMIT-APPROVER","RFD-HQ-LAND-POLICY"][i-1], department:"กรมป่าไม้ (ส่วนกลาง)", position:pick(["ผู้อำนวยการส่วนอนุญาตใช้ประโยชน์พื้นที่ป่าไม้","หัวหน้ากลุ่มงานพิจารณาคำขอ"]), province:"กรุงเทพมหานคร", orgUnitCode:"HQ-PERMIT", regionCode:null, isCentralOfficer:true, isActive:true, preferredLanguage:"th" });
}

// 2 Governors (Regional Directors)
for (let i = 0; i < 2; i++) {
  seedUsers.push({ openId:`seed_governor_${padNum(i+1,3)}`, name:randName(), email:`governor${i+1}@forest-demo.th`, phone:randPhone(), citizenId:randCitizenId(), role:"RFD-REG-DIRECTOR", department:"สำนักจัดการทรัพยากรป่าไม้", position:"ผู้อำนวยการสำนักจัดการทรัพยากรป่าไม้", province:["เชียงใหม่","ขอนแก่น"][i], orgUnitCode:["REG-01","REG-06"][i], regionCode:["REG-01","REG-06"][i], isCentralOfficer:false, isActive:true, preferredLanguage:"th" });
}

// 2 Committee
for (let i = 1; i <= 2; i++) {
  seedUsers.push({ openId:`seed_committee_${padNum(i,3)}`, name:randName(), email:`committee${i}@forest-demo.th`, phone:randPhone(), citizenId:randCitizenId(), role:"committee", department:"คณะกรรมการพิจารณาการใช้ประโยชน์ในเขตป่าสงวนแห่งชาติ", position:pick(["กรรมการผู้ทรงคุณวุฒิ","ประธานคณะอนุกรรมการ"]), province:null, orgUnitCode:null, regionCode:null, isCentralOfficer:false, isActive:true, preferredLanguage:"th" });
}

// 1 Admin (SYS-ADMIN)
seedUsers.push({ openId:"seed_admin_001", name:"ผู้ดูแลระบบ (Demo)", email:"admin@forest-demo.th", phone:randPhone(), citizenId:randCitizenId(), role:"RFD-SYS-ADMIN", department:"ศูนย์เทคโนโลยีสารสนเทศและการสื่อสาร", position:"ผู้ดูแลระบบ", province:"กรุงเทพมหานคร", orgUnitCode:"HQ-ICT", regionCode:null, isCentralOfficer:true, isActive:true, preferredLanguage:"th" });

// 1 IAM Admin
seedUsers.push({ openId:"seed_iam_admin_001", name:"ผู้ดูแลสิทธิ์ (Demo)", email:"iam-admin@forest-demo.th", phone:randPhone(), citizenId:randCitizenId(), role:"RFD-IAM-ADMIN", department:"ศูนย์เทคโนโลยีสารสนเทศและการสื่อสาร", position:"ผู้ดูแลสิทธิ์การเข้าถึง", province:"กรุงเทพมหานคร", orgUnitCode:"HQ-ICT", regionCode:null, isCentralOfficer:true, isActive:true, preferredLanguage:"th" });

// 1 HQ Legal
seedUsers.push({ openId:"seed_legal_001", name:randName(), email:"legal@forest-demo.th", phone:randPhone(), citizenId:randCitizenId(), role:"RFD-HQ-LEGAL", department:"กลุ่มนิติการ กรมป่าไม้", position:"นิติกรชำนาญการ", province:"กรุงเทพมหานคร", orgUnitCode:"HQ-LEGAL", regionCode:null, isCentralOfficer:true, isActive:true, preferredLanguage:"th" });

// 1 HQ Finance
seedUsers.push({ openId:"seed_finance_001", name:randName(), email:"finance@forest-demo.th", phone:randPhone(), citizenId:randCitizenId(), role:"RFD-HQ-FINANCE", department:"กลุ่มการเงินและบัญชี", position:"นักวิชาการเงินและบัญชีชำนาญการ", province:"กรุงเทพมหานคร", orgUnitCode:"HQ-FINANCE", regionCode:null, isCentralOfficer:true, isActive:true, preferredLanguage:"th" });

for (const u of seedUsers) {
  try {
    await conn.execute(
      `INSERT INTO users (openId,name,email,phone,citizenId,role,department,position,province,orgUnitCode,regionCode,isCentralOfficer,isActive,preferredLanguage,createdAt,updatedAt,lastSignedIn) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,DATE_SUB(NOW(),INTERVAL ? DAY),DATE_SUB(NOW(),INTERVAL ? DAY),DATE_SUB(NOW(),INTERVAL ? DAY))`,
      [u.openId,u.name,u.email,u.phone,u.citizenId,u.role,u.department,u.position,u.province,u.orgUnitCode,u.regionCode,u.isCentralOfficer?1:0,u.isActive?1:0,u.preferredLanguage,randInt(30,365),randInt(0,14),randInt(0,7)]
    );
    console.log(`  ✅ ${u.role}: ${u.name} [${u.province||'ส่วนกลาง'}]${u.isCentralOfficer?' (ส่วนกลาง)':''}`);
  } catch(e) { console.log(`  ⚠ ${u.openId}: ${e.message.slice(0,60)}`); }
}

const [allUsers] = await conn.execute("SELECT id,openId,role,name,province,isCentralOfficer,orgUnitCode,regionCode FROM users WHERE openId LIKE 'seed_%' ORDER BY id");
const citizens = allUsers.filter(u=>u.role==="citizen"||u.role==="EXT-CITIZEN");
const provincialOfficers = allUsers.filter(u=>u.role?.startsWith("RFD-PROV-"));
const regionalOfficers = allUsers.filter(u=>u.role?.startsWith("RFD-REG-"));
const centralOfficers = allUsers.filter(u=>u.isCentralOfficer);
const governors = allUsers.filter(u=>u.role==="RFD-REG-DIRECTOR");
const committees = allUsers.filter(u=>u.role==="committee");
const allOfficerLike = [...provincialOfficers,...regionalOfficers,...centralOfficers,...governors,...committees];
console.log(`\n  Total: ${allUsers.length} users (${citizens.length} citizens, ${provincialOfficers.length} prov officers, ${regionalOfficers.length} reg officers, ${centralOfficers.length} central, ${governors.length} directors, ${committees.length} committee)\n`);

// ===== 2. SEED ORG UNITS =====
console.log("🏢 Creating org units...");
const orgUnitData = [
  { code:"HQ", unitType:"HQ", name:"กรมป่าไม้ (ส่วนกลาง)", coverage:"ทั่วประเทศ", parentCode:null },
  { code:"HQ-PERMIT", unitType:"HQ", name:"สำนักจัดการที่ดินป่าไม้", coverage:"นโยบายอนุญาตทั่วประเทศ", parentCode:"HQ" },
  { code:"HQ-ICT", unitType:"HQ", name:"ศูนย์เทคโนโลยีสารสนเทศและการสื่อสาร", coverage:"ระบบสารสนเทศ", parentCode:"HQ" },
  { code:"HQ-LEGAL", unitType:"HQ", name:"กลุ่มนิติการ", coverage:"กฎหมายและระเบียบ", parentCode:"HQ" },
  { code:"HQ-FINANCE", unitType:"HQ", name:"กลุ่มการเงินและบัญชี", coverage:"การเงินและบัญชี", parentCode:"HQ" },
  { code:"REG-01", unitType:"Regional", name:"สำนักจัดการทรัพยากรป่าไม้ที่ 1 (เชียงใหม่)", coverage:"เชียงใหม่,เชียงราย,ลำปาง,แม่ฮ่องสอน,ลำพูน", parentCode:"HQ" },
  { code:"REG-05", unitType:"Regional", name:"สำนักจัดการทรัพยากรป่าไม้ที่ 5 (นครราชสีมา)", coverage:"นครราชสีมา,ชัยภูมิ,บุรีรัมย์,สุรินทร์", parentCode:"HQ" },
  { code:"REG-06", unitType:"Regional", name:"สำนักจัดการทรัพยากรป่าไม้ที่ 6 (ขอนแก่น)", coverage:"ขอนแก่น,อุดรธานี,เลย,หนองคาย,หนองบัวลำภู", parentCode:"HQ" },
  { code:"REG-07", unitType:"Regional", name:"สำนักจัดการทรัพยากรป่าไม้ที่ 7 (เพชรบูรณ์)", coverage:"เพชรบูรณ์,พิษณุโลก,อุตรดิตถ์,สุโขทัย", parentCode:"HQ" },
  { code:"REG-10", unitType:"Regional", name:"สำนักจัดการทรัพยากรป่าไม้ที่ 10 (กาญจนบุรี)", coverage:"กาญจนบุรี,ราชบุรี,สุพรรณบุรี,นครปฐม", parentCode:"HQ" },
  { code:"REG-11", unitType:"Regional", name:"สำนักจัดการทรัพยากรป่าไม้ที่ 11 (สุราษฎร์ธานี)", coverage:"สุราษฎร์ธานี,กระบี่,ระนอง,ชุมพร,พังงา", parentCode:"HQ" },
  { code:"REG-12", unitType:"Regional", name:"สำนักจัดการทรัพยากรป่าไม้ที่ 12 (สงขลา)", coverage:"สงขลา,นครศรีธรรมราช,พัทลุง,ตรัง,สตูล", parentCode:"HQ" },
  { code:"PROV-CM", unitType:"Province", name:"สำนักงานป่าไม้จังหวัดเชียงใหม่", coverage:"เชียงใหม่", parentCode:"REG-01" },
  { code:"PROV-LP", unitType:"Province", name:"สำนักงานป่าไม้จังหวัดลำปาง", coverage:"ลำปาง", parentCode:"REG-01" },
  { code:"PROV-KK", unitType:"Province", name:"สำนักงานป่าไม้จังหวัดขอนแก่น", coverage:"ขอนแก่น", parentCode:"REG-06" },
  { code:"PROV-NM", unitType:"Province", name:"สำนักงานป่าไม้จังหวัดนครราชสีมา", coverage:"นครราชสีมา", parentCode:"REG-05" },
  { code:"PROV-SNI", unitType:"Province", name:"สำนักงานป่าไม้จังหวัดสุราษฎร์ธานี", coverage:"สุราษฎร์ธานี", parentCode:"REG-11" },
  { code:"PROV-SK", unitType:"Province", name:"สำนักงานป่าไม้จังหวัดสงขลา", coverage:"สงขลา", parentCode:"REG-12" },
  { code:"PROV-KRI", unitType:"Province", name:"สำนักงานป่าไม้จังหวัดกาญจนบุรี", coverage:"กาญจนบุรี", parentCode:"REG-10" },
  { code:"PROV-PNB", unitType:"Province", name:"สำนักงานป่าไม้จังหวัดเพชรบูรณ์", coverage:"เพชรบูรณ์", parentCode:"REG-07" },
];
for (const ou of orgUnitData) {
  try {
    await conn.execute(`INSERT INTO org_units (code,unitType,name,coverage,parentCode,createdAt) VALUES (?,?,?,?,?,NOW()) ON DUPLICATE KEY UPDATE name=VALUES(name)`, [ou.code,ou.unitType,ou.name,ou.coverage,ou.parentCode]);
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

  let status;
  if(i<3) status="pending_documents";
  else if(i<8) status="submitted";
  else if(i<12) status="under_review";
  else if(i<14) status="additional_docs_required";
  else if(i<17) status="officer_approved";
  else if(i<19) status="governor_review";
  else if(i<21) status="governor_approved";
  else if(i<23) status="committee_review";
  else if(i<25) status="committee_approved";
  else if(i<27) status="payment_pending";
  else if(i<29) status="payment_completed";
  else if(i<33) status="permit_issued";
  else if(i<35) status="rejected";
  else if(i<37) status="cancelled";
  else if(i<38) status="draft";
  else status="expired";

  const appNumber = `RFD-${new Date().getFullYear()}-${padNum(appSeq++,5)}`;
  const applicantName = isJuristic ? pick(COMPANY_NAMES) : citizen.name;
  const purpose = pick(PURPOSES);
  const areaSize = (randInt(1,500)+randInt(0,99)/100).toFixed(2);
  const permitDuration = randInt(1,15);
  const createdDaysAgo = randInt(5,300);
  const submittedDaysAgo = status==="draft" ? null : createdDaysAgo-randInt(0,3);

  const formData = JSON.stringify({
    applicantType:isJuristic?"juristic":"individual",
    fullName:isJuristic?"":citizen.name,
    companyName:isJuristic?applicantName:"",
    juristicType:isJuristic?pick(["company_limited","public_limited","foundation","cooperative","association"]):"",
    taxId:isJuristic?`${randInt(1,9)}${padNum(randInt(0,999999999),9)}${randInt(0,99)}${randInt(0,9)}`:"",
    province,district,subdistrict,
    postalCode:`${randInt(10,96)}${padNum(randInt(0,999),3)}`,
    purpose,forestArea:pick(FOREST_AREAS),areaSize,duration:String(permitDuration),
  });

  const matchingOfficer = provincialOfficers.find(o=>o.province===province) || pick(provincialOfficers.length>0?provincialOfficers:allOfficerLike);
  const assignedDaysAgo = submittedDaysAgo !== null ? submittedDaysAgo - randInt(0,2) : null;

  try {
    const [result] = await conn.execute(
      `INSERT INTO applications (applicationNumber,applicantId,serviceType,status,applicantType,applicantName,companyName,purpose,locationProvince,locationDistrict,locationSubdistrict,areaSize,areaSizeUnit,forestAreaName,permitDuration,permitDurationUnit,formData,currentOfficerId,assignedAt,slaDeadline,submittedAt,createdAt,updatedAt) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,${assignedDaysAgo!==null?`DATE_SUB(NOW(),INTERVAL ${assignedDaysAgo} DAY)`:'NULL'},DATE_ADD(NOW(),INTERVAL 90 DAY),${submittedDaysAgo!==null?`DATE_SUB(NOW(),INTERVAL ${submittedDaysAgo} DAY)`:'NULL'},DATE_SUB(NOW(),INTERVAL ? DAY),DATE_SUB(NOW(),INTERVAL ? DAY))`,
      [appNumber,citizen.id,serviceType,status,isJuristic?"juristic":"individual",applicantName,isJuristic?applicantName:null,purpose,province,district,subdistrict,areaSize,"rai",pick(FOREST_AREAS),permitDuration,"years",formData,matchingOfficer?.id||null,createdDaysAgo,randInt(0,createdDaysAgo)]
    );
    appIds.push(result.insertId);
    appMap[result.insertId] = {appNumber,status,citizen,province,serviceType,applicantName,matchingOfficer,isJuristic};
    console.log(`  ✅ ${appNumber} | ${serviceType} | ${status} | ${province}`);
  } catch(e) { console.log(`  ⚠ ${appNumber}: ${e.message.slice(0,80)}`); }
}
console.log(`\n  Total: ${appIds.length} applications\n`);

// ===== 4. SEED DOCUMENTS =====
console.log("📎 Creating documents...");
const SAMPLE_CDN_URLS = {
  id_card: "https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/TMRaypgfwTCoxafq.pdf",
  house_registration: "https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/qnbgmyRKAAVuXBOK.pdf",
  power_of_attorney: "https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/EFBlZiqQQXMxNJQg.pdf",
  company_registration: "https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/DdCiQwUomKbfHxkA.pdf",
  land_document: "https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/dDYgGSEqIXvTALlH.pdf",
  environmental_report: "https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/PptJHVUDKPIBYkef.pdf",
  location_map: "https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/drJUTRNcHQVinycH.pdf",
  utilization_plan: "https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/GVOfzCOOHzyreOCJ.pdf",
  supplementary: "https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/EyJIBoTyHbcQvsTl.pdf",
  application_form: "https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/DOdQFExwgevVNiuL.pdf",
  project_detail: "https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/gOkPfnUdGDtzkzRw.pdf",
  rehab_plan: "https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/TVUeZfhNUJPdKMtJ.pdf",
  photos: "https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/YvXNtNVPSNrlHktc.pdf",
  financial_proof: "https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/WPkUSIXvCWljJUqw.pdf",
};
let docCount = 0;
const docIdsByApp = {};
for (const appId of appIds) {
  const app = appMap[appId];
  if(app.status==="draft") continue;
  const numDocs = app.status==="pending_documents" ? randInt(1,2) : randInt(3,6);
  docIdsByApp[appId] = [];
  for (let d = 0; d < numDocs; d++) {
    const docType = DOC_TYPES[d%DOC_TYPES.length];
    const isImage = docType==="photos";
    const ext = isImage?pick(["jpg","png"]):"pdf";
    const fileName = `${docType}_${padNum(d+1,2)}.${ext}`;
    const fileKey = `apps/${appId}/docs/${fileName}`;
    const fileUrl = SAMPLE_CDN_URLS[docType] || SAMPLE_CDN_URLS.supplementary;
    try {
      const [r] = await conn.execute(
        `INSERT INTO application_documents (applicationId,documentType,fileName,fileUrl,fileKey,fileSize,mimeType,uploadedBy,versionNumber,isLatest,createdAt) VALUES (?,?,?,?,?,?,?,?,1,1,DATE_SUB(NOW(),INTERVAL ? DAY))`,
        [appId,docType,fileName,fileUrl,fileKey,randInt(50000,5000000),isImage?`image/${ext==="jpg"?"jpeg":ext}`:"application/pdf",app.citizen.id,randInt(1,200)]
      );
      docIdsByApp[appId].push(r.insertId);
      docCount++;
    } catch(e) {}
  }
}
console.log(`  ✅ Total: ${docCount} documents\n`);

// ===== 5. SEED WORKFLOW =====
console.log("🔄 Creating workflow history...");
let wfCount = 0;
const statusFlow = ["draft","submitted","under_review","officer_approved","governor_review","governor_approved","committee_review","committee_approved","payment_pending","payment_completed","permit_issued"];
for (const appId of appIds) {
  const app = appMap[appId];
  if(app.status==="draft") continue;
  const currentIdx = statusFlow.indexOf(app.status);
  const steps = currentIdx>=0 ? currentIdx : randInt(1,3);
  for (let s = 0; s < steps && s < statusFlow.length-1; s++) {
    let actionBy, actionByRole;
    if(s===0){actionBy=app.citizen.id;actionByRole="citizen";}
    else if(s<=2){actionBy=app.matchingOfficer?.id||pick(provincialOfficers).id;actionByRole=app.matchingOfficer?.role||"RFD-PROV-PERMIT-RECEIVER";}
    else if(s<=4){actionBy=pick(governors.length>0?governors:allOfficerLike).id;actionByRole="RFD-REG-DIRECTOR";}
    else if(s<=6){actionBy=pick(committees.length>0?committees:allOfficerLike).id;actionByRole="committee";}
    else{actionBy=app.matchingOfficer?.id||pick(provincialOfficers).id;actionByRole="RFD-PROV-PERMIT-APPROVER";}
    try {
      await conn.execute(
        `INSERT INTO application_workflow (applicationId,fromStatus,toStatus,actionBy,actionByRole,actionType,comments,createdAt) VALUES (?,?,?,?,?,?,?,DATE_SUB(NOW(),INTERVAL ? DAY))`,
        [appId,statusFlow[s],statusFlow[s+1],actionBy,actionByRole,"status_change",pick(["ดำเนินการตามขั้นตอน","ตรวจสอบเอกสารครบถ้วน","อนุมัติตามระเบียบ","ผ่านการพิจารณา","เห็นชอบตามที่เสนอ",null]),randInt(1,200)]
      );
      wfCount++;
    } catch(e) {}
  }
  if(app.status==="rejected") {
    try { await conn.execute(`INSERT INTO application_workflow (applicationId,fromStatus,toStatus,actionBy,actionByRole,actionType,comments,createdAt) VALUES (?,'under_review','rejected',?,?,'reject',?,DATE_SUB(NOW(),INTERVAL ? DAY))`,[appId,app.matchingOfficer?.id||pick(provincialOfficers).id,app.matchingOfficer?.role||"RFD-PROV-PERMIT-RECEIVER",pick(["เอกสารไม่ครบถ้วน","ไม่ผ่านเกณฑ์การพิจารณา","พื้นที่ไม่อยู่ในเขตที่อนุญาต"]),randInt(1,100)]); wfCount++; } catch(e) {}
  }
}
console.log(`  ✅ Total: ${wfCount} workflow entries\n`);

// ===== 6. SEED PAYMENTS =====
console.log("💰 Creating payments...");
let payCount = 0;
for (const appId of appIds) {
  const app = appMap[appId];
  if(!["payment_pending","payment_completed","permit_issued"].includes(app.status)) continue;
  const payNum = `PAY-${new Date().getFullYear()}-${padNum(payCount+1,5)}`;
  const fee = randInt(500,5000), royalty = randInt(1000,50000), comp = randInt(0,10000);
  const total = fee+royalty+comp;
  const payStatus = app.status==="payment_pending"?"pending":"completed";
  const hasInstall = total>20000&&Math.random()>0.5;
  try {
    const [pr] = await conn.execute(
      `INSERT INTO payments (applicationId,paymentNumber,totalAmount,feeAmount,royaltyAmount,compensationAmount,status,paymentMethod,installmentPlan,totalInstallments,paidInstallments,paidAt,createdAt,updatedAt) VALUES (?,?,?,?,?,?,?,?,?,?,?,${payStatus==="completed"?`DATE_SUB(NOW(),INTERVAL ${randInt(1,60)} DAY)`:"NULL"},DATE_SUB(NOW(),INTERVAL ? DAY),NOW())`,
      [appId,payNum,total.toFixed(2),fee.toFixed(2),royalty.toFixed(2),comp.toFixed(2),payStatus,payStatus==="completed"?pick(["bank_transfer","qr_promptpay","counter_service"]):null,hasInstall?1:0,hasInstall?3:1,payStatus==="completed"?(hasInstall?2:1):0,randInt(10,100)]
    );
    if(hasInstall) {
      const payId = pr.insertId;
      const instAmt = (total/3).toFixed(2);
      for(let inst=1;inst<=3;inst++) {
        const instSt = payStatus==="completed"&&inst<=2?"paid":"pending";
        await conn.execute(
          `INSERT INTO payment_installments (paymentId,installmentNumber,amount,dueDate,status,paidAt,createdAt) VALUES (?,?,?,DATE_ADD(NOW(),INTERVAL ? DAY),?,${instSt==="paid"?`DATE_SUB(NOW(),INTERVAL ${randInt(1,30)} DAY)`:"NULL"},NOW())`,
          [payId,inst,instAmt,inst*30,instSt]
        );
      }
    }
    payCount++;
    console.log(`  ✅ ${payNum} | ฿${total.toLocaleString()} | ${payStatus}${hasInstall?' (ผ่อนชำระ)':''}`);
  } catch(e) { console.log(`  ⚠ ${payNum}: ${e.message.slice(0,60)}`); }
}
console.log(`\n  Total: ${payCount} payments\n`);

// ===== 7. SEED PERMITS =====
console.log("📜 Creating permits...");
let permitCount = 0;
for (const appId of appIds) {
  const app = appMap[appId];
  if(app.status!=="permit_issued"&&app.status!=="expired") continue;
  const permitNum = `PRM-${new Date().getFullYear()}-${padNum(permitCount+1,5)}`;
  const issuedDays = randInt(10,200);
  const expiryDays = 365*randInt(1,5);
  const pStatus = app.status==="expired"?"expired":"active";
  const issuer = pick(allOfficerLike);
  const vCode = `VRF${padNum(randInt(100000,999999),6)}${String.fromCharCode(65+randInt(0,25))}`;
  try {
    await conn.execute(
      `INSERT INTO permits (applicationId,permitNumber,serviceType,holderName,holderId,issuedDate,expiryDate,status,digitalSignatureHash,verificationCode,signedBy,signedAt,issuedBy,createdAt,updatedAt) VALUES (?,?,?,?,?,DATE_SUB(NOW(),INTERVAL ? DAY),DATE_ADD(NOW(),INTERVAL ? DAY),?,?,?,?,DATE_SUB(NOW(),INTERVAL ? DAY),?,DATE_SUB(NOW(),INTERVAL ? DAY),NOW())`,
      [appId,permitNum,app.serviceType,app.applicantName,app.citizen.id,issuedDays,pStatus==="expired"?-randInt(1,30):expiryDays,pStatus,`sha256:${Array.from({length:64},()=>'0123456789abcdef'[randInt(0,15)]).join('')}`,vCode,pick(governors.length>0?governors:allOfficerLike).name||"ผู้อำนวยการสำนัก",issuedDays,issuer.id,issuedDays]
    );
    permitCount++;
    console.log(`  ✅ ${permitNum} | ${app.serviceType} | ${pStatus} | ${vCode}`);
  } catch(e) { console.log(`  ⚠ ${permitNum}: ${e.message.slice(0,60)}`); }
}
console.log(`\n  Total: ${permitCount} permits\n`);

// ===== 8. SEED NOTIFICATIONS =====
console.log("🔔 Creating notifications...");
let notifCount = 0;
const notifTypes = ["status_change","sla_warning","permit_expiry","payment_due","system","document_request"];
for (const appId of appIds) {
  const app = appMap[appId];
  for (let n = 0; n < randInt(1,3); n++) {
    const type = pick(notifTypes);
    const titles = {status_change:"สถานะคำขอเปลี่ยนแปลง",sla_warning:"แจ้งเตือน SLA ใกล้ครบกำหนด",permit_expiry:"ใบอนุญาตใกล้หมดอายุ",payment_due:"แจ้งเตือนการชำระเงิน",system:"แจ้งเตือนระบบ",document_request:"ขอเอกสารเพิ่มเติม"};
    const titlesEn = {status_change:"Status Changed",sla_warning:"SLA Warning",permit_expiry:"Permit Expiry",payment_due:"Payment Due",system:"System Notice",document_request:"Documents Required"};
    try {
      await conn.execute(
        `INSERT INTO notifications (userId,type,titleTh,titleEn,messageTh,messageEn,relatedApplicationId,isRead,channel,createdAt) VALUES (?,?,?,?,?,?,?,?,?,DATE_SUB(NOW(),INTERVAL ? DAY))`,
        [app.citizen.id,type,titles[type],titlesEn[type],`คำขอ ${app.appNumber}: ${titles[type]}`,`Application ${app.appNumber}: ${titlesEn[type]}`,appId,Math.random()>0.4?1:0,pick(["in_app","email","sms"]),randInt(0,60)]
      );
      notifCount++;
    } catch(e) {}
  }
}
for (const off of allOfficerLike) {
  try {
    await conn.execute(`INSERT INTO notifications (userId,type,titleTh,titleEn,messageTh,messageEn,isRead,channel,createdAt) VALUES (?,'system','มีคำขอใหม่รอพิจารณา','New Applications Pending','มีคำขอใหม่ที่รอการพิจารณาในระบบ','New applications pending review.',?,?,'in_app',DATE_SUB(NOW(),INTERVAL ? DAY))`,[off.id,Math.random()>0.5?1:0,randInt(0,14)]);
    notifCount++;
  } catch(e) {}
}
console.log(`  ✅ Total: ${notifCount} notifications\n`);

// ===== 9. SEED AUDIT LOGS =====
console.log("📋 Creating audit logs...");
let auditCount = 0;
const auditActions = ["create","update","view","approve","reject","assign","upload","delete","login","export"];
const auditResources = ["application","document","payment","permit","user","system","checklist","inspection"];
for (let i = 0; i < 100; i++) {
  const user = pick(allUsers);
  const action = pick(auditActions);
  const resource = pick(auditResources);
  const app = appIds.length>0 ? appMap[pick(appIds)] : null;
  try {
    await conn.execute(
      `INSERT INTO audit_logs (userId,userName,action,resource,resourceId,details,ipAddress,createdAt) VALUES (?,?,?,?,?,?,?,DATE_SUB(NOW(),INTERVAL ? DAY))`,
      [user.id,user.name,action,resource,app?.appNumber||`SYS-${padNum(i,4)}`,JSON.stringify({action,resource,province:app?.province||user.province,serviceType:app?.serviceType||null}),`${randInt(10,223)}.${randInt(0,255)}.${randInt(0,255)}.${randInt(1,254)}`,randInt(0,180)]
    );
    auditCount++;
  } catch(e) {}
}
console.log(`  ✅ Total: ${auditCount} audit logs\n`);

// ===== 10. SEED NOTIFICATION PREFERENCES =====
console.log("⚙️ Creating notification preferences...");
let prefCount = 0;
for (const user of allUsers) {
  try {
    await conn.execute(
      `INSERT INTO notification_preferences (userId,emailEnabled,smsEnabled,inAppEnabled,lineNotifyEnabled,statusChangeNotify,paymentNotify,permitExpiryNotify,slaWarningNotify,documentRequestNotify,emailAddress,phoneNumber,updatedAt) VALUES (?,?,?,1,0,1,1,1,1,1,?,?,NOW()) ON DUPLICATE KEY UPDATE updatedAt=NOW()`,
      [user.id,Math.random()>0.3?1:0,Math.random()>0.7?1:0,`${user.openId}@forest-demo.th`,`0${randInt(6,9)}${padNum(randInt(0,99999999),8)}`]
    );
    prefCount++;
  } catch(e) {}
}
console.log(`  ✅ Total: ${prefCount} preferences\n`);

// ===== 11. SEED SITE INSPECTIONS =====
console.log("🔍 Creating site inspections...");
let inspCount = 0;
const inspectionApps = appIds.filter(id => ["under_review","officer_approved","governor_review","permit_issued"].includes(appMap[id].status));
for (let i = 0; i < Math.min(15, inspectionApps.length); i++) {
  const appId = inspectionApps[i];
  const app = appMap[appId];
  const inspector = pick(provincialOfficers.length>0?provincialOfficers:allOfficerLike);
  const scheduledDays = randInt(-30,60);
  const inspStatus = scheduledDays>30?"scheduled":scheduledDays>0?"confirmed":pick(["completed","in_progress"]);
  const inspResult = inspStatus==="completed"?pick(["passed","failed","conditional"]):"pending";
  try {
    const [r] = await conn.execute(
      `INSERT INTO site_inspections (applicationId,applicationNumber,inspectorId,inspectorName,applicantId,applicantName,scheduledDate,scheduledEndDate,location,locationProvince,locationDistrict,locationLat,locationLng,notes,status,result,resultNotes,completedAt,createdAt,updatedAt) VALUES (?,?,?,?,?,?,DATE_ADD(NOW(),INTERVAL ? DAY),DATE_ADD(NOW(),INTERVAL ? DAY),?,?,?,?,?,?,?,?,?,${inspStatus==="completed"?`DATE_SUB(NOW(),INTERVAL ${randInt(1,30)} DAY)`:"NULL"},DATE_SUB(NOW(),INTERVAL ? DAY),NOW())`,
      [appId,app.appNumber,inspector.id,inspector.name,app.citizen.id,app.applicantName,scheduledDays,scheduledDays+1,`พื้นที่ป่า ${pick(FOREST_AREAS)}`,app.province,pick(DISTRICTS_MAP[app.province]||["เมือง"]),13.7+Math.random()*5,99.0+Math.random()*4,pick(["ตรวจสอบพื้นที่ตามคำขอ","ตรวจสอบแนวเขตและสภาพพื้นที่","ตรวจสอบการใช้ประโยชน์จริง"]),inspStatus,inspResult,inspResult!=="pending"?pick(["พื้นที่ตรงตามคำขอ","พบข้อสังเกตเล็กน้อย","ต้องปรับปรุงแผนการใช้ประโยชน์","ไม่ตรงตามที่ระบุในคำขอ"]):null,randInt(1,100)]
    );
    inspCount++;
  } catch(e) { console.log(`  ⚠ inspection: ${e.message.slice(0,80)}`); }
}
console.log(`  ✅ Total: ${inspCount} inspections\n`);

// ===== 12. SEED MESSAGES / CHAT =====
console.log("💬 Creating messages...");
let msgCount = 0;
for (let i = 0; i < Math.min(20, appIds.length); i++) {
  const appId = appIds[i];
  const app = appMap[appId];
  if(app.status==="draft") continue;
  const convKey = `app-${appId}`;
  const numMsgs = randInt(2,5);
  for (let m = 0; m < numMsgs; m++) {
    const isCitizenMsg = m%2===0;
    const sender = isCitizenMsg ? app.citizen : (app.matchingOfficer||pick(provincialOfficers));
    const receiver = isCitizenMsg ? (app.matchingOfficer||pick(provincialOfficers)) : app.citizen;
    const msgs = isCitizenMsg
      ? ["สอบถามความคืบหน้าคำขอครับ","ส่งเอกสารเพิ่มเติมแล้วครับ","ขอทราบรายละเอียดเพิ่มเติมครับ","เอกสารที่ต้องแก้ไขมีอะไรบ้างครับ","ขอบคุณครับ"]
      : ["รับทราบครับ กำลังดำเนินการ","กรุณาส่งเอกสารเพิ่มเติม","อยู่ระหว่างการพิจารณา","ตรวจสอบเอกสารเรียบร้อยแล้ว","จะแจ้งผลให้ทราบภายใน 7 วันทำการ"];
    try {
      await conn.execute(
        `INSERT INTO messages (conversationKey,applicationId,senderId,senderName,senderRole,receiverId,content,messageType,readAt,createdAt) VALUES (?,?,?,?,?,?,?,?,${Math.random()>0.3?`DATE_SUB(NOW(),INTERVAL ${randInt(0,10)} DAY)`:"NULL"},DATE_SUB(NOW(),INTERVAL ? DAY))`,
        [convKey,appId,sender.id,sender.name,sender.role||"citizen",receiver.id,pick(msgs),"text",randInt(1,60)]
      );
      msgCount++;
    } catch(e) {}
  }
}
console.log(`  ✅ Total: ${msgCount} messages\n`);

// ===== 13. SEED FEEDBACK =====
console.log("⭐ Creating feedback...");
let fbCount = 0;
const fbCategories = ["service_quality","speed","officer_attitude","system_usability","overall"];
const fbComments = [
  "บริการดีมาก เจ้าหน้าที่ให้ข้อมูลครบถ้วน","ระบบใช้งานง่าย สะดวกมาก","รอนานไปหน่อย แต่ผลลัพธ์ดี",
  "เจ้าหน้าที่สุภาพ ให้คำแนะนำดี","ระบบออนไลน์ช่วยประหยัดเวลามาก","ขั้นตอนยังซับซ้อนอยู่",
  "ควรเพิ่มช่องทางการติดต่อ","ประทับใจการบริการ","ระบบค้นหาข้อมูลดี","ต้องปรับปรุงเรื่องความเร็ว"
];
for (let i = 0; i < Math.min(20, appIds.length); i++) {
  const appId = appIds[i];
  const app = appMap[appId];
  if(!["permit_issued","payment_completed","rejected"].includes(app.status)) continue;
  try {
    await conn.execute(
      `INSERT INTO feedback (applicationId,userId,rating,comment,serviceType,category,isAnonymous,createdAt) VALUES (?,?,?,?,?,?,?,DATE_SUB(NOW(),INTERVAL ? DAY))`,
      [appId,app.citizen.id,randInt(2,5),pick(fbComments),app.serviceType,pick(fbCategories),Math.random()>0.7?1:0,randInt(1,60)]
    );
    fbCount++;
  } catch(e) {}
}
console.log(`  ✅ Total: ${fbCount} feedback entries\n`);

// ===== 14. SEED APPLICATION TEMPLATES =====
console.log("📄 Creating application templates...");
let tmplCount = 0;
const tmplNames = ["แบบคำขอเกษตรกรรม","แบบคำขอก่อสร้างถนน","แบบคำขอวิจัย","แบบคำขอสวนป่า","แบบคำขอเหมืองแร่","แบบคำขอสายส่งไฟฟ้า"];
for (let i = 0; i < Math.min(6, citizens.length); i++) {
  const citizen = citizens[i%citizens.length];
  const serviceType = SERVICE_TYPES[i%SERVICE_TYPES.length];
  const province = pick(PROVINCES);
  try {
    await conn.execute(
      `INSERT INTO application_templates (userId,name,serviceType,applicantType,locationProvince,formData,createdAt,updatedAt) VALUES (?,?,?,?,?,?,DATE_SUB(NOW(),INTERVAL ? DAY),NOW())`,
      [citizen.id,tmplNames[i],serviceType,"individual",province,JSON.stringify({purpose:pick(PURPOSES),forestArea:pick(FOREST_AREAS),areaSize:String(randInt(1,100)),duration:String(randInt(1,10))}),randInt(10,90)]
    );
    tmplCount++;
  } catch(e) {}
}
console.log(`  ✅ Total: ${tmplCount} templates\n`);

// ===== 15. SEED CANNED RESPONSES =====
console.log("💬 Creating canned responses...");
const cannedData = [
  { title:"รับเรื่องแล้ว", content:"รับเรื่องคำขอของท่านแล้ว อยู่ระหว่างการพิจารณา จะแจ้งผลให้ทราบภายใน 30 วันทำการ", category:"general", sortOrder:1 },
  { title:"ขอเอกสารเพิ่มเติม", content:"กรุณาส่งเอกสารเพิ่มเติมดังนี้:\n1. สำเนาบัตรประชาชน\n2. แผนที่แสดงที่ตั้ง\n3. แผนการใช้ประโยชน์", category:"document_request", sortOrder:2 },
  { title:"เอกสารครบถ้วน", content:"ตรวจสอบเอกสารครบถ้วนแล้ว กำลังดำเนินการพิจารณาในขั้นตอนถัดไป", category:"approval", sortOrder:3 },
  { title:"นัดตรวจพื้นที่", content:"ขอนัดตรวจสอบพื้นที่ตามคำขอ กรุณาแจ้งวันเวลาที่สะดวก", category:"inspection", sortOrder:4 },
  { title:"แจ้งผลอนุมัติ", content:"คำขอของท่านได้รับการอนุมัติแล้ว กรุณาดำเนินการชำระค่าธรรมเนียมตามที่กำหนด", category:"approval", sortOrder:5 },
  { title:"แจ้งผลไม่อนุมัติ", content:"คำขอของท่านไม่ผ่านการพิจารณา เนื่องจากไม่เป็นไปตามหลักเกณฑ์ที่กำหนด สามารถยื่นอุทธรณ์ได้ภายใน 30 วัน", category:"rejection", sortOrder:6 },
  { title:"แจ้งชำระเงิน", content:"กรุณาชำระค่าธรรมเนียมภายในกำหนด หากไม่ชำระภายในเวลาที่กำหนด คำขอจะถูกยกเลิก", category:"payment", sortOrder:7 },
  { title:"ขอบคุณ", content:"ขอบคุณที่ใช้บริการระบบบริการอัจฉริยะ กรมป่าไม้ หากมีข้อสงสัยสามารถติดต่อได้ตลอดเวลา", category:"general", sortOrder:8 },
];
const adminUser = allUsers.find(u=>u.role==="RFD-SYS-ADMIN")||allUsers[0];
for (const cr of cannedData) {
  try {
    await conn.execute(
      `INSERT INTO canned_responses (title,content,category,createdBy,isGlobal,sortOrder,createdAt,updatedAt) VALUES (?,?,?,?,1,?,NOW(),NOW())`,
      [cr.title,cr.content,cr.category,adminUser.id,cr.sortOrder]
    );
  } catch(e) {}
}
console.log(`  ✅ ${cannedData.length} canned responses\n`);

// ===== 16. SEED FAQ CATEGORIES & ENTRIES =====
console.log("❓ Creating FAQ categories and entries...");
const faqCats = [
  { code:"general", labelTh:"ทั่วไป", labelEn:"General", sortOrder:1 },
  { code:"application", labelTh:"การยื่นคำขอ", labelEn:"Application Process", sortOrder:2 },
  { code:"documents", labelTh:"เอกสารประกอบ", labelEn:"Required Documents", sortOrder:3 },
  { code:"payment", labelTh:"การชำระเงิน", labelEn:"Payment", sortOrder:4 },
  { code:"permit", labelTh:"ใบอนุญาต", labelEn:"Permits", sortOrder:5 },
  { code:"inspection", labelTh:"การตรวจสอบพื้นที่", labelEn:"Site Inspection", sortOrder:6 },
];
for (const fc of faqCats) {
  try {
    await conn.execute(`INSERT INTO faq_categories (code,labelTh,labelEn,sortOrder,isActive,createdAt,updatedAt) VALUES (?,?,?,?,1,NOW(),NOW()) ON DUPLICATE KEY UPDATE labelTh=VALUES(labelTh)`, [fc.code,fc.labelTh,fc.labelEn,fc.sortOrder]);
  } catch(e) {}
}
const faqData = [
  { faqId:"faq-001", cat:"general", qTh:"ระบบบริการอัจฉริยะคืออะไร", qEn:"What is the Smart Service System?", aTh:"ระบบบริการอัจฉริยะ กรมป่าไม้ เป็นระบบออนไลน์สำหรับยื่นคำขออนุญาตใช้ประโยชน์ในพื้นที่ป่าไม้ ติดตามสถานะ และรับใบอนุญาตผ่านระบบดิจิทัล", aEn:"The Forest Smart Service is an online system for submitting forest area utilization permit applications, tracking status, and receiving digital permits.", kw:["ระบบ","บริการ","อัจฉริยะ","smart service"] },
  { faqId:"faq-002", cat:"application", qTh:"ขั้นตอนการยื่นคำขอมีอะไรบ้าง", qEn:"What are the application steps?", aTh:"1. ลงทะเบียนเข้าสู่ระบบ 2. เลือกประเภทบริการ 3. กรอกข้อมูลคำขอ 4. อัปโหลดเอกสาร 5. ยืนยันและส่งคำขอ 6. รอการพิจารณา 7. ชำระค่าธรรมเนียม 8. รับใบอนุญาต", aEn:"1. Register/Login 2. Select service type 3. Fill application form 4. Upload documents 5. Submit 6. Wait for review 7. Pay fees 8. Receive permit", kw:["ขั้นตอน","ยื่น","คำขอ","application","steps"] },
  { faqId:"faq-003", cat:"documents", qTh:"ต้องเตรียมเอกสารอะไรบ้าง", qEn:"What documents are required?", aTh:"เอกสารพื้นฐาน: สำเนาบัตรประชาชน, สำเนาทะเบียนบ้าน, แผนที่แสดงที่ตั้ง, แผนการใช้ประโยชน์ เอกสารเพิ่มเติมขึ้นอยู่กับประเภทบริการ", aEn:"Basic documents: ID card copy, house registration, location map, utilization plan. Additional documents depend on service type.", kw:["เอกสาร","document","บัตรประชาชน","แผนที่"] },
  { faqId:"faq-004", cat:"payment", qTh:"ค่าธรรมเนียมมีเท่าไหร่", qEn:"How much are the fees?", aTh:"ค่าธรรมเนียมขึ้นอยู่กับประเภทบริการและขนาดพื้นที่ ประกอบด้วย ค่าธรรมเนียม ค่าภาคหลวง และค่าบำรุงป่า สามารถชำระผ่านธนาคาร QR PromptPay หรือเคาน์เตอร์เซอร์วิส", aEn:"Fees depend on service type and area size, including permit fees, royalties, and forest maintenance fees. Payment via bank transfer, QR PromptPay, or counter service.", kw:["ค่าธรรมเนียม","fee","ชำระ","payment"] },
  { faqId:"faq-005", cat:"permit", qTh:"ใบอนุญาตมีอายุกี่ปี", qEn:"How long is a permit valid?", aTh:"อายุใบอนุญาตขึ้นอยู่กับประเภทบริการ โดยทั่วไป 1-15 ปี สามารถต่ออายุได้ก่อนหมดอายุ 90 วัน", aEn:"Permit validity depends on service type, typically 1-15 years. Renewal can be requested 90 days before expiry.", kw:["ใบอนุญาต","permit","อายุ","validity","ต่ออายุ"] },
  { faqId:"faq-006", cat:"inspection", qTh:"การตรวจสอบพื้นที่ทำอย่างไร", qEn:"How does site inspection work?", aTh:"เจ้าหน้าที่จะนัดหมายตรวจสอบพื้นที่จริง โดยจะแจ้งวันเวลาล่วงหน้า ผู้ขอต้องนำเจ้าหน้าที่ไปยังพื้นที่ที่ขออนุญาต", aEn:"Officers will schedule a site inspection and notify you in advance. Applicants must guide officers to the requested area.", kw:["ตรวจสอบ","พื้นที่","inspection","นัดหมาย"] },
];
for (const fq of faqData) {
  try {
    await conn.execute(
      `INSERT INTO faq_entries (faqId,categoryCode,questionTh,questionEn,answerTh,answerEn,keywords,sortOrder,isActive,createdBy,createdAt,updatedAt) VALUES (?,?,?,?,?,?,?,1,1,?,NOW(),NOW()) ON DUPLICATE KEY UPDATE questionTh=VALUES(questionTh)`,
      [fq.faqId,fq.cat,fq.qTh,fq.qEn,fq.aTh,fq.aEn,JSON.stringify(fq.kw),adminUser.id]
    );
  } catch(e) {}
}
console.log(`  ✅ ${faqCats.length} FAQ categories, ${faqData.length} FAQ entries\n`);

// ===== 17. SEED AUTO-ASSIGN RULES =====
console.log("🔀 Creating auto-assign rules...");
let assignCount = 0;
for (let i = 0; i < provincialOfficers.length; i++) {
  const off = provincialOfficers[i];
  if(!off.province) continue;
  // Create rules for each service type for this officer's province
  for (let s = 0; s < SERVICE_TYPES.length; s++) {
    try {
      await conn.execute(
        `INSERT INTO auto_assign_rules (province,serviceType,assignToUserId,assignToUserName,priority,isActive,createdAt,updatedAt) VALUES (?,?,?,?,?,1,NOW(),NOW())`,
        [off.province,SERVICE_TYPES[s],off.id,off.name,i*10+s]
      );
      assignCount++;
    } catch(e) {}
  }
}
console.log(`  ✅ Total: ${assignCount} auto-assign rules\n`);

// ===== 18. SEED PERMISSIONS & ROLE PERMISSIONS =====
console.log("🔐 Creating permissions...");
const permData = [
  { code:"app.create", resource:"application", action:"create", desc:"สร้างคำขอใหม่", sens:"Normal", audit:"Standard" },
  { code:"app.view.own", resource:"application", action:"view", desc:"ดูคำขอของตนเอง", sens:"Normal", audit:"Standard" },
  { code:"app.view.all", resource:"application", action:"view_all", desc:"ดูคำขอทั้งหมด", sens:"High", audit:"Full" },
  { code:"app.review", resource:"application", action:"review", desc:"พิจารณาคำขอ", sens:"High", audit:"Full" },
  { code:"app.approve", resource:"application", action:"approve", desc:"อนุมัติคำขอ", sens:"Critical", audit:"Full" },
  { code:"app.reject", resource:"application", action:"reject", desc:"ปฏิเสธคำขอ", sens:"Critical", audit:"Full" },
  { code:"doc.upload", resource:"document", action:"upload", desc:"อัปโหลดเอกสาร", sens:"Normal", audit:"Standard" },
  { code:"doc.verify", resource:"document", action:"verify", desc:"ตรวจสอบเอกสาร", sens:"High", audit:"Full" },
  { code:"permit.issue", resource:"permit", action:"issue", desc:"ออกใบอนุญาต", sens:"Critical", audit:"Full" },
  { code:"permit.revoke", resource:"permit", action:"revoke", desc:"เพิกถอนใบอนุญาต", sens:"Critical", audit:"Full" },
  { code:"user.manage", resource:"user", action:"manage", desc:"จัดการผู้ใช้งาน", sens:"Critical", audit:"Full" },
  { code:"report.view", resource:"report", action:"view", desc:"ดูรายงาน", sens:"Normal", audit:"Standard" },
  { code:"report.export", resource:"report", action:"export", desc:"ส่งออกรายงาน", sens:"High", audit:"Full" },
  { code:"system.config", resource:"system", action:"configure", desc:"ตั้งค่าระบบ", sens:"Critical", audit:"Full" },
  { code:"inspection.create", resource:"inspection", action:"create", desc:"สร้างการตรวจสอบพื้นที่", sens:"Normal", audit:"Standard" },
  { code:"inspection.complete", resource:"inspection", action:"complete", desc:"บันทึกผลตรวจสอบ", sens:"High", audit:"Full" },
  { code:"checklist.verify", resource:"checklist", action:"verify", desc:"ตรวจสอบรายการ checklist", sens:"High", audit:"Full" },
];
for (const p of permData) {
  try {
    await conn.execute(`INSERT INTO permissions (code,resource,action,description,sensitivity,auditLevel,createdAt) VALUES (?,?,?,?,?,?,NOW()) ON DUPLICATE KEY UPDATE description=VALUES(description)`, [p.code,p.resource,p.action,p.desc,p.sens,p.audit]);
  } catch(e) {}
}

// Role permissions mapping
const rolePermMap = {
  "citizen": ["app.create","app.view.own","doc.upload"],
  "EXT-CITIZEN": ["app.create","app.view.own","doc.upload"],
  "RFD-PROV-PERMIT-RECEIVER": ["app.view.all","app.review","doc.verify","checklist.verify","inspection.create"],
  "RFD-PROV-PERMIT-APPROVER": ["app.view.all","app.review","app.approve","app.reject","doc.verify","checklist.verify","permit.issue"],
  "RFD-PROV-INSPECTOR": ["app.view.all","inspection.create","inspection.complete"],
  "RFD-PROV-LAND-REVIEWER": ["app.view.all","doc.verify","checklist.verify"],
  "RFD-PROV-LEGAL": ["app.view.all","doc.verify","checklist.verify"],
  "RFD-REG-PERMIT-SUPERVISOR": ["app.view.all","app.review","app.approve","doc.verify","report.view","report.export"],
  "RFD-REG-DIRECTOR": ["app.view.all","app.approve","app.reject","permit.issue","permit.revoke","report.view","report.export"],
  "RFD-HQ-PERMIT-APPROVER": ["app.view.all","app.approve","app.reject","permit.issue","permit.revoke","report.view","report.export"],
  "RFD-HQ-LAND-POLICY": ["app.view.all","doc.verify","report.view","report.export"],
  "RFD-HQ-LEGAL": ["app.view.all","doc.verify","checklist.verify","report.view"],
  "RFD-HQ-FINANCE": ["app.view.all","report.view","report.export"],
  "committee": ["app.view.all","app.approve","app.reject","report.view"],
  "RFD-SYS-ADMIN": permData.map(p=>p.code),
  "RFD-IAM-ADMIN": ["user.manage","system.config","report.view","report.export"],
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
// Service-type-specific legal check items (matching AreaLegalChecklist component)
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
// Document verification items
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
  const reviewer = app.matchingOfficer || pick(provincialOfficers.length>0?provincialOfficers:allOfficerLike);
  
  // Legal check items based on service type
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
  
  // Document verification items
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
    const reviewer = app.matchingOfficer || pick(provincialOfficers.length>0?provincialOfficers:allOfficerLike);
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
  {key:"system_version",value:"3.0.0",desc:"Current system version"},
];
for (const c of configs) {
  try { await conn.execute(`INSERT INTO system_config (configKey,configValue,description,updatedAt) VALUES (?,?,?,NOW()) ON DUPLICATE KEY UPDATE configValue=VALUES(configValue),updatedAt=NOW()`,[c.key,c.value,c.desc]); } catch(e) {}
}
console.log(`  ✅ ${configs.length} system configs\n`);

// ===== SUMMARY =====
console.log("==============================================");
console.log("🎉 Seed data creation complete! (v3)");
console.log("==============================================");
console.log(`  👤 Users:              ${allUsers.length}`);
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
