"use client";

import * as React from "react";
import {
  RiUserAddLine,
  RiShieldUserLine,
  RiTeamLine,
  RiMailLine,
} from "@remixicon/react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Textarea } from "~/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";

interface AddRoleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddRoleDialog({ open, onOpenChange }: AddRoleDialogProps) {
  const [roleName, setRoleName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [permissions, setPermissions] = React.useState<string[]>([]);

  const handleSubmit = () => {
    console.log("Adding role:", { roleName, description, permissions });
    // TODO: Implement API call to add role
    onOpenChange(false);
    setRoleName("");
    setDescription("");
    setPermissions([]);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <RiShieldUserLine className="h-5 w-5 text-indigo-600" />
            <DialogTitle>Add New Role</DialogTitle>
          </div>
          <DialogDescription>
            Create a new role with specific permissions for your organization.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <label htmlFor="role-name" className="text-sm font-medium">
              Role Name
            </label>
            <Input
              id="role-name"
              placeholder="e.g., Sales Manager, BDM, SDR"
              value={roleName}
              onChange={(e) => setRoleName(e.target.value)}
            />
          </div>

          <div className="grid gap-2">
            <label htmlFor="description" className="text-sm font-medium">
              Description
            </label>
            <Textarea
              id="description"
              placeholder="Describe the role and its responsibilities"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="min-h-[100px]"
            />
          </div>

          <div className="grid gap-2">
            <label htmlFor="permissions" className="text-sm font-medium">
              Base Permissions
            </label>
            <Select>
              <SelectTrigger id="permissions">
                <SelectValue placeholder="Select permission level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="admin">Admin - Full Access</SelectItem>
                <SelectItem value="manager">Manager - Team Management</SelectItem>
                <SelectItem value="member">Member - Basic Access</SelectItem>
                <SelectItem value="viewer">Viewer - Read Only</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!roleName.trim()}
            className="bg-indigo-600 hover:bg-indigo-700"
          >
            Create Role
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface InviteUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function InviteUserDialog({ open, onOpenChange }: InviteUserDialogProps) {
  const [email, setEmail] = React.useState("");
  const [role, setRole] = React.useState("");
  const [team, setTeam] = React.useState("");

  const handleSubmit = () => {
    console.log("Inviting user:", { email, role, team });
    // TODO: Implement API call to invite user
    onOpenChange(false);
    setEmail("");
    setRole("");
    setTeam("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <RiUserAddLine className="h-5 w-5 text-indigo-600" />
            <DialogTitle>Invite User</DialogTitle>
          </div>
          <DialogDescription>
            Send an invitation to a new user to join your organization.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <label htmlFor="email" className="text-sm font-medium">
              Email Address
            </label>
            <Input
              id="email"
              type="email"
              placeholder="user@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="grid gap-2">
            <label htmlFor="role" className="text-sm font-medium">
              Role
            </label>
            <Select value={role} onValueChange={setRole}>
              <SelectTrigger id="role">
                <SelectValue placeholder="Select a role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="bdm">Business Development Manager</SelectItem>
                <SelectItem value="sdr">Sales Development Rep</SelectItem>
                <SelectItem value="manager">Sales Manager</SelectItem>
                <SelectItem value="rep">Sales Rep</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <label htmlFor="team" className="text-sm font-medium">
              Team (Optional)
            </label>
            <Select value={team} onValueChange={setTeam}>
              <SelectTrigger id="team">
                <SelectValue placeholder="Select a team" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="team-alpha">Team Alpha</SelectItem>
                <SelectItem value="team-beta">Team Beta</SelectItem>
                <SelectItem value="team-gamma">Team Gamma</SelectItem>
                <SelectItem value="enterprise">Enterprise Sales</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!email.trim() || !role}
            className="bg-indigo-600 hover:bg-indigo-700"
          >
            <RiMailLine className="mr-2 h-4 w-4" />
            Send Invitation
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface AddTeamDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddTeamDialog({ open, onOpenChange }: AddTeamDialogProps) {
  const [teamName, setTeamName] = React.useState("");
  const [bdm, setBdm] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [targetSize, setTargetSize] = React.useState("");

  const handleSubmit = () => {
    console.log("Adding team:", { teamName, bdm, description, targetSize });
    // TODO: Implement API call to add team
    onOpenChange(false);
    setTeamName("");
    setBdm("");
    setDescription("");
    setTargetSize("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <RiTeamLine className="h-5 w-5 text-indigo-600" />
            <DialogTitle>Add New Team</DialogTitle>
          </div>
          <DialogDescription>
            Create a new team of SDRs managed by a Business Development Manager.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <label htmlFor="team-name" className="text-sm font-medium">
              Team Name
            </label>
            <Input
              id="team-name"
              placeholder="e.g., Team Alpha, Enterprise Team"
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
            />
          </div>

          <div className="grid gap-2">
            <label htmlFor="bdm" className="text-sm font-medium">
              Business Development Manager
            </label>
            <Select value={bdm} onValueChange={setBdm}>
              <SelectTrigger id="bdm">
                <SelectValue placeholder="Select BDM" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="john-smith">John Smith</SelectItem>
                <SelectItem value="sarah-johnson">Sarah Johnson</SelectItem>
                <SelectItem value="michael-chen">Michael Chen</SelectItem>
                <SelectItem value="emily-davis">Emily Davis</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <label htmlFor="target-size" className="text-sm font-medium">
              Target Team Size
            </label>
            <Input
              id="target-size"
              type="number"
              placeholder="e.g., 5"
              value={targetSize}
              onChange={(e) => setTargetSize(e.target.value)}
            />
          </div>

          <div className="grid gap-2">
            <label htmlFor="team-description" className="text-sm font-medium">
              Description (Optional)
            </label>
            <Textarea
              id="team-description"
              placeholder="Describe the team's focus and objectives"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="min-h-[80px]"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!teamName.trim() || !bdm}
            className="bg-indigo-600 hover:bg-indigo-700"
          >
            Create Team
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

