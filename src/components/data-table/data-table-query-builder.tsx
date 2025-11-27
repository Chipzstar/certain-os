"use client";

import * as React from "react";
import { Plus, Filter, ArrowUp, ArrowDown, ChevronsUpDown } from "lucide-react";
import { type Column } from "@tanstack/react-table";
import { useObservable, useSelector } from "@legendapp/state/react";
import { getColumnFilter$ } from "~/lib/filter-store";
import { Button } from "~/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "~/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { cn } from "~/lib/utils";
import { FilterConditionRow } from "./filter-condition-row";

export type FilterOperator =
  | "equals"
  | "not_equal"
  | "starts_with"
  | "ends_with"
  | "is_one_of"
  | "is_not_one_of";

export interface FilterCondition {
  id: string;
  field: string;
  operator: FilterOperator;
  value: string | string[];
}

export interface QueryBuilderFilter {
  conditions: FilterCondition[];
  logic: "AND" | "OR";
}

interface DataTableQueryBuilderProps<TData> {
  column: Column<TData, unknown>;
  title: string;
  filterOptions: { label: string; value: string }[];
  icon?: React.ComponentType<{ className?: string }>;
  tableKey: string; // Unique identifier for the table (e.g., 'meetings', 'calls', 'emails')
  onFilterChange?: (filter: QueryBuilderFilter | null) => void;
}

export function DataTableQueryBuilder<TData>({
  column,
  title,
  filterOptions,
  icon: Icon,
  tableKey,
  onFilterChange,
}: DataTableQueryBuilderProps<TData>) {
  const [open, setOpen] = React.useState(false);
  
  // Get the persisted filter observable for this column
  const columnFilter$ = React.useMemo(
    () => getColumnFilter$(tableKey, column.id),
    [tableKey, column.id]
  );
  
  // Use Legend State observable with local state
  const filter$ = useObservable<QueryBuilderFilter>(() => {
    const persisted = columnFilter$?.peek();
    return persisted ?? {
      conditions: [],
      logic: "AND",
    };
  });

  const addCondition = React.useCallback(() => {
    const newCondition: FilterCondition = {
      id: Math.random().toString(36).substring(7),
      field: column.id,
      operator: "is_one_of",
      value: [],
    };
    const current = filter$.peek();
    filter$.set({
      ...current,
      conditions: [...current.conditions, newCondition],
    });
  }, [column.id, filter$]);

  const removeCondition = React.useCallback((id: string) => {
    const current = filter$.peek();
    filter$.set({
      ...current,
      conditions: current.conditions.filter((c) => c.id !== id),
    });
  }, [filter$]);

  const updateCondition = React.useCallback((
    id: string,
    updates: Partial<FilterCondition>
  ) => {
    const current = filter$.peek();
    filter$.set({
      ...current,
      conditions: current.conditions.map((c) =>
        c.id === id ? { ...c, ...updates } : c
      ),
    });
  }, [filter$]);

  const applyFilter = React.useCallback(() => {
    const currentFilter = filter$.peek();
    if (currentFilter.conditions.length === 0) {
      // Clear filter
      columnFilter$?.set(undefined);
      column.setFilterValue(undefined);
      onFilterChange?.(null);
    } else {
      // Save to persistent store
      columnFilter$?.set(currentFilter);
      // Apply to table column
      column.setFilterValue(currentFilter);
      onFilterChange?.(currentFilter);
    }
    setOpen(false);
  }, [filter$, columnFilter$, column, onFilterChange]);

  const clearFilter = React.useCallback(() => {
    const emptyFilter = { conditions: [], logic: "AND" as const };
    filter$.set(emptyFilter);
    columnFilter$?.set(undefined);
    column.setFilterValue(undefined);
    onFilterChange?.(null);
    setOpen(false);
  }, [filter$, columnFilter$, column, onFilterChange]);

  // Get current filter and active filter count using useSelector for controlled reactivity
  const currentFilter = useSelector(() => filter$.get());
  const activeFilterCount = useSelector(() => {
    const filter = filter$.get();
    return filter.conditions.filter(
      (c) =>
        (Array.isArray(c.value) && c.value.length > 0) ||
        (typeof c.value === "string" && c.value.length > 0)
    ).length;
  });

  // Initialize with one condition and load persisted filter - only run once on mount
  const hasInitialized = React.useRef(false);
  React.useEffect(() => {
    if (hasInitialized.current) return;
    hasInitialized.current = true;

    // Load persisted filter first
    const persisted = columnFilter$?.peek();
    if (persisted && persisted.conditions.length > 0) {
      filter$.set(persisted);
      column.setFilterValue(persisted);
      onFilterChange?.(persisted);
    } else {
      // Only add a condition if no persisted filter exists
      const current = filter$.peek();
      if (current.conditions.length === 0) {
        addCondition();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <div className="flex items-center gap-2">
        {/* Sort dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="data-[state=open]:bg-accent -ml-3 h-8"
            >
              <div className="flex items-center gap-2">
                {Icon && <Icon className="h-4 w-4 text-gray-500" />}
                <span>{title}</span>
              </div>
              {column.getIsSorted() === "desc" ? (
                <ArrowDown className="ml-2 h-4 w-4" />
              ) : column.getIsSorted() === "asc" ? (
                <ArrowUp className="ml-2 h-4 w-4" />
              ) : (
                <ChevronsUpDown className="ml-2 h-4 w-4" />
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuItem onClick={() => column.toggleSorting(false)}>
              <ArrowUp className="mr-2 h-4 w-4" />
              Asc
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => column.toggleSorting(true)}>
              <ArrowDown className="mr-2 h-4 w-4" />
              Desc
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => column.toggleVisibility(false)}>
              Hide
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Filter button */}
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                "h-7 w-7 p-0 hover:bg-accent",
                activeFilterCount > 0 && "bg-accent"
              )}
            >
              <Filter className="h-4 w-4" />
              {activeFilterCount > 0 && (
                <span className="sr-only">{activeFilterCount} filters active</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent
            className="w-[600px] rounded-lg border border-border bg-background p-4 shadow-lg"
            align="start"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {Icon && <Icon className="h-5 w-5 text-muted-foreground" />}
                  <h4 className="text-sm font-semibold">
                    {title}{" "}
                    {activeFilterCount > 0 && (
                      <span className="text-muted-foreground">({activeFilterCount})</span>
                    )}
                  </h4>
                </div>
              </div>

          {/* Filter Conditions */}
          <div className="space-y-2">
            {currentFilter.conditions.map((condition, index) => (
              <React.Fragment key={condition.id}>
                {index > 0 && (
                  <div className="flex items-center justify-center py-1">
                    <Select
                      value={currentFilter.logic}
                      onValueChange={(value: "AND" | "OR") => {
                        const current = filter$.peek();
                        filter$.set({ ...current, logic: value });
                      }}
                    >
                      <SelectTrigger className="h-7 w-20 border-border bg-background text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="border-border bg-background">
                        <SelectItem value="AND">
                          AND
                        </SelectItem>
                        <SelectItem value="OR">
                          OR
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <FilterConditionRow
                  condition={condition}
                  title={title}
                  filterOptions={filterOptions}
                  icon={Icon}
                  onUpdate={(updates) => updateCondition(condition.id, updates)}
                  onRemove={() => removeCondition(condition.id)}
                  canRemove={currentFilter.conditions.length > 1}
                />
              </React.Fragment>
            ))}
          </div>

          {/* Add Filter Button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={addCondition}
            className="h-8 w-full justify-start gap-2 border border-dashed border-border bg-transparent hover:bg-accent"
          >
            <Plus className="h-4 w-4" />
            Add filter
          </Button>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 pt-2">
            <Button
              onClick={applyFilter}
              size="sm"
              className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              Apply
            </Button>
            <Button
              onClick={clearFilter}
              variant="outline"
              size="sm"
              className="flex-1"
            >
              Clear
            </Button>
          </div>
        </div>
          </PopoverContent>
        </Popover>
      </div>
    </>
  );
}
