// Forest Smart Service - Cleanup Seed Data Script
// Run: node cleanup-seed.mjs
// This script removes all seed/test data from the database while preserving real user accounts.
import mysql from "mysql2/promise";

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error("DATABASE_URL not set");
  process.exit(1);
}

const conn = await mysql.createConnection(DATABASE_URL);

console.log("🧹 Forest Smart Service - Cleanup Seed Data Script");
console.log("====================================================\n");

const args = process.argv.slice(2);
const keepUsers = !args.includes("--delete-users");
const dryRun = args.includes("--dry-run");

if (dryRun) {
  console.log("⚠️  DRY RUN MODE - No data will be deleted\n");
}

try {
  // Disable foreign key checks temporarily
  await conn.execute("SET FOREIGN_KEY_CHECKS = 0");

  // 1. Delete application_documents
  const [docs] = await conn.execute("SELECT COUNT(*) as count FROM application_documents");
  console.log(`📄 Application Documents: ${docs[0].count} records`);
  if (!dryRun) {
    await conn.execute("DELETE FROM application_documents");
    console.log("   ✅ Deleted all application documents");
  }

  // 2. Delete application_workflow
  const [workflows] = await conn.execute("SELECT COUNT(*) as count FROM application_workflow");
  console.log(`📋 Application Workflow: ${workflows[0].count} records`);
  if (!dryRun) {
    await conn.execute("DELETE FROM application_workflow");
    console.log("   ✅ Deleted all workflow entries");
  }

  // 3. Delete payment_installments
  const [installments] = await conn.execute("SELECT COUNT(*) as count FROM payment_installments");
  console.log(`💳 Payment Installments: ${installments[0].count} records`);
  if (!dryRun) {
    await conn.execute("DELETE FROM payment_installments");
    console.log("   ✅ Deleted all payment installments");
  }

  // 4. Delete payments
  const [payments] = await conn.execute("SELECT COUNT(*) as count FROM payments");
  console.log(`💰 Payments: ${payments[0].count} records`);
  if (!dryRun) {
    await conn.execute("DELETE FROM payments");
    console.log("   ✅ Deleted all payments");
  }

  // 5. Delete permits
  const [permits] = await conn.execute("SELECT COUNT(*) as count FROM permits");
  console.log(`📜 Permits: ${permits[0].count} records`);
  if (!dryRun) {
    await conn.execute("DELETE FROM permits");
    console.log("   ✅ Deleted all permits");
  }

  // 6. Delete notifications
  const [notifications] = await conn.execute("SELECT COUNT(*) as count FROM notifications");
  console.log(`🔔 Notifications: ${notifications[0].count} records`);
  if (!dryRun) {
    await conn.execute("DELETE FROM notifications");
    console.log("   ✅ Deleted all notifications");
  }

  // 7. Delete audit_logs
  const [auditLogs] = await conn.execute("SELECT COUNT(*) as count FROM audit_logs");
  console.log(`📝 Audit Logs: ${auditLogs[0].count} records`);
  if (!dryRun) {
    await conn.execute("DELETE FROM audit_logs");
    console.log("   ✅ Deleted all audit logs");
  }

  // 8. Delete applications
  const [apps] = await conn.execute("SELECT COUNT(*) as count FROM applications");
  console.log(`📂 Applications: ${apps[0].count} records`);
  if (!dryRun) {
    await conn.execute("DELETE FROM applications");
    console.log("   ✅ Deleted all applications");
  }

  // 9. Delete system_config
  const [configs] = await conn.execute("SELECT COUNT(*) as count FROM system_config");
  console.log(`⚙️  System Config: ${configs[0].count} records`);
  if (!dryRun) {
    await conn.execute("DELETE FROM system_config");
    console.log("   ✅ Deleted all system config entries");
  }

  // 10. Optionally delete users (except real OAuth users)
  if (!keepUsers) {
    const [users] = await conn.execute("SELECT COUNT(*) as count FROM users");
    console.log(`👤 Users: ${users[0].count} records`);
    if (!dryRun) {
      await conn.execute("DELETE FROM users");
      console.log("   ✅ Deleted all users");
    }
  } else {
    const [users] = await conn.execute("SELECT COUNT(*) as count FROM users");
    console.log(`👤 Users: ${users[0].count} records (KEPT - use --delete-users to remove)`);
  }

  // Re-enable foreign key checks
  await conn.execute("SET FOREIGN_KEY_CHECKS = 1");

  console.log("\n====================================================");
  if (dryRun) {
    console.log("🔍 Dry run complete. No data was deleted.");
    console.log("   Run without --dry-run to actually delete data.");
  } else {
    console.log("✅ Cleanup complete! All seed/test data has been removed.");
  }
  console.log("====================================================\n");

  console.log("Usage:");
  console.log("  node cleanup-seed.mjs              # Delete all data except users");
  console.log("  node cleanup-seed.mjs --delete-users # Delete everything including users");
  console.log("  node cleanup-seed.mjs --dry-run      # Preview what would be deleted");

} catch (error) {
  console.error("❌ Error during cleanup:", error.message);
  await conn.execute("SET FOREIGN_KEY_CHECKS = 1");
  process.exit(1);
} finally {
  await conn.end();
}
