# Touchpoint Assignment Seeding - Architecture Overview

## Module Dependency Graph

```
                    ┌─────────────────────┐
                    │   index.ts          │
                    │  (Orchestrator)     │
                    └─────────┬───────────┘
                              │
                ┌─────────────┼─────────────┐
                │             │             │
                ▼             ▼             ▼
        ┌───────────┐  ┌───────────┐  ┌───────────┐
        │fetcher.ts │  │clustering │  │assignment │
        │           │  │    .ts    │  │    .ts    │
        └─────┬─────┘  └─────┬─────┘  └─────┬─────┘
              │              │              │
              │              └──────┬───────┘
              │                     │
              ▼                     ▼
        ┌───────────┐         ┌───────────┐
        │database   │◄────────│statistics │
        │   .ts     │         │   .ts     │
        └─────┬─────┘         └─────┬─────┘
              │                     │
              └──────────┬──────────┘
                         │
                         ▼
                   ┌───────────┐
                   │ types.ts  │
                   │  (Shared) │
                   └───────────┘
```

## Data Flow

```
1. FETCH
   ┌─────────────────────────────────────────┐
   │ fetcher.ts                              │
   │ • fetchAllData()                        │
   │   - fetchAccounts()                     │
   │   - fetchProspects()                    │
   │   - fetchCalls()                        │
   │   - fetchMeetings()                     │
   │   - fetchEmails()                       │
   │ • validateData()                        │
   └──────────────┬──────────────────────────┘
                  │
                  ▼
2. CLUSTER
   ┌─────────────────────────────────────────┐
   │ clustering.ts                           │
   │ • createProspectClusters()              │
   │   - Group by existing accountId         │
   │   - Distribute unassigned (70%)         │
   │   - Leave standalone (30%)              │
   │ • getClusteringStats()                  │
   └──────────────┬──────────────────────────┘
                  │
                  ▼
3. ASSIGN
   ┌─────────────────────────────────────────┐
   │ assignment.ts                           │
   │ • assignTouchpointsToProspects()        │
   │   - Identify hot prospects (20%)        │
   │   - Assign to hot (60%)                 │
   │   - Assign randomly (40%)               │
   │ • resolveAccountId()                    │
   └──────────────┬──────────────────────────┘
                  │
                  ▼
4. UPDATE
   ┌─────────────────────────────────────────┐
   │ database.ts                             │
   │ • updateTouchpoints()                   │
   │   - Update calls                        │
   │   - Update meetings                     │
   │   - Update emails                       │
   │ • createTouchpointMappings()            │
   │   - Build email mappings                │
   │   - Build domain mappings               │
   │   - Batch insert (50 records)           │
   └──────────────┬──────────────────────────┘
                  │
                  ▼
5. REPORT
   ┌─────────────────────────────────────────┐
   │ statistics.ts                           │
   │ • printStatistics()                     │
   │   - Touchpoint coverage                 │
   │   - Account engagement                  │
   │   - Prospect engagement                 │
   │   - Mapping counts                      │
   └─────────────────────────────────────────┘
```

## Module Responsibilities

### Core Modules

| Module | Responsibility | Key Functions | Dependencies |
|--------|---------------|---------------|--------------|
| **index.ts** | Orchestration | `seedTouchpointAssignments()` | All modules |
| **types.ts** | Type definitions | Type exports only | None |
| **fetcher.ts** | Data retrieval | `fetchAllData()`, `validateData()` | types, schema |
| **clustering.ts** | Grouping logic | `createProspectClusters()` | types |
| **assignment.ts** | Distribution logic | `assignTouchpointsToProspects()` | types |
| **database.ts** | Persistence | `updateTouchpoints()`, `createTouchpointMappings()` | types, schema |
| **statistics.ts** | Reporting | `printStatistics()` | types, schema |

## Design Principles

### 1. Single Responsibility Principle (SRP)
Each module has one clear purpose:
- `fetcher.ts` - Only fetches data
- `clustering.ts` - Only clusters prospects
- `assignment.ts` - Only assigns touchpoints
- `database.ts` - Only writes to database
- `statistics.ts` - Only reports statistics

### 2. Dependency Inversion Principle (DIP)
High-level modules (index.ts) depend on abstractions (types.ts), not concrete implementations:
```typescript
// index.ts doesn't care HOW data is fetched
const data = await fetchAllData(db);

// It just knows it gets FetchedData type
// Implementation details are in fetcher.ts
```

### 3. Open/Closed Principle (OCP)
Open for extension, closed for modification:
```typescript
// Want different clustering? Extend clustering.ts
export function createMLBasedClusters(...) { }

// Want new statistics? Extend statistics.ts
export async function printCustomMetrics(...) { }
```

### 4. Interface Segregation Principle (ISP)
Focused interfaces in types.ts:
```typescript
// Each interface serves specific purpose
export interface ProspectData { /* only prospect fields */ }
export interface AccountData { /* only account fields */ }
// No bloated "god" interfaces
```

### 5. Don't Repeat Yourself (DRY)
Common logic extracted:
```typescript
// Before: Repeated in multiple places
emailMappings.forEach(mapping => { /* insert logic */ });
domainMappings.forEach(mapping => { /* insert logic */ });

// After: Extracted to functions
await insertEmailMappings(db, emailMappings);
await insertDomainMappings(db, domainMappings);
```

## Testing Strategy

### Unit Tests (Isolated)

```typescript
// Test clustering without database
import { createProspectClusters } from "./clustering";

describe("clustering", () => {
  it("should respect cluster ratio", () => {
    const result = createProspectClusters(mockProspects, mockAccounts, 0.8);
    // Assertions
  });
});
```

### Integration Tests (Connected)

```typescript
// Test full flow with test database
import { seedTouchpointAssignments } from "./index";

describe("full seeding", () => {
  it("should complete successfully", async () => {
    await seedTouchpointAssignments(testDb);
    // Verify database state
  });
});
```

### Mock Examples

```typescript
// Mock fetcher for testing orchestrator
jest.mock("./fetcher", () => ({
  fetchAllData: jest.fn().mockResolvedValue(mockData),
  validateData: jest.fn().mockReturnValue(true),
}));

// Mock database for testing statistics
jest.mock("../db", () => ({
  db: {
    select: jest.fn(),
    execute: jest.fn(),
  },
}));
```

## Performance Characteristics

| Operation | Time Complexity | Space Complexity | Notes |
|-----------|----------------|------------------|-------|
| Fetch Data | O(n) | O(n) | Linear scan of tables |
| Create Clusters | O(n × m) | O(n) | n=prospects, m=accounts |
| Assign Touchpoints | O(t × p) | O(t) | t=touchpoints, p=prospects |
| Update Database | O(t) | O(1) | Batch updates |
| Create Mappings | O(t) | O(t) | Batch inserts |
| Print Statistics | O(t) | O(1) | Aggregation queries |

**Overall:** O(n × m + t × p) time, O(n + t) space

**Optimizations:**
- Batch processing reduces database round trips
- Map data structures provide O(1) lookups
- Indexed database queries leverage existing indexes

## Error Handling Strategy

```typescript
// Each module handles its own errors
try {
  const data = await fetchAllData(db);
} catch (error) {
  console.error("Failed to fetch data:", error);
  throw new Error("Data fetching failed");
}

// Orchestrator catches and reports
try {
  await seedTouchpointAssignments(db);
} catch (error) {
  console.error("\n❌ Error during touchpoint assignment:", error);
  throw error; // Re-throw for caller
}
```

## Configuration Points

### Clustering Configuration
```typescript
const { clusters } = createProspectClusters(
  prospects,
  accounts,
  0.7  // ← Cluster ratio (70%)
);
```

### Assignment Configuration
```typescript
const assignments = assignTouchpointsToProspects(
  touchpoints,
  prospects,
  clusters,
  0.6,    // ← Clustering factor (60%)
  "call"  // ← Touchpoint type
);
```

### Database Configuration
```typescript
const batchSize = 50; // ← Batch size for inserts
const confidence = {
  email: 0.95,  // ← Email mapping confidence
  domain: 0.85  // ← Domain mapping confidence
};
```

## Future Enhancements

### 1. Async Batch Processing
```typescript
// Parallel database updates
await Promise.all([
  updateCalls(db, callAssignments),
  updateMeetings(db, meetingAssignments),
  updateEmails(db, emailAssignments),
]);
```

### 2. Progress Reporting
```typescript
// Real-time progress updates
export async function seedTouchpointAssignments(
  db: DB,
  options: SeedOptions,
  onProgress?: (step: string, percent: number) => void
): Promise<void> {
  onProgress?.("Fetching data", 0);
  // ...
  onProgress?.("Clustering", 20);
  // ...
}
```

### 3. Rollback on Error
```typescript
// Transaction support
const tx = await db.transaction();
try {
  await updateTouchpoints(tx, assignments);
  await createTouchpointMappings(tx, assignments, accounts);
  await tx.commit();
} catch (error) {
  await tx.rollback();
  throw error;
}
```

### 4. Caching Layer
```typescript
// Cache frequently accessed data
const accountCache = new Map<string, AccountData>();
function getAccount(id: string): AccountData {
  return accountCache.get(id) ?? fetchAccount(id);
}
```

## Comparison: Before vs After

### Before (Monolithic)
```
seed-touchpoint-assignments.ts (556 lines)
├── All types inline
├── All functions in one file
├── Difficult to test individual pieces
├── Hard to find specific functionality
└── Coupling between concerns
```

### After (Modular)
```
seed-touchpoint-assignments/
├── index.ts (130 lines) - Orchestration
├── types.ts (40 lines) - Type definitions
├── fetcher.ts (110 lines) - Data operations
├── clustering.ts (80 lines) - Clustering logic
├── assignment.ts (100 lines) - Assignment logic
├── database.ts (130 lines) - Database operations
├── statistics.ts (130 lines) - Reporting
└── README.md - Documentation
```

**Benefits:**
- ✅ Each file < 150 lines (readable)
- ✅ Clear separation of concerns
- ✅ Easy to test in isolation
- ✅ Simple to locate functionality
- ✅ Flexible for extension
- ✅ Better code reusability

## Summary

This modular architecture provides:

1. **Maintainability** - Easy to understand and modify
2. **Testability** - Each module can be tested independently
3. **Extensibility** - Simple to add new features
4. **Reusability** - Modules can be used in other contexts
5. **Documentation** - Self-documenting structure
6. **Performance** - Optimized database operations
7. **Type Safety** - Comprehensive TypeScript types

The architecture follows SOLID principles and best practices for TypeScript/Node.js development.





