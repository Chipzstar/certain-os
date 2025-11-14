"use client";

import * as React from "react";
import {
  type ColumnDef,
  type ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  type SortingState,
  useReactTable,
  type VisibilityState,
} from "@tanstack/react-table";
import { formatDistanceToNow } from "date-fns";
import {
  User,
  Users,
  Clock,
  Activity,
  TrendingUp,
  AlertCircle,
  FileText,
} from "lucide-react";
import { RiBuilding2Line } from "@remixicon/react";

import { Badge } from "~/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import { DataTableFilterHeader } from "~/components/data-table/data-table-filter-header";
import { DataTableQueryBuilder, type QueryBuilderFilter } from "~/components/data-table/data-table-query-builder";
import { DataTablePagination } from "~/components/data-table/data-table-pagination";
import type { RouterOutputs } from "~/trpc/react";
import { evaluateQueryFilter } from "~/lib/filter-utils";
import { clearTableFilters } from "~/lib/filter-store";

type DatabaseMeeting = RouterOutputs["meetings"]["getMeetings"][number];

export interface MeetingsDataTableHandle {
  clearAllFilters: () => void;
}

interface MeetingsDataTableProps {
  data: DatabaseMeeting[];
  isLoading?: boolean;
  onRowClick?: (meeting: DatabaseMeeting) => void;
  type: "upcoming" | "past";
}

const statusConfig = {
  accepted: { label: "Accepted", variant: "success" as const },
  scheduled: { label: "Scheduled", variant: "warning" as const },
  "in-progress": { label: "In Progress", variant: "in-progress" as const },
  completed: { label: "Completed", variant: "success" as const },
  cancelled: { label: "Cancelled", variant: "error" as const },
  "no-show": { label: "No Show", variant: "error" as const },
};

export const MeetingsDataTable = React.forwardRef<
  MeetingsDataTableHandle,
  MeetingsDataTableProps
>(function MeetingsDataTable({ data, isLoading = false, onRowClick, type }, ref) {
  const [sorting, setSorting] = React.useState<SortingState>([
    { id: "startTime", desc: type === "upcoming" ? false : true }, // Sort by start time ascending (upcoming first)
  ]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    [],
  );
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});

  // Generate unique filter options from data
  const accountOptions = React.useMemo(() => {
    const uniqueAccounts = new Set<string>();
    data.forEach((meeting) => {
      if (meeting.account?.name) {
        uniqueAccounts.add(meeting.account.name);
      }
    });
    return Array.from(uniqueAccounts)
      .sort()
      .map((name) => ({ label: name, value: name }));
  }, [data]);

  const prospectOptions = React.useMemo(() => {
    const uniqueProspects = new Set<string>();
    data.forEach((meeting) => {
      if (meeting.prospect?.name) {
        uniqueProspects.add(meeting.prospect.name);
      }
    });
    return Array.from(uniqueProspects)
      .sort()
      .map((name) => ({ label: name, value: name }));
  }, [data]);

  const repOptions = React.useMemo(() => {
    const uniqueReps = new Set<string>();
    data.forEach((meeting) => {
      if (meeting.bdr?.name) {
        uniqueReps.add(meeting.bdr.name);
      }
    });
    return Array.from(uniqueReps)
      .sort()
      .map((name) => ({ label: name, value: name }));
  }, [data]);

  // Expose clearAllFilters method to parent via ref
  React.useImperativeHandle(ref, () => ({
    clearAllFilters: () => {
      // Clear local table filters
      setColumnFilters([]);
      // Clear persistent store filters
      clearTableFilters("meetings");
    },
  }));

  const columns: ColumnDef<DatabaseMeeting>[] = React.useMemo(() => [
    {
      accessorKey: "account",
      accessorFn: (row) => row.account?.name ?? "Unknown",
      header: ({ column }) => (
        <DataTableQueryBuilder
          column={column}
          title="Account"
          filterOptions={accountOptions}
          icon={RiBuilding2Line}
          tableKey="meetings"
        />
      ),
      cell: ({ row }) => {
        const account = row.original.account;
        const imageUrl = account?.imageUrl;
        const domain = account?.domain;
        const accountName = account?.name ?? "Unknown";
        // Fallback to favicon service if no imageUrl is provided
        const faviconUrl = imageUrl ?? (domain ? `https://www.google.com/s2/favicons?domain=${domain}&sz=32` : undefined);
        const isUnknown = accountName === "Unknown";
        
        return (
          <div className="flex items-center gap-2 ml-2">
            {isUnknown ? (
              <RiBuilding2Line className="h-5 w-5 shrink-0 text-gray-400" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={faviconUrl}
                alt={accountName}
                className="h-5 w-5 shrink-0 rounded"
                onError={(e) => {
                  // Hide image on error
                  e.currentTarget.style.display = "none";
                }}
              />
            )}
            <span className="text-gray-900">
              {accountName}
            </span>
          </div>
        );
      },
      filterFn: (row, id, value: string | QueryBuilderFilter) => {
        const account = row.original.account;
        const accountName = account?.name ?? "Unknown";
        
        // Handle complex query filter
        if (typeof value === "object" && "conditions" in value) {
          return evaluateQueryFilter(accountName, value);
        }
        
        // Fallback to simple filter
        return accountName === value;
      },
      sortingFn: "alphanumeric",
      enableSorting: true,
    },
    {
      accessorKey: "title",
      header: ({ column }) => (
        <DataTableFilterHeader
          column={column}
          title="Meeting Name"
          icon={FileText}
        />
      ),
      cell: ({ row }) => {
        const title = row.original.title;
        return (
          <div className="max-w-[200px]">
            <span
              className="text-gray-900 truncate block"
              title={title ?? undefined}
            >
              {title ?? "Untitled Meeting"}
            </span>
          </div>
        );
      },
      size: 200,
      minSize: 150,
      maxSize: 250,
    },
    {
      accessorKey: "prospect",
      accessorFn: (row) => row.prospect?.name ?? "Unknown",
      header: ({ column }) => (
        <DataTableQueryBuilder
          column={column}
          title="Prospect"
          filterOptions={prospectOptions}
          icon={User}
          tableKey="meetings"
        />
      ),
      cell: ({ row }) => {
        const prospect = row.original.prospect;
        return (
          <div className="flex flex-col">
            <span className="text-gray-900">
              {prospect?.name ?? "Unknown"}
            </span>
            {prospect?.title && (
              <span className="text-muted-foreground text-xs">
                {prospect.title}
              </span>
            )}
          </div>
        );
      },
      filterFn: (row, id, value: string | QueryBuilderFilter) => {
        const prospect = row.original.prospect;
        const prospectName = prospect?.name ?? "Unknown";
        
        // Handle complex query filter
        if (typeof value === "object" && "conditions" in value) {
          return evaluateQueryFilter(prospectName, value);
        }
        
        // Fallback to simple filter
        return prospectName === value;
      },
      sortingFn: "alphanumeric",
      enableSorting: true,
    },
    {
      accessorKey: "bdr",
      accessorFn: (row) => row.bdr?.name ?? "Unknown Rep",
      header: ({ column }) => (
        <DataTableQueryBuilder
          column={column}
          title="Rep"
          filterOptions={repOptions}
          icon={Users}
          tableKey="meetings"
        />
      ),
      cell: ({ row }) => {
        const bdr = row.original.bdr;
        return (
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={bdr?.image ?? `https://ui-avatars.com/api/?name=${bdr?.name}`}
              alt={bdr?.name ?? "Unknown"}
              className="h-8 w-8 rounded-full"
            />
            <span className="text-gray-900">
              {bdr?.name ?? "Unknown Rep"}
            </span>
          </div>
        );
      },
      filterFn: (row, id, value: string | QueryBuilderFilter) => {
        const bdr = row.original.bdr;
        const repName = bdr?.name ?? "Unknown Rep";
        
        // Handle complex query filter
        if (typeof value === "object" && "conditions" in value) {
          return evaluateQueryFilter(repName, value);
        }
        
        // Fallback to simple filter
        return repName === value;
      },
      sortingFn: "alphanumeric",
      enableSorting: true,
    },
    {
      accessorKey: "startTime",
      header: ({ column }) => (
        <DataTableFilterHeader column={column} title="Time" icon={Clock} />
      ),
      cell: ({ row }) => {
        const startTime = new Date(row.getValue("startTime"));
        const now = new Date();
        const isPast = startTime < now;
        
        return (
          <span className="text-gray-700">
            {isPast ? (
              formatDistanceToNow(startTime, { addSuffix: true })
            ) : (
              `in ${formatDistanceToNow(startTime)}`
            )}
          </span>
        );
      },
    },
    {
      accessorKey: "status",
      header: ({ column }) => (
        <DataTableFilterHeader
          column={column}
          title="Status"
          filterOptions={[
            { label: "Accepted", value: "accepted" },
            { label: "Scheduled", value: "scheduled" },
            { label: "In Progress", value: "in-progress" },
            { label: "Completed", value: "completed" },
            { label: "Cancelled", value: "cancelled" },
            { label: "No Show", value: "no-show" },
          ]}
          icon={Activity}
        />
      ),
      cell: ({ row }) => {
        const isAccepted = row.original.status === 'scheduled' && row.original.attendees?.every((attendee) => attendee.responseStatus === "accepted");
        const status = isAccepted ? "accepted" : row.original.status;
        return (
          <Badge variant={statusConfig[status].variant}>
            {statusConfig[status].label}
          </Badge>
        );
      },
    },
    {
      accessorKey: "probability",
      header: ({ column }) => (
        <DataTableFilterHeader column={column} title="Show Probability" icon={TrendingUp} />
      ),
      cell: ({ row }) => {
        const probability = row.original.probability;
        const alerts = row.original.alerts;
        const hasRiskAlert = alerts.some((alert) => alert.severity === "critical");
        
        if (probability === null || probability === undefined) {
          return <span className="text-gray-400 text-sm">N/A</span>;
        }

        let variant: "success" | "warning" | "error" = "success";
        if (probability < 50) {
          variant = "error";
        } else if (probability < 70) {
          variant = "warning";
        }

        return (
          <div className="flex items-center gap-2">
            <Badge variant={variant}>
              {probability.toFixed(0)}%
            </Badge>
            {hasRiskAlert && (
              <span className="text-red-500 text-lg" title="Risk alert">
                ⚠️
              </span>
            )}
          </div>
        );
      },
    },
    {
      id: "alerts",
      header: () => (
        <div className="flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-gray-500" />
          <span>Alerts</span>
        </div>
      ),
      cell: ({ row }) => {
        const alerts = row.original.alerts;
        
        if (alerts.length > 0) {
          const criticalCount = alerts.filter((a) => a.severity === "critical").length;
          const warningCount = alerts.filter((a) => a.severity === "warning").length;
          
          return (
            <div className="flex items-center gap-1">
              <div className="h-2 w-2 rounded-full bg-red-500"></div>
              <span className="text-xs font-medium text-red-600">
                {criticalCount > 0 && `${criticalCount} critical`}
                {criticalCount > 0 && warningCount > 0 && ", "}
                {warningCount > 0 && `${warningCount} warning`}
              </span>
            </div>
          );
        }
        
        return <span className="text-xs text-gray-400">No alerts</span>;
      },
    },
  ], [accountOptions, prospectOptions, repOptions]);

  const table = useReactTable({
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    initialState: {
      pagination: {
        pageSize: 10,
      },
    },
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
  });

  return (
    <div className="w-full space-y-4">
      <div className="overflow-hidden rounded-md border border-gray-200">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                    </TableHead>
                  );
                })}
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
                    <p className="text-sm text-gray-500">Loading meetings...</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  className="cursor-pointer hover:bg-gray-50"
                  onClick={() => onRowClick?.(row.original)}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className={cell.column.id === "title" ? "max-w-[200px]" : undefined}
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No meetings found.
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


