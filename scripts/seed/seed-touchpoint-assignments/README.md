# Touchpoint Assignment Seeding - Modular Architecture

This directory contains a modular implementation of the touchpoint assignment seeding system. The code has been organized into focused, single-responsibility modules for better maintainability and testability.

## Architecture

### Directory Structure

```
seed-touchpoint-assignments/
├── README.md                 # This file
├── index.ts                  # Main orchestrator
├── types.ts                  # Type definitions
├── fetcher.ts                # Data fetching operations
├── clustering.ts             # Prospect-account clustering logic
├── assignment.ts             # Touchpoint assignment logic
├── database.ts               # Database update operations
└── statistics.ts             # Statistics reporting
```

## Modules

### 1. `types.ts` - Type Definitions

Centralized type definitions used across all modules:

- `TouchpointAssignment` - Assignment data structure
- `ProspectData` - Prospect data from database
- `AccountData` - Account data from database
- `TouchpointData` - Touchpoint data (calls, meetings, emails)
- `ClusterResult` - Clustering algorithm output
- `StatisticsData` - Statistics query results
- `EngagementData` - Engagement metrics

### 2. `fetcher.ts` - Data Fetching

Responsible for all database read operations:

**Functions:**
- `fetchAllData(db)` - Fetches all required data from database
- `validateData(data)` - Validates minimum data requirements
- Individual fetch functions for accounts, prospects, calls, meetings, emails

**Purpose:** Separate data retrieval from business logic, making it easy to mock for tests.

### 3. `clustering.ts` - Clustering Logic

Implements the prospect-account clustering algorithm:

**Functions:**
- `createProspectClusters(prospects, accounts, clusterRatio)` - Groups prospects by account
- `getClusteringStats(clusters)` - Calculates clustering statistics

**Algorithm:**
- Preserves existing prospect-account relationships
- Distributes unassigned prospects across accounts (max 5 per account)
- Returns clusters map and standalone prospects list

**Configurable:**
- `clusterRatio` (default: 0.7) - Percentage of prospects to cluster

### 4. `assignment.ts` - Assignment Logic

Implements the hot prospect distribution algorithm:

**Functions:**
- `assignTouchpointsToProspects(touchpoints, prospects, clusters, clusteringFactor, touchpointType)` - Assigns touchpoints to prospects
- `resolveAccountId(prospect, clusters)` - Resolves account ID for a prospect
- `groupAssignmentsByType(assignments)` - Groups assignments by touchpoint type

**Algorithm:**
- Identifies "hot" prospects (top 20%)
- Assigns 60% of touchpoints to hot prospects
- Distributes remaining 40% randomly
- Maintains account relationships through prospect clustering

**Configurable:**
- `clusteringFactor` (default: 0.6) - Percentage of touchpoints for hot prospects

### 5. `database.ts` - Database Operations

Handles all database write operations:

**Functions:**
- `updateTouchpoints(db, assignments)` - Updates calls, meetings, and emails with assignments
- `createTouchpointMappings(db, assignments, accounts)` - Creates email and domain mappings
- `buildMappings(assignments)` - Constructs mapping data structures
- `insertEmailMappings(db, mappings)` - Batch inserts email mappings
- `insertDomainMappings(db, mappings)` - Batch inserts domain mappings

**Features:**
- Batch processing (50 records per batch)
- Automatic cleanup of old auto-generated mappings
- Separate email (0.95 confidence) and domain (0.85 confidence) mappings

### 6. `statistics.ts` - Statistics Reporting

Provides comprehensive reporting:

**Functions:**
- `printStatistics(db)` - Main statistics coordinator
- `printTouchpointStats(db)` - Shows assignment coverage
- `printAccountEngagement(db)` - Shows account-level metrics
- `printProspectEngagement(db)` - Shows prospect-level metrics
- `printMappingStats(db)` - Shows touchpoint mapping counts

**Metrics:**
- Assignment coverage percentages
- Average touchpoints per account/prospect
- Maximum touchpoints for any single entity
- Total mapping counts

### 7. `index.ts` - Main Orchestrator

Coordinates the entire seeding process:

**Main Function:**
```typescript
seedTouchpointAssignments(db, options)
```

**Workflow:**
1. Fetch all data from database
2. Validate data sufficiency
3. Create prospect-account clusters
4. Assign all touchpoints (calls, meetings, emails)
5. Update database with assignments
6. Create touchpoint mappings
7. Print comprehensive statistics

**Options:**
```typescript
interface SeedOptions {
  force?: boolean;           // Re-assign all touchpoints
  clusterRatio?: number;     // Clustering ratio (default: 0.7)
  clusteringFactor?: number; // Hot prospect factor (default: 0.6)
}
```

## Usage

### Basic Usage

```typescript
import { db } from "../db";
import { seedTouchpointAssignments } from "./seed-touchpoint-assignments";

await seedTouchpointAssignments(db);
```

### With Options

```typescript
await seedTouchpointAssignments(db, {
  force: true,           // Re-assign everything
  clusterRatio: 0.8,     // 80% of prospects clustered
  clusteringFactor: 0.7  // 70% of touchpoints to hot prospects
});
```

### Command Line

```bash
# Using npm scripts
pnpm db:seed:touchpoints

# With force mode
pnpm db:seed:touchpoints --force
```

## Benefits of Modular Structure

### 1. **Separation of Concerns**
Each module has a single, well-defined responsibility:
- Fetching is separate from processing
- Business logic is separate from database operations
- Statistics are separate from core functionality

### 2. **Testability**
Each module can be tested independently:
```typescript
// Test clustering without database
import { createProspectClusters } from "./clustering";

const result = createProspectClusters(mockProspects, mockAccounts);
expect(result.clusters.size).toBe(5);
```

### 3. **Maintainability**
Easy to locate and modify specific functionality:
- Need to change clustering? Edit `clustering.ts`
- Need different statistics? Edit `statistics.ts`
- Need to optimize database ops? Edit `database.ts`

### 4. **Reusability**
Modules can be imported and used independently:
```typescript
import { createProspectClusters } from "./clustering";
import { assignTouchpointsToProspects } from "./assignment";

// Use clustering logic elsewhere
const clusters = createProspectClusters(prospects, accounts, 0.9);
```

### 5. **Type Safety**
Centralized types ensure consistency:
```typescript
import type { TouchpointAssignment } from "./types";

function processAssignment(assignment: TouchpointAssignment) {
  // TypeScript ensures correct structure
}
```

## Testing Recommendations

### Unit Tests

Test each module independently:

```typescript
// clustering.test.ts
describe("createProspectClusters", () => {
  it("should respect cluster ratio", () => {
    const result = createProspectClusters(mockProspects, mockAccounts, 0.5);
    const clusteredCount = Array.from(result.clusters.values())
      .reduce((sum, arr) => sum + arr.length, 0);
    expect(clusteredCount / mockProspects.length).toBeCloseTo(0.5);
  });
});
```

### Integration Tests

Test the full workflow:

```typescript
// integration.test.ts
describe("seedTouchpointAssignments", () => {
  it("should assign all touchpoints", async () => {
    await seedTouchpointAssignments(testDb);
    
    const calls = await testDb.select().from(schema.call);
    const assignedCalls = calls.filter(c => c.accountId || c.prospectId);
    
    expect(assignedCalls.length).toBe(calls.length);
  });
});
```

## Configuration

Default configuration values:

| Parameter | Default | Description |
|-----------|---------|-------------|
| `clusterRatio` | 0.7 | 70% of prospects grouped by account |
| `clusteringFactor` | 0.6 | 60% of touchpoints to hot prospects |
| `hotProspectRatio` | 0.2 | Top 20% of prospects are "hot" |
| `maxProspectsPerAccount` | 5 | Maximum prospects per account cluster |
| `emailConfidence` | 0.95 | Confidence score for email mappings |
| `domainConfidence` | 0.85 | Confidence score for domain mappings |
| `batchSize` | 50 | Database insert batch size |

## Extension Points

The modular structure makes it easy to extend:

### Add New Touchpoint Types

```typescript
// In fetcher.ts
export async function fetchMessages(db: DB): Promise<TouchpointData[]> {
  return await db.select({
    id: schema.message.id,
    teamId: schema.message.teamId,
  }).from(schema.message);
}

// In index.ts - assignAllTouchpoints
if (data.messages.length > 0) {
  const messageAssignments = assignTouchpointsToProspects(
    data.messages, data.prospects, clusters, clusteringFactor, "message"
  );
  allAssignments.push(...messageAssignments);
}
```

### Add Custom Clustering Algorithms

```typescript
// In clustering.ts
export function createMLBasedClusters(
  prospects: ProspectData[],
  accounts: AccountData[]
): ClusterResult {
  // Your ML-based clustering logic
}
```

### Add New Statistics

```typescript
// In statistics.ts
async function printConversionMetrics(db: DB): Promise<void> {
  // Custom conversion statistics
}
```

## Performance Considerations

- **Batch Processing**: Database operations use 50-record batches
- **Indexed Queries**: Statistics leverage existing database indexes
- **Memory Efficient**: Processes data in streams where possible
- **Transaction Safety**: All updates in controlled transactions

## Backward Compatibility

The parent `seed-touchpoint-assignments.ts` file re-exports the main function, ensuring existing code continues to work:

```typescript
// Old usage still works
import { seedTouchpointAssignments } from "./seed-touchpoint-assignments";
```

## Related Documentation

- [Usage Guide](../README-TOUCHPOINT-ASSIGNMENTS.md)
- [Implementation Documentation](../../../docs/TOUCHPOINT_ASSIGNMENT_IMPLEMENTATION.md)
- [Database Schema](../../../src/server/db/schema.ts)





