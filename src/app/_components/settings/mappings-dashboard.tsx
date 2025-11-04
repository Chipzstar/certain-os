"use client";

import {
    RiAddLine,
    RiBuilding2Line,
    RiDeleteBinLine,
    RiLinkM,
    RiUserLine
} from "@remixicon/react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { CustomCard } from "~/components/CustomCard";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "~/components/ui/dialog";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "~/components/ui/select";
import { api, type RouterOutputs } from "~/trpc/react";

export function MappingsDashboard({
  teams,
}: {
  teams: RouterOutputs["teams"]["getTeamMembers"];
}) {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedMappingId, setSelectedMappingId] = useState<string | null>(
    null,
  );

  // Form state
  const [identifier, setIdentifier] = useState("");
  const [identifierType, setIdentifierType] = useState<"domain" | "email">(
    "domain",
  );
  const [selectedAccountId, setSelectedAccountId] = useState<string>("");
  const [selectedProspectId, setSelectedProspectId] = useState<string>("");

  // Get user's teams
  const [selectedTeamId, setSelectedTeamId] = useState<string>(
    teams[0]?.id ?? "",
  );

  // Fetch mappings for selected team
  const {
    data: mappingsData,
    isLoading: mappingsLoading,
    refetch: refetchMappings,
  } = api.accounts.getMappingOverrides.useQuery(
    { teamId: selectedTeamId, limit: 50 },
    { enabled: !!selectedTeamId },
  );

  // Fetch accounts for dropdown
  const { data: accountsData } = api.accounts.list.useQuery(
    { teamId: selectedTeamId, limit: 100 },
    { enabled: !!selectedTeamId },
  );

  const mappings = useMemo(
    () => mappingsData?.mappings ?? [],
    [mappingsData?.mappings],
  );
  const accounts = useMemo(
    () => accountsData?.accounts ?? [],
    [accountsData?.accounts],
  );

  // Mutations
  const createMapping = api.accounts.createMappingOverride.useMutation({
    onSuccess: () => {
      toast.success("Mapping created", {
        description:
          "Touchpoint mapping override has been created successfully.",
      });
      void refetchMappings();
      handleCloseCreateDialog();
    },
    onError: (error) => {
      toast.error("Error creating mapping", {
        description: error.message,
      });
    },
  });

  const deleteMapping = api.accounts.deleteMappingOverride.useMutation({
    onSuccess: () => {
      toast.success("Mapping deleted", {
        description:
          "Touchpoint mapping override has been deleted successfully.",
      });
      void refetchMappings();
      setDeleteDialogOpen(false);
      setSelectedMappingId(null);
    },
    onError: (error) => {
      toast.error("Error deleting mapping", {
        description: error.message,
      });
    },
  });

  function handleCreateMapping() {
    if (!identifier || !selectedTeamId) {
      toast.error("Validation error", {
        description: "Please fill in all required fields.",
      });
      return;
    }

    createMapping.mutate({
      teamId: selectedTeamId,
      identifier,
      identifierType,
      accountId: selectedAccountId || undefined,
      prospectId: selectedProspectId || undefined,
    });
  }

  function handleDeleteMapping(id: string) {
    setSelectedMappingId(id);
    setDeleteDialogOpen(true);
  }

  function confirmDelete() {
    if (selectedMappingId) {
      deleteMapping.mutate({ id: selectedMappingId });
    }
  }

  function handleCloseCreateDialog() {
    setCreateDialogOpen(false);
    setIdentifier("");
    setIdentifierType("domain");
    setSelectedAccountId("");
    setSelectedProspectId("");
  }

  return (
    <div className="flex flex-1 flex-col">
      {/* Header */}
      <div className="border-b border-gray-200 bg-white px-8 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Touchpoint Mappings
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Manage manual overrides for touchpoint-to-account mappings
            </p>
          </div>
          <Button onClick={() => setCreateDialogOpen(true)}>
            <RiAddLine className="mr-2 h-4 w-4" />
            Create Mapping
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto bg-gray-50 p-8">
        <div className="mx-auto max-w-7xl space-y-6">
          {/* Team Selector */}
          {teams.length > 1 && (
            <CustomCard>
              <div className="flex items-center gap-4">
                <Label htmlFor="team-select" className="text-sm font-medium">
                  Select Team:
                </Label>
                <Select
                  value={selectedTeamId}
                  onValueChange={setSelectedTeamId}
                >
                  <SelectTrigger id="team-select" className="w-[300px]">
                    <SelectValue placeholder="Select a team" />
                  </SelectTrigger>
                  <SelectContent>
                    {teams.map((team) => (
                      <SelectItem key={team.id} value={team.id}>
                        {team.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CustomCard>
          )}

          {/* Mappings List */}
          <CustomCard>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                Manual Mapping Overrides
                <span className="ml-2 text-sm font-normal text-gray-500">
                  ({mappingsData?.total ?? 0})
                </span>
              </h2>
            </div>

            {mappingsLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <RiLinkM className="mx-auto mb-3 h-12 w-12 animate-pulse text-gray-400" />
                  <p className="text-sm text-gray-500">Loading mappings...</p>
                </div>
              </div>
            ) : mappings.length === 0 ? (
              <div className="flex items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 py-12">
                <div className="text-center">
                  <RiLinkM className="mx-auto mb-3 h-12 w-12 text-gray-400" />
                  <p className="text-sm text-gray-500">
                    No manual mappings yet
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    Create a mapping to override automatic touchpoint matching
                  </p>
                  <Button
                    onClick={() => setCreateDialogOpen(true)}
                    className="mt-4"
                    size="sm"
                  >
                    <RiAddLine className="mr-2 h-4 w-4" />
                    Create First Mapping
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {mappings.map((item) => (
                  <div
                    key={item.mapping.id}
                    className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-4"
                  >
                    <div className="flex-1">
                      <div className="mb-2 flex items-center gap-2">
                        <Badge variant="outline" className="capitalize">
                          {item.mapping.identifierType}
                        </Badge>
                        <span className="font-mono text-sm font-medium text-gray-900">
                          {item.mapping.identifier}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        {item.account && (
                          <div className="flex items-center gap-1">
                            <RiBuilding2Line className="h-4 w-4" />
                            <span>Account: {item.account.name}</span>
                          </div>
                        )}
                        {item.prospect && (
                          <div className="flex items-center gap-1">
                            <RiUserLine className="h-4 w-4" />
                            <span>
                              Prospect:{" "}
                              {item.prospect.name ?? item.prospect.email}
                            </span>
                          </div>
                        )}
                        {item.createdBy && (
                          <div className="flex items-center gap-1">
                            <span className="text-xs text-gray-500">
                              Created by {item.createdBy.name}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteMapping(item.mapping.id)}
                      >
                        <RiDeleteBinLine className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CustomCard>

          {/* Info Card */}
          <CustomCard>
            <h3 className="mb-3 text-sm font-semibold text-gray-900">
              About Touchpoint Mappings
            </h3>
            <div className="space-y-2 text-sm text-gray-600">
              <p>
                <strong>Domain mappings:</strong> Map all contacts from a
                specific email domain (e.g., &quot;acme.com&quot;) to an account. This is
                useful when the automatic domain matching doesn&apos;t work.
              </p>
              <p>
                <strong>Email mappings:</strong> Map a specific contact email
                address to both an account and a prospect. This overrides
                automatic matching for that individual contact.
              </p>
              <p className="text-xs text-gray-500">
                Manual mappings always take precedence over automatic
                domain-based matching.
              </p>
            </div>
          </CustomCard>
        </div>
      </div>

      {/* Create Mapping Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Mapping Override</DialogTitle>
            <DialogDescription>
              Create a manual mapping to override automatic touchpoint matching.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="identifier-type">Identifier Type</Label>
              <Select
                value={identifierType}
                onValueChange={(v) =>
                  setIdentifierType(v as "domain" | "email")
                }
              >
                <SelectTrigger id="identifier-type" className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="domain">Domain</SelectItem>
                  <SelectItem value="email">Email</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="identifier">
                {identifierType === "domain" ? "Domain" : "Email Address"}
              </Label>
              <Input
                id="identifier"
                placeholder={
                  identifierType === "domain" ? "acme.com" : "john@acme.com"
                }
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="mt-2"
              />
            </div>
            <div>
              <Label htmlFor="account">Map to Account</Label>
              <Select
                value={selectedAccountId}
                onValueChange={setSelectedAccountId}
              >
                <SelectTrigger id="account" className="mt-2">
                  <SelectValue placeholder="Select an account" />
                </SelectTrigger>
                <SelectContent>
                  {accounts.map((item) => (
                    <SelectItem key={item.account.id} value={item.account.id}>
                      {item.account.name}
                      {item.account.domain && ` (${item.account.domain})`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={handleCloseCreateDialog}>
              Cancel
            </Button>
            <Button
              onClick={handleCreateMapping}
              disabled={createMapping.isPending}
            >
              {createMapping.isPending ? "Creating..." : "Create Mapping"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Mapping Override</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this mapping? Touchpoints will
              revert to automatic domain-based matching.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDelete}
              disabled={deleteMapping.isPending}
            >
              {deleteMapping.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
