"use client"

import { toast } from "sonner"
import { ReportsDataTable } from "~/components/reports-data-table"
import type { Report } from "~/lib/types"
import { api } from "~/trpc/react"

interface ReportsDataTableWrapperProps {
  initialData: Report[]
  context: "forecasts" | "pipeline" | "revenue" | "home" | "deals" | "meetings" | "calls" | "emails"
}

export function ReportsDataTableWrapper({ initialData, context }: ReportsDataTableWrapperProps) {
  const utils = api.useUtils()

  // Archive mutation
  const { mutateAsync: archiveReport } = api.reports.archiveReport.useMutation({
    onSuccess: () => {
      toast.success("Report archived successfully")
      // Refetch reports
      void utils.reports.getReports.invalidate({ context })
    },
    onError: (error: { message: string }) => {
      toast.error("Failed to archive report", {
        description: error.message,
      })
    },
  })

  const { mutateAsync: getDownloadUrl } = api.reports.getDownloadUrl.useMutation({
    onSuccess: ({ downloadUrl }) => {
      toast.success("Download URL generated successfully")
      console.log("Download URL:", downloadUrl)
    },
    onError: (error) => {
      toast.error("Failed to generate download URL", {
        description: error.message,
      })
    }
  })

  const handleArchive = async (reportId: string) => {
    try {
      await archiveReport({ reportId })
    } catch (error) {
      // Error is handled by onError callback
      console.error("Failed to archive report:", error)
    }
  }

  const handleDownload = async (report: Report) => {
    if (report.status !== "completed") {
      toast.error("Report is not ready for download")
      return
    }

    try {
      // Fetch the signed download URL
      const { downloadUrl } = await getDownloadUrl({ reportId: report.id })
      // Open download URL in new tab
      window.open(downloadUrl, "_blank")
    } catch (error) {
      toast.error("Failed to download report", {
        description: error instanceof Error ? error.message : "Unknown error",
      })
      console.error("Download error:", error)
    }
  }

  return (
    <ReportsDataTable 
      data={initialData}
      onArchive={handleArchive}
      onDownload={handleDownload}
    />
  )
}

