"use client";

import * as React from "react";
import { RiDownloadLine, RiFileExcel2Line } from "@remixicon/react";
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

interface ExportDataDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  dataType?: string;
}

export function ExportDataDialog({
  open,
  onOpenChange,
  title = "Export Data",
  dataType = "report",
}: ExportDataDialogProps) {
  const [fileFormat, setFileFormat] = React.useState("excel");
  const [includeCharts, setIncludeCharts] = React.useState(true);
  const [includeAIInsights, setIncludeAIInsights] = React.useState(true);
  const [dateRange, setDateRange] = React.useState("30");

  const handleExport = () => {
    console.log("Exporting data:", {
      fileFormat,
      includeCharts,
      includeAIInsights,
      dateRange,
      dataType,
    });
    // TODO: Implement API call to export data
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <RiFileExcel2Line className="h-5 w-5 text-indigo-600" />
            <DialogTitle>{title}</DialogTitle>
          </div>
          <DialogDescription>
            Configure your export settings and download the data.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <label htmlFor="format" className="text-sm font-medium">
              File Format
            </label>
            <Select value={fileFormat} onValueChange={setFileFormat}>
              <SelectTrigger id="format">
                <SelectValue placeholder="Select format" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="excel">Excel (.xlsx)</SelectItem>
                <SelectItem value="csv">CSV (.csv)</SelectItem>
                <SelectItem value="pdf">PDF Report (.pdf)</SelectItem>
                <SelectItem value="sheets">Google Sheets</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <label htmlFor="date-range" className="text-sm font-medium">
              Date Range
            </label>
            <Select value={dateRange} onValueChange={setDateRange}>
              <SelectTrigger id="date-range">
                <SelectValue placeholder="Select date range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Last 7 days</SelectItem>
                <SelectItem value="30">Last 30 days</SelectItem>
                <SelectItem value="60">Last 60 days</SelectItem>
                <SelectItem value="90">Last 90 days</SelectItem>
                <SelectItem value="quarter">This Quarter</SelectItem>
                <SelectItem value="year">This Year</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3 rounded-lg border border-gray-200 p-4">
            <p className="text-sm font-medium">Include in Export</p>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="charts"
                checked={includeCharts}
                onCheckedChange={(checked) => setIncludeCharts(checked as boolean)}
              />
              <Label
                htmlFor="charts"
                className="text-sm font-normal leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                Charts and visualizations
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="ai-insights"
                checked={includeAIInsights}
                onCheckedChange={(checked) =>
                  setIncludeAIInsights(checked as boolean)
                }
              />
              <Label
                htmlFor="ai-insights"
                className="text-sm font-normal leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                AI insights and recommendations
              </Label>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleExport}
            className="bg-indigo-600 hover:bg-indigo-700"
          >
            <RiDownloadLine className="mr-2 h-4 w-4" />
            Export
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}


