/**
 * Utility functions for database seeding
 */

import { randomUUID } from "crypto";

// Helper function to generate random date within range
export function randomDate(start: Date, end: Date): Date {
  return new Date(
    start.getTime() + Math.random() * (end.getTime() - start.getTime())
  );
}

// Helper function to get random element from array
export function randomElement<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]!;
}

// Helper function to check if table should be seeded
export function shouldSeedTable(table: string, options: { tables: string[] }): boolean {
  return options.tables.includes(table);
}

// Generate common date ranges for seeding
export function generateDateRanges() {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  
  return { now, thirtyDaysAgo, sevenDaysFromNow };
}

// Generate random phone number
export function generateRandomPhone(): string {
  return `+1-555-${Math.floor(Math.random() * 900 + 100)}-${Math.floor(Math.random() * 9000 + 1000)}`;
}

// Generate random UUID
export function generateUUID(): string {
  return randomUUID();
}
