import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { auth } from "~/lib/auth";
import { api } from "~/trpc/server";
import { CreateUserForm } from "./create-user-form";
import { CreateTeamForm } from "./create-team-form";
import { UsersTableWrapper } from "./users-table-wrapper";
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

interface AdminUsersPageProps {
  searchParams: Promise<{
    search?: string;
    page?: string;
  }>;
}

export default async function AdminUsersPage({
  searchParams,
}: AdminUsersPageProps) {
  // Get session and check admin privileges
  const session = await auth.api.getSession({
    headers: await headers()
  });

  if (!session?.user) {
    redirect("/sign-in");
  }

  const params = await searchParams;
  const searchQuery = params.search ?? "";
  const currentPage = parseInt(params.page ?? "1", 10);
  const usersPerPage = 15;

  // Fetch users using Better Auth admin API
  const usersData = await auth.api.listUsers({
    query: {
      searchValue: searchQuery,
      searchField: searchQuery ? "name" : undefined,
      searchOperator: "contains",
      limit: usersPerPage,
      offset: (currentPage - 1) * usersPerPage,
      sortBy: "createdAt",
      sortDirection: "desc",
    },
    headers: await headers(),
  });

  const users = (usersData?.users ?? []) as User[];
  const totalUsers = usersData?.total ?? users.length;

  // Fetch teams using tRPC
  const teams = await api.admin.getAllTeams();

  // Fetch users without teams
  const usersWithoutTeams = await api.admin.getUsersWithoutTeams();

  return (
    <div className="mx-auto space-y-8 p-8">
      <div>
        <h1 className="text-3xl font-bold">User Management</h1>
        <p className="text-muted-foreground">Create and manage user accounts</p>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Left Column - Create User and Team */}
        <div className="space-y-8">
          <CreateUserForm teams={teams} />
          <CreateTeamForm usersWithoutTeams={usersWithoutTeams} />
        </div>

        {/* Right Column - Users List */}
        <div className="space-y-8">
          <Card className="border-border/50">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>All Users</CardTitle>
                  <CardDescription>
                    View and manage all users in the system
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <UsersTableWrapper
                users={users}
                totalUsers={totalUsers}
                currentPage={currentPage}
                usersPerPage={usersPerPage}
                searchQuery={searchQuery}
                isLoading={false}
                currentUserId={session.user.id}
              />
            </CardContent>
          </Card>
        </div>

        <div className="col-span-2 space-y-8">
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle>Admin Information</CardTitle>
              <CardDescription>
                Important notes about user management
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="mb-2 font-semibold">Admin Privileges</h4>
                <ul className="text-muted-foreground list-inside list-disc space-y-1 text-sm">
                  <li>Only admins can access this page</li>
                  <li>Admins can create both regular users and other admins</li>
                  <li>User self-signup is disabled for security</li>
                </ul>
              </div>
              <div>
                <h4 className="mb-2 font-semibold">Team Assignment</h4>
                <ul className="text-muted-foreground list-inside list-disc space-y-1 text-sm">
                  <li>New users must be assigned to a team</li>
                  <li>Create new team: User becomes team manager</li>
                  <li>Join existing team: User becomes team member</li>
                  <li>Team managers can invite additional members</li>
                </ul>
              </div>
              <div>
                <h4 className="mb-2 font-semibold">Password Requirements</h4>
                <ul className="text-muted-foreground list-inside list-disc space-y-1 text-sm">
                  <li>Minimum 8 characters</li>
                  <li>Share passwords securely with new users</li>
                  <li>Users can change their password after first login</li>
                </ul>
              </div>
              <div>
                <h4 className="mb-2 font-semibold">User Management</h4>
                <ul className="text-muted-foreground list-inside list-disc space-y-1 text-sm">
                  <li>Remove users to permanently delete their accounts</li>
                  <li>Removed users are deleted from all teams</li>
                  <li>Admins cannot delete their own accounts</li>
                  <li>All user data is permanently removed</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
