"use client"

import * as React from "react"
import { FileTextIcon } from "@radix-ui/react-icons"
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

export function GenerateReportDialog() {
  const [prompt, setPrompt] = React.useState("")
  const [fileType, setFileType] = React.useState<string>("excel")
  const [isOpen, setIsOpen] = React.useState(false)

  const handleGenerate = () => {
    // Placeholder for generation logic
    console.log("Generating report with:", { prompt, fileType })
    
    // Close dialog after generation
    setIsOpen(false)
    
    // Reset form
    setPrompt("")
    setFileType("excel")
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
            disabled={!prompt.trim()}
            className="bg-indigo-600 text-white hover:bg-indigo-700"
          >
            Generate
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

