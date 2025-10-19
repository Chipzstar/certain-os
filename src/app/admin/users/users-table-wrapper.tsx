"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { UsersTable } from "./users-table";

interface User {
  id: string;
  email: string;
  name: string;
  role?: string;
  createdAt: Date;
  emailVerified: boolean;
  banned?: boolean;
}

interface UsersTableWrapperProps {
  users: User[];
  totalUsers: number;
  currentPage: number;
  usersPerPage: number;
  searchQuery: string;
  isLoading: boolean;
  currentUserId: string;
}

export function UsersTableWrapper({
  users,
  totalUsers,
  currentPage,
  usersPerPage,
  searchQuery,
  isLoading,
  currentUserId,
}: UsersTableWrapperProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function handleSearchChange(query: string) {
    const params = new URLSearchParams(searchParams);
    if (query) {
      params.set("search", query);
    } else {
      params.delete("search");
    }
    params.delete("page"); // Reset to first page when searching
    router.push(`/admin/users?${params.toString()}`);
  }

  function handlePageChange(page: number) {
    const params = new URLSearchParams(searchParams);
    params.set("page", page.toString());
    router.push(`/admin/users?${params.toString()}`);
  }

  function handleRefresh() {
    router.refresh();
  }

  return (
    <UsersTable
      users={users}
      totalUsers={totalUsers}
      currentPage={currentPage}
      usersPerPage={usersPerPage}
      searchQuery={searchQuery}
      onSearchChange={handleSearchChange}
      onPageChange={handlePageChange}
      onRefresh={handleRefresh}
      isLoading={isLoading}
      currentUserId={currentUserId}
    />
  );
}

