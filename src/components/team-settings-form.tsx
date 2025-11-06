"use client";

import { useState, useEffect } from "react";
import { api } from "~/trpc/react";
import { Button } from "~/components/ui/button";
import { Textarea } from "~/components/ui/textarea";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { Loader2, Save } from "lucide-react";
import { logger } from "~/lib/logger";

interface TeamSettingsFormProps {
  teamId: string;
  initialMethodology: string | null;
}

export function TeamSettingsForm({ teamId, initialMethodology }: TeamSettingsFormProps) {
  const [methodology, setMethodology] = useState(initialMethodology ?? "");

  const updateMethodology = api.teams.updateSalesMethodology.useMutation({
    onSuccess: () => {
      toast.success("Sales methodology updated successfully");
    },
    onError: (error) => {
      logger.error(error.message);
      toast.error(error.message);
    },
  });

  const handleSave = () => {
    if (!teamId) return;
    updateMethodology.mutate({
      teamId,
      salesMethodology: methodology || null,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sales Methodology</CardTitle>
        <CardDescription>
          Describe your team&apos;s sales methodology (e.g., SPICED, MEDDIC,
          BANT). This context will be used by AI to generate better meeting
          insights aligned with your approach.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <Textarea
            value={methodology}
            onChange={(e) => setMethodology(e.target.value)}
            placeholder="Example: We use the SPICED methodology focusing on Situation, Pain, Impact, Critical Event, and Decision. Our discovery calls aim to uncover the prospect's current situation, identify pain points that impact their business, understand the critical events driving urgency, and map the decision-making process..."
            rows={10}
            className="w-full resize-none"
          />

          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => setMethodology(initialMethodology ?? "")}
              disabled={methodology === (initialMethodology ?? "")}
            >
              Reset
            </Button>
            <Button
              onClick={handleSave}
              disabled={
                updateMethodology.isPending ||
                methodology === (initialMethodology ?? "")
              }
            >
              {updateMethodology.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Methodology
                </>
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}


