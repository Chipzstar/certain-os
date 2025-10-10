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
  const [activeWorkflowPreview, setActiveWorkflowPreview] = useState<WorkflowTemplate | null>(null);
  const [isActiveWorkflowPreviewOpen, setIsActiveWorkflowPreviewOpen] = useState(false);

  // Map active workflow IDs to template structures
  const activeWorkflowMap: Record<string, string> = {
    "1": "stalled-deal", // Stalled Deal Nudge maps to stalled-deal template
    "2": "log-notes", // Meeting Logger maps to log-notes template
    "3": "crm-hygiene", // CRM Hygiene Check maps to crm-hygiene template
  };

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

  function handleActiveWorkflowPreview(workflowId: string) {
    const templateId = activeWorkflowMap[workflowId];
    const template = workflowTemplates.find((t) => t.id === templateId);
    if (template) {
      setActiveWorkflowPreview(template);
      setIsActiveWorkflowPreviewOpen(true);
    }
  }

  function handleCloneWorkflow(templateId: string) {
    const template = workflowTemplates.find((t) => t.id === templateId);
    if (template) {
      setSelectedTemplate(template);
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
        <ActiveWorkflowsSection onPreview={handleActiveWorkflowPreview} />
      </div>

      {/* Template Preview Dialog */}
      <WorkflowPreviewDialog
        template={previewTemplate}
        open={isPreviewOpen}
        onOpenChange={setIsPreviewOpen}
        onUseTemplate={handleUseTemplate}
        mode="template"
      />

      {/* Active Workflow Preview Dialog */}
      <WorkflowPreviewDialog
        template={activeWorkflowPreview}
        open={isActiveWorkflowPreviewOpen}
        onOpenChange={setIsActiveWorkflowPreviewOpen}
        onUseTemplate={handleCloneWorkflow}
        mode="clone"
      />
    </main>
  );
}

