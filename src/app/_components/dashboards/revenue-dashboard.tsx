"use client";

import { useState } from "react";
import {
  RevenueFiltersSection,
  RevenueKPISection,
  RevenueHeatmapSection,
  RevenueChartsSection,
  SegmentDetailDrawer,
} from "../revenue";

export function RevenueDashboard() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedSegment, setSelectedSegment] = useState<{
    industry: string;
    companySize: string;
    revenue: number;
  } | null>(null);

  const handleSegmentClick = (industry: string, companySize: string, revenue: number) => {
    setSelectedSegment({ industry, companySize, revenue });
    setDrawerOpen(true);
  };

  return (
    <main className="relative min-h-screen w-full p-8">
      <header className="mb-8">
        <RevenueFiltersSection />
      </header>

      <RevenueKPISection />
      <RevenueHeatmapSection onSegmentClick={handleSegmentClick} />
      <RevenueChartsSection />

      {selectedSegment && (
        <SegmentDetailDrawer
          open={drawerOpen}
          onOpenChange={setDrawerOpen}
          industry={selectedSegment.industry}
          companySize={selectedSegment.companySize}
          revenue={selectedSegment.revenue}
        />
      )}
    </main>
  );
}

