"use client";

import * as React from "react";
import { RiTeamLine, RiMailLine } from "@remixicon/react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { Button } from "~/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { Textarea } from "~/components/ui/textarea";
import { Input } from "~/components/ui/input";

interface NotifyTeamDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
}

export function NotifyTeamDialog({
  open,
  onOpenChange,
  title = "Notify Team",
}: NotifyTeamDialogProps) {
  const [selectedTeam, setSelectedTeam] = React.useState("");
  const [subject, setSubject] = React.useState("");
  const [message, setMessage] = React.useState("");

  const handleSend = () => {
    console.log("Notifying team:", { selectedTeam, subject, message });
    // TODO: Implement API call to send notification
    onOpenChange(false);
    setSelectedTeam("");
    setSubject("");
    setMessage("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <RiTeamLine className="h-5 w-5 text-indigo-600" />
            <DialogTitle>{title}</DialogTitle>
          </div>
          <DialogDescription>
            Send a notification to your team about this important update.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <label htmlFor="team" className="text-sm font-medium">
              Select Team
            </label>
            <Select value={selectedTeam} onValueChange={setSelectedTeam}>
              <SelectTrigger id="team">
                <SelectValue placeholder="Choose a team to notify" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Teams</SelectItem>
                <SelectItem value="enterprise">Enterprise Sales</SelectItem>
                <SelectItem value="mid-market">Mid-Market Team</SelectItem>
                <SelectItem value="smb">SMB Team</SelectItem>
                <SelectItem value="bdms">Business Development Managers</SelectItem>
                <SelectItem value="sales-leadership">Sales Leadership</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <label htmlFor="subject" className="text-sm font-medium">
              Subject
            </label>
            <Input
              id="subject"
              placeholder="e.g., Pipeline Update Required"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>

          <div className="grid gap-2">
            <label htmlFor="message" className="text-sm font-medium">
              Message
            </label>
            <Textarea
              id="message"
              placeholder="Enter your message to the team..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="min-h-[120px]"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSend}
            disabled={!selectedTeam || !subject.trim() || !message.trim()}
            className="bg-indigo-600 hover:bg-indigo-700"
          >
            <RiMailLine className="mr-2 h-4 w-4" />
            Send Notification
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}


