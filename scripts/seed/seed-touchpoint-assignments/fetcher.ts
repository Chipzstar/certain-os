/**
 * Data fetching operations for touchpoint assignment
 */

import * as schema from "../../../src/server/db/schema";
import type { DB } from "../db";
import type { ProspectData, AccountData, TouchpointData } from "./types";

export interface FetchedData {
  accounts: AccountData[];
  prospects: ProspectData[];
  calls: TouchpointData[];
  meetings: TouchpointData[];
  emails: TouchpointData[];
}

/**
 * Fetch all required data from database
 */
export async function fetchAllData(db: DB): Promise<FetchedData> {
  console.log("\n📥 Fetching data from database...");

  const accounts = await fetchAccounts(db);
  const prospects = await fetchProspects(db);
  const calls = await fetchCalls(db);
  const meetings = await fetchMeetings(db);
  const emails = await fetchEmails(db);

  printFetchSummary({ accounts, prospects, calls, meetings, emails });

  return { accounts, prospects, calls, meetings, emails };
}

/**
 * Fetch all accounts
 */
async function fetchAccounts(db: DB): Promise<AccountData[]> {
  return await db.select({
    id: schema.accountEntity.id,
    domain: schema.accountEntity.domain,
  }).from(schema.accountEntity);
}

/**
 * Fetch all prospects
 */
async function fetchProspects(db: DB): Promise<ProspectData[]> {
  return await db.select({
    id: schema.prospect.id,
    accountId: schema.prospect.accountId,
    email: schema.prospect.email,
    teamId: schema.prospect.teamId,
  }).from(schema.prospect);
}

/**
 * Fetch all calls
 */
async function fetchCalls(db: DB): Promise<TouchpointData[]> {
  return await db.select({
    id: schema.call.id,
    teamId: schema.call.teamId,
  }).from(schema.call);
}

/**
 * Fetch all meetings
 */
async function fetchMeetings(db: DB): Promise<TouchpointData[]> {
  return await db.select({
    id: schema.meeting.id,
    teamId: schema.meeting.teamId,
  }).from(schema.meeting);
}

/**
 * Fetch all email conversations
 */
async function fetchEmails(db: DB): Promise<TouchpointData[]> {
  return await db.select({
    id: schema.emailConversation.id,
    teamId: schema.emailConversation.teamId,
  }).from(schema.emailConversation);
}

/**
 * Print summary of fetched data
 */
function printFetchSummary(data: FetchedData): void {
  const totalTouchpoints = data.calls.length + data.meetings.length + data.emails.length;

  console.log(`  - Accounts: ${data.accounts.length}`);
  console.log(`  - Prospects: ${data.prospects.length}`);
  console.log(`  - Calls: ${data.calls.length}`);
  console.log(`  - Meetings: ${data.meetings.length}`);
  console.log(`  - Email conversations: ${data.emails.length}`);
  console.log(`  - Total touchpoints: ${totalTouchpoints}`);
}

/**
 * Validate fetched data has minimum requirements
 */
export function validateData(data: FetchedData): boolean {
  if (data.prospects.length === 0) {
    console.log("\n⚠️  No prospects found. Cannot assign touchpoints.");
    return false;
  }

  const hasTouchpoints = 
    data.calls.length > 0 || 
    data.meetings.length > 0 || 
    data.emails.length > 0;

  if (!hasTouchpoints) {
    console.log("\n⚠️  No touchpoints found. Nothing to assign.");
    return false;
  }

  return true;
}





