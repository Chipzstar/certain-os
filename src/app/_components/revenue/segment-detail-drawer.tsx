"use client";

import { useState } from "react";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "~/components/ui/drawer";
import { Button } from "~/components/ui/button";
import { RiCloseLine, RiLightbulbLine, RiPushpinLine } from "@remixicon/react";
import { toast } from "sonner";
import { ExportDataDialog } from "../modals/export-data-dialog";
import { ShareDashboardDialog } from "../modals/share-dashboard-dialog";
import { CompareSegmentsDialog } from "../modals/compare-segments-dialog";

interface SegmentDetailDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  industry: string;
  companySize: string;
  revenue: number;
}

// Generate mock data for top accounts
function generateTopAccounts(_revenue: number) {
  const accountNames = ["Acme Corp", "TechFlow Ltd", "InnovateCo"];
  return accountNames.map((name) => ({
    name,
    revenue: Math.floor(Math.random() * 200) + 50,
  }));
}

// Calculate win rate based on revenue (mock calculation)
function calculateWinRate(revenue: number): number {
  return Math.floor((revenue / 2500) * 40) + 20; // Mock win rate between 20-60%
}

export function SegmentDetailDrawer({
  open,
  onOpenChange,
  industry,
  companySize,
  revenue,
}: SegmentDetailDrawerProps) {
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [compareDialogOpen, setCompareDialogOpen] = useState(false);
  const [isPinned, setIsPinned] = useState(false);

  const topAccounts = generateTopAccounts(revenue);
  const winRate = calculateWinRate(revenue);
  const segmentName = `${industry} • ${companySize}`;

  const handlePinToggle = () => {
    setIsPinned(!isPinned);
    if (!isPinned) {
      toast.success("Segment pinned to home", {
        description: `${segmentName} has been added to your home dashboard`,
      });
    } else {
      toast.info("Segment unpinned", {
        description: `${segmentName} has been removed from your home dashboard`,
      });
    }
  };

  return (
    <>
      <ExportDataDialog
        open={exportDialogOpen}
        onOpenChange={setExportDialogOpen}
        title="Export Segment Data"
        dataType="segment"
      />
      <ShareDashboardDialog
        open={shareDialogOpen}
        onOpenChange={setShareDialogOpen}
        segmentName={segmentName}
      />
      <CompareSegmentsDialog
        open={compareDialogOpen}
        onOpenChange={setCompareDialogOpen}
        currentSegment={segmentName}
      />
    <Drawer open={open} onOpenChange={onOpenChange} direction="right">
      <DrawerContent direction="right" className="overflow-y-auto bg-gray-50">
        <div className="flex h-full flex-col">
          <DrawerHeader className="border-b border-gray-200">
            <div className="flex items-start justify-between">
              <div>
                <DrawerTitle className="text-lg font-semibold text-gray-900">
                  Segment Details
                </DrawerTitle>
                <DrawerDescription className="text-sm text-gray-600">
                  {industry} • {companySize}
                </DrawerDescription>
              </div>
              <DrawerClose asChild>
                <button className="rounded-lg p-2 hover:bg-gray-100">
                  <RiCloseLine className="h-5 w-5 text-gray-600" />
                </button>
              </DrawerClose>
            </div>
          </DrawerHeader>

          <div className="flex-1 overflow-y-auto p-6">
            <div className="space-y-6">
              {/* Key Metrics */}
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg bg-gray-100 p-4">
                  <div className="mb-1 text-sm font-medium text-gray-600">
                    Total Revenue
                  </div>
                  <div className="text-2xl font-bold text-gray-900">
                    £{(revenue / 1000).toFixed(1)}k
                  </div>
                </div>
                <div className="rounded-lg bg-gray-100 p-4">
                  <div className="mb-1 text-sm font-medium text-gray-600">
                    Win Rate
                  </div>
                  <div className="text-2xl font-bold text-gray-900">
                    {winRate}%
                  </div>
                </div>
              </div>

              {/* Top Accounts */}
              <div className="space-y-3">
                <h4 className="font-semibold text-gray-900">Top Accounts</h4>
                <div className="space-y-2">
                  {topAccounts.map((account, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between border-b border-gray-200 py-2"
                    >
                      <span className="text-sm text-gray-600">
                        {account.name}
                      </span>
                      <span className="text-sm font-semibold text-gray-900">
                        £{account.revenue}k
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* AI Insights */}
              <div className="rounded-lg bg-blue-50 p-4">
                <div className="flex items-start space-x-3">
                  <RiLightbulbLine className="mt-1 h-5 w-5 text-blue-600" />
                  <div>
                    <h4 className="mb-2 font-semibold text-gray-900">
                      AI Insights
                    </h4>
                    <p className="text-sm text-gray-700">
                      This segment shows strong engagement with technical
                      content. Consider increasing focus on product demos and
                      technical use cases.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <DrawerFooter className="border-t border-gray-200">
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setExportDialogOpen(true)}
              >
                Export Segment Data
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShareDialogOpen(true)}
              >
                Share Dashboard
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handlePinToggle}
                className={isPinned ? "bg-indigo-50 text-indigo-700" : ""}
              >
                <RiPushpinLine
                  className={`mr-2 h-4 w-4 ${isPinned ? "rotate-45" : ""}`}
                />
                {isPinned ? "Unpin from Home" : "Pin to Home"}
              </Button>
              <Button
                size="sm"
                className="bg-indigo-600 hover:bg-indigo-700"
                onClick={() => setCompareDialogOpen(true)}
              >
                Compare Segments
              </Button>
            </div>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
    </>
  );
}
