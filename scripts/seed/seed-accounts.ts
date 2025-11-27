/**
 * Account and prospect seeding functions
 */

import { sql, eq } from "drizzle-orm";
import * as schema from "../../src/server/db/schema";
import { randomElement, randomDate, shouldSeedTable, generateUUID, generateRandomPhone } from "./seed-utils";
import type { DB } from "./db";

interface SeedOptions {
  tables: string[];
  force: boolean;
}

// Company names for accounts
const COMPANY_NAMES = [
  "TechCorp Solutions",
  "DataFlow Systems",
  "CloudNine Technologies",
  "InnovateSoft Inc",
  "Digital Dynamics",
  "NextGen Solutions",
  "Smart Systems Co",
  "Velocity Tech",
  "Pioneer Analytics",
  "FutureScale Labs",
  "Quantum Systems",
  "Apex Innovations",
  "Horizon Technologies",
  "Catalyst Software",
  "Momentum Enterprises"
];

const INDUSTRIES = [
  "Technology",
  "Financial Services",
  "Healthcare",
  "Manufacturing",
  "Retail",
  "Education",
  "Professional Services",
  "Media & Entertainment"
];

const ENGAGEMENT_TRENDS = ["increasing", "steady", "decreasing"] as const;

// Helper function to seed account entities
export async function seedAccounts(
  db: DB,
  teamId: string,
  options: SeedOptions,
  thirtyDaysAgo: Date,
  now: Date
): Promise<string[]> {
  if (!shouldSeedTable("accounts", options)) {
    // If not seeding accounts but need account IDs, fetch existing ones
    const existingAccountRecords = await db
      .select({ id: schema.accountEntity.id })
      .from(schema.accountEntity)
      .where(eq(schema.accountEntity.teamId, teamId))
      .limit(15);
    return existingAccountRecords.map(a => a.id);
  }

  console.log("\n🏢 Seeding account entities...");

  // Check existing accounts
  const existingAccounts = await db
    .select({ count: sql<number>`count(*)` })
    .from(schema.accountEntity)
    .where(eq(schema.accountEntity.teamId, teamId));

  const accountCount = existingAccounts[0]?.count ?? 0;
  const accountIds: string[] = [];

  if (accountCount > 0 && !options.force) {
    console.log(`ℹ️  Skipping accounts: ${accountCount} already exist`);

    // Get existing account IDs
    const existingAccountRecords = await db
      .select({ id: schema.accountEntity.id })
      .from(schema.accountEntity)
      .where(eq(schema.accountEntity.teamId, teamId))
      .limit(15);
    return existingAccountRecords.map(a => a.id);
  }

  if (options.force && accountCount > 0) {
    console.log("🗑️  Force mode: Deleting existing accounts...");
    await db.delete(schema.accountEntity).where(eq(schema.accountEntity.teamId, teamId));
  }

  // Create 15 accounts
  // Create 15 accounts
  const accountsToInsert: typeof schema.accountEntity.$inferInsert[] = [];
  for (let i = 0; i < 15; i++) {
    const accountId = generateUUID();
    const companyName = COMPANY_NAMES[i] ?? `Company ${i + 1}`;
    const domain = companyName.toLowerCase().replace(/\s+/g, "").replace(/[^a-z0-9]/g, "") + ".com";
    const lastTouchedAt = randomDate(thirtyDaysAgo, now);
    const totalTouchpoints = Math.floor(Math.random() * 50) + 10; // 10-60 touchpoints
    const engagementScore = Math.random() * 100;

    accountIds.push(accountId);

    accountsToInsert.push({
      id: accountId,
      teamId,
      name: companyName,
      domain,
      salesforceAccountId: `sf-account-${generateUUID()}`,
      salesloftAccountId: Math.random() > 0.5 ? `sl-account-${generateUUID()}` : null,
      industry: randomElement(INDUSTRIES),
      website: `https://${domain}`,
      employeeCount: Math.floor(Math.random() * 5000) + 50, // 50-5000 employees
      annualRevenue: Math.floor(Math.random() * 10000000) + 500000, // $500k-$10M
      location: randomElement(["New York, NY", "San Francisco, CA", "Austin, TX", "Seattle, WA", "Boston, MA", "Chicago, IL"]),
      totalTouchpoints,
      lastTouchedAt,
      engagementScore,
      engagementTrend: randomElement(ENGAGEMENT_TRENDS),
      status: "active",
      salesforceData: JSON.stringify({
        accountId: `sf-account-${generateUUID()}`,
        lastModifiedDate: now.toISOString(),
      }),
      salesloftData: Math.random() > 0.5 ? JSON.stringify({
        accountId: `sl-account-${generateUUID()}`,
        lastContactedAt: lastTouchedAt.toISOString(),
      }) : null,
      createdAt: randomDate(thirtyDaysAgo, now),
      updatedAt: now,
    });
  }

  if (accountsToInsert.length > 0) {
    await db.insert(schema.accountEntity).values(accountsToInsert);
  }

  console.log(`✅ Created ${accountIds.length} account entities`);
  return accountIds;
}

// Helper function to seed prospects
export async function seedProspects(
  db: DB,
  teamId: string,
  accountIds: string[],
  options: SeedOptions,
  thirtyDaysAgo: Date,
  now: Date
): Promise<string[]> {
  if (!shouldSeedTable("prospects", options)) {
    // If not seeding prospects but need prospect IDs, fetch existing ones
    const existingProspectRecords = await db
      .select({ id: schema.prospect.id })
      .from(schema.prospect)
      .where(eq(schema.prospect.teamId, teamId))
      .limit(30);
    return existingProspectRecords.map(p => p.id);
  }

  console.log("\n👤 Seeding prospects...");

  // Check existing prospects
  const existingProspects = await db
    .select({ count: sql<number>`count(*)` })
    .from(schema.prospect)
    .where(eq(schema.prospect.teamId, teamId));

  const prospectCount = existingProspects[0]?.count ?? 0;
  const prospectIds: string[] = [];

  if (prospectCount > 0 && !options.force) {
    console.log(`ℹ️  Skipping prospects: ${prospectCount} already exist`);

    // Get existing prospect IDs
    const existingProspectRecords = await db
      .select({ id: schema.prospect.id })
      .from(schema.prospect)
      .where(eq(schema.prospect.teamId, teamId))
      .limit(30);
    return existingProspectRecords.map(p => p.id);
  }

  if (options.force && prospectCount > 0) {
    console.log("🗑️  Force mode: Deleting existing prospects...");
    await db.delete(schema.prospect).where(eq(schema.prospect.teamId, teamId));
  }

  const accounts = await db
   .select({ id: schema.accountEntity.id, domain: schema.accountEntity.domain })
   .from(schema.accountEntity)
   .where(eq(schema.accountEntity.teamId, teamId));
 
 const accountDomainMap = new Map(accounts.map(a => [a.id, a.domain ?? "company.com"]));

  const firstNames = ["John", "Jane", "Michael", "Sarah", "David", "Emily", "Robert", "Lisa", "James", "Jennifer", "William", "Mary", "Richard", "Patricia", "Thomas", "Linda", "Charles", "Barbara", "Christopher", "Susan", "Daniel", "Jessica", "Matthew", "Karen", "Anthony", "Nancy", "Mark", "Betty", "Donald", "Helen"];
  const lastNames = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin", "Lee", "Perez", "Thompson", "White", "Harris", "Sanchez", "Clark", "Ramirez", "Lewis", "Robinson"];
  const titles = ["CEO", "CTO", "VP of Engineering", "VP of Sales", "Director of Operations", "Head of Product", "Engineering Manager", "Sales Manager", "Product Manager", "Operations Manager"];

  const prospectsToInsert: typeof schema.prospect.$inferInsert[] = [];

  // Create 2 prospects per account on average (30 prospects for 15 accounts)
  for (let i = 0; i < 30; i++) {
    const prospectId = generateUUID();
    const firstName = randomElement(firstNames);
    const lastName = randomElement(lastNames);
    const accountId = accountIds[Math.floor(i / 2)] ?? randomElement(accountIds); // 2 prospects per account
    const lastTouchedAt = randomDate(thirtyDaysAgo, now);
    const totalTouchpoints = Math.floor(Math.random() * 25) + 5; // 5-30 touchpoints
    const engagementScore = Math.random() * 100;
    const meetingsScheduled = Math.floor(Math.random() * 5);
    const meetingsAttended = Math.floor(meetingsScheduled * (0.7 + Math.random() * 0.2)); // 70-90% show rate
    const meetingsNoShow = meetingsScheduled - meetingsAttended;

    prospectIds.push(prospectId);

    const domain = accountDomainMap.get(accountId) ?? "company.com";

    const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${domain}`;

    prospectsToInsert.push({
      id: prospectId,
      teamId,
      accountId,
      email,
      name: `${firstName} ${lastName}`,
      firstName,
      lastName,
      salesforceContactId: `sf-contact-${generateUUID()}`,
      salesloftPersonId: Math.random() > 0.5 ? `sl-person-${generateUUID()}` : null,
      title: randomElement(titles),
      phone: generateRandomPhone(),
      mobilePhone: Math.random() > 0.5 ? generateRandomPhone() : null,
      totalTouchpoints,
      lastTouchedAt,
      engagementScore,
      responseRate: Math.random() * 0.5 + 0.2, // 20-70%
      averageResponseTime: Math.floor(Math.random() * 24) + 2, // 2-26 hours
      meetingsScheduled,
      meetingsAttended,
      meetingsNoShow,
      showUpRate: meetingsScheduled > 0 ? (meetingsAttended / meetingsScheduled) : null,
      status: "active",
      salesforceData: JSON.stringify({
        contactId: `sf-contact-${generateUUID()}`,
        lastModifiedDate: now.toISOString(),
      }),
      salesloftData: Math.random() > 0.5 ? JSON.stringify({
        personId: `sl-person-${generateUUID()}`,
        lastContactedAt: lastTouchedAt.toISOString(),
      }) : null,
      createdAt: randomDate(thirtyDaysAgo, now),
      updatedAt: now,
    });
  }

  if (prospectsToInsert.length > 0) {
    await db.insert(schema.prospect).values(prospectsToInsert);
  }

  console.log(`✅ Created ${prospectIds.length} prospects`);
  return prospectIds;
}

