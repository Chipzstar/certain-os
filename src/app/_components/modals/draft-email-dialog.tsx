"use client";

import * as React from "react";
import { RiMailLine, RiSparklingLine } from "@remixicon/react";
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

interface DraftEmailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
}

export function DraftEmailDialog({
  open,
  onOpenChange,
  title = "AI-Draft Email",
}: DraftEmailDialogProps) {
  const [recipient, setRecipient] = React.useState("");
  const [emailType, setEmailType] = React.useState("");
  const [context, setContext] = React.useState("");
  const [generatedEmail, setGeneratedEmail] = React.useState("");
  const [isGenerating, setIsGenerating] = React.useState(false);

  const handleGenerate = async () => {
    setIsGenerating(true);
    // Simulate AI generation
    await new Promise((resolve) => setTimeout(resolve, 1500));
    
    setGeneratedEmail(`Hi ${recipient.split("@")[0]},

I hope this message finds you well. I wanted to reach out regarding our recent conversation about your pipeline.

${context || "I've noticed some opportunities that could benefit from our attention."}

Based on our AI analysis, I believe we can work together to improve your conversion rates and drive better outcomes for your team.

Would you be available for a brief call this week to discuss?

Best regards`);
    
    setIsGenerating(false);
  };

  const handleSend = () => {
    console.log("Sending email:", { recipient, emailType, generatedEmail });
    // TODO: Implement API call to send email
    onOpenChange(false);
    setRecipient("");
    setEmailType("");
    setContext("");
    setGeneratedEmail("");
  };

  const handleReset = () => {
    setRecipient("");
    setEmailType("");
    setContext("");
    setGeneratedEmail("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <RiSparklingLine className="h-5 w-5 text-indigo-600" />
            <DialogTitle>{title}</DialogTitle>
          </div>
          <DialogDescription>
            Let AI help you draft a personalized email based on context and data.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          {!generatedEmail ? (
            <>
              <div className="grid gap-2">
                <label htmlFor="recipient" className="text-sm font-medium">
                  Recipient Email
                </label>
                <Input
                  id="recipient"
                  type="email"
                  placeholder="recipient@example.com"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                />
              </div>

              <div className="grid gap-2">
                <label htmlFor="email-type" className="text-sm font-medium">
                  Email Type
                </label>
                <Select value={emailType} onValueChange={setEmailType}>
                  <SelectTrigger id="email-type">
                    <SelectValue placeholder="Select email type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="follow-up">Follow-up</SelectItem>
                    <SelectItem value="meeting-request">Meeting Request</SelectItem>
                    <SelectItem value="pipeline-update">Pipeline Update</SelectItem>
                    <SelectItem value="deal-alert">Deal Alert</SelectItem>
                    <SelectItem value="recovery">Recovery/Re-engagement</SelectItem>
                    <SelectItem value="custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <label htmlFor="context" className="text-sm font-medium">
                  Additional Context
                </label>
                <Textarea
                  id="context"
                  placeholder="Provide any context or key points you want to include..."
                  value={context}
                  onChange={(e) => setContext(e.target.value)}
                  className="min-h-[100px]"
                />
              </div>
            </>
          ) : (
            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <label htmlFor="generated" className="text-sm font-medium">
                  Generated Email
                </label>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setGeneratedEmail("")}
                >
                  Regenerate
                </Button>
              </div>
              <Textarea
                id="generated"
                value={generatedEmail}
                onChange={(e) => setGeneratedEmail(e.target.value)}
                className="min-h-[250px] font-mono text-sm"
              />
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleReset}>
            Cancel
          </Button>
          {!generatedEmail ? (
            <Button
              onClick={handleGenerate}
              disabled={!recipient || !emailType || isGenerating}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              <RiSparklingLine className="mr-2 h-4 w-4" />
              {isGenerating ? "Generating..." : "Generate Email"}
            </Button>
          ) : (
            <Button
              onClick={handleSend}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              <RiMailLine className="mr-2 h-4 w-4" />
              Send Email
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}


