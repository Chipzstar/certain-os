"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import { Badge } from "~/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "~/components/ui/alert-dialog";
import { toast } from "sonner";
import {
  Search,
  RefreshCw,
  Mail,
  Calendar,
  Shield,
  User as UserIcon,
  Trash2,
} from "lucide-react";
import { removeUser } from "./actions";
import { logger } from "~/lib/logger";

interface User {
  id: string;
  email: string;
  name: string;
  role?: string;
  createdAt: Date;
  emailVerified: boolean;
  banned?: boolean;
}

interface UsersTableProps {
  users: User[];
  totalUsers: number;
  currentPage: number;
  usersPerPage: number;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onPageChange: (page: number) => void;
  onRefresh: () => void;
  isLoading: boolean;
  currentUserId: string;
}

export function UsersTable({
  users,
  totalUsers,
  currentPage,
  usersPerPage,
  searchQuery,
  onSearchChange,
  onPageChange,
  onRefresh,
  isLoading,
  currentUserId,
}: UsersTableProps) {
  const router = useRouter();
  const [isRemoving, setIsRemoving] = useState<string | null>(null);

  async function handleRemoveUser(userId: string) {
    setIsRemoving(userId);
    try {
      const result = await removeUser(userId);
      if (result.success) {
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      logger.error("Error removing user:", error);
      toast.error("An unexpected error occurred");
    } finally {
      setIsRemoving(null);
    }
  }

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
          <Input
            placeholder="Search by name..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={onRefresh}
          disabled={isLoading}
        >
          <RefreshCw
            className={`mr-2 h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>

      {/* Users Table */}
      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600"></div>
        </div>
      ) : users.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <UserIcon className="text-muted-foreground mb-2 h-12 w-12" />
          <p className="text-muted-foreground">
            {searchQuery
              ? "No users found matching your search"
              : "No users found"}
          </p>
        </div>
      ) : (
        <>
          <div className="border-border/30 rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <UserIcon className="text-muted-foreground h-4 w-4" />
                        {user.name.split(" ")[0]}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Mail className="text-muted-foreground h-4 w-4" />
                        {user.email}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          user.role === "admin"
                            ? "default"
                            : "secondary"
                        }
                        className="gap-1"
                      >
                        {user.role === "admin" && (
                          <Shield className="h-3 w-3" />
                        )}
                        {user.role ?? "user"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="text-muted-foreground flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4" />
                        {new Date(user.createdAt).toLocaleDateString()}
                      </div>
                    </TableCell>
                    <TableCell>
                      {user.id !== currentUserId && (
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                          <Button
                              variant="outline"
                              size="sm"
                              disabled={isRemoving === user.id}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200 hover:border-red-300"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Remove User</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to remove{" "}
                                <strong>{user.name}</strong> ({user.email})? This action
                                cannot be undone and will remove the user from all teams.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleRemoveUser(user.id)}
                                className="bg-red-50 text-red-700 hover:bg-red-100 border-red-200 hover:border-red-300"
                                disabled={isRemoving === user.id}
                              >
                                {isRemoving === user.id ? "Removing..." : "Remove User"}
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {totalUsers > usersPerPage && (
            <div className="flex items-center justify-between">
              <p className="text-muted-foreground text-sm">
                Showing {(currentPage - 1) * usersPerPage + 1} to{" "}
                {Math.min(currentPage * usersPerPage, totalUsers)} of{" "}
                {totalUsers} users
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onPageChange(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onPageChange(currentPage + 1)}
                  disabled={currentPage * usersPerPage >= totalUsers}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}