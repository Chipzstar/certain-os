/**
 * Runner script for touchpoint assignment seeding
 * 
 * This script assigns accounts and prospects to existing touchpoints (calls, meetings, emails)
 * and creates touchpoint mappings for email/domain lookups.
 * 
 * Usage:
 *   pnpm tsx scripts/seed-touchpoint-assignments-runner.ts
 *   pnpm tsx scripts/seed-touchpoint-assignments-runner.ts --force
 */

import { db, conn } from "./seed/db";
import { seedTouchpointAssignments } from "./seed/seed-touchpoint-assignments";

async function main() {
  const args = process.argv.slice(2);
  const force = args.includes("--force");

  console.log("🚀 Starting touchpoint assignment seeding...");
  if (force) {
    console.log("⚠️  Force mode enabled");
  }

  try {
    await seedTouchpointAssignments(db, { force });
    console.log("\n🎉 All done!");
  } catch (error) {
    console.error("❌ Error:", error);
    throw error;
  } finally {
    await conn.end();
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });






