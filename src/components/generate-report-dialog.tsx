"use client"

import * as React from "react"
import { FileTextIcon } from "@radix-ui/react-icons"
import { toast } from "sonner"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog"
import { Button } from "~/components/ui/button"
import { Textarea } from "~/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select"
import { api } from "~/trpc/react"

interface GenerateReportDialogProps {
  context?: "forecasts" | "pipeline" | "revenue" | "home" | "deals" | "meetings" | "calls" | "emails";
}

interface SuggestedReport {
  label: string;
  prompt: string;
}

const suggestedReports: Record<string, SuggestedReport[]> = {
  forecasts: [
    {
      label: "Quarterly Forecast Report",
      prompt: "Generate a quarterly forecast report with revenue projections and deal breakdown by stage",
    },
    {
      label: "Forecast Accuracy Analysis",
      prompt: "Create a forecast accuracy analysis comparing predicted vs actual revenue across all quarters",
    },
    {
      label: "At-Risk Deals Report",
      prompt: "Generate an at-risk deals report showing all deals with declining engagement or stalled progress",
    },
  ],
  pipeline: [
    {
      label: "Pipeline Health Report",
      prompt: "Generate a pipeline health report with conversion rates and stage velocity metrics",
    },
    {
      label: "Deal Aging Analysis",
      prompt: "Create a deal aging analysis showing time spent in each pipeline stage",
    },
    {
      label: "Pipeline Coverage Report",
      prompt: "Generate a pipeline coverage report comparing current pipeline to quota requirements",
    },
  ],
  revenue: [
    {
      label: "Revenue Performance Report",
      prompt: "Generate a revenue performance report with monthly trends and year-over-year comparisons",
    },
    {
      label: "Revenue Attribution Analysis",
      prompt: "Create a revenue attribution analysis by source, team, and product line",
    },
    {
      label: "Customer Lifetime Value Report",
      prompt: "Generate a customer lifetime value report with churn analysis and expansion opportunities",
    },
  ],
  home: [
    {
      label: "Executive Summary",
      prompt: "Generate an executive summary dashboard with key metrics across all business areas",
    },
    {
      label: "Weekly Business Review",
      prompt: "Create a weekly business review report with highlights and action items",
    },
    {
      label: "Team Performance Report",
      prompt: "Generate a team performance report comparing individual and team KPIs",
    },
  ],
  deals: [
    {
      label: "Deals Summary Report",
      prompt: "Generate a deals summary report with status, value, and expected close dates",
    },
    {
      label: "Win/Loss Analysis",
      prompt: "Create a win/loss analysis report showing patterns in closed deals",
    },
    {
      label: "Rep Performance Report",
      prompt: "Generate a deals by rep performance report with conversion rates and average deal size",
    },
  ],
};

export function GenerateReportDialog({ context = "home" }: GenerateReportDialogProps) {
  const [prompt, setPrompt] = React.useState("")
  const [fileType, setFileType] = React.useState<string>("excel")
  const [isOpen, setIsOpen] = React.useState(false)
  
  const suggestions = suggestedReports[context] ?? suggestedReports.home;

  // tRPC mutation to create report
  const createReport = api.reports.createReport.useMutation({
    onSuccess: (data) => {
      toast.success("Report generation started!", {
        description: `Your report is being generated. You can view it in the reports section.`,
      })
      console.log("Report created with ID:", data.reportId)
    },
    onError: (error) => {
      toast.error("Failed to create report", {
        description: error.message,
      })
    },
  })

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error("Please provide a report description")
      return
    }

    try {
      // Extract report name from prompt (first line or first 50 chars)
      const reportName = prompt.split("\n")[0]?.substring(0, 50) ?? "Generated Report"
      
      // Create report in database
      await createReport.mutateAsync({
        reportName,
        context: context as "forecasts" | "pipeline" | "revenue" | "home" | "deals" | "meetings" | "calls" | "emails",
        fileType: fileType as "excel" | "sheets" | "pdf" | "docs" | "csv",
        promptUsed: prompt,
      })
      
      // Close dialog after generation
      setIsOpen(false)
      
      // Reset form
      setPrompt("")
      setFileType("excel")
    } catch (error) {
      // Error is handled by onError callback
      console.error("Failed to generate report:", error)
    }
  }

  const handleSuggestionClick = (reportPrompt: string) => {
    setPrompt(reportPrompt)
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="flex items-center gap-2 bg-indigo-600 text-white hover:bg-indigo-700">
          <FileTextIcon className="h-4 w-4" />
          Generate Report
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Generate Report</DialogTitle>
          <DialogDescription>
            Describe what you&apos;d like to include in your report and select the file format.
          </DialogDescription>
        </DialogHeader>
        
        {/* Suggested Reports */}
        {suggestions && suggestions.length > 0 && (
          <div className="space-y-3 border-b pb-5">
            <label className="text-sm font-medium text-gray-700">
              Suggested Reports
            </label>
            <div className="flex flex-wrap gap-2 mt-2">
              {suggestions.map((suggestion, index) => (
                <button
                  key={index}
                  type="button"
                  className="rounded-full bg-gray-200 px-3.5 py-1.5 text-xs font-medium text-gray-700 transition-all hover:bg-gray-300 hover:shadow-sm active:scale-95"
                  onClick={() => handleSuggestionClick(suggestion.prompt)}
                >
                  {suggestion.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <label htmlFor="prompt" className="text-sm font-medium">
              Report Description
            </label>
            <Textarea
              id="prompt"
              placeholder="Describe what you want to include in the report, e.g., 'Generate a quarterly forecast report with revenue projections and deal breakdown'"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="min-h-[120px]"
            />
          </div>

          <div className="grid gap-2">
            <label htmlFor="file-type" className="text-sm font-medium">
              File Type
            </label>
            <Select value={fileType} onValueChange={setFileType}>
              <SelectTrigger id="file-type">
                <SelectValue placeholder="Select file type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="excel">Excel (.xlsx)</SelectItem>
                <SelectItem value="sheets">Google Sheets</SelectItem>
                <SelectItem value="pdf">PDF (.pdf)</SelectItem>
                <SelectItem value="docs">Google Docs</SelectItem>
                <SelectItem value="csv">CSV (.csv)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button 
            variant="outline" 
            onClick={() => setIsOpen(false)}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleGenerate}
            disabled={!prompt.trim() || createReport.isPending}
            className="bg-indigo-600 text-white hover:bg-indigo-700"
          >
            {createReport.isPending ? "Creating..." : "Generate"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

