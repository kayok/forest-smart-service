import mysql from "mysql2/promise";
import crypto from "crypto";

import { readFileSync, existsSync } from 'fs';

// Load env from webdev env file
const envFiles = ['/opt/.manus/webdev.sh.env', '/home/ubuntu/.user_env'];
for (const envFile of envFiles) {
  if (existsSync(envFile)) {
    const content = readFileSync(envFile, 'utf-8');
    for (const line of content.split('\n')) {
      const match = line.match(/^export\s+([^=]+)="(.*)"$/);
      if (match) process.env[match[1]] = match[2];
    }
  }
}
const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error("DATABASE_URL not set");
  process.exit(1);
}

// Parse DATABASE_URL
const url = new URL(DATABASE_URL);
const conn = await mysql.createConnection({
  host: url.hostname,
  port: parseInt(url.port || "3306"),
  user: url.username,
  password: url.password,
  database: url.pathname.slice(1),
  ssl: { rejectUnauthorized: false },
});

// All roles from IAM SRS v2.1
const ROLES = [
  // Legacy roles
  { id: "citizen", tier: "External", labelTh: "ประชาชน", labelEn: "Citizen" },
  { id: "officer", tier: "Province", labelTh: "เจ้าหน้าที่ (Legacy)", labelEn: "Officer (Legacy)" },
  { id: "governor", tier: "Province", labelTh: "ผู้ว่าราชการ (Legacy)", labelEn: "Governor (Legacy)" },
  { id: "committee", tier: "HQ", labelTh: "คณะกรรมการ (Legacy)", labelEn: "Committee (Legacy)" },
  { id: "admin", tier: "HQ", labelTh: "ผู้ดูแลระบบ (Legacy)", labelEn: "Admin (Legacy)" },
  // HQ Roles
  { id: "RFD-SYS-ADMIN", tier: "HQ", labelTh: "ผู้ดูแลระบบ (System Admin)", labelEn: "System Administrator" },
  { id: "RFD-IAM-ADMIN", tier: "HQ", labelTh: "ผู้ดูแลระบบ IAM", labelEn: "IAM Administrator" },
  { id: "RFD-SEC-ADMIN", tier: "HQ", labelTh: "ผู้ดูแลความปลอดภัย", labelEn: "Security Administrator" },
  { id: "RFD-OPS-ADMIN", tier: "HQ", labelTh: "ผู้ดูแลระบบปฏิบัติการ", labelEn: "Operations Administrator" },
  { id: "RFD-HQ-PERMIT-POLICY", tier: "HQ", labelTh: "นักวิชาการนโยบายอนุญาต", labelEn: "Permit Policy Specialist" },
  { id: "RFD-HQ-PERMIT-APPROVER", tier: "HQ", labelTh: "ผู้อนุมัติส่วนกลาง", labelEn: "HQ Permit Approver" },
  { id: "RFD-HQ-LAND-POLICY", tier: "HQ", labelTh: "นักวิชาการที่ดินป่าไม้", labelEn: "Forest Land Policy Specialist" },
  { id: "RFD-HQ-LEGAL", tier: "HQ", labelTh: "นิติกรส่วนกลาง", labelEn: "HQ Legal Officer" },
  { id: "RFD-HQ-FINANCE", tier: "HQ", labelTh: "เจ้าหน้าที่การเงินส่วนกลาง", labelEn: "HQ Finance Officer" },
  { id: "RFD-HQ-AUDITOR", tier: "HQ", labelTh: "ผู้ตรวจสอบภายใน", labelEn: "Internal Auditor" },
  // Regional Roles
  { id: "RFD-REG-PERMIT-SUPERVISOR", tier: "Regional", labelTh: "หัวหน้าฝ่ายอนุญาตภาค", labelEn: "Regional Permit Supervisor" },
  { id: "RFD-REG-INSPECTION-LEAD", tier: "Regional", labelTh: "หัวหน้าฝ่ายตรวจสอบภาค", labelEn: "Regional Inspection Lead" },
  { id: "RFD-REG-FIRE-CONTROL", tier: "Regional", labelTh: "หัวหน้าฝ่ายไฟป่าภาค", labelEn: "Regional Fire Control" },
  { id: "RFD-REG-LAND-REVIEWER", tier: "Regional", labelTh: "ผู้ตรวจสอบที่ดินภาค", labelEn: "Regional Land Reviewer" },
  { id: "RFD-REG-DIRECTOR", tier: "Regional", labelTh: "ผู้อำนวยการสำนักภาค", labelEn: "Regional Director" },
  { id: "RFD-REG-SUPERVISOR", tier: "Regional", labelTh: "ผู้ตรวจราชการภาค", labelEn: "Regional Supervisor" },
  // Province Roles
  { id: "RFD-PROV-PERMIT-RECEIVER", tier: "Province", labelTh: "เจ้าหน้าที่รับคำขอจังหวัด", labelEn: "Provincial Permit Receiver" },
  { id: "RFD-PROV-PERMIT-APPROVER", tier: "Province", labelTh: "ผู้อนุมัติจังหวัด", labelEn: "Provincial Permit Approver" },
  { id: "RFD-PROV-INSPECTOR", tier: "Province", labelTh: "เจ้าหน้าที่ตรวจสอบจังหวัด", labelEn: "Provincial Inspector" },
  { id: "RFD-PROV-FIRE-OFFICER", tier: "Province", labelTh: "เจ้าหน้าที่ไฟป่าจังหวัด", labelEn: "Provincial Fire Officer" },
  { id: "RFD-PROV-LAND-REVIEWER", tier: "Province", labelTh: "ผู้ตรวจสอบที่ดินจังหวัด", labelEn: "Provincial Land Reviewer" },
  { id: "RFD-PROV-LEGAL", tier: "Province", labelTh: "นิติกรจังหวัด", labelEn: "Provincial Legal Officer" },
  { id: "RFD-PROV-FINANCE", tier: "Province", labelTh: "เจ้าหน้าที่การเงินจังหวัด", labelEn: "Provincial Finance Officer" },
  // External Roles
  { id: "EXT-CITIZEN", tier: "External", labelTh: "ประชาชนทั่วไป (ใหม่)", labelEn: "Citizen (New)" },
  { id: "EXT-BUSINESS-REP", tier: "External", labelTh: "ตัวแทนนิติบุคคล", labelEn: "Business Representative" },
  { id: "EXT-AGENCY-REVIEWER", tier: "External", labelTh: "ผู้ตรวจสอบหน่วยงานภายนอก", labelEn: "External Agency Reviewer" },
];

// Region and province mapping
const REGIONS = {
  "REG-01": { name: "สำนักจัดการทรัพยากรป่าไม้ที่ 1 (เชียงใหม่)", provinces: ["เชียงใหม่", "ลำพูน"] },
  "REG-02": { name: "สำนักจัดการทรัพยากรป่าไม้ที่ 2 (เชียงราย)", provinces: ["เชียงราย", "พะเยา"] },
  "REG-03": { name: "สำนักจัดการทรัพยากรป่าไม้ที่ 3 (ลำปาง)", provinces: ["ลำปาง", "แพร่"] },
  "REG-04": { name: "สำนักจัดการทรัพยากรป่าไม้ที่ 4 (ตาก)", provinces: ["ตาก", "กำแพงเพชร"] },
  "REG-09": { name: "สำนักจัดการทรัพยากรป่าไม้ที่ 9 (ชลบุรี)", provinces: ["ชลบุรี", "ระยอง"] },
};

// Org unit mapping
const ORG_UNITS = {
  HQ: "RFD-HQ",
  Regional: "RFD-REG-01",
  Province: "RFD-PROV-CM",
  External: "EXT-PUBLIC",
};

const testUsers = [];
let counter = 1;

for (const role of ROLES) {
  for (let i = 1; i <= 2; i++) {
    const openId = `test-${role.id.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${i}-${crypto.randomBytes(4).toString('hex')}`;
    const suffix = i === 1 ? "A" : "B";
    
    // Generate Thai names based on tier
    const thaiFirstNames = {
      HQ: ["สมชาย", "สมศรี", "วิชัย", "พรทิพย์", "ประสิทธิ์", "สุภาพร", "ธนกฤต", "อรุณี", "กิตติ", "นภาพร"],
      Regional: ["อนุชา", "ศิริพร", "ชัยวัฒน์", "กมลวรรณ", "สุรชัย", "ปิยะนุช"],
      Province: ["สมพงษ์", "จันทร์เพ็ญ", "วีระ", "สุกัญญา", "ประเสริฐ", "อัมพร", "ธีระ", "นิตยา"],
      External: ["ณัฐพล", "สุวิมล", "กฤษณะ", "พิมพ์ใจ", "อภิชาติ", "ดวงใจ"],
    };
    const thaiLastNames = ["ใจดี", "สุขสม", "รักป่า", "ป่าเขียว", "ธรรมชาติ", "สมบูรณ์", "พิทักษ์", "อนุรักษ์", "เจริญ", "มั่นคง"];
    
    const firstName = thaiFirstNames[role.tier][(counter - 1) % thaiFirstNames[role.tier].length];
    const lastName = thaiLastNames[(counter - 1) % thaiLastNames.length];
    const name = `${firstName} ${lastName}`;
    
    // Email
    const emailPrefix = role.id.toLowerCase().replace(/[^a-z0-9]/g, '.');
    const email = `test.${emailPrefix}.${i}@rfd.go.th`;
    
    // Province assignment
    let province = null;
    let regionCode = null;
    let orgUnitCode = null;
    let isCentralOfficer = false;
    let department = null;
    let position = null;
    
    if (role.tier === "HQ") {
      orgUnitCode = "RFD-HQ";
      isCentralOfficer = true;
      department = "กรมป่าไม้ (ส่วนกลาง)";
      province = "กรุงเทพมหานคร";
      position = role.labelTh;
    } else if (role.tier === "Regional") {
      const regionKeys = Object.keys(REGIONS);
      const regionKey = regionKeys[(counter - 1) % regionKeys.length];
      const region = REGIONS[regionKey];
      regionCode = regionKey;
      orgUnitCode = `RFD-${regionKey}`;
      province = region.provinces[i - 1] || region.provinces[0];
      department = region.name;
      position = role.labelTh;
      isCentralOfficer = false;
    } else if (role.tier === "Province") {
      const provList = ["เชียงใหม่", "กรุงเทพมหานคร", "ขอนแก่น", "สงขลา", "ชลบุรี", "นครราชสีมา", "เชียงราย"];
      province = provList[(counter - 1) % provList.length];
      orgUnitCode = "RFD-PROV";
      department = `สำนักงานป่าไม้จังหวัด${province}`;
      position = role.labelTh;
      isCentralOfficer = false;
    } else {
      // External
      orgUnitCode = "EXT-PUBLIC";
      province = i === 1 ? "กรุงเทพมหานคร" : "เชียงใหม่";
      department = null;
      position = null;
      isCentralOfficer = false;
    }
    
    const password = `RFD@Test${counter.toString().padStart(2, '0')}!`;
    
    testUsers.push({
      openId,
      name,
      email,
      phone: `08${(1000000 + counter).toString().slice(1)}`,
      role: role.id,
      province,
      regionCode,
      orgUnitCode,
      isCentralOfficer,
      department,
      position,
      password,
      roleLabelTh: role.labelTh,
      roleLabelEn: role.labelEn,
      tier: role.tier,
    });
    
    counter++;
  }
}

// Insert test users
console.log(`Inserting ${testUsers.length} test users...`);

for (const u of testUsers) {
  try {
    await conn.execute(
      `INSERT INTO users (openId, name, email, phone, role, province, regionCode, orgUnitCode, isCentralOfficer, department, position, isActive, preferredLanguage) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 'th')
       ON DUPLICATE KEY UPDATE role = VALUES(role), province = VALUES(province), regionCode = VALUES(regionCode), orgUnitCode = VALUES(orgUnitCode), isCentralOfficer = VALUES(isCentralOfficer), department = VALUES(department), position = VALUES(position)`,
      [u.openId, u.name, u.email, u.phone, u.role, u.province, u.regionCode, u.orgUnitCode, u.isCentralOfficer, u.department, u.position]
    );
  } catch (err) {
    console.error(`Failed to insert ${u.email} (${u.role}):`, err.message);
  }
}

// Save test user data to JSON for Word doc generation
const fs = await import("fs");
fs.writeFileSync("/home/ubuntu/test-users-data.json", JSON.stringify(testUsers, null, 2));

console.log(`\n✅ Inserted ${testUsers.length} test users`);
console.log(`📄 Test user data saved to /home/ubuntu/test-users-data.json`);

// Print summary
const tierCounts = {};
for (const u of testUsers) {
  tierCounts[u.tier] = (tierCounts[u.tier] || 0) + 1;
}
console.log("\nSummary by tier:");
for (const [tier, count] of Object.entries(tierCounts)) {
  console.log(`  ${tier}: ${count} users`);
}

await conn.end();
