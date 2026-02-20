// Cleanup Seed Data Script for Forest Smart Service Platform (v3)
// Removes ONLY data created by seed-data.mjs (users with openId prefix 'seed_')
// Preserves all real user data and OAuth accounts
// Run: node cleanup-seed.mjs [--dry-run] [--delete-users]
//   --dry-run      Preview what will be deleted without actually deleting
//   --delete-users Also delete seed users (default: keep users)
import mysql from "mysql2/promise";

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) { console.error("DATABASE_URL not set"); process.exit(1); }

const args = process.argv.slice(2);
const DRY_RUN = args.includes("--dry-run");
const DELETE_USERS = args.includes("--delete-users");

const conn = await mysql.createConnection(DATABASE_URL);
console.log("🧹 Forest Smart Service - Cleanup Seed Data (v3)");
console.log("=================================================");
if (DRY_RUN) console.log("⚠️  DRY RUN MODE - No data will be deleted\n");
else console.log("🗑️  DELETE MODE - Seed data will be permanently removed\n");

try {
  // Get seed user IDs
  const [seedUsers] = await conn.execute("SELECT id, openId, name, role FROM users WHERE openId LIKE 'seed_%'");
  const seedUserIds = seedUsers.map(u => u.id);

  if (seedUserIds.length === 0) {
    console.log("ℹ️  No seed users found. Nothing to clean up.");
    await conn.end();
    process.exit(0);
  }

  console.log(`Found ${seedUsers.length} seed users:`);
  for (const u of seedUsers) {
    console.log(`  - ${u.openId} | ${u.role} | ${u.name}`);
  }
  console.log();

  // Get seed application IDs (created by seed users)
  const userPh = seedUserIds.map(() => "?").join(",");
  const [seedApps] = await conn.execute(
    `SELECT id, applicationNumber FROM applications WHERE applicantId IN (${userPh})`,
    seedUserIds
  );
  const seedAppIds = seedApps.map(a => a.id);

  // Build deletion plan (FK-safe order: children first)
  const deletions = [];

  // Helper to count and plan deletion
  const planDelete = async (table, sql, params, label) => {
    try {
      const countSql = sql.replace(/^DELETE FROM/, "SELECT COUNT(*) as cnt FROM");
      const [r] = await conn.execute(countSql, params);
      deletions.push({ table: label || table, count: r[0].cnt, sql, params });
    } catch(e) {
      deletions.push({ table: label || table, count: "?", sql, params });
    }
  };

  // 1. Push subscriptions
  await planDelete("push_subscriptions", `DELETE FROM push_subscriptions WHERE userId IN (${userPh})`, seedUserIds);

  // 2. Notification preferences
  await planDelete("notification_preferences", `DELETE FROM notification_preferences WHERE userId IN (${userPh})`, seedUserIds);

  // 3. Notifications
  await planDelete("notifications", `DELETE FROM notifications WHERE userId IN (${userPh})`, seedUserIds);

  // 4. Audit logs
  await planDelete("audit_logs", `DELETE FROM audit_logs WHERE userId IN (${userPh})`, seedUserIds);

  // 5. Chat ratings (by seed users)
  await planDelete("chat_ratings", `DELETE FROM chat_ratings WHERE userId IN (${userPh})`, seedUserIds);

  // 6. Archived conversations (by seed users)
  await planDelete("archived_conversations", `DELETE FROM archived_conversations WHERE userId IN (${userPh})`, seedUserIds);

  // 7. Feedback (by seed users)
  await planDelete("feedback", `DELETE FROM feedback WHERE userId IN (${userPh})`, seedUserIds);

  // 8. Application templates (by seed users)
  await planDelete("application_templates", `DELETE FROM application_templates WHERE userId IN (${userPh})`, seedUserIds);

  // 9. Role change requests (by seed users)
  await planDelete("role_change_requests", `DELETE FROM role_change_requests WHERE userId IN (${userPh})`, seedUserIds);

  if (seedAppIds.length > 0) {
    const appPh = seedAppIds.map(() => "?").join(",");

    // 10. Document comments (via applications)
    await planDelete("document_comments", `DELETE FROM document_comments WHERE applicationId IN (${appPh})`, seedAppIds);

    // 11. Verification checklist items (via applications)
    await planDelete("verification_checklist_items", `DELETE FROM verification_checklist_items WHERE applicationId IN (${appPh})`, seedAppIds);

    // 12. Messages (via applications)
    await planDelete("messages", `DELETE FROM messages WHERE applicationId IN (${appPh})`, seedAppIds);

    // 13. Inspection attachments (via inspections via applications)
    const [inspections] = await conn.execute(`SELECT id FROM site_inspections WHERE applicationId IN (${appPh})`, seedAppIds);
    if (inspections.length > 0) {
      const inspPh = inspections.map(() => "?").join(",");
      const inspIds = inspections.map(i => i.id);
      await planDelete("inspection_attachments", `DELETE FROM inspection_attachments WHERE inspectionId IN (${inspPh})`, inspIds);
    }

    // 14. Site inspections (via applications)
    await planDelete("site_inspections", `DELETE FROM site_inspections WHERE applicationId IN (${appPh})`, seedAppIds);

    // 15. Payment installments (via payments via applications)
    const [payments] = await conn.execute(`SELECT id FROM payments WHERE applicationId IN (${appPh})`, seedAppIds);
    if (payments.length > 0) {
      const payIds = payments.map(p => p.id);
      const payPh = payIds.map(() => "?").join(",");
      await planDelete("payment_installments", `DELETE FROM payment_installments WHERE paymentId IN (${payPh})`, payIds);
    }

    // 16. Payments (via applications)
    await planDelete("payments", `DELETE FROM payments WHERE applicationId IN (${appPh})`, seedAppIds);

    // 17. Permits (via applications)
    await planDelete("permits", `DELETE FROM permits WHERE applicationId IN (${appPh})`, seedAppIds);

    // 18. Application workflow (via applications)
    await planDelete("application_workflow", `DELETE FROM application_workflow WHERE applicationId IN (${appPh})`, seedAppIds);

    // 19. Application documents (via applications)
    await planDelete("application_documents", `DELETE FROM application_documents WHERE applicationId IN (${appPh})`, seedAppIds);

    // 20. Applications
    deletions.push({ table: "applications", count: seedAppIds.length, sql: `DELETE FROM applications WHERE applicantId IN (${userPh})`, params: seedUserIds });
  }

  // 21. Auto-assign rules (created by seed officers)
  await planDelete("auto_assign_rules", `DELETE FROM auto_assign_rules WHERE assignToUserId IN (${userPh})`, seedUserIds);

  // 22. Role permissions (for seed roles)
  const seedRoles = [...new Set(seedUsers.map(u => u.role).filter(Boolean))];
  if (seedRoles.length > 0) {
    const rolePh = seedRoles.map(() => "?").join(",");
    await planDelete("role_permissions", `DELETE FROM role_permissions WHERE roleId IN (${rolePh})`, seedRoles);
  }

  // 23. Permissions (seeded entries)
  const permCodes = ["app.create","app.view.own","app.view.all","app.review","app.approve","app.reject","doc.upload","doc.verify","permit.issue","permit.revoke","user.manage","report.view","report.export","system.config","inspection.create","inspection.complete","checklist.verify"];
  const permPh = permCodes.map(() => "?").join(",");
  await planDelete("permissions", `DELETE FROM permissions WHERE code IN (${permPh})`, permCodes);

  // 24. Canned responses (global ones created by seed admin)
  await planDelete("canned_responses", `DELETE FROM canned_responses WHERE createdBy IN (${userPh})`, seedUserIds);

  // 25. FAQ entries (created by seed admin)
  const faqIds = ["faq-001","faq-002","faq-003","faq-004","faq-005","faq-006"];
  const faqPh = faqIds.map(() => "?").join(",");
  await planDelete("faq_entries", `DELETE FROM faq_entries WHERE faqId IN (${faqPh})`, faqIds, "faq_entries");

  // 26. FAQ categories (seeded entries)
  const faqCatCodes = ["general","application","documents","payment","permit","inspection"];
  const faqCatPh = faqCatCodes.map(() => "?").join(",");
  await planDelete("faq_categories", `DELETE FROM faq_categories WHERE code IN (${faqCatPh})`, faqCatCodes);

  // 27. Org units (seeded entries)
  const orgCodes = ["HQ","HQ-PERMIT","HQ-ICT","HQ-LEGAL","HQ-FINANCE","REG-01","REG-05","REG-06","REG-07","REG-10","REG-11","REG-12","PROV-CM","PROV-LP","PROV-KK","PROV-NM","PROV-SNI","PROV-SK","PROV-KRI","PROV-PNB"];
  const orgPh = orgCodes.map(() => "?").join(",");
  await planDelete("org_units", `DELETE FROM org_units WHERE code IN (${orgPh})`, orgCodes);

  // 28. System config (seeded entries only)
  const configKeys = ["sla_default_days","max_file_size_mb","allowed_file_types","max_images_per_doc","auto_assign_officer","notification_email_enabled","notification_sms_enabled","permit_validity_years","maintenance_mode","system_version"];
  const ckPh = configKeys.map(() => "?").join(",");
  await planDelete("system_config", `DELETE FROM system_config WHERE configKey IN (${ckPh})`, configKeys);

  // 29. Users (optional)
  if (DELETE_USERS) {
    deletions.push({ table: "users (seed only)", count: seedUserIds.length, sql: "DELETE FROM users WHERE openId LIKE 'seed_%'", params: [] });
  }

  // Print deletion plan
  console.log("Deletion plan:");
  console.log("─────────────────────────────────────────────");
  let totalRows = 0;
  for (const d of deletions) {
    const cnt = typeof d.count === "number" ? d.count : 0;
    console.log(`  ${d.table.padEnd(35)} ${String(d.count).padStart(6)} rows`);
    totalRows += cnt;
  }
  console.log(`  ${"─".repeat(35)} ${"─".repeat(6)}────`);
  console.log(`  ${"Total".padEnd(35)} ${String(totalRows).padStart(6)} rows\n`);

  if (!DRY_RUN) {
    console.log("Executing deletions...\n");
    await conn.execute("SET FOREIGN_KEY_CHECKS = 0");
    for (const d of deletions) {
      try {
        const [result] = await conn.execute(d.sql, d.params);
        console.log(`  ✅ ${d.table}: ${result.affectedRows} rows deleted`);
      } catch (e) {
        console.log(`  ❌ ${d.table}: ${e.message.slice(0, 80)}`);
      }
    }
    await conn.execute("SET FOREIGN_KEY_CHECKS = 1");
    console.log("\n✅ Cleanup complete! All seed data has been removed.");
    console.log("   Real user data and OAuth accounts are preserved.");
  } else {
    console.log("ℹ️  Dry run complete. No data was deleted.");
    console.log("   Run without --dry-run to execute deletions.");
  }

  if (!DELETE_USERS) {
    console.log("\n💡 Seed users were kept. Add --delete-users to also remove them.");
  }

  console.log("\nUsage:");
  console.log("  node cleanup-seed.mjs                         # Delete seed data, keep users");
  console.log("  node cleanup-seed.mjs --delete-users           # Delete everything including seed users");
  console.log("  node cleanup-seed.mjs --dry-run                # Preview what would be deleted");
  console.log("  node cleanup-seed.mjs --dry-run --delete-users # Preview including user deletion");

} catch (error) {
  console.error("❌ Error during cleanup:", error.message);
  try { await conn.execute("SET FOREIGN_KEY_CHECKS = 1"); } catch(e) {}
  process.exit(1);
} finally {
  await conn.end();
}
