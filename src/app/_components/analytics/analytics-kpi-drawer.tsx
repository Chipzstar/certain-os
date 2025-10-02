"use client";

import { RiCloseLine, RiRobotLine } from "@remixicon/react";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "~/components/ui/drawer";
import { Button } from "~/components/ui/button";

interface AnalyticsKPIData {
  id: string;
  title: string;
  subtitle: string;
  value: string;
  aiAnalysis: string;
  topGaps?: {
    name: string;
    value: string;
    isWorse?: boolean;
  }[];
}

interface AnalyticsKPIDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  data: AnalyticsKPIData | null;
}

export function AnalyticsKPIDrawer({
  open,
  onOpenChange,
  data,
}: AnalyticsKPIDrawerProps) {
  if (!data) return null;

  return (
    <Drawer open={open} onOpenChange={onOpenChange} direction="right">
      <DrawerContent direction="right" className="overflow-y-auto">
        <div className="flex h-full flex-col">
          {/* Header */}
          <DrawerHeader className="border-b p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <DrawerTitle className="mb-2 text-2xl font-semibold">
                  {data.title}
                </DrawerTitle>
                <p className="text-base text-gray-500">{data.subtitle}</p>
              </div>
              <DrawerClose asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-gray-400 hover:text-gray-600"
                >
                  <RiCloseLine className="h-5 w-5" />
                </Button>
              </DrawerClose>
            </div>
          </DrawerHeader>

          {/* Content */}
          <div className="flex-1 space-y-6 p-6">
            {/* AI Analysis */}
            <section>
              <div className="rounded-lg bg-blue-50 p-4">
                <div className="mb-3 flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-md bg-indigo-600">
                    <RiRobotLine className="h-4 w-4 text-white" />
                  </div>
                  <h3 className="text-base font-semibold text-gray-900">
                    AI Analysis
                  </h3>
                </div>
                <p className="text-sm leading-relaxed text-gray-600">
                  {data.aiAnalysis}
                </p>
              </div>
            </section>

            {/* Top 3 Gaps - Only show if data has topGaps */}
            {data.topGaps && data.topGaps.length > 0 && (
              <section>
                <h3 className="mb-4 text-lg font-semibold text-gray-900">
                  Top 3 Gaps
                </h3>
                <div className="space-y-3">
                  {data.topGaps.map((gap, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between border-b border-gray-200 pb-3 last:border-b-0"
                    >
                      <span className="text-base text-gray-700">{gap.name}</span>
                      <span
                        className={`text-base font-semibold ${
                          gap.isWorse ? "text-red-600" : "text-red-600"
                        }`}
                      >
                        {gap.value}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}

