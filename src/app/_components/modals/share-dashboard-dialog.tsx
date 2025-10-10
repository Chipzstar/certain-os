"use client";

import * as React from "react";
import { RiShareLine, RiMailLine, RiLinkM } from "@remixicon/react";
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
import { Checkbox } from "~/components/ui/checkbox";
import { Label } from "~/components/ui/label";
import { Input } from "~/components/ui/input";

interface ShareDashboardDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  segmentName?: string;
}

export function ShareDashboardDialog({
  open,
  onOpenChange,
  segmentName = "segment",
}: ShareDashboardDialogProps) {
  const [shareMethod, setShareMethod] = React.useState("email");
  const [emailAddresses, setEmailAddresses] = React.useState("");
  const [permission, setPermission] = React.useState("view");
  const [scheduleReports, setScheduleReports] = React.useState(false);
  const [reportFrequency, setReportFrequency] = React.useState("weekly");
  const [linkCopied, setLinkCopied] = React.useState(false);

  const handleShare = () => {
    console.log("Sharing dashboard:", {
      shareMethod,
      emailAddresses,
      permission,
      scheduleReports,
      reportFrequency,
      segmentName,
    });
    // TODO: Implement API call to share dashboard
    onOpenChange(false);
  };

  const handleCopyLink = () => {
    // Generate a mock shareable link
    const link = `https://certain-os.app/share/${segmentName.toLowerCase().replace(/\s+/g, "-")}`;
    void navigator.clipboard.writeText(link);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <RiShareLine className="h-5 w-5 text-indigo-600" />
            <DialogTitle>Share Dashboard</DialogTitle>
          </div>
          <DialogDescription>
            Share this {segmentName} view with your team or generate a shareable
            link.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <label htmlFor="share-method" className="text-sm font-medium">
              Share Method
            </label>
            <Select value={shareMethod} onValueChange={setShareMethod}>
              <SelectTrigger id="share-method">
                <SelectValue placeholder="Select method" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="email">
                  <div className="flex items-center gap-2">
                    <RiMailLine className="h-4 w-4" />
                    <span>Email Team Members</span>
                  </div>
                </SelectItem>
                <SelectItem value="link">
                  <div className="flex items-center gap-2">
                    <RiLinkM className="h-4 w-4" />
                    <span>Generate Shareable Link</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {shareMethod === "email" && (
            <>
              <div className="grid gap-2">
                <label htmlFor="email-addresses" className="text-sm font-medium">
                  Email Addresses
                </label>
                <Input
                  id="email-addresses"
                  type="text"
                  placeholder="email1@example.com, email2@example.com"
                  value={emailAddresses}
                  onChange={(e) => setEmailAddresses(e.target.value)}
                />
                <p className="text-xs text-gray-500">
                  Separate multiple emails with commas
                </p>
              </div>

              <div className="grid gap-2">
                <label htmlFor="permission" className="text-sm font-medium">
                  Permission Level
                </label>
                <Select value={permission} onValueChange={setPermission}>
                  <SelectTrigger id="permission">
                    <SelectValue placeholder="Select permission" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="view">View Only</SelectItem>
                    <SelectItem value="edit">Can Edit</SelectItem>
                    <SelectItem value="admin">Admin Access</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3 rounded-lg border border-gray-200 p-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="schedule-reports"
                    checked={scheduleReports}
                    onCheckedChange={(checked) =>
                      setScheduleReports(checked as boolean)
                    }
                  />
                  <Label
                    htmlFor="schedule-reports"
                    className="text-sm font-normal leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    Schedule automated reports
                  </Label>
                </div>

                {scheduleReports && (
                  <div className="ml-6 grid gap-2">
                    <label htmlFor="frequency" className="text-sm font-medium">
                      Frequency
                    </label>
                    <Select
                      value={reportFrequency}
                      onValueChange={setReportFrequency}
                    >
                      <SelectTrigger id="frequency">
                        <SelectValue placeholder="Select frequency" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                        <SelectItem value="quarterly">Quarterly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
            </>
          )}

          {shareMethod === "link" && (
            <div className="space-y-3 rounded-lg border border-gray-200 p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex-1">
                  <p className="text-sm font-medium">Shareable Link</p>
                  <p className="mt-1 text-xs text-gray-500">
                    Anyone with this link can view the dashboard
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCopyLink}
                >
                  {linkCopied ? "Copied!" : "Copy Link"}
                </Button>
              </div>

              <div className="grid gap-2">
                <label htmlFor="link-permission" className="text-sm font-medium">
                  Link Permission
                </label>
                <Select value={permission} onValueChange={setPermission}>
                  <SelectTrigger id="link-permission">
                    <SelectValue placeholder="Select permission" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="view">View Only</SelectItem>
                    <SelectItem value="edit">Can Edit</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleShare}
            className="bg-indigo-600 hover:bg-indigo-700"
          >
            <RiShareLine className="mr-2 h-4 w-4" />
            {shareMethod === "email" ? "Send Invitation" : "Generate Link"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

