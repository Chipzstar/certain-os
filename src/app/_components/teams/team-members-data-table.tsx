"use client";

import { useMemo, useState, useCallback } from "react";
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
import { format, formatDistanceToNow } from "date-fns";
import { User, Mail, Clock, MoreVertical } from "lucide-react";
import {
  RiDeleteBinLine,
  RiArrowRightUpLine,
  RiRefreshLine,
  RiLink,
  RiCloseLine,
} from "@remixicon/react";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import { DataTablePagination } from "~/components/data-table/data-table-pagination";
import { DataTableFilterHeader } from "~/components/data-table/data-table-filter-header";
import { api, type RouterOutputs } from "~/trpc/react";
import { toast } from "sonner";

type TeamMember = RouterOutputs["teams"]["getTeamMembers"][number];
type TeamInvite = RouterOutputs["invites"]["getInvites"][number];

interface TeamMembersDataTableProps {
  members: TeamMember[];
  invites?: TeamInvite[];
  onRemoveMember?: (memberId: string) => void;
  onMemberClick?: (memberId: string) => void;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function getInviteStatusBadge(invite: TeamInvite) {
  if (invite.isExpired) {
    return (
      <Badge
        variant="outline"
        className="border-red-200 bg-red-50 text-red-700"
      >
        Expired
      </Badge>
    );
  }

  switch (invite.status) {
    case "pending":
      return (
        <Badge
          variant="outline"
          className="border-yellow-200 bg-yellow-50 text-yellow-700"
        >
          Pending
        </Badge>
      );
    case "accepted":
      return (
        <Badge
          variant="outline"
          className="border-green-200 bg-green-50 text-green-700"
        >
          Accepted
        </Badge>
      );
    case "rejected":
      return (
        <Badge
          variant="outline"
          className="border-red-200 bg-red-50 text-red-700"
        >
          Rejected
        </Badge>
      );
    default:
      return null;
  }
}

export function TeamMembersDataTable({
  members,
  invites = [],
  onRemoveMember,
  onMemberClick,
}: TeamMembersDataTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const utils = api.useUtils();

  const resendInviteMutation = api.invites.resendInvite.useMutation({
    onSuccess: () => {
      toast.success("Invite resent successfully!");
      void utils.invites.getInvites.invalidate();
    },
    onError: (error) => {
      toast.error("Failed to resend invite", {
        description: error.message,
      });
    },
  });

  const cancelInviteMutation = api.invites.cancelInvite.useMutation({
    onSuccess: () => {
      toast.success("Invite cancelled");
      void utils.invites.getInvites.invalidate();
    },
    onError: (error) => {
      toast.error("Failed to cancel invite", {
        description: error.message,
      });
    },
  });

  const handleResendInvite = useCallback(
    async (inviteId: string) => {
      resendInviteMutation.mutate({ inviteId });
    },
    [resendInviteMutation],
  );

  const handleCopyInviteLink = useCallback(
    async (inviteId: string) => {
      try {
        const result = await utils.invites.copyInviteLink.fetch({ inviteId });
        await navigator.clipboard.writeText(result.inviteLink);
        toast.success("Invite link copied to clipboard!");
      } catch (error: unknown) {
        toast.error("Failed to copy invite link", {
          description: error instanceof Error ? error.message : "Unknown error",
        });
      }
    },
    [utils],
  );

  const handleCancelInvite = useCallback(
    async (inviteId: string) => {
      cancelInviteMutation.mutate({ inviteId });
    },
    [cancelInviteMutation],
  );

  // Combine members and invites for the table
  type TableRow = TeamMember | (TeamInvite & { isInvite: true });

  const tableData: TableRow[] = useMemo(() => {
    const memberRows: TableRow[] = members.map((member) => ({
      ...member,
      isInvite: false as const,
    }));
    const inviteRows: TableRow[] = invites.map((invite) => ({
      ...invite,
      isInvite: true as const,
    }));
    return [...memberRows, ...inviteRows];
  }, [members, invites]);

  const columns: ColumnDef<TableRow>[] = useMemo(
    () => [
      {
        accessorKey: "name",
        header: ({ column }) => (
          <DataTableFilterHeader column={column} title="Member" icon={User} />
        ),
        cell: ({ row }) => {
          const isInvite = "isInvite" in row.original && row.original.isInvite;

          if (isInvite) {
            const invite = row.original as TeamInvite & { isInvite: true };
            const initials =
              invite.email.split("@")[0]?.charAt(0).toUpperCase() ?? "?";

            return (
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-100 text-sm font-semibold text-gray-700">
                  {initials}
                </div>
                <div className="flex flex-col">
                  <span className="font-medium text-gray-900">
                    {invite.email}
                  </span>
                  <span className="text-xs text-gray-500">Invited</span>
                </div>
              </div>
            );
          }

          const member = row.original as TeamMember;
          return (
            <div className="flex items-center gap-3">
              <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full">
                {member.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={member.image}
                    alt={member.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gray-100 text-sm font-semibold text-gray-700">
                    {getInitials(member.name)}
                  </div>
                )}
              </div>
              <div className="flex flex-col">
                <span className="font-medium text-gray-900">{member.name}</span>
                {member.email && (
                  <span className="text-xs text-gray-500">{member.email}</span>
                )}
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "email",
        header: ({ column }) => (
          <DataTableFilterHeader column={column} title="Email" icon={Mail} />
        ),
        cell: ({ row }) => {
          const isInvite = "isInvite" in row.original && row.original.isInvite;

          if (isInvite) {
            const invite = row.original as TeamInvite & { isInvite: true };
            return <span className="text-gray-700">{invite.email}</span>;
          }

          const member = row.original as TeamMember;
          return <span className="text-gray-700">{member.email ?? "—"}</span>;
        },
        filterFn: (row, id, value: string) => {
          const isInvite = "isInvite" in row.original && row.original.isInvite;
          if (isInvite) {
            const invite = row.original as TeamInvite & { isInvite: true };
            return invite.email.toLowerCase().includes(value.toLowerCase());
          }
          const member = row.original as TeamMember;
          return (
            member.email?.toLowerCase().includes(value.toLowerCase()) ?? false
          );
        },
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
          const isInvite = "isInvite" in row.original && row.original.isInvite;

          if (isInvite) {
            const invite = row.original as TeamInvite & { isInvite: true };
            return getInviteStatusBadge(invite);
          }

          return (
            <Badge
              variant="outline"
              className="border-green-200 bg-green-50 text-green-700"
            >
              Active
            </Badge>
          );
        },
      },
      {
        accessorKey: "createdAt",
        header: ({ column }) => (
          <DataTableFilterHeader column={column} title="Joined" icon={Clock} />
        ),
        cell: ({ row }) => {
          const isInvite = "isInvite" in row.original && row.original.isInvite;
          const member = row.original as TeamMember;

          if (isInvite) {
            const invite = row.original as TeamInvite & { isInvite: true };
            return (
              <span className="text-gray-700">
                Invited{" "}
                {formatDistanceToNow(invite.createdAt, { addSuffix: true })}
              </span>
            );
          }

          // For members, we don't have joinedAt in the current type, so we'll show a placeholder
          return <span className="text-gray-700">{format(member.createdAt, "MMM d, yyyy")}</span>;
        },
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => {
          const isInvite = "isInvite" in row.original && row.original.isInvite;

          if (isInvite) {
            const invite = row.original as TeamInvite & { isInvite: true };

            if (invite.status === "pending" && !invite.isExpired) {
              return (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleResendInvite(invite.id);
                      }}
                    >
                      <RiRefreshLine className="mr-2 h-4 w-4" />
                      Resend Invite
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleCopyInviteLink(invite.id);
                      }}
                    >
                      <RiLink className="mr-2 h-4 w-4" />
                      Copy Invite Link
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleCancelInvite(invite.id);
                      }}
                      className="text-red-600"
                    >
                      <RiCloseLine className="mr-2 h-4 w-4" />
                      Cancel Invite
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              );
            }

            return null;
          }

          const member = row.original as TeamMember;
          return (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onMemberClick?.(member.id);
                }}
                className="h-8 border-gray-200 bg-gray-50 px-3 text-xs text-gray-700 hover:bg-gray-100"
              >
                <RiArrowRightUpLine className="mr-1 h-3 w-3" />
                Details
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveMember?.(member.id);
                }}
                className="h-8 border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
              >
                <RiDeleteBinLine className="mr-1 h-3 w-3" />
                Remove
              </Button>
            </div>
          );
        },
      },
    ],
    [
      onRemoveMember,
      onMemberClick,
      handleResendInvite,
      handleCopyInviteLink,
      handleCancelInvite,
    ],
  );

  const table = useReactTable({
    data: tableData,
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

  if (tableData.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <p className="text-sm text-gray-500">No team members found</p>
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
                          header.getContext(),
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
                  onClick={() => {
                    const isInvite =
                      "isInvite" in row.original && row.original.isInvite;
                    if (!isInvite) {
                      const member = row.original as TeamMember;
                      onMemberClick?.(member.id);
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
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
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
