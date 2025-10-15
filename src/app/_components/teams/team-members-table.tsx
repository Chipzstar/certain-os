"use client";

import {
    RiCheckLine,
    RiDeleteBinLine,
    RiMailLine
} from "@remixicon/react";
import { useState } from "react";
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

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  status: "active" | "invited";
  joinedDate?: string;
  invitedDate?: string;
}

interface TeamMembersTableProps {
  members: TeamMember[];
  onRemoveMember?: (memberId: string) => void;
  onResendInvite?: (memberId: string) => void;
}

export function TeamMembersTable({
  members,
  onRemoveMember,
  onResendInvite,
}: TeamMembersTableProps) {
  const [selectedMembers, setSelectedMembers] = useState<Set<string>>(
    new Set()
  );

  // function handleSelectMember(memberId: string) {
  //   setSelectedMembers((prev) => {
  //     const newSet = new Set(prev);
  //     if (newSet.has(memberId)) {
  //       newSet.delete(memberId);
  //     } else {
  //       newSet.add(memberId);
  //     }
  //     return newSet;
  //   });
  // }

  return (
    <div className="rounded-lg border border-gray-200 bg-white">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-b border-gray-200">
              <TableHead className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                Name
              </TableHead>
              <TableHead className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                Email
              </TableHead>
              <TableHead className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                Role
              </TableHead>
              <TableHead className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                Status
              </TableHead>
              <TableHead className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                Date
              </TableHead>
              <TableHead className="px-6 py-4 text-right text-sm font-semibold text-gray-900">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {members.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="px-6 py-12 text-center text-sm text-gray-500"
                >
                  No team members yet. Start by inviting your first BDR!
                </TableCell>
              </TableRow>
            ) : (
              members.map((member) => (
                <TableRow
                  key={member.id}
                  className="border-b border-gray-100 last:border-0"
                >
                  <TableCell className="px-6 py-4">
                    <div className="font-medium text-gray-900">
                      {member.name}
                    </div>
                  </TableCell>
                  <TableCell className="px-6 py-4">
                    <div className="text-sm text-gray-600">{member.email}</div>
                  </TableCell>
                  <TableCell className="px-6 py-4">
                    <Badge
                      variant="outline"
                      className="border-gray-200 bg-gray-50 text-gray-700"
                    >
                      {member.role}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-6 py-4">
                    {member.status === "active" ? (
                      <div className="flex items-center gap-2">
                        <RiCheckLine className="h-4 w-4 text-emerald-500" />
                        <span className="text-sm text-emerald-600">
                          Active
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <RiMailLine className="h-4 w-4 text-amber-500" />
                        <span className="text-sm text-amber-600">
                          Invited
                        </span>
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="px-6 py-4">
                    <div className="text-sm text-gray-600">
                      {member.status === "active"
                        ? member.joinedDate
                        : member.invitedDate}
                    </div>
                  </TableCell>
                  <TableCell className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      {member.status === "invited" && onResendInvite && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onResendInvite(member.id)}
                        >
                          <RiMailLine className="mr-1 h-4 w-4" />
                          Resend
                        </Button>
                      )}
                      {onRemoveMember && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onRemoveMember(member.id)}
                        >
                          <RiDeleteBinLine className="h-4 w-4 text-red-500" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

