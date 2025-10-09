"use client";

import * as React from "react";
import { RiUserAddLine } from "@remixicon/react";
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

interface AssignToRepDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
}

export function AssignToRepDialog({
  open,
  onOpenChange,
  title = "Assign to Sales Rep",
}: AssignToRepDialogProps) {
  const [selectedRep, setSelectedRep] = React.useState("");
  const [notes, setNotes] = React.useState("");

  const handleAssign = () => {
    console.log("Assigning to rep:", { selectedRep, notes });
    // TODO: Implement API call to assign
    onOpenChange(false);
    setSelectedRep("");
    setNotes("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <RiUserAddLine className="h-5 w-5 text-indigo-600" />
            <DialogTitle>{title}</DialogTitle>
          </div>
          <DialogDescription>
            Assign this item to a sales rep for follow-up and action.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <label htmlFor="rep" className="text-sm font-medium">
              Sales Representative
            </label>
            <Select value={selectedRep} onValueChange={setSelectedRep}>
              <SelectTrigger id="rep">
                <SelectValue placeholder="Select a sales rep" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="john-smith">John Smith (Enterprise)</SelectItem>
                <SelectItem value="sarah-johnson">Sarah Johnson (Mid-Market)</SelectItem>
                <SelectItem value="michael-chen">Michael Chen (SMB)</SelectItem>
                <SelectItem value="emily-davis">Emily Davis (Enterprise)</SelectItem>
                <SelectItem value="david-wilson">David Wilson (Mid-Market)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <label htmlFor="notes" className="text-sm font-medium">
              Notes (Optional)
            </label>
            <Textarea
              id="notes"
              placeholder="Add any context or instructions for the assigned rep..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="min-h-[100px]"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleAssign}
            disabled={!selectedRep}
            className="bg-indigo-600 hover:bg-indigo-700"
          >
            Assign
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}


