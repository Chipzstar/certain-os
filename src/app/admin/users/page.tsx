"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient, useSession } from "~/lib/auth-client";
import { api } from "~/trpc/react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import { Badge } from "~/components/ui/badge";
import { toast } from "sonner";
import {
  Search,
  RefreshCw,
  Mail,
  Calendar,
  Shield,
  User as UserIcon,
  Users,
  UserPlus,
} from "lucide-react";

interface User {
  id: string;
  email: string;
  name: string;
  role?: string;
  createdAt: Date;
  emailVerified: boolean;
  banned?: boolean;
}

interface Team {
  id: string;
  name: string;
  managerId: string;
  managerName: string;
}

export default function AdminUsersPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<"user" | "admin">("user");
  const [isLoading, setIsLoading] = useState(false);

  // Team assignment state
  const [teamAssignmentType, setTeamAssignmentType] = useState<"create-team" | "join-team">("create-team");
  const [selectedTeamId, setSelectedTeamId] = useState("");
  const [newTeamName, setNewTeamName] = useState("");

  // User list management
  const [users, setUsers] = useState<User[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const usersPerPage = 10;

  // Check if user is admin
  useEffect(() => {
    if (!isPending && session?.user?.role !== "admin") {
      toast.error("Access denied: Admin privileges required");
      router.push("/");
    }
  }, [session, isPending, router]);

  // Fetch users
  async function fetchUsers() {
    setIsLoadingUsers(true);
    try {
      const { data, error } = await authClient.admin.listUsers({
        query: {
          searchValue: searchQuery,
          searchField: searchQuery ? "name" : undefined,
          searchOperator: "contains",
          limit: usersPerPage,
          offset: (currentPage - 1) * usersPerPage,
          sortBy: "createdAt",
          sortDirection: "desc",
        },
      });

      if (error) {
        toast.error("Failed to fetch users");
        console.error(error);
        return;
      }

      if (data?.users) {
        setUsers(data.users as User[]);
        setTotalUsers(data.total ?? data.users.length);
      }
    } catch (error) {
      toast.error("An unexpected error occurred");
      console.error(error);
    } finally {
      setIsLoadingUsers(false);
    }
  }

  // Fetch teams using tRPC
  const { data: teamsData, isLoading: isLoadingTeamsQuery, refetch: refetchTeams } = api.admin.getAllTeams.useQuery(undefined, {
    enabled: session?.user?.role === "admin",
  });

  // tRPC mutations
  const createTeamMutation = api.admin.createTeamWithManager.useMutation();
  const addUserToTeamMutation = api.admin.addUserToTeam.useMutation();

  // Update teams state when data changes
  useEffect(() => {
    if (teamsData) {
      setTeams(teamsData);
    }
  }, [teamsData]);

  // Fetch users on mount and when search/pagination changes
  useEffect(() => {
    if (session?.user?.role === "admin") {
      void fetchUsers();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.role, currentPage, searchQuery]);

  // Don't render the page if not admin
  if (isPending) {
    return (
      <div className="container mx-auto flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (session?.user?.role !== "admin") {
    return null;
  }

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Create the user first
      const { data, error } = await authClient.admin.createUser({
        email,
        password,
        name,
        role,
      });

      if (error) {
        toast.error(error.message ?? "Failed to create user");
        return;
      }

      const newUser = data?.user;
      if (!newUser) {
        toast.error("Failed to create user");
        return;
      }

      // Handle team assignment
      if (teamAssignmentType === "create-team") {
        if (!newTeamName.trim()) {
          toast.error("Please provide a team name");
          return;
        }
        
        // Create new team with user as manager
        try {
          await createTeamMutation.mutateAsync({
            teamName: newTeamName,
            managerId: newUser.id,
          });
          
          toast.success(
            `User ${newUser.email} created successfully and assigned as manager of team "${newTeamName}"`
          );
        } catch (error) {
          toast.error("Failed to create team");
          console.error(error);
          return;
        }
      } else {
        if (!selectedTeamId) {
          toast.error("Please select a team");
          return;
        }
        
        // Add user to existing team as member
        try {
          await addUserToTeamMutation.mutateAsync({
            userId: newUser.id,
            teamId: selectedTeamId,
          });
          
          const selectedTeam = teams.find(t => t.id === selectedTeamId);
          toast.success(
            `User ${newUser.email} created successfully and added to team "${selectedTeam?.name ?? "Unknown"}"`
          );
        } catch (error) {
          toast.error("Failed to add user to team");
          console.error(error);
          return;
        }
      }

      // Reset form
      setEmail("");
      setPassword("");
      setName("");
      setRole("user");
      setTeamAssignmentType("create-team");
      setSelectedTeamId("");
      setNewTeamName("");

      // Refresh user list and teams
      void fetchUsers();
      void refetchTeams();
    } catch (error) {
      toast.error("An unexpected error occurred");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="container mx-auto space-y-8 p-8">
      <div>
        <h1 className="text-3xl font-bold">User Management</h1>
        <p className="text-muted-foreground">Create and manage user accounts</p>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Left Column - Create User */}
        <div className="space-y-8">
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle>Create New User</CardTitle>
              <CardDescription>
                Add a new user to the system. Users will be able to sign in with
                these credentials.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateUser} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    disabled={isLoading}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="[email protected]"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={isLoading}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={isLoading}
                    minLength={8}
                  />
                  <p className="text-muted-foreground text-xs">
                    Password must be at least 8 characters long
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="role">Role</Label>
                  <Select
                    value={role}
                    onValueChange={(value: "user" | "admin") => setRole(value)}
                    disabled={isLoading}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="user">User</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-muted-foreground text-xs">
                    Admins can create and manage users
                  </p>
                </div>

                {/* Team Assignment Section */}
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Team Assignment</Label>
                    <Select
                      value={teamAssignmentType}
                      onValueChange={(value: "create-team" | "join-team") => setTeamAssignmentType(value)}
                      disabled={isLoading}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select team assignment" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="create-team">
                          <div className="flex items-center gap-2">
                            <UserPlus className="h-4 w-4" />
                            Create New Team (as Manager)
                          </div>
                        </SelectItem>
                        <SelectItem value="join-team">
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4" />
                            Join Existing Team
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {teamAssignmentType === "create-team" && (
                    <div className="space-y-2">
                      <Label htmlFor="teamName">Team Name</Label>
                      <Input
                        id="teamName"
                        type="text"
                        placeholder="Sales Team Alpha"
                        value={newTeamName}
                        onChange={(e) => setNewTeamName(e.target.value)}
                        disabled={isLoading}
                        required
                      />
                      <p className="text-muted-foreground text-xs">
                        User will be assigned as the team manager
                      </p>
                    </div>
                  )}

                  {teamAssignmentType === "join-team" && (
                    <div className="space-y-2">
                      <Label htmlFor="team">Select Team</Label>
                      <Select
                        value={selectedTeamId}
                        onValueChange={setSelectedTeamId}
                        disabled={isLoading || isLoadingTeamsQuery}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Choose a team..." />
                        </SelectTrigger>
                        <SelectContent>
                          {teams.map((team) => (
                            <SelectItem key={team.id} value={team.id}>
                              <div className="flex flex-col">
                                <span className="font-medium">{team.name}</span>
                                <span className="text-xs text-muted-foreground">
                                  Manager: {team.managerName}
                                </span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <p className="text-muted-foreground text-xs">
                        User will be added as a team member
                      </p>
                    </div>
                  )}
                </div>

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? "Creating User..." : "Create User"}
                </Button>
              </form>
            </CardContent>
          </Card>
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
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    void fetchUsers();
                    void refetchTeams();
                  }}
                  disabled={isLoadingUsers || isLoadingTeamsQuery}
                >
                  <RefreshCw
                    className={`mr-2 h-4 w-4 ${isLoadingUsers ? "animate-spin" : ""}`}
                  />
                  Refresh
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Search Bar */}
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                  <Input
                    placeholder="Search by name..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="pl-9"
                  />
                </div>
              </div>

              {/* Users Table */}
              {isLoadingUsers ? (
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
                          onClick={() =>
                            setCurrentPage((prev) => Math.max(1, prev - 1))
                          }
                          disabled={currentPage === 1}
                        >
                          Previous
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCurrentPage((prev) => prev + 1)}
                          disabled={currentPage * usersPerPage >= totalUsers}
                        >
                          Next
                        </Button>
                      </div>
                    </div>
                  )}
                </>
              )}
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
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
