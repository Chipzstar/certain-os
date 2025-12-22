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
import { Users } from "lucide-react";
import { createTeamWithManager } from "./actions";

interface User {
  id: string;
  name: string;
  email: string;
}

interface CreateTeamFormProps {
  usersWithoutTeams: User[];
}

export function CreateTeamForm({ usersWithoutTeams }: CreateTeamFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [teamName, setTeamName] = useState("");
  const [selectedUserId, setSelectedUserId] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);

    if (!teamName.trim()) {
      toast.error("Please provide a team name");
      setIsLoading(false);
      return;
    }

    if (!selectedUserId) {
      toast.error("Please select a user to be the team manager");
      setIsLoading(false);
      return;
    }

    const result = await createTeamWithManager({
      teamName: teamName.trim(),
      managerId: selectedUserId,
    });

    if (result.success) {
      toast.success(result.message);
      // Reset form
      setTeamName("");
      setSelectedUserId("");
      router.refresh();
    } else {
      toast.error(result.message);
    }

    setIsLoading(false);
  }

  if (usersWithoutTeams.length === 0) {
    return (
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle>Create New Team</CardTitle>
          <CardDescription>
            Create a new team and assign a user as manager
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">
            All users are already assigned to teams. Create a new user first to
            assign them as a team manager.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-border/50">
      <CardHeader>
        <CardTitle>Create New Team</CardTitle>
        <CardDescription>
          Create a new team and assign an existing user as manager. The user
          must not be part of any team.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="teamName">Team Name</Label>
            <Input
              id="teamName"
              type="text"
              placeholder="Sales Team Alpha"
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              required
              disabled={isLoading}
            />
            <p className="text-muted-foreground text-xs">
              Choose a descriptive name for the team
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="manager">Select Manager</Label>
            <Select
              value={selectedUserId}
              onValueChange={setSelectedUserId}
              disabled={isLoading}
            >
              <SelectTrigger>
                <SelectValue placeholder="Choose a user..." />
              </SelectTrigger>
              <SelectContent>
                {usersWithoutTeams.map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    <div className="flex flex-col">
                      <span className="font-medium">{user.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {user.email}
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-muted-foreground text-xs">
              User will be assigned as the team manager
            </p>
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              "Creating Team..."
            ) : (
              <>
                <Users className="mr-2 h-4 w-4" />
                Create Team
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

