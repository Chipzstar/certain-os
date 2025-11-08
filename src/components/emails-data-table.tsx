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
  Mail,
  Clock,
  Target,
  Smile,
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
import { type RouterOutputs } from "~/trpc/react";
import { cn, labelize } from "~/lib/utils";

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
    case "neutral-reply":
    case "unclear":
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
    { label: "Neutral Reply", value: "neutral-reply" },
    { label: "Unclear", value: "unclear" },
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
          const participant = row.original.participants?.[0];
          const displayName = prospect?.name ?? participant?.name ?? "Unknown";
          const displayEmail = prospect?.email ?? participant?.email;
          return (
            <div className="flex flex-col">
              <span className="text-gray-900">{displayName}</span>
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
          <DataTableFilterHeader column={column} title="Rep" filterOptions={repOptions} icon={Users} />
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
              <span className="text-gray-900">{bdr?.name ?? "Unknown"}</span>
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
          <DataTableFilterHeader column={column} title="Subject" icon={Mail} />
        ),
        cell: ({ row }) => {
          return (
            <div className="max-w-xs truncate text-gray-900">
              {row.original.subject}
            </div>
          );
        },
      },
      {
        accessorKey: "lastMessageAt",
        header: ({ column }) => (
          <DataTableFilterHeader column={column} title="Last Reply" icon={Clock} />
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
            icon={Target}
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
            icon={Smile}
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
            {isLoading ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  <div className="flex flex-col items-center justify-center">
                    <div className="mb-3 h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-indigo-600"></div>
                    <p className="text-sm text-gray-500">Loading email threads...</p>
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
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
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
                  No email threads found.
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

