// Seed Data Script for Forest Smart Service Platform (v2)
// Matches current schema with all constraints including pending_documents, isCentralOfficer, notification_preferences
// Run: node seed-data.mjs
import mysql from "mysql2/promise";

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) { console.error("DATABASE_URL not set"); process.exit(1); }

const conn = await mysql.createConnection(DATABASE_URL);
console.log("🌿 Forest Smart Service - Seed Data Script v2");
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
const ALL_STATUSES = ["draft","pending_documents","submitted","under_review","additional_docs_required","officer_approved","governor_review","governor_approved","committee_review","committee_approved","payment_pending","payment_completed","permit_issued","rejected","cancelled","expired"];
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
  seedUsers.push({ openId:`seed_citizen_${padNum(i,3)}`, name:randName(), email:`citizen${i}@forest-demo.th`, phone:randPhone(), citizenId:randCitizenId(), role:"citizen", department:null, position:null, province:PROVINCES[i%PROVINCES.length], isCentralOfficer:false, isActive:true, preferredLanguage:"th" });
}

// 8 Provincial Officers
const offProv = ["เชียงใหม่","ลำปาง","ขอนแก่น","นครราชสีมา","สุราษฎร์ธานี","สงขลา","กาญจนบุรี","เพชรบูรณ์"];
const offPos = ["นักวิชาการป่าไม้ชำนาญการ","นักวิชาการป่าไม้ปฏิบัติการ","เจ้าพนักงานป่าไม้ชำนาญงาน","นักวิชาการป่าไม้ชำนาญการพิเศษ"];
for (let i = 0; i < 8; i++) {
  seedUsers.push({ openId:`seed_officer_${padNum(i+1,3)}`, name:randName(), email:`officer${i+1}@forest-demo.th`, phone:randPhone(), citizenId:randCitizenId(), role:"officer", department:"กรมป่าไม้", position:pick(offPos), province:offProv[i], isCentralOfficer:false, isActive:true, preferredLanguage:"th" });
}

// 2 Central Officers
for (let i = 1; i <= 2; i++) {
  seedUsers.push({ openId:`seed_central_${padNum(i,3)}`, name:randName(), email:`central${i}@forest-demo.th`, phone:randPhone(), citizenId:randCitizenId(), role:"officer", department:"กรมป่าไม้ (ส่วนกลาง)", position:pick(["ผู้อำนวยการส่วนอนุญาตใช้ประโยชน์พื้นที่ป่าไม้","หัวหน้ากลุ่มงานพิจารณาคำขอ"]), province:"กรุงเทพมหานคร", isCentralOfficer:true, isActive:true, preferredLanguage:"th" });
}

// 2 Governors
for (let i = 0; i < 2; i++) {
  seedUsers.push({ openId:`seed_governor_${padNum(i+1,3)}`, name:randName(), email:`governor${i+1}@forest-demo.th`, phone:randPhone(), citizenId:randCitizenId(), role:"governor", department:"สำนักจัดการทรัพยากรป่าไม้", position:"ผู้อำนวยการสำนักจัดการทรัพยากรป่าไม้", province:["เชียงใหม่","ขอนแก่น"][i], isCentralOfficer:false, isActive:true, preferredLanguage:"th" });
}

// 2 Committee
for (let i = 1; i <= 2; i++) {
  seedUsers.push({ openId:`seed_committee_${padNum(i,3)}`, name:randName(), email:`committee${i}@forest-demo.th`, phone:randPhone(), citizenId:randCitizenId(), role:"committee", department:"คณะกรรมการพิจารณาการใช้ประโยชน์ในเขตป่าสงวนแห่งชาติ", position:pick(["กรรมการผู้ทรงคุณวุฒิ","ประธานคณะอนุกรรมการ"]), province:null, isCentralOfficer:false, isActive:true, preferredLanguage:"th" });
}

// 1 Admin
seedUsers.push({ openId:"seed_admin_001", name:"ผู้ดูแลระบบ (Demo)", email:"admin@forest-demo.th", phone:randPhone(), citizenId:randCitizenId(), role:"admin", department:"ศูนย์เทคโนโลยีสารสนเทศและการสื่อสาร", position:"ผู้ดูแลระบบ", province:"กรุงเทพมหานคร", isCentralOfficer:true, isActive:true, preferredLanguage:"th" });

for (const u of seedUsers) {
  try {
    await conn.execute(
      `INSERT INTO users (openId,name,email,phone,citizenId,role,department,position,province,isCentralOfficer,isActive,preferredLanguage,createdAt,updatedAt,lastSignedIn) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,DATE_SUB(NOW(),INTERVAL ? DAY),DATE_SUB(NOW(),INTERVAL ? DAY),DATE_SUB(NOW(),INTERVAL ? DAY))`,
      [u.openId,u.name,u.email,u.phone,u.citizenId,u.role,u.department,u.position,u.province,u.isCentralOfficer?1:0,u.isActive?1:0,u.preferredLanguage,randInt(30,365),randInt(0,14),randInt(0,7)]
    );
    console.log(`  ✅ ${u.role}: ${u.name} [${u.province||'ไม่ระบุ'}]${u.isCentralOfficer?' (ส่วนกลาง)':''}`);
  } catch(e) { console.log(`  ⚠ ${u.openId}: ${e.message.slice(0,60)}`); }
}

const [allUsers] = await conn.execute("SELECT id,openId,role,name,province,isCentralOfficer FROM users WHERE openId LIKE 'seed_%' ORDER BY id");
const citizens = allUsers.filter(u=>u.role==="citizen");
const officers = allUsers.filter(u=>u.role==="officer"&&!u.isCentralOfficer);
const centralOff = allUsers.filter(u=>u.role==="officer"&&u.isCentralOfficer);
const governors = allUsers.filter(u=>u.role==="governor");
const committees = allUsers.filter(u=>u.role==="committee");
console.log(`\n  Total: ${allUsers.length} users\n`);

// ===== 2. SEED APPLICATIONS =====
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

  // Distribute statuses realistically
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

  const matchingOfficer = officers.find(o=>o.province===province) || pick(officers);

  try {
    const [result] = await conn.execute(
      `INSERT INTO applications (applicationNumber,applicantId,serviceType,status,applicantType,applicantName,companyName,purpose,locationProvince,locationDistrict,locationSubdistrict,areaSize,forestAreaName,permitDuration,formData,currentOfficerId,slaDeadline,submittedAt,createdAt,updatedAt) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,DATE_ADD(NOW(),INTERVAL 90 DAY),${submittedDaysAgo!==null?`DATE_SUB(NOW(),INTERVAL ${submittedDaysAgo} DAY)`:'NULL'},DATE_SUB(NOW(),INTERVAL ? DAY),DATE_SUB(NOW(),INTERVAL ? DAY))`,
      [appNumber,citizen.id,serviceType,status,isJuristic?"juristic":"individual",applicantName,isJuristic?applicantName:null,purpose,province,district,subdistrict,areaSize,pick(FOREST_AREAS),permitDuration,formData,matchingOfficer?.id||null,createdDaysAgo,randInt(0,createdDaysAgo)]
    );
    appIds.push(result.insertId);
    appMap[result.insertId] = {appNumber,status,citizen,province,serviceType,applicantName,matchingOfficer,isJuristic};
    console.log(`  ✅ ${appNumber} | ${serviceType} | ${status} | ${province}`);
  } catch(e) { console.log(`  ⚠ ${appNumber}: ${e.message.slice(0,60)}`); }
}
console.log(`\n  Total: ${appIds.length} applications\n`);

// ===== 3. SEED DOCUMENTS =====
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
for (const appId of appIds) {
  const app = appMap[appId];
  if(app.status==="draft") continue;
  const numDocs = app.status==="pending_documents" ? randInt(1,2) : randInt(3,5);
  for (let d = 0; d < numDocs; d++) {
    const docType = DOC_TYPES[d%DOC_TYPES.length];
    const isImage = docType==="photos";
    const ext = isImage?pick(["jpg","png"]):"pdf";
    const fileName = `${docType}_${padNum(d+1,2)}.${ext}`;
    const fileKey = `apps/${appId}/docs/${fileName}`;
    const fileUrl = SAMPLE_CDN_URLS[docType] || SAMPLE_CDN_URLS.supplementary;
    try {
      await conn.execute(
        `INSERT INTO application_documents (applicationId,documentType,fileName,fileUrl,fileKey,fileSize,mimeType,uploadedBy,createdAt) VALUES (?,?,?,?,?,?,?,?,DATE_SUB(NOW(),INTERVAL ? DAY))`,
        [appId,docType,fileName,fileUrl,fileKey,randInt(50000,5000000),isImage?`image/${ext==="jpg"?"jpeg":ext}`:"application/pdf",app.citizen.id,randInt(1,200)]
      );
      docCount++;
    } catch(e) {}
  }
}
console.log(`  ✅ Total: ${docCount} documents\n`);

// ===== 4. SEED WORKFLOW =====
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
    else if(s<=2){actionBy=app.matchingOfficer?.id||pick(officers).id;actionByRole="officer";}
    else if(s<=4){actionBy=pick(governors).id;actionByRole="governor";}
    else if(s<=6){actionBy=pick(committees).id;actionByRole="committee";}
    else{actionBy=app.matchingOfficer?.id||pick(officers).id;actionByRole="officer";}
    try {
      await conn.execute(
        `INSERT INTO application_workflow (applicationId,fromStatus,toStatus,actionBy,actionByRole,actionType,comments,createdAt) VALUES (?,?,?,?,?,?,?,DATE_SUB(NOW(),INTERVAL ? DAY))`,
        [appId,statusFlow[s],statusFlow[s+1],actionBy,actionByRole,"status_change",pick(["ดำเนินการตามขั้นตอน","ตรวจสอบเอกสารครบถ้วน","อนุมัติตามระเบียบ","ผ่านการพิจารณา","เห็นชอบตามที่เสนอ",null]),randInt(1,200)]
      );
      wfCount++;
    } catch(e) {}
  }
  if(app.status==="rejected") {
    try { await conn.execute(`INSERT INTO application_workflow (applicationId,fromStatus,toStatus,actionBy,actionByRole,actionType,comments,createdAt) VALUES (?,'under_review','rejected',?,'officer','reject',?,DATE_SUB(NOW(),INTERVAL ? DAY))`,[appId,app.matchingOfficer?.id||pick(officers).id,pick(["เอกสารไม่ครบถ้วน","ไม่ผ่านเกณฑ์การพิจารณา","พื้นที่ไม่อยู่ในเขตที่อนุญาต"]),randInt(1,100)]); wfCount++; } catch(e) {}
  }
}
console.log(`  ✅ Total: ${wfCount} workflow entries\n`);

// ===== 5. SEED PAYMENTS =====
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

// ===== 6. SEED PERMITS =====
console.log("📜 Creating permits...");
let permitCount = 0;
for (const appId of appIds) {
  const app = appMap[appId];
  if(app.status!=="permit_issued"&&app.status!=="expired") continue;
  const permitNum = `PRM-${new Date().getFullYear()}-${padNum(permitCount+1,5)}`;
  const issuedDays = randInt(10,200);
  const expiryDays = 365*randInt(1,5);
  const pStatus = app.status==="expired"?"expired":"active";
  const issuer = pick([...officers,...centralOff]);
  const vCode = `VRF${padNum(randInt(100000,999999),6)}${String.fromCharCode(65+randInt(0,25))}`;
  try {
    await conn.execute(
      `INSERT INTO permits (applicationId,permitNumber,serviceType,holderName,holderId,issuedDate,expiryDate,status,digitalSignatureHash,verificationCode,signedBy,signedAt,issuedBy,createdAt,updatedAt) VALUES (?,?,?,?,?,DATE_SUB(NOW(),INTERVAL ? DAY),DATE_ADD(NOW(),INTERVAL ? DAY),?,?,?,?,DATE_SUB(NOW(),INTERVAL ? DAY),?,DATE_SUB(NOW(),INTERVAL ? DAY),NOW())`,
      [appId,permitNum,app.serviceType,app.applicantName,app.citizen.id,issuedDays,pStatus==="expired"?-randInt(1,30):expiryDays,pStatus,`sha256:${Array.from({length:64},()=>'0123456789abcdef'[randInt(0,15)]).join('')}`,vCode,pick(governors).name||"ผู้อำนวยการสำนัก",issuedDays,issuer.id,issuedDays]
    );
    permitCount++;
    console.log(`  ✅ ${permitNum} | ${app.serviceType} | ${pStatus} | ${vCode}`);
  } catch(e) { console.log(`  ⚠ ${permitNum}: ${e.message.slice(0,60)}`); }
}
console.log(`\n  Total: ${permitCount} permits\n`);

// ===== 7. SEED NOTIFICATIONS =====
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
// Officer notifications
for (const off of [...officers,...centralOff]) {
  try {
    await conn.execute(`INSERT INTO notifications (userId,type,titleTh,titleEn,messageTh,messageEn,isRead,channel,createdAt) VALUES (?,'system','มีคำขอใหม่รอพิจารณา','New Applications Pending','มีคำขอใหม่ที่รอการพิจารณาในระบบ','New applications pending review.',?,?,'in_app',DATE_SUB(NOW(),INTERVAL ? DAY))`,[off.id,Math.random()>0.5?1:0,randInt(0,14)]);
    notifCount++;
  } catch(e) {}
}
console.log(`  ✅ Total: ${notifCount} notifications\n`);

// ===== 8. SEED AUDIT LOGS =====
console.log("📋 Creating audit logs...");
let auditCount = 0;
const auditActions = ["create","update","view","approve","reject","assign","upload","delete","login","export"];
const auditResources = ["application","document","payment","permit","user","system"];
for (let i = 0; i < 80; i++) {
  const user = pick(allUsers);
  const action = pick(auditActions);
  const resource = pick(auditResources);
  const app = appIds.length>0 ? appMap[pick(appIds)] : null;
  try {
    await conn.execute(
      `INSERT INTO audit_logs (userId,userName,action,resource,resourceId,details,ipAddress,createdAt) VALUES (?,?,?,?,?,?,?,DATE_SUB(NOW(),INTERVAL ? DAY))`,
      [user.id,user.name,action,resource,app?.appNumber||`SYS-${padNum(i,4)}`,JSON.stringify({action,resource,province:app?.province||user.province}),`${randInt(10,223)}.${randInt(0,255)}.${randInt(0,255)}.${randInt(1,254)}`,randInt(0,180)]
    );
    auditCount++;
  } catch(e) {}
}
console.log(`  ✅ Total: ${auditCount} audit logs\n`);

// ===== 9. SEED NOTIFICATION PREFERENCES =====
console.log("⚙️ Creating notification preferences...");
let prefCount = 0;
for (const user of allUsers) {
  try {
    await conn.execute(
      `INSERT INTO notification_preferences (userId,emailEnabled,smsEnabled,inAppEnabled,statusChangeNotify,paymentNotify,permitExpiryNotify,slaWarningNotify,documentRequestNotify,emailAddress,phoneNumber,updatedAt) VALUES (?,?,?,1,1,1,1,1,1,?,?,NOW()) ON DUPLICATE KEY UPDATE updatedAt=NOW()`,
      [user.id,Math.random()>0.3?1:0,Math.random()>0.6?1:0,`${user.openId}@forest-demo.th`,randPhone()]
    );
    prefCount++;
  } catch(e) {}
}
console.log(`  ✅ Total: ${prefCount} preferences\n`);

// ===== 10. SYSTEM CONFIG =====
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
  {key:"system_version",value:"2.0.0",desc:"Current system version"},
];
for (const c of configs) {
  try { await conn.execute(`INSERT INTO system_config (configKey,configValue,description,updatedAt) VALUES (?,?,?,NOW()) ON DUPLICATE KEY UPDATE configValue=VALUES(configValue),updatedAt=NOW()`,[c.key,c.value,c.desc]); } catch(e) {}
}
console.log(`  ✅ ${configs.length} system configs\n`);

// ===== SUMMARY =====
console.log("==============================================");
console.log("🎉 Seed data creation complete!");
console.log("==============================================");
console.log(`  👤 Users:          ${allUsers.length}`);
console.log(`  📝 Applications:   ${appIds.length}`);
console.log(`  📎 Documents:      ${docCount}`);
console.log(`  🔄 Workflows:      ${wfCount}`);
console.log(`  💰 Payments:       ${payCount}`);
console.log(`  📜 Permits:        ${permitCount}`);
console.log(`  🔔 Notifications:  ${notifCount}`);
console.log(`  📋 Audit Logs:     ${auditCount}`);
console.log(`  ⚙️  Preferences:    ${prefCount}`);
console.log(`  🔧 System Config:  ${configs.length}`);
console.log("==============================================\n");
console.log("💡 Seed users have openId prefix 'seed_' for easy cleanup");
console.log("💡 Run: node cleanup-seed.mjs to remove all seed data\n");

await conn.end();
