"use client";

import { useMemo, useState } from "react";
import {
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { formatDistanceToNow } from "date-fns";
import {
  User,
  Users,
  Clock,
  Target,
  Smile,
  CheckCircle,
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
import { DataTablePagination } from "~/components/data-table/data-table-pagination";
import { DataTableFilterHeader } from "~/components/data-table/data-table-filter-header";
import { cn, labelize } from "~/lib/utils";
import { type RouterOutputs } from "~/trpc/react";

type DatabaseCall = RouterOutputs["calls"]["getCalls"][number];

interface CallsDataTableProps {
  data: DatabaseCall[];
  isLoading?: boolean;
  onRowClick?: (call: DatabaseCall) => void;
}

// Helper function to get sentiment color
function getSentimentColor(sentiment: string | null) {
  switch (sentiment) {
    case "positive":
      return "bg-green-50 text-green-700 border-green-100";
    case "negative":
      return "bg-red-50 text-red-700 border-red-100";
    case "neutral":
    default:
      return "bg-gray-50 text-gray-700 border-gray-100";
  }
}

// Helper function to get outcome color
function getOutcomeColor(outcome: string | null) {
  switch (outcome) {
    case "meeting-scheduled":
      return "bg-green-50 text-green-700 border-green-100";
    case "qualified":
      return "bg-blue-50 text-blue-700 border-blue-100";
    case "follow-up-needed":
      return "bg-yellow-50 text-yellow-700 border-yellow-100";
    case "not-interested":
      return "bg-red-50 text-red-700 border-red-100";
    case "objection":
      return "bg-violet-50 text-violet-700 border-violet-100";
    default:
      return "bg-gray-50 text-gray-700 border-gray-100";
  }
}

// Helper function to get intent from call data
function getCallIntent(call: DatabaseCall): string {
  if (call.callOutcome === "meeting-scheduled") return "interested";
  if (call.callOutcome === "not-interested") return "not-interested";
  if (call.callOutcome === "follow-up-needed") return "reschedule";
  if (call.callOutcome === "qualified") return "interested";
  return "no-contact";
}

export function CallsDataTable({
  data,
  isLoading = false,
  onRowClick,
}: CallsDataTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

  // Generate unique filter options for dropdowns
  const accountOptions = useMemo(() => {
    const uniqueAccounts = new Set<string>();
    data.forEach((call) => {
      const name = call.account?.name ?? "Unknown";
      uniqueAccounts.add(name);
    });
    return Array.from(uniqueAccounts)
      .sort()
      .map((name) => ({ label: name, value: name }));
  }, [data]);

  const prospectOptions = useMemo(() => {
    const uniqueProspects = new Set<string>();
    data.forEach((call) => {
      const name = call.prospect?.name ?? call.contactName ?? "Unknown";
      uniqueProspects.add(name);
    });
    return Array.from(uniqueProspects)
      .sort()
      .map((name) => ({ label: name, value: name }));
  }, [data]);

  const repOptions = useMemo(() => {
    const uniqueReps = new Set<string>();
    data.forEach((call) => {
      const name = call.bdr?.name ?? "Unknown";
      uniqueReps.add(name);
    });
    return Array.from(uniqueReps)
      .sort()
      .map((name) => ({ label: name, value: name }));
  }, [data]);

  const sentimentOptions = useMemo(
    () => [
      { label: "Positive", value: "positive" },
      { label: "Neutral", value: "neutral" },
      { label: "Negative", value: "negative" },
    ],
    [],
  );
  const outcomeOptions = useMemo(
    () => [
      { label: "Meeting Scheduled", value: "meeting-scheduled" },
      { label: "Qualified", value: "qualified" },
      { label: "Follow Up Needed", value: "follow-up-needed" },
      { label: "Not Interested", value: "not-interested" },
      { label: "Objection", value: "objection" },
    ],
    [],
  );

  const intentOptions = useMemo(
    () => [
      { label: "Interested", value: "interested" },
      { label: "Not Interested", value: "not-interested" },
      { label: "Reschedule", value: "reschedule" },
      { label: "No Contact", value: "no-contact" },
    ],
    [],
  );

  const columns: ColumnDef<DatabaseCall>[] = useMemo(
    () => [
      {
        accessorKey: "account",
        header: ({ column }) => (
          <DataTableFilterHeader
            column={column}
            title="Account"
            filterOptions={accountOptions}
            icon={RiBuilding2Line}
          />
        ),
        cell: ({ row }) => {
          const account = row.original.account as
            | { imageUrl?: string | null; domain?: string | null; name?: string | null }
            | undefined
            | null;
          const imageUrl: string | undefined =
            typeof account?.imageUrl === "string" ? account.imageUrl : undefined;
          const domain: string | undefined =
            typeof account?.domain === "string" ? account.domain : undefined;
          const accountName = account?.name ?? "Unknown";
          // Fallback to favicon service if no imageUrl is provided
          const faviconUrl: string | null =
            imageUrl && imageUrl.length > 0
              ? imageUrl
              : domain
                ? `https://www.google.com/s2/favicons?domain=${domain}&sz=32`
                : null;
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
              <div className="flex flex-col w-full">
                <span className="text-gray-900">
                  {accountName}
                </span>
                {account?.domain && (
                  <span className="text-xs text-gray-500">{account.domain}</span>
                )}
              </div>
            </div>
          );
        },
        filterFn: (row, id, value) => {
          const accountName = row.original.account?.name ?? "Unknown";
          return accountName === value;
        },
      },
      {
        accessorKey: "prospect",
        header: ({ column }) => (
          <DataTableFilterHeader
            column={column}
            title="Prospect"
            filterOptions={prospectOptions}
            icon={User}
          />
        ),
        cell: ({ row }) => {
          const prospect = row.original.prospect;
          const contactName = row.original.contactName;
          const displayName = prospect?.name ?? contactName ?? "Unknown";
          return (
            <div className="flex flex-col">
              <span className="text-gray-900">{displayName}</span>
              {prospect?.email && (
                <span className="text-xs text-gray-500">{prospect.email}</span>
              )}
            </div>
          );
        },
        filterFn: (row, id, value) => {
          const prospectName =
            row.original.prospect?.name ??
            row.original.contactName ??
            "Unknown";
          return prospectName === value;
        },
      },
      {
        accessorKey: "bdr",
        header: ({ column }) => (
          <DataTableFilterHeader
            column={column}
            title="Rep"
            filterOptions={repOptions}
            icon={Users}
          />
        ),
        cell: ({ row }) => {
          const bdr = row.original.bdr;
          return (
            <div className="flex items-center gap-3">
              <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={
                    bdr?.image ??
                    `https://ui-avatars.com/api/?name=${bdr?.name ?? "Rep"}`
                  }
                  alt={bdr?.name ?? "Rep"}
                  className="h-full w-full object-cover"
                />
              </div>
              <span className="text-gray-900">
                {bdr?.name ?? "Unknown"}
              </span>
            </div>
          );
        },
        filterFn: (row, id, value) => {
          const repName = row.original.bdr?.name ?? "Unknown";
          return repName === value;
        },
      },
      {
        accessorKey: "startTime",
        header: ({ column }) => (
          <DataTableFilterHeader column={column} title="Last Activity" icon={Clock} />
        ),
        cell: ({ row }) => {
          const startTime = new Date(row.original.startTime);
          return (
            <span className="text-gray-700">
              {formatDistanceToNow(startTime, { addSuffix: true })}
            </span>
          );
        },
      },
      {
        accessorKey: "intent",
        header: ({ column }) => (
          <DataTableFilterHeader
            column={column}
            title="Intent"
            filterOptions={intentOptions}
            icon={Target}
          />
        ),
        cell: ({ row }) => {
          const intent = getCallIntent(row.original);
          return (
            <Badge
              variant="outline"
              className={`border ${
                intent === "interested"
                  ? "border-green-100 bg-green-50 text-green-700"
                  : intent === "not-interested"
                    ? "border-red-100 bg-red-50 text-red-700"
                    : intent === "reschedule"
                      ? "border-yellow-100 bg-yellow-50 text-yellow-700"
                      : "border-gray-100 bg-gray-50 text-gray-700"
              }`}
            >
              {labelize(intent)}
            </Badge>
          );
        },
        filterFn: (row, id, value) => {
          const intent = getCallIntent(row.original);
          return labelize(intent) === value;
        },
      },
      {
        accessorKey: "sentiment",
        header: ({ column }) => (
          <DataTableFilterHeader
            column={column}
            title="Sentiment"
            filterOptions={sentimentOptions}
            icon={Smile}
          />
        ),
        cell: ({ row }) => {
          const sentiment = row.original.sentiment;
          return (
            <Badge
              variant="outline"
              className={`border ${getSentimentColor(sentiment)}`}
            >
              {labelize(sentiment ?? "unknown")}
            </Badge>
          );
        },
        filterFn: (row, id, value) => {
          const sentiment = row.original.sentiment ?? "unknown";
          return labelize(sentiment) === value;
        },
      },
      {
        accessorKey: "callOutcome",
        header: ({ column }) => (
          <DataTableFilterHeader
            column={column}
            title="Outcome"
            filterOptions={outcomeOptions}
            icon={CheckCircle}
          />
        ),
        cell: ({ row }) => {
          const outcome = row.original.callOutcome;
          return (
            <Badge
              variant="outline"
              className={`border ${getOutcomeColor(outcome)}`}
            >
              {labelize(outcome ?? "unknown")}
            </Badge>
          );
        },
        filterFn: (row, id, value) => {
          const outcome = row.original.callOutcome ?? "unknown";
          return labelize(outcome) === value;
        },
      },
    ],
    [
      accountOptions,
      prospectOptions,
      repOptions,
      sentimentOptions,
      outcomeOptions,
      intentOptions,
    ],
  );

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    state: {
      sorting,
      columnFilters,
    },
  });

  return (
    <div className="space-y-4">
      <div className="rounded-md border border-gray-200">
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
                    <p className="text-sm text-gray-500">Loading calls data...</p>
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
                    <TableCell key={cell.id}>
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
                  No calls found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <DataTablePagination table={table} />
    </div>
  );
}
