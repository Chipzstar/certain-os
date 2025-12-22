"use server";

import { auth } from "~/lib/auth";
import { api } from "~/trpc/server";
import { revalidatePath } from "next/cache";

export async function createUser(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const name = formData.get("name") as string;
  const role = formData.get("role") as "user" | "admin";
  const teamAssignmentType = formData.get("teamAssignmentType") as "create-team" | "join-team";
  const newTeamName = formData.get("newTeamName") as string;
  const selectedTeamId = formData.get("selectedTeamId") as string;

  try {
    // Create the user first
    const newUser = await auth.api.createUser({
      body: {
        email,
        password,
        name,
        role,
      },
    });

    if (!newUser) {
      throw new Error("Failed to create user");
    }

    // Handle team assignment
    if (teamAssignmentType === "create-team") {
      if (!newTeamName.trim()) {
        throw new Error("Please provide a team name");
      }
      
      // Create new team with user as manager
      await api.admin.createTeamWithManager({
        teamName: newTeamName,
        managerId: newUser.user.id,
      });
    } else {
      if (!selectedTeamId) {
        throw new Error("Please select a team");
      }
      
      // Add user to existing team as member
      await api.admin.addUserToTeam({
        userId: newUser.user.id,
        teamId: selectedTeamId,
      });
    }

    revalidatePath("/admin/users");
    return { success: true, message: "User created successfully" };
  } catch (error: unknown) {
    return { 
      success: false, 
      message: error instanceof Error ? error.message : "An unexpected error occurred" 
    };
  }
}

export async function removeUser(userId: string) {
  try {
    await api.admin.removeUser({ userId });
    revalidatePath("/admin/users");
    return { success: true, message: "User removed successfully" };
  } catch (error: unknown) {
    return { 
      success: false, 
      message: error instanceof Error ? error.message : "Failed to remove user" 
    };
  }
}

export async function createTeamWithManager({
  teamName,
  managerId,
}: {
  teamName: string;
  managerId: string;
}) {
  try {
    await api.admin.createTeamWithManager({
      teamName,
      managerId,
    });

    revalidatePath("/admin/users");
    return {
      success: true,
      message: "Team created successfully with manager assigned",
    };
  } catch (error: unknown) {
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "An unexpected error occurred",
    };
  }
}
