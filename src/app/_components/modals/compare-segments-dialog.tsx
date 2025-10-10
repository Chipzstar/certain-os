"use client";

import * as React from "react";
import { RiLineChartLine, RiDownloadLine } from "@remixicon/react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { Button } from "~/components/ui/button";
import { Checkbox } from "~/components/ui/checkbox";
import { Label } from "~/components/ui/label";

interface CompareSegmentsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentSegment?: string;
}

// Mock segment data for comparison
const availableSegments = [
  { id: "1", name: "Enterprise Tech", revenue: 2500, winRate: 45, accounts: 12 },
  { id: "2", name: "Mid-Market SaaS", revenue: 1800, winRate: 38, accounts: 25 },
  { id: "3", name: "Healthcare SMB", revenue: 1200, winRate: 52, accounts: 18 },
  { id: "4", name: "Financial Services", revenue: 3200, winRate: 35, accounts: 8 },
  { id: "5", name: "Retail Enterprise", revenue: 2100, winRate: 42, accounts: 15 },
];

export function CompareSegmentsDialog({
  open,
  onOpenChange,
  currentSegment = "Current Segment",
}: CompareSegmentsDialogProps) {
  const [selectedSegments, setSelectedSegments] = React.useState<string[]>([]);
  const [comparisonStarted, setComparisonStarted] = React.useState(false);

  const toggleSegment = (segmentId: string) => {
    setSelectedSegments((prev) =>
      prev.includes(segmentId)
        ? prev.filter((id) => id !== segmentId)
        : [...prev, segmentId]
    );
  };

  const handleCompare = () => {
    if (selectedSegments.length === 0) {
      return;
    }
    console.log("Comparing segments:", {
      currentSegment,
      selectedSegments,
    });
    setComparisonStarted(true);
    // TODO: Implement comparison view or redirect to comparison page
  };

  const handleExportComparison = () => {
    console.log("Exporting comparison:", {
      currentSegment,
      selectedSegments,
    });
    // TODO: Implement export functionality
  };

  const selectedSegmentDetails = availableSegments.filter((s) =>
    selectedSegments.includes(s.id)
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[650px]">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <RiLineChartLine className="h-5 w-5 text-indigo-600" />
            <DialogTitle>Compare Segments</DialogTitle>
          </div>
          <DialogDescription>
            Select segments to compare against {currentSegment}. Analyze
            performance differences and identify opportunities.
          </DialogDescription>
        </DialogHeader>

        {!comparisonStarted ? (
          <div className="grid gap-4 py-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">
                  Select Segments to Compare
                </label>
                <span className="text-xs text-gray-500">
                  {selectedSegments.length} selected
                </span>
              </div>

              <div className="space-y-2 rounded-lg border border-gray-200 p-3">
                {availableSegments.map((segment) => (
                  <div
                    key={segment.id}
                    className="flex items-start justify-between rounded-lg border border-gray-100 bg-gray-50 p-3 transition-colors hover:bg-gray-100"
                  >
                    <div className="flex items-start space-x-3">
                      <Checkbox
                        id={`segment-${segment.id}`}
                        checked={selectedSegments.includes(segment.id)}
                        onCheckedChange={() => toggleSegment(segment.id)}
                      />
                      <div className="flex-1">
                        <Label
                          htmlFor={`segment-${segment.id}`}
                          className="cursor-pointer text-sm font-medium text-gray-900"
                        >
                          {segment.name}
                        </Label>
                        <div className="mt-1 flex gap-4 text-xs text-gray-600">
                          <span>£{segment.revenue}k revenue</span>
                          <span>•</span>
                          <span>{segment.winRate}% win rate</span>
                          <span>•</span>
                          <span>{segment.accounts} accounts</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {selectedSegments.length > 0 && (
                <div className="rounded-lg bg-blue-50 p-3">
                  <p className="text-xs text-gray-700">
                    <span className="font-medium">Comparison will include:</span>{" "}
                    Revenue trends, win rates, account performance, growth
                    metrics, and AI-powered insights on performance differences.
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="py-6">
            <div className="space-y-4">
              <div className="rounded-lg bg-gradient-to-br from-indigo-50 to-blue-50 p-6 text-center">
                <RiLineChartLine className="mx-auto mb-3 h-12 w-12 text-indigo-600" />
                <h3 className="mb-2 text-lg font-semibold text-gray-900">
                  Comparison Analysis
                </h3>
                <p className="mb-4 text-sm text-gray-600">
                  Comparing {currentSegment} with {selectedSegments.length}{" "}
                  segment(s)
                </p>
              </div>

              <div className="space-y-2 rounded-lg border border-gray-200 p-4">
                <h4 className="text-sm font-semibold text-gray-900">
                  Selected Segments
                </h4>
                <div className="space-y-1">
                  {selectedSegmentDetails.map((segment) => (
                    <div
                      key={segment.id}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="text-gray-700">{segment.name}</span>
                      <span className="font-medium text-gray-900">
                        £{segment.revenue}k
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-lg bg-blue-50 p-4">
                <p className="text-sm text-gray-700">
                  <span className="font-medium">AI Insight:</span> {currentSegment}{" "}
                  shows {selectedSegments.length > 1 ? "varying" : "different"}{" "}
                  performance patterns compared to selected segments. Review
                  detailed metrics to identify optimization opportunities.
                </p>
              </div>
            </div>
          </div>
        )}

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => {
              if (comparisonStarted) {
                setComparisonStarted(false);
              } else {
                onOpenChange(false);
              }
            }}
          >
            {comparisonStarted ? "Back" : "Cancel"}
          </Button>

          {comparisonStarted ? (
            <Button
              onClick={handleExportComparison}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              <RiDownloadLine className="mr-2 h-4 w-4" />
              Export Comparison
            </Button>
          ) : (
            <Button
              onClick={handleCompare}
              disabled={selectedSegments.length === 0}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
            >
              <RiLineChartLine className="mr-2 h-4 w-4" />
              Compare Segments
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

