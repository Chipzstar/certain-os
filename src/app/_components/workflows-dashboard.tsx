"use client";

import { useState } from "react";
import {
  TemplateLibrarySection,
  WorkflowBuilderSection,
  ActiveWorkflowsSection,
} from "./workflows";

export function WorkflowsDashboard() {
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

  function handleUseTemplate(templateId: string) {
    setSelectedTemplate(templateId);
    console.log("Using template:", templateId);
    // TODO: Load template into workflow builder
  }

  function handlePreview(templateId: string) {
    console.log("Previewing template:", templateId);
    // TODO: Show preview modal/drawer
  }

  return (
    <main className="relative ml-64 flex h-screen w-[calc(100%-16rem)]">
      {/* Template Library - Left Sidebar */}
      <div className="w-80">
        <TemplateLibrarySection
          onUseTemplate={handleUseTemplate}
          onPreview={handlePreview}
        />
      </div>

      {/* Workflow Builder - Center */}
      <div className="flex-1">
        <WorkflowBuilderSection />
      </div>

      {/* Active Workflows - Right Sidebar */}
      <div className="w-96">
        <ActiveWorkflowsSection />
      </div>
    </main>
  );
}

