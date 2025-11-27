import { observable } from "@legendapp/state";
import { syncObservable, configureSynced } from "@legendapp/state/sync";
import { ObservablePersistLocalStorage } from "@legendapp/state/persist-plugins/local-storage";
import type { QueryBuilderFilter } from "~/components/data-table/data-table-query-builder";

// Configure persistence plugin globally
const persistOptions = configureSynced({
  persist: {
    plugin: ObservablePersistLocalStorage,
  },
});

// Interface for filter store using Record types
type ColumnFilters = Record<string, QueryBuilderFilter | undefined>;
type FilterStore = Record<string, ColumnFilters>;

// Create global observable for all table filters
export const filterStore$ = observable<FilterStore>({});

// Sync the entire filter store to local storage
syncObservable(
  filterStore$,
  persistOptions({
    persist: {
      name: "table-filters",
    },
  })
);

/**
 * Get or create a filter observable for a specific table and column
 * @param tableKey - Unique identifier for the table (e.g., 'meetings', 'calls', 'emails')
 * @param columnId - Column identifier from the table
 */
export function getColumnFilter$(tableKey: string, columnId: string) {
  // Ensure the table exists in the store
  const tableFilters = filterStore$[tableKey];
  if (!tableFilters?.peek()) {
    filterStore$[tableKey]?.set({});
  }
  
  // Return the observable for this specific column filter
  return filterStore$[tableKey]?.[columnId];
}

/**
 * Clear all filters for a specific table
 * @param tableKey - Unique identifier for the table
 */
export function clearTableFilters(tableKey: string) {
  filterStore$[tableKey]?.set({});
}

/**
 * Clear a specific column filter
 * @param tableKey - Unique identifier for the table
 * @param columnId - Column identifier from the table
 */
export function clearColumnFilter(tableKey: string, columnId: string) {
  const columnFilter = filterStore$[tableKey]?.[columnId];
  if (columnFilter) {
    columnFilter.set(undefined);
  }
}

