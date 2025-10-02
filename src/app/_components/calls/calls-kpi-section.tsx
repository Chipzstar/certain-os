"use client";

import { RiArrowUpLine, RiArrowDownLine } from "@remixicon/react";
import { CustomCard } from "~/components/CustomCard";

export function RepPerformanceKPISection() {
  return (
    <section className="mb-8">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        <CustomCard>
          <h3 className="mb-2 text-sm font-medium text-gray-500">
            Call-to-Connection Rate
          </h3>
          <div className="mb-1 flex items-end justify-between">
            <span className="text-3xl font-bold text-gray-900">24%</span>
            <div className="flex items-center text-sm font-semibold text-red-600">
              <RiArrowDownLine className="mr-1 h-3 w-3" />
              <span>3%</span>
            </div>
          </div>
          <div className="text-xs text-gray-400">vs last 30 days</div>
        </CustomCard>

        <CustomCard>
          <h3 className="mb-2 text-sm font-medium text-gray-500">
            Call-to-Meeting Rate
          </h3>
          <div className="mb-1 flex items-end justify-between">
            <span className="text-3xl font-bold text-gray-900">18%</span>
            <div className="flex items-center text-sm font-semibold text-green-600">
              <RiArrowUpLine className="mr-1 h-3 w-3" />
              <span>7%</span>
            </div>
          </div>
          <div className="text-xs text-gray-400">vs last 30 days</div>
        </CustomCard>

        <CustomCard>
          <h3 className="mb-2 text-sm font-medium text-gray-500">
            Discovery Call Quality
          </h3>
          <div className="mb-1 flex items-end justify-between">
            <span className="text-3xl font-bold text-gray-900">67%</span>
            <div className="flex items-center text-sm font-semibold text-red-600">
              <RiArrowDownLine className="mr-1 h-3 w-3" />
              <span>3%</span>
            </div>
          </div>
          <div className="text-xs text-gray-400">vs last 30 days</div>
        </CustomCard>

        <CustomCard>
          <h3 className="mb-2 text-sm font-medium text-gray-500">
            Follow-up Effectiveness
          </h3>
          <div className="mb-1 flex items-end justify-between">
            <span className="text-3xl font-bold text-gray-900">84%</span>
            <div className="flex items-center text-sm font-semibold text-green-600">
              <RiArrowUpLine className="mr-1 h-3 w-3" />
              <span>8%</span>
            </div>
          </div>
          <div className="text-xs text-gray-400">vs last 30 days</div>
        </CustomCard>
      </div>
    </section>
  );
}

