"use client";

import {
  type ColumnDef,
  type ColumnFiltersState,
  type ExpandedState,
  type PaginationState,
  type SortingState,
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { format, formatDistanceToNow } from "date-fns";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  AlertCircle,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  User,
  XCircle
} from "lucide-react";
import * as React from "react";
import { useMemo, useState } from "react";
import { DataTablePagination } from "~/components/data-table/data-table-pagination";
import { Badge } from "~/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import {
  type AgentRunSummary,
  type UnifiedAction,
  ACTION_TYPE_CONFIG,
  AGENT_TYPE_LABELS,
  SCOPE_LABELS,
  STATUS_CONFIG,
} from "~/lib/types/agent-actions";
import { cn, labelize } from "~/lib/utils";

export interface AgentActionsDataTableHandle {
  clearAllFilters: () => void;
}

interface AgentActionsDataTableProps {
  data: (UnifiedAction | AgentRunSummary)[];
  isLoading?: boolean;
  onRowClick?: (item: UnifiedAction | AgentRunSummary) => void;
  expandedContent?: (item: UnifiedAction | AgentRunSummary) => React.ReactNode;
  pagination?: PaginationState;
  onPaginationChange?: (updater: PaginationState | ((old: PaginationState) => PaginationState)) => void;
  pageCount?: number;
}

// Helper function to get status badge
function getStatusBadge(status: string) {
  const config = STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] ?? {
    label: status,
    color: "bg-gray-50 text-gray-700 border-gray-200",
    icon: "help",
  };

  const icons = {
    pulse: Activity,
    check: CheckCircle,
    x: XCircle,
    alert: AlertCircle,
  };

  const Icon = icons[config.icon] ?? Activity;

  return (
    <Badge
      variant="outline"
      className={cn(
        "flex items-center gap-1.5 font-medium test4",
        config.color,
        status === "running" && "animate-pulse",
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      {config.label}
    </Badge>
  );
}

export const AgentActionsDataTable = React.forwardRef<
  AgentActionsDataTableHandle,
  AgentActionsDataTableProps
>(function AgentActionsDataTable(
  { 
    data, 
    isLoading = false, 
    onRowClick, 
    expandedContent,
    pagination: externalPagination,
    onPaginationChange,
    pageCount,
  },
  ref,
) {
  const [sorting, setSorting] = useState<SortingState>([
    { id: "timestamp", desc: true },
  ]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [expanded, setExpanded] = useState<ExpandedState>({});
  
  // Use external pagination if provided, otherwise use internal state
  const [internalPagination, setInternalPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  
  const pagination = externalPagination ?? internalPagination;
  const setPagination = React.useCallback((updater: PaginationState | ((old: PaginationState) => PaginationState)) => {
    if (onPaginationChange) {
      const newPagination = typeof updater === 'function' ? updater(pagination) : updater;
      onPaginationChange(newPagination);
    } else {
      setInternalPagination(updater);
    }
  }, [onPaginationChange, pagination]);

  // Expose clearAllFilters method to parent via ref
  React.useImperativeHandle(ref, () => ({
    clearAllFilters: () => {
      setColumnFilters([]);
    },
  }));

  const columns: ColumnDef<UnifiedAction | AgentRunSummary>[] = useMemo(
    () => [
      {
        id: "expander",
        header: () => null,
        cell: ({ row }) => {
          if (!expandedContent) return null;
          
          return (
            <button
              onClick={(e) => {
                e.stopPropagation();
                row.toggleExpanded();
              }}
              className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-gray-100 transition-colors"
            >
              {row.getIsExpanded() ? (
                <ChevronDown className="h-4 w-4 text-gray-600" />
              ) : (
                <ChevronRight className="h-4 w-4 text-gray-600" />
              )}
            </button>
          );
        },
        size: 50,
      },
      {
        id: "actionType",
        header: "Action Type",
        cell: ({ row }) => {
          const item = row.original;
          
          // Check if this is a UnifiedAction
          if ("type" in item) {
            const config = ACTION_TYPE_CONFIG[item.type] ?? {
              label: item.type,
              color: "bg-gray-50 text-gray-700 border-gray-200",
              icon: "activity",
            };
            
            return (
              <Badge
                variant="outline"
                className={cn("flex items-center gap-1.5 font-medium", config.color)}
              >
                <Activity className="h-3.5 w-3.5" />
                {config.label}
              </Badge>
            );
          }
          
          // Legacy AgentRunSummary
          const type = "agentType" in item ? item.agentType : "unknown";
          return (
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-gray-500" />
              <span className="font-medium text-gray-900">
                {AGENT_TYPE_LABELS[type] ?? type}
              </span>
            </div>
          );
        },
      },
      {
        id: "title",
        header: "Title",
        cell: ({ row }) => {
          const item = row.original;
          
          if ("title" in item) {
            return (
              <div className="flex flex-col">
                <span className="text-sm font-medium text-gray-900">
                  {item.title}
                </span>
                {item.description && (
                  <span className="text-xs text-gray-500">{labelize(item.description)}</span>
                )}
              </div>
            );
          }
          
          // Legacy: construct title from agent run data
          if ("agentType" in item) {
            return (
              <div className="flex flex-col">
                <span className="text-sm font-medium text-gray-900">
                  {AGENT_TYPE_LABELS[item.agentType]} - {SCOPE_LABELS[item.scope]}
                </span>
                <span className="text-xs text-gray-500">
                  Processed {item.itemsProcessed} items
                </span>
              </div>
            );
          }
          
          return "-";
        },
      },
      {
        id: "bdr",
        header: "BDR",
        cell: ({ row }) => {
          const item = row.original;
          
          if ("bdrName" in item && item.bdrName) {
            return (
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-gray-500" />
                <span className="text-sm text-gray-900">{item.bdrName}</span>
              </div>
            );
          }
          
          if ("scopeUserName" in item && item.scopeUserName) {
            return (
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-gray-500" />
                <span className="text-sm text-gray-900">{item.scopeUserName}</span>
              </div>
            );
          }
          
          return "-";
        },
      },
      {
        id: "status",
        header: "Status",
        cell: ({ row }) => {
          const item = row.original;
          const status = "status" in item && item.status ? item.status : "unknown";
          
          if (!status || status === "unknown") return "-";
          
          return getStatusBadge(status);
        },
      },
      {
        id: "timestamp",
        header: "Date & Time",
        cell: ({ row }) => {
          const item = row.original;
          let date: Date;
          
          if ("timestamp" in item) {
            date = new Date(item.timestamp);
          } else if ("startedAt" in item) {
            date = new Date(item.startedAt);
          } else {
            return "-";
          }
          
          return (
            <div className="flex flex-col">
              <span className="text-sm text-gray-900">
                {format(date, "MMM d, yyyy")}
              </span>
              <span className="text-xs text-gray-500">
                {format(date, "h:mm a")}
              </span>
            </div>
          );
        },
        sortingFn: "datetime",
      },
      {
        id: "relativeTime",
        header: "Time Ago",
        cell: ({ row }) => {
          const item = row.original;
          let date: Date;
          
          if ("timestamp" in item) {
            date = new Date(item.timestamp);
          } else if ("startedAt" in item) {
            date = new Date(item.startedAt);
          } else {
            return "-";
          }
          
          return (
            <span className="text-sm text-gray-500">
              {formatDistanceToNow(date, { addSuffix: true })}
            </span>
          );
        },
      },
    ],
    [expandedContent],
  );

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      columnFilters,
      expanded,
      pagination,
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onExpandedChange: setExpanded,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    getRowCanExpand: () => !!expandedContent,
    // Server-side pagination
    manualPagination: !!externalPagination,
    pageCount: pageCount ?? -1,
  });

  return (
    <div className="w-full space-y-4">
      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  <div className="flex flex-col items-center justify-center">
                    <div className="mb-3 h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-indigo-600"></div>
                    <p className="text-sm text-gray-500">Loading agent runs...</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <React.Fragment key={row.id}>
                  <TableRow
                    data-state={row.getIsSelected() && "selected"}
                    className="cursor-pointer hover:bg-gray-50 transition-colors"
                    onClick={() => {
                      if (!row.getIsExpanded()) {
                        onRowClick?.(row.original);
                      }
                    }}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                  {row.getIsExpanded() && expandedContent && (
                    <TableRow>
                      <TableCell colSpan={columns.length} className="p-0">
                        <AnimatePresence mode="wait">
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.2 }}
                            className="border-t border-gray-200 bg-gray-50"
                          >
                            {expandedContent(row.original)}
                          </motion.div>
                        </AnimatePresence>
                      </TableCell>
                    </TableRow>
                  )}
                </React.Fragment>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  <div className="flex flex-col items-center justify-center text-gray-500">
                    <Activity className="h-12 w-12 mb-2 text-gray-300" />
                    <p className="text-sm font-medium">No agent runs found</p>
                    <p className="text-xs">Agent activity will appear here</p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <DataTablePagination table={table} />
    </div>
  );
});

AgentActionsDataTable.displayName = "AgentActionsDataTable";

