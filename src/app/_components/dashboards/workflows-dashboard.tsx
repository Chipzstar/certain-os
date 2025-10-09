"use client";

import { useState } from "react";
import { ReactFlowProvider } from "@xyflow/react";
import type { WorkflowTemplate } from "../workflows/template-data";
import { workflowTemplates } from "../workflows/template-data";
import {
  TemplateLibrarySection,
  WorkflowBuilderSection,
  ActiveWorkflowsSection,
  WorkflowPreviewDialog,
} from "../workflows";

export function WorkflowsDashboard() {
  const [previewTemplate, setPreviewTemplate] = useState<WorkflowTemplate | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<WorkflowTemplate | null>(null);

  function handleUseTemplate(templateId: string) {
    const template = workflowTemplates.find((t) => t.id === templateId);
    if (template) {
      setSelectedTemplate(template);
    }
  }

  function handlePreview(templateId: string) {
    const template = workflowTemplates.find((t) => t.id === templateId);
    if (template) {
      setPreviewTemplate(template);
      setIsPreviewOpen(true);
    }
  }

  function handleTemplateLoaded() {
    // Clear the selected template after it's been loaded
    setSelectedTemplate(null);
  }

  return (
    <main className="relative flex h-screen w-full">
      {/* Template Library - Left Sidebar */}
      <div className="w-80">
        <TemplateLibrarySection
          onUseTemplate={handleUseTemplate}
          onPreview={handlePreview}
        />
      </div>

      {/* Workflow Builder - Center */}
      <div className="flex-1">
        <ReactFlowProvider>
          <WorkflowBuilderSection 
            selectedTemplate={selectedTemplate}
            onTemplateLoaded={handleTemplateLoaded}
          />
        </ReactFlowProvider>
      </div>

      {/* Active Workflows - Right Sidebar */}
      <div className="w-96">
        <ActiveWorkflowsSection />
      </div>

      {/* Preview Dialog */}
      <WorkflowPreviewDialog
        template={previewTemplate}
        open={isPreviewOpen}
        onOpenChange={setIsPreviewOpen}
        onUseTemplate={handleUseTemplate}
      />
    </main>
  );
}

