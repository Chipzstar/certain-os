"use client";

import { Button } from "~/components/ui/button";
import { workflowTemplates } from "./template-data";

interface TemplateLibrarySectionProps {
  onUseTemplate: (templateId: string) => void;
  onPreview: (templateId: string) => void;
}

export function TemplateLibrarySection({
  onUseTemplate,
  onPreview,
}: TemplateLibrarySectionProps) {
  return (
    <div className="h-full overflow-y-auto border-r border-gray-200 bg-white p-6">
      <h2 className="mb-6 text-lg font-semibold text-gray-900">
        Template Library
      </h2>
      <div className="space-y-4">
        {workflowTemplates.map((template) => {
          const Icon = template.icon;
          return (
            <div
              key={template.id}
              className="rounded-lg border border-gray-200 bg-white p-4 transition-shadow hover:shadow-md"
            >
              <div className="mb-3 flex items-start space-x-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100">
                  <Icon className="h-5 w-5 text-gray-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-gray-900">
                    {template.name}
                  </h3>
                  <p className="mt-1 text-xs text-gray-500">
                    {template.description}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex-1 text-xs"
                  onClick={() => onPreview(template.id)}
                >
                  Preview
                </Button>
                <Button
                  size="sm"
                  className="flex-1 bg-indigo-600 text-xs text-white hover:bg-indigo-700"
                  onClick={() => onUseTemplate(template.id)}
                >
                  Use Template
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

