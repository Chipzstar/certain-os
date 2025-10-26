"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
import { toast } from "sonner";
import { UserPlus, Users } from "lucide-react";
import { createUser } from "./actions";
import type { RouterOutputs } from "~/trpc/react";

type Team = RouterOutputs["admin"]["getAllTeams"][number];

interface CreateUserFormProps {
  teams: Team[];
}

export function CreateUserForm({ teams }: CreateUserFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<"user" | "admin">("user");
  const [teamAssignmentType, setTeamAssignmentType] = useState<"create-team" | "join-team">("create-team");
  const [selectedTeamId, setSelectedTeamId] = useState("");
  const [newTeamName, setNewTeamName] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData();
    formData.append("email", email);
    formData.append("password", password);
    formData.append("name", name);
    formData.append("role", role);
    formData.append("teamAssignmentType", teamAssignmentType);
    formData.append("newTeamName", newTeamName);
    formData.append("selectedTeamId", selectedTeamId);

    const result = await createUser(formData);

    if (result.success) {
      toast.success(result.message);
      // Reset form
      setEmail("");
      setPassword("");
      setName("");
      setRole("user");
      setTeamAssignmentType("create-team");
      setSelectedTeamId("");
      setNewTeamName("");
      router.refresh();
    } else {
      toast.error(result.message);
    }

    setIsLoading(false);
  }

  return (
    <Card className="border-border/50">
      <CardHeader>
        <CardTitle>Create New User</CardTitle>
        <CardDescription>
          Add a new user to the system. Users will be able to sign in with
          these credentials.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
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
                  disabled={isLoading}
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
  );
}
