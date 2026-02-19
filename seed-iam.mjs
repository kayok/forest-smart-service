import mysql from "mysql2/promise";
import dotenv from "dotenv";
dotenv.config();

const conn = await mysql.createConnection(process.env.DATABASE_URL);

// ─── Permissions (from Sheet 06_Permission_Catalog) ───
const PERMISSIONS = [
  // service
  ["service:read","service","read","Read service catalog","Normal","Standard"],
  // case
  ["case:create","case","create","Create new case/application","Normal","Standard"],
  ["case:read","case","read","Read case details","Normal","Standard"],
  ["case:update","case","update","Update case data","Normal","Standard"],
  ["case:submit","case","submit","Submit case for review","Normal","Standard"],
  ["case:search","case","search","Search cases","Normal","Standard"],
  ["case:assign","case","assign","Assign case to officer","Normal","Standard"],
  ["case:comment","case","comment","Add comments to case","Normal","Standard"],
  ["case:recommend","case","recommend","Recommend case action","Normal","Standard"],
  ["case:approve","case","approve","Approve case","High","Full"],
  ["case:reject","case","reject","Reject case","Normal","Standard"],
  ["case:close","case","close","Close case","Normal","Standard"],
  ["case:reopen","case","reopen","Reopen closed case","Normal","Standard"],
  // document
  ["document:upload","document","upload","Upload documents","Normal","Standard"],
  ["document:read","document","read","Read/view documents","Normal","Standard"],
  ["document:download","document","download","Download documents","Normal","Standard"],
  ["document:delete","document","delete","Delete documents","Normal","Standard"],
  ["document:classify","document","classify","Classify document type","Normal","Standard"],
  // inspection
  ["inspection:schedule","inspection","schedule","Schedule site inspection","Normal","Standard"],
  ["inspection:read","inspection","read","Read inspection details","Normal","Standard"],
  ["inspection:record","inspection","record","Record inspection results","Normal","Standard"],
  ["inspection:submit","inspection","submit","Submit inspection report","Normal","Standard"],
  ["inspection:edit","inspection","edit","Edit inspection data","Normal","Standard"],
  ["inspection:export","inspection","export","Export inspection data","Normal","Standard"],
  // gis
  ["gis:layer_read","gis","layer_read","Read GIS layers","Normal","Standard"],
  ["gis:area_check","gis","area_check","Check area boundaries","Normal","Standard"],
  ["gis:export","gis","export","Export GIS data","Normal","Standard"],
  // sla
  ["sla:read","sla","read","Read SLA status","Normal","Standard"],
  ["sla:extend","sla","extend","Extend SLA deadline","Normal","Standard"],
  ["sla:override","sla","override","Override SLA settings","Normal","Standard"],
  // payment
  ["payment:calculate","payment","calculate","Calculate fees","Normal","Standard"],
  ["payment:initiate","payment","initiate","Initiate payment","Normal","Standard"],
  ["payment:read","payment","read","Read payment details","Normal","Standard"],
  ["payment:reconcile","payment","reconcile","Reconcile payments","Normal","Standard"],
  ["payment:refund","payment","refund","Process refund","High","Full"],
  ["payment:export","payment","export","Export payment data","Normal","Standard"],
  // permit
  ["permit:read","permit","read","Read permit details","Normal","Standard"],
  ["permit:issue","permit","issue","Issue permit","Normal","Standard"],
  ["permit:download","permit","download","Download permit","Normal","Standard"],
  ["permit:revoke","permit","revoke","Revoke permit","High","Full"],
  ["permit:reissue","permit","reissue","Reissue permit","Normal","Standard"],
  ["permit:verify_public","permit","verify_public","Public permit verification","Normal","Standard"],
  // vc (verifiable credentials)
  ["vc:read","vc","read","Read verifiable credentials","Normal","Standard"],
  ["vc:issue","vc","issue","Issue verifiable credentials","Normal","Standard"],
  ["vc:revoke","vc","revoke","Revoke verifiable credentials","High","Full"],
  ["vc:status_check","vc","status_check","Check VC status","Normal","Standard"],
  // report
  ["report:view","report","view","View reports","Normal","Standard"],
  ["report:export","report","export","Export reports","Normal","Standard"],
  ["report:schedule","report","schedule","Schedule reports","Normal","Standard"],
  // audit
  ["audit:read","audit","read","Read audit logs","High","Full"],
  ["audit:export","audit","export","Export audit logs","High","Full"],
  ["audit:archive","audit","archive","Archive audit logs","High","Full"],
  // user management
  ["user:create","user","create","Create users","High","Full"],
  ["user:read","user","read","Read user profiles","Normal","Standard"],
  ["user:update","user","update","Update user profiles","Normal","Standard"],
  ["user:delete","user","delete","Delete/deactivate users","High","Full"],
  ["user:assign_role","user","assign_role","Assign roles to users","High","Full"],
  ["user:export","user","export","Export user data","High","Full"],
  // rbac
  ["rbac:read","rbac","read","Read RBAC configuration","Normal","Standard"],
  ["rbac:update","rbac","update","Update RBAC configuration","High","Full"],
  // abac
  ["abac:read","abac","read","Read ABAC policies","Normal","Standard"],
  ["abac:update","abac","update","Update ABAC policies","High","Full"],
  // security
  ["security:mfa_enroll","security","mfa_enroll","Enroll MFA","Normal","Standard"],
  ["security:key_rotate","security","key_rotate","Rotate security keys","High","Full"],
  ["security:ip_allowlist","security","ip_allowlist","Manage IP allowlist","High","Full"],
  // pii
  ["pii:read","pii","read","Read PII data","High","Full"],
  ["pii:export_masked","pii","export_masked","Export masked PII","High","Full"],
  ["pii:export_full","pii","export_full","Export full PII (restricted)","Critical","Full"],
  // integration
  ["integration:bizportal_read","integration","bizportal_read","Read BizPortal data","Normal","Standard"],
  ["integration:bizportal_write","integration","bizportal_write","Write BizPortal data","Normal","Standard"],
  ["integration:dds_read","integration","dds_read","Read DDS data","Normal","Standard"],
  // system
  ["system:config_read","system","config_read","Read system config","Normal","Standard"],
  ["system:config_update","system","config_update","Update system config","High","Full"],
  ["system:backup","system","backup","System backup","High","Full"],
  ["system:monitoring","system","monitoring","System monitoring","Normal","Standard"],
  // notification
  ["notification:send","notification","send","Send notifications","Normal","Standard"],
  ["notification:manage","notification","manage","Manage notification settings","Normal","Standard"],
  // workflow
  ["workflow:comment","workflow","comment","Add workflow comments","Normal","Standard"],
  ["workflow:forward","workflow","forward","Forward workflow to next step","Normal","Standard"],
  // breakglass
  ["breakglass:activate","breakglass","activate","Activate break-glass access","Critical","Full"],
  ["breakglass:deactivate","breakglass","deactivate","Deactivate break-glass access","Critical","Full"],
];

console.log(`Inserting ${PERMISSIONS.length} permissions...`);
for (const [code, resource, action, desc, sensitivity, auditLevel] of PERMISSIONS) {
  await conn.execute(
    `INSERT IGNORE INTO permissions (code, resource, action, description, sensitivity, auditLevel) VALUES (?, ?, ?, ?, ?, ?)`,
    [code, resource, action, desc, sensitivity, auditLevel]
  );
}

// ─── Role Permission Bundles (from Sheet 07) ───
const ROLE_PERMS = {
  // External
  "EXT-CITIZEN": ["service:read","case:create","case:read","case:update","case:submit","document:upload","document:read","payment:initiate","payment:read","permit:read","permit:download","permit:verify_public"],
  "EXT-BUSINESS-REP": ["service:read","case:create","case:read","case:update","case:submit","case:search","document:upload","document:read","payment:initiate","payment:read","permit:read","permit:download","permit:verify_public","permit:reissue"],
  "EXT-AGENCY-REVIEWER": ["case:read","case:comment","document:read","inspection:read","gis:layer_read"],
  // Province
  "RFD-PROV-PERMIT-RECEIVER": ["case:search","case:read","case:update","workflow:comment","case:assign","sla:read","document:read","document:download","notification:send"],
  "RFD-PROV-PERMIT-APPROVER": ["case:read","case:approve","case:reject","permit:issue","permit:revoke","vc:issue","vc:revoke","audit:read","document:read","document:download"],
  "RFD-PROV-INSPECTOR": ["case:read","inspection:schedule","inspection:read","inspection:record","inspection:submit","inspection:edit","inspection:export","gis:layer_read","gis:area_check","gis:export","document:upload","document:read"],
  "RFD-PROV-FIRE-OFFICER": ["case:read","inspection:read","inspection:record","gis:layer_read","gis:area_check","report:view","notification:send"],
  "RFD-PROV-LAND-REVIEWER": ["case:read","document:read","document:download","gis:layer_read","gis:area_check","gis:export","case:comment"],
  "RFD-PROV-LEGAL": ["case:read","document:read","case:comment","audit:read","report:view"],
  "RFD-PROV-FINANCE": ["case:read","payment:calculate","payment:read","payment:reconcile","payment:refund","payment:export","report:view"],
  // Regional
  "RFD-REG-PERMIT-SUPERVISOR": ["case:search","case:read","case:assign","case:comment","case:recommend","sla:read","sla:extend","document:read","document:download","report:view","notification:send"],
  "RFD-REG-INSPECTION-LEAD": ["case:read","inspection:schedule","inspection:read","inspection:record","inspection:submit","inspection:edit","inspection:export","gis:layer_read","gis:area_check","gis:export","report:view"],
  "RFD-REG-FIRE-CONTROL": ["case:read","inspection:read","inspection:record","gis:layer_read","gis:area_check","report:view","report:export","notification:send"],
  "RFD-REG-LAND-REVIEWER": ["case:read","document:read","document:download","gis:layer_read","gis:area_check","gis:export","case:comment","report:view"],
  "RFD-REG-DIRECTOR": ["case:search","case:read","case:approve","case:reject","report:view","report:export","report:schedule","sla:extend","audit:read"],
  "RFD-REG-SUPERVISOR": ["case:search","case:read","case:assign","case:comment","case:recommend","sla:read","report:view","document:read","notification:send"],
  // HQ
  "RFD-HQ-PERMIT-POLICY": ["case:read","case:search","document:read","report:view","report:export","system:config_read","sla:read","sla:override"],
  "RFD-HQ-PERMIT-APPROVER": ["case:read","case:approve","case:reject","permit:issue","permit:revoke","permit:reissue","vc:issue","vc:revoke","audit:read","document:read","document:download","report:view"],
  "RFD-HQ-LAND-POLICY": ["case:read","document:read","gis:layer_read","gis:area_check","gis:export","report:view","report:export","system:config_read"],
  "RFD-HQ-LEGAL": ["case:read","document:read","case:comment","audit:read","report:view","report:export"],
  "RFD-HQ-FINANCE": ["case:read","payment:calculate","payment:read","payment:reconcile","payment:refund","payment:export","report:view","report:export","report:schedule"],
  "RFD-HQ-AUDITOR": ["audit:read","audit:export","audit:archive","report:view","report:export","pii:export_masked","case:read","document:read"],
  // Admin
  "RFD-IAM-ADMIN": ["user:create","user:read","user:update","user:delete","user:assign_role","user:export","rbac:read","rbac:update","abac:read","abac:update","security:mfa_enroll","security:key_rotate","audit:read","system:config_read","system:config_update"],
  "RFD-SEC-ADMIN": ["security:mfa_enroll","security:key_rotate","security:ip_allowlist","audit:read","audit:export","system:monitoring","user:read"],
  "RFD-OPS-ADMIN": ["system:monitoring","system:config_read","system:backup","audit:read","report:view","notification:manage"],
  "RFD-SYS-ADMIN": PERMISSIONS.map(p => p[0]), // All permissions
};

// Also map old roles to new permission sets for backward compatibility
const OLD_ROLE_MAPPING = {
  "citizen": "EXT-CITIZEN",
  "officer": "RFD-PROV-PERMIT-RECEIVER",
  "governor": "RFD-REG-DIRECTOR",
  "committee": "RFD-HQ-PERMIT-APPROVER",
  "admin": "RFD-SYS-ADMIN",
};

console.log("Inserting role_permissions...");
for (const [roleId, perms] of Object.entries(ROLE_PERMS)) {
  for (const permCode of perms) {
    await conn.execute(
      `INSERT IGNORE INTO role_permissions (roleId, permissionCode, isGranted) VALUES (?, ?, TRUE)`,
      [roleId, permCode]
    );
  }
}
// Also insert for old role names
for (const [oldRole, newRole] of Object.entries(OLD_ROLE_MAPPING)) {
  const perms = ROLE_PERMS[newRole] || [];
  for (const permCode of perms) {
    await conn.execute(
      `INSERT IGNORE INTO role_permissions (roleId, permissionCode, isGranted) VALUES (?, ?, TRUE)`,
      [oldRole, permCode]
    );
  }
}

// ─── Org Units (from Sheet 16) ───
const ORG_UNITS = [
  ["RFD-HQ","HQ","กรมป่าไม้ (กรุงเทพฯ)","National",null],
  ["REG-01","Regional","สำนักจัดการทรัพยากรป่าไม้ที่ 1 (เชียงใหม่)","เชียงใหม่, ลำพูน",null],
  ["REG-01A","Regional Branch","สำนักจัดการทรัพยากรป่าไม้ที่ 1 สาขาแม่ฮ่องสอน","แม่ฮ่องสอน","REG-01"],
  ["REG-02","Regional","สำนักจัดการทรัพยากรป่าไม้ที่ 2 (เชียงราย)","เชียงราย, พะเยา",null],
  ["REG-03","Regional","สำนักจัดการทรัพยากรป่าไม้ที่ 3 (ลำปาง)","ลำปาง, อุตรดิตถ์",null],
  ["REG-03A","Regional Branch","สำนักจัดการทรัพยากรป่าไม้ที่ 3 สาขาแพร่","แพร่, น่าน","REG-03"],
  ["REG-04","Regional","สำนักจัดการทรัพยากรป่าไม้ที่ 4 (ตาก)","ตาก, สุโขทัย, กำแพงเพชร",null],
  ["REG-04A","Regional Branch","สำนักจัดการทรัพยากรป่าไม้ที่ 4 สาขานครสวรรค์","นครสวรรค์, พิจิตร, อุทัยธานี","REG-04"],
  ["REG-04B","Regional Branch","สำนักจัดการทรัพยากรป่าไม้ที่ 4 สาขาพิษณุโลก","พิษณุโลก, เพชรบูรณ์","REG-04"],
  ["REG-05","Regional","สำนักจัดการทรัพยากรป่าไม้ที่ 5 (สระบุรี)","สระบุรี, ปทุมธานี, พระนครศรีอยุธยา, นนทบุรี, อ่างทอง, สิงห์บุรี, ชัยนาท, ลพบุรี",null],
  ["REG-06","Regional","สำนักจัดการทรัพยากรป่าไม้ที่ 6 (อุดรธานี)","อุดรธานี, เลย, หนองบัวลำภู, หนองคาย, บึงกาฬ",null],
  ["REG-06A","Regional Branch","สำนักจัดการทรัพยากรป่าไม้ที่ 6 สาขานครพนม","นครพนม, สกลนคร","REG-06"],
  ["REG-07","Regional","สำนักจัดการทรัพยากรป่าไม้ที่ 7 (ขอนแก่น)","ขอนแก่น, มหาสารคาม, กาฬสินธุ์, ร้อยเอ็ด, มุกดาหาร",null],
  ["REG-07A","Regional Branch","สำนักจัดการทรัพยากรป่าไม้ที่ 7 สาขาอุบลราชธานี","อุบลราชธานี, อำนาจเจริญ, ยโสธร, ศรีสะเกษ","REG-07"],
  ["REG-08","Regional","สำนักจัดการทรัพยากรป่าไม้ที่ 8 (นครราชสีมา)","นครราชสีมา, สุรินทร์, บุรีรัมย์, ชัยภูมิ",null],
  ["REG-09","Regional","สำนักจัดการทรัพยากรป่าไม้ที่ 9 (ชลบุรี)","ชลบุรี, ระยอง, จันทบุรี, ตราด",null],
  ["REG-09A","Regional Branch","สำนักจัดการทรัพยากรป่าไม้ที่ 9 สาขาปราจีนบุรี","ปราจีนบุรี, สระแก้ว, นครนายก, ฉะเชิงเทรา","REG-09"],
  ["REG-10","Regional","สำนักจัดการทรัพยากรป่าไม้ที่ 10 (ราชบุรี)","ราชบุรี, กาญจนบุรี, นครปฐม, สุพรรณบุรี, สมุทรปราการ",null],
  ["REG-10A","Regional Branch","สำนักจัดการทรัพยากรป่าไม้ที่ 10 สาขาเพชรบุรี","เพชรบุรี, ประจวบคีรีขันธ์, สมุทรสงคราม, สมุทรสาคร","REG-10"],
  ["REG-11","Regional","สำนักจัดการทรัพยากรป่าไม้ที่ 11 (สุราษฎร์ธานี)","สุราษฎร์ธานี, ชุมพร, ระนอง",null],
  ["REG-12","Regional","สำนักจัดการทรัพยากรป่าไม้ที่ 12 (นครศรีธรรมราช)","นครศรีธรรมราช, ตรัง, พัทลุง",null],
  ["REG-12A","Regional Branch","สำนักจัดการทรัพยากรป่าไม้ที่ 12 สาขากระบี่","กระบี่, พังงา, ภูเก็ต","REG-12"],
  ["REG-13","Regional","สำนักจัดการทรัพยากรป่าไม้ที่ 13 (สงขลา)","สงขลา, สตูล, ปัตตานี",null],
  ["REG-13A","Regional Branch","สำนักจัดการทรัพยากรป่าไม้ที่ 13 สาขานราธิวาส","นราธิวาส, ยะลา","REG-13"],
];

console.log(`Inserting ${ORG_UNITS.length} org units...`);
for (const [code, unitType, name, coverage, parentCode] of ORG_UNITS) {
  await conn.execute(
    `INSERT IGNORE INTO org_units (code, unitType, name, coverage, parentCode) VALUES (?, ?, ?, ?, ?)`,
    [code, unitType, name, coverage, parentCode]
  );
}

console.log("IAM seed complete!");
await conn.end();
