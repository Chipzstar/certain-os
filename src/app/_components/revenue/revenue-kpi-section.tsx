"use client";

import { CustomCard } from "~/components/CustomCard";
import { RiTrendingUpLine } from "@remixicon/react";

interface KPICardProps {
  title: string;
  mainValue: string;
  subValue: string;
  change: string;
  changeType: "positive" | "negative";
  onClick?: () => void;
}

function KPICard({ title, mainValue, subValue, change, changeType, onClick }: KPICardProps) {
  return (
    <CustomCard 
      className="cursor-pointer transition-all duration-200 hover:shadow-md hover:border-gray-300"
      onClick={onClick}
    >
      <h3 className="mb-2 text-sm font-medium text-gray-700">{title}</h3>
      <div className="mb-3">
        <span className="text-lg font-bold text-gray-900">{mainValue}</span>
        <div className="mt-1 text-sm text-gray-600">{subValue}</div>
      </div>
      <p className="text-xs text-gray-500">
        vs last quarter{" "}
        <span className={`font-semibold ${changeType === "positive" ? "text-green-600" : "text-red-600"}`}>
          {change}
        </span>
      </p>
    </CustomCard>
  );
}

export function RevenueKPISection() {
  return (
    <section className="mb-8">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <KPICard
          title="Top Performing Industry"
          mainValue="FinTech"
          subValue="£3.2M Closed Won • 42% Win Rate"
          change="+18%"
          changeType="positive"
        />
        <KPICard
          title="Highest Converting ICP Segment"
          mainValue="Mid-Market SaaS"
          subValue="31% Conversion Rate"
          change="+5%"
          changeType="positive"
        />
        <KPICard
          title="Total Pipeline Value by ICP"
          mainValue="£12.4M"
          subValue="across 8 Segments"
          change="+23%"
          changeType="positive"
        />
        <KPICard
          title="Strongest Engagement Segment"
          mainValue="LegalTech SMB"
          subValue="68% Response Rate"
          change="+12%"
          changeType="positive"
        />
      </div>
    </section>
  );
}

