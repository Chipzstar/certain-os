/**
 * Seed script to assign accounts and prospects to existing touchpoints
 * 
 * This file re-exports the modular implementation for backward compatibility.
 * See ./seed-touchpoint-assignments/ directory for the modular structure.
 */

export { seedTouchpointAssignments } from "./seed-touchpoint-assignments/index";
export type { SeedOptions } from "./seed-touchpoint-assignments/index";
export type {
  TouchpointAssignment,
  ProspectData,
  AccountData,
  TouchpointData,
} from "./seed-touchpoint-assignments/types";
