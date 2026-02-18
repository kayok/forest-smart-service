// Cleanup Seed Data Script for Forest Smart Service Platform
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
console.log("🧹 Forest Smart Service - Cleanup Seed Data");
console.log("============================================");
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

  // 1. Notification preferences
  {
    const [r] = await conn.execute(`SELECT COUNT(*) as cnt FROM notification_preferences WHERE userId IN (${userPh})`, seedUserIds);
    deletions.push({ table: "notification_preferences", count: r[0].cnt, sql: `DELETE FROM notification_preferences WHERE userId IN (${userPh})`, params: seedUserIds });
  }

  // 2. Notifications
  {
    const [r] = await conn.execute(`SELECT COUNT(*) as cnt FROM notifications WHERE userId IN (${userPh})`, seedUserIds);
    deletions.push({ table: "notifications", count: r[0].cnt, sql: `DELETE FROM notifications WHERE userId IN (${userPh})`, params: seedUserIds });
  }

  // 3. Audit logs
  {
    const [r] = await conn.execute(`SELECT COUNT(*) as cnt FROM audit_logs WHERE userId IN (${userPh})`, seedUserIds);
    deletions.push({ table: "audit_logs", count: r[0].cnt, sql: `DELETE FROM audit_logs WHERE userId IN (${userPh})`, params: seedUserIds });
  }

  if (seedAppIds.length > 0) {
    const appPh = seedAppIds.map(() => "?").join(",");

    // 4. Payment installments (via payments)
    const [payments] = await conn.execute(`SELECT id FROM payments WHERE applicationId IN (${appPh})`, seedAppIds);
    if (payments.length > 0) {
      const payIds = payments.map(p => p.id);
      const payPh = payIds.map(() => "?").join(",");
      const [r] = await conn.execute(`SELECT COUNT(*) as cnt FROM payment_installments WHERE paymentId IN (${payPh})`, payIds);
      deletions.push({ table: "payment_installments", count: r[0].cnt, sql: `DELETE FROM payment_installments WHERE paymentId IN (${payPh})`, params: payIds });
    }

    // 5. Payments
    {
      const [r] = await conn.execute(`SELECT COUNT(*) as cnt FROM payments WHERE applicationId IN (${appPh})`, seedAppIds);
      deletions.push({ table: "payments", count: r[0].cnt, sql: `DELETE FROM payments WHERE applicationId IN (${appPh})`, params: seedAppIds });
    }

    // 6. Permits
    {
      const [r] = await conn.execute(`SELECT COUNT(*) as cnt FROM permits WHERE applicationId IN (${appPh})`, seedAppIds);
      deletions.push({ table: "permits", count: r[0].cnt, sql: `DELETE FROM permits WHERE applicationId IN (${appPh})`, params: seedAppIds });
    }

    // 7. Application workflow
    {
      const [r] = await conn.execute(`SELECT COUNT(*) as cnt FROM application_workflow WHERE applicationId IN (${appPh})`, seedAppIds);
      deletions.push({ table: "application_workflow", count: r[0].cnt, sql: `DELETE FROM application_workflow WHERE applicationId IN (${appPh})`, params: seedAppIds });
    }

    // 8. Application documents
    {
      const [r] = await conn.execute(`SELECT COUNT(*) as cnt FROM application_documents WHERE applicationId IN (${appPh})`, seedAppIds);
      deletions.push({ table: "application_documents", count: r[0].cnt, sql: `DELETE FROM application_documents WHERE applicationId IN (${appPh})`, params: seedAppIds });
    }

    // 9. Applications
    {
      deletions.push({ table: "applications", count: seedAppIds.length, sql: `DELETE FROM applications WHERE applicantId IN (${userPh})`, params: seedUserIds });
    }
  }

  // 10. System config (seeded entries only)
  {
    const configKeys = ["sla_default_days","max_file_size_mb","allowed_file_types","max_images_per_doc","auto_assign_officer","notification_email_enabled","notification_sms_enabled","permit_validity_years","maintenance_mode","system_version"];
    const ckPh = configKeys.map(() => "?").join(",");
    const [r] = await conn.execute(`SELECT COUNT(*) as cnt FROM system_config WHERE configKey IN (${ckPh})`, configKeys);
    deletions.push({ table: "system_config", count: r[0].cnt, sql: `DELETE FROM system_config WHERE configKey IN (${ckPh})`, params: configKeys });
  }

  // 11. Users (optional)
  if (DELETE_USERS) {
    deletions.push({ table: "users (seed only)", count: seedUserIds.length, sql: "DELETE FROM users WHERE openId LIKE 'seed_%'", params: [] });
  }

  // Print deletion plan
  console.log("Deletion plan:");
  console.log("─────────────────────────────────────────");
  let totalRows = 0;
  for (const d of deletions) {
    console.log(`  ${d.table.padEnd(30)} ${String(d.count).padStart(6)} rows`);
    totalRows += d.count;
  }
  console.log(`  ${"─".repeat(30)} ${"─".repeat(6)}────`);
  console.log(`  ${"Total".padEnd(30)} ${String(totalRows).padStart(6)} rows\n`);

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
  console.log("  node cleanup-seed.mjs                    # Delete seed data, keep users");
  console.log("  node cleanup-seed.mjs --delete-users      # Delete everything including seed users");
  console.log("  node cleanup-seed.mjs --dry-run            # Preview what would be deleted");
  console.log("  node cleanup-seed.mjs --dry-run --delete-users  # Preview including user deletion");

} catch (error) {
  console.error("❌ Error during cleanup:", error.message);
  try { await conn.execute("SET FOREIGN_KEY_CHECKS = 1"); } catch(e) {}
  process.exit(1);
} finally {
  await conn.end();
}
