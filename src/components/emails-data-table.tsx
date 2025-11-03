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
import { type RouterOutputs } from "~/trpc/react";
import { labelize } from "~/lib/utils";

type DatabaseEmailConversation = RouterOutputs["emails"]["getConversations"][number];

interface EmailsDataTableProps {
  data: DatabaseEmailConversation[];
  isLoading?: boolean;
  onRowClick?: (conversation: DatabaseEmailConversation) => void;
}

// Helper function to get sentiment variant
function getSentimentVariant(sentiment: string | null): "success" | "error" | "gray" {
  switch (sentiment) {
    case "positive":
      return "success";
    case "negative":
      return "error";
    default:
      return "gray";
  }
}

// Helper function to get intent variant
function getIntentVariant(
  intent: string | null
): "success" | "error" | "warning" | "neutral" | "lavender" | "gray" {
  switch (intent) {
    case "interested":
      return "success";
    case "not-interested":
      return "error";
    case "question":
      return "warning";
    case "reschedule":
      return "neutral";
    case "out-of-office":
      return "lavender";
    default:
      return "gray";
  }
}

export function EmailsDataTable({
  data,
  isLoading = false,
  onRowClick,
}: EmailsDataTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

  // Generate unique filter options for dropdowns
  const accountOptions = useMemo(() => {
    const uniqueAccounts = new Set<string>();
    data.forEach((conv) => {
      const name = conv.account?.name ?? "Unknown";
      uniqueAccounts.add(name);
    });
    return Array.from(uniqueAccounts).sort().map((name) => ({ label: name, value: name }));;
  }, [data]);

  const prospectOptions = useMemo(() => {
    const uniqueProspects = new Set<string>();
    data.forEach((conv) => {
      const name = conv.prospect?.name ?? conv.participants?.[0]?.name ?? "Unknown";
      uniqueProspects.add(name);
    });
    return Array.from(uniqueProspects).sort().map((name) => ({ label: name, value: name }));;
  }, [data]);

  const repOptions = useMemo(() => {
    const uniqueReps = new Set<string>();
    data.forEach((conv) => {
      const name = conv.bdr?.name ?? "Unknown";
      uniqueReps.add(name);
    });
    return Array.from(uniqueReps).sort().map((name) => ({ label: name, value: name }));;
  }, [data]);

  const sentimentOptions = useMemo(() => [
    { label: "Positive", value: "positive" },
    { label: "Neutral", value: "neutral" },
    { label: "Negative", value: "negative" },
  ], []);
  const intentOptions = useMemo(() => [
    { label: "Interested", value: "interested" },
    { label: "Question", value: "question" },
    { label: "Reschedule", value: "reschedule" },
    { label: "Not Interested", value: "not-interested" },
    { label: "Out Of Office", value: "out-of-office" },
  ], []);

  const columns: ColumnDef<DatabaseEmailConversation>[] = useMemo(
    () => [
      {
        accessorKey: "account",
        header: ({ column }) => (
          <DataTableFilterHeader
            column={column}
            title="Account"
            filterOptions={accountOptions}
          />
        ),
        cell: ({ row }) => {
          const account = row.original.account;
          return (
            <div className="flex flex-col">
              <span className="font-medium text-gray-900">
                {account?.name ?? "Unknown"}
              </span>
              {account?.domain && (
                <span className="text-xs text-gray-500">{account.domain}</span>
              )}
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
          />
        ),
        cell: ({ row }) => {
          const prospect = row.original.prospect;
          const participant = row.original.participants?.[0];
          const displayName = prospect?.name ?? participant?.name ?? "Unknown";
          const displayEmail = prospect?.email ?? participant?.email;
          return (
            <div className="flex flex-col">
              <span className="font-medium text-gray-900">{displayName}</span>
              {displayEmail && (
                <span className="text-xs text-gray-500">{displayEmail}</span>
              )}
            </div>
          );
        },
        filterFn: (row, id, value) => {
          const prospectName = row.original.prospect?.name ?? row.original.participants?.[0]?.name ?? "Unknown";
          return prospectName === value;
        },
      },
      {
        accessorKey: "bdr",
        header: ({ column }) => (
          <DataTableFilterHeader column={column} title="Rep" filterOptions={repOptions} />
        ),
        cell: ({ row }) => {
          const bdr = row.original.bdr;
          return (
            <div className="flex items-center gap-3">
              <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={bdr?.image ?? `https://ui-avatars.com/api/?name=${bdr?.name ?? "Rep"}`}
                  alt={bdr?.name ?? "Rep"}
                  className="h-full w-full object-cover"
                />
              </div>
              <span className="font-medium text-gray-900">{bdr?.name ?? "Unknown"}</span>
            </div>
          );
        },
        filterFn: (row, id, value) => {
          const repName = row.original.bdr?.name ?? "Unknown";
          return repName === value;
        },
      },
      {
        accessorKey: "subject",
        header: ({ column }) => (
          <DataTableFilterHeader column={column} title="Subject" />
        ),
        cell: ({ row }) => {
          return (
            <div className="max-w-xs truncate font-medium text-gray-900">
              {row.original.subject}
            </div>
          );
        },
      },
      {
        accessorKey: "lastMessageAt",
        header: ({ column }) => (
          <DataTableFilterHeader column={column} title="Last Reply" />
        ),
        cell: ({ row }) => {
          const lastMessageAt = new Date(row.original.lastMessageAt);
          return (
            <span className="text-gray-700">
              {formatDistanceToNow(lastMessageAt, { addSuffix: true })}
            </span>
          );
        },
      },
      {
        accessorKey: "latestIntent",
        header: ({ column }) => (
          <DataTableFilterHeader
            column={column}
            title="Intent"
            filterOptions={intentOptions}
          />
        ),
        cell: ({ row }) => {
          const intent = row.original.latestIntent;
          return (
            <Badge variant={getIntentVariant(intent)}>
              {labelize(intent ?? "unknown")}
            </Badge>
          );
        },
        filterFn: (row, id, value) => {
          const intent = row.original.latestIntent ?? "unknown";
          return labelize(intent) === value;
        },
      },
      {
        accessorKey: "latestSentiment",
        header: ({ column }) => (
          <DataTableFilterHeader
            column={column}
            title="Sentiment"
            filterOptions={sentimentOptions}
          />
        ),
        cell: ({ row }) => {
          const sentiment = row.original.latestSentiment;
          return (
            <Badge variant={getSentimentVariant(sentiment)}>
              {labelize(sentiment ?? "unknown")}
            </Badge>
          );
        },
        filterFn: (row, id, value) => {
          const sentiment = row.original.latestSentiment ?? "unknown";
          return labelize(sentiment) === value;
        },
      },
    ],
    [accountOptions, prospectOptions, repOptions, sentimentOptions, intentOptions]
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

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <div className="mb-3 h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-indigo-600"></div>
        <p className="text-sm text-gray-500">Loading email threads...</p>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <p className="text-sm text-gray-500">No email threads found</p>
      </div>
    );
  }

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
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  className="cursor-pointer hover:bg-gray-50"
                  onClick={() => onRowClick?.(row.original)}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No results.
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

