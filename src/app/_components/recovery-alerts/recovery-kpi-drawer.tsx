"use client";

import { RiCloseLine, RiLineChartLine } from "@remixicon/react";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "~/components/ui/drawer";
import { Button } from "~/components/ui/button";

interface RecoveryKPIData {
  id: string;
  title: string;
  value: string;
  change: string;
  changeValue: number;
  breakdownItems: {
    name: string;
    amount: string;
    reason: string;
  }[];
}

interface RecoveryKPIDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  data: RecoveryKPIData | null;
}

export function RecoveryKPIDrawer({
  open,
  onOpenChange,
  data,
}: RecoveryKPIDrawerProps) {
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
            {/* Chart Placeholder */}
            <section className="flex h-64 items-center justify-center rounded-lg bg-gray-50">
              <RiLineChartLine className="h-16 w-16 text-indigo-600" />
            </section>

            {/* Breakdown */}
            <section>
              <h3 className="mb-4 text-lg font-semibold text-gray-900">
                {data.title} Breakdown
              </h3>
              <div className="space-y-4">
                {data.breakdownItems.map((item, index) => (
                  <div
                    key={index}
                    className="rounded-lg border border-gray-200 bg-white p-4"
                  >
                    <div className="mb-2 flex items-start justify-between">
                      <span className="font-semibold text-gray-900">
                        {item.name}
                      </span>
                      <span className="text-lg font-bold text-gray-900">
                        {item.amount}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500">({item.reason})</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}

