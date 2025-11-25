"use client";

import * as React from "react";
import {
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
  type ExpandedState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getExpandedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { formatDistanceToNow, format } from "date-fns";
import {
  CheckCircle,
  Clock,
  XCircle,
  AlertCircle,
  ChevronDown,
  ChevronRight,
  Activity,
  User,
  Users,
  Building2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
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
  AGENT_TYPE_LABELS,
  STATUS_CONFIG,
  SCOPE_LABELS,
} from "~/lib/types/agent-actions";
import { cn } from "~/lib/utils";

export interface AgentActionsDataTableHandle {
  clearAllFilters: () => void;
}

interface AgentActionsDataTableProps {
  data: AgentRunSummary[];
  isLoading?: boolean;
  onRowClick?: (run: AgentRunSummary) => void;
  expandedContent?: (run: AgentRunSummary) => React.ReactNode;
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

  const Icon = icons[config.icon as keyof typeof icons] ?? Activity;

  return (
    <Badge
      variant="outline"
      className={cn(
        "flex items-center gap-1.5 font-medium",
        config.color,
        status === "running" && "animate-pulse",
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      {config.label}
    </Badge>
  );
}

// Helper function to format duration
function formatDuration(seconds: number | null) {
  if (!seconds) return "—";
  
  if (seconds < 60) return `${seconds}s`;
  
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  
  if (minutes < 60) {
    return remainingSeconds > 0 ? `${minutes}m ${remainingSeconds}s` : `${minutes}m`;
  }
  
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}h ${remainingMinutes}m`;
}

// Helper function to get scope icon
function getScopeIcon(scope: string) {
  switch (scope) {
    case "bdr":
      return User;
    case "team":
      return Users;
    case "company":
      return Building2;
    default:
      return Activity;
  }
}

export const AgentActionsDataTable = React.forwardRef<
  AgentActionsDataTableHandle,
  AgentActionsDataTableProps
>(function AgentActionsDataTable(
  { data, isLoading = false, onRowClick, expandedContent },
  ref,
) {
  const [sorting, setSorting] = useState<SortingState>([
    { id: "startedAt", desc: true },
  ]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [expanded, setExpanded] = useState<ExpandedState>({});

  // Expose clearAllFilters method to parent via ref
  React.useImperativeHandle(ref, () => ({
    clearAllFilters: () => {
      setColumnFilters([]);
    },
  }));

  const columns: ColumnDef<AgentRunSummary>[] = useMemo(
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
        accessorKey: "agentType",
        header: "Agent Type",
        cell: ({ row }) => {
          const type = row.original.agentType;
          return (
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-gray-500" />
              <span className="font-medium text-gray-900">
                {AGENT_TYPE_LABELS[type] ?? type}
              </span>
            </div>
          );
        },
        filterFn: (row, id, value) => {
          return value.includes(row.getValue(id));
        },
      },
      {
        accessorKey: "scope",
        header: "Scope",
        cell: ({ row }) => {
          const scope = row.original.scope;
          const scopeId = row.original.scopeId;
          const userName = row.original.scopeUserName;
          const ScopeIcon = getScopeIcon(scope);

          return (
            <div className="flex items-center gap-2">
              <ScopeIcon className="h-4 w-4 text-gray-500" />
              <div className="flex flex-col">
                <span className="text-sm font-medium text-gray-900">
                  {SCOPE_LABELS[scope] ?? scope}
                </span>
                {scope === "bdr" && userName && (
                  <span className="text-xs text-gray-500">{userName}</span>
                )}
              </div>
            </div>
          );
        },
        filterFn: (row, id, value) => {
          return value.includes(row.getValue(id));
        },
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
          return getStatusBadge(row.original.status);
        },
        filterFn: (row, id, value) => {
          return value.includes(row.getValue(id));
        },
      },
      {
        accessorKey: "startedAt",
        header: "Started",
        cell: ({ row }) => {
          const date = row.original.startedAt;
          return (
            <div className="flex flex-col">
              <span className="text-sm text-gray-900">
                {format(new Date(date), "MMM d, yyyy")}
              </span>
              <span className="text-xs text-gray-500">
                {format(new Date(date), "h:mm a")}
              </span>
            </div>
          );
        },
        sortingFn: "datetime",
      },
      {
        accessorKey: "duration",
        header: "Duration",
        cell: ({ row }) => {
          const duration = row.original.duration;
          const status = row.original.status;
          
          if (status === "running") {
            return (
              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                <Clock className="h-3 w-3 mr-1 animate-pulse" />
                Running
              </Badge>
            );
          }
          
          return (
            <span className="text-sm text-gray-900">
              {formatDuration(duration)}
            </span>
          );
        },
      },
      {
        accessorKey: "itemsProcessed",
        header: "Processed",
        cell: ({ row }) => {
          const processed = row.original.itemsProcessed;
          const failed = row.original.itemsFailed;
          
          return (
            <div className="flex flex-col">
              <span className="text-sm font-medium text-gray-900">
                {processed} items
              </span>
              {failed > 0 && (
                <span className="text-xs text-red-600">
                  {failed} failed
                </span>
              )}
            </div>
          );
        },
      },
      {
        id: "relativeTime",
        header: "Time Ago",
        cell: ({ row }) => {
          const date = row.original.startedAt;
          return (
            <span className="text-sm text-gray-500">
              {formatDistanceToNow(new Date(date), { addSuffix: true })}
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
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onExpandedChange: setExpanded,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    getRowCanExpand: () => !!expandedContent,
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

