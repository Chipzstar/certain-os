"use client";

import { RiInformationLine } from "@remixicon/react";
import { CustomCard } from "~/components/CustomCard";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "~/components/ui/hover-card";

interface KPICardProps {
  title: string;
  mainValue: string;
  subValue: string;
  change: string;
  changeType: "positive" | "negative";
  onClick?: () => void;
  calculation: {
    definition: string;
    formula: string;
    whyItMatters: string;
  };
}

function KPICard({ title, mainValue, subValue, change, changeType, onClick, calculation }: KPICardProps) {
  return (
    <CustomCard 
      className="cursor-pointer transition-all duration-200 hover:shadow-md hover:border-gray-300"
      onClick={onClick}
    >
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-700">{title}</h3>
        <HoverCard openDelay={200} closeDelay={100}>
          <HoverCardTrigger asChild>
            <button 
              className="rounded-full p-1 hover:bg-gray-100"
              onClick={(e) => e.stopPropagation()}
            >
              <RiInformationLine className="h-4 w-4 text-gray-400 hover:text-gray-600" />
            </button>
          </HoverCardTrigger>
          <HoverCardContent className="w-80" align="end">
            <div className="space-y-3">
              <div>
                <h4 className="mb-1 text-sm font-semibold text-gray-900">Definition</h4>
                <p className="text-xs text-gray-600">{calculation.definition}</p>
              </div>
              <div>
                <h4 className="mb-1 text-sm font-semibold text-gray-900">How It&apos;s Calculated</h4>
                <p className="text-xs font-mono text-gray-600">{calculation.formula}</p>
              </div>
              <div>
                <h4 className="mb-1 text-sm font-semibold text-gray-900">Why It Matters</h4>
                <p className="text-xs text-gray-600">{calculation.whyItMatters}</p>
              </div>
            </div>
          </HoverCardContent>
        </HoverCard>
      </div>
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
          calculation={{
            definition: "The industry vertical generating the highest revenue from closed-won deals in the current period.",
            formula: "Industry with MAX(Sum of Closed Won Deal Values) + Associated win rate and deal count metrics",
            whyItMatters: "Understanding your top-performing industry helps you allocate resources effectively, refine ICP definitions, and identify where to invest in specialized expertise for maximum return.",
          }}
        />
        <KPICard
          title="Highest Converting ICP Segment"
          mainValue="Mid-Market SaaS"
          subValue="31% Conversion Rate"
          change="+5%"
          changeType="positive"
          calculation={{
            definition: "The ideal customer profile segment with the highest conversion rate from first contact to closed-won deal.",
            formula: "(Closed Won Deals in Segment / Total Opportunities in Segment) × 100",
            whyItMatters: "This segment represents your sweet spot - where your product-market fit is strongest. Focus prospecting and marketing efforts here for the highest probability of success and shortest sales cycles.",
          }}
        />
        <KPICard
          title="Total Pipeline Value by ICP"
          mainValue="£12.4M"
          subValue="across 8 Segments"
          change="+23%"
          changeType="positive"
          calculation={{
            definition: "The total value of all active opportunities grouped and analyzed by ideal customer profile segments.",
            formula: "Sum of all open opportunity values, categorized by: Industry + Company size + Geography + Use case",
            whyItMatters: "Segmented pipeline visibility helps you understand where your future revenue is coming from, identify underinvested segments, and make strategic decisions about market focus and resource allocation.",
          }}
        />
        <KPICard
          title="Strongest Engagement Segment"
          mainValue="LegalTech SMB"
          subValue="68% Response Rate"
          change="+12%"
          changeType="positive"
          calculation={{
            definition: "The ICP segment showing the highest engagement rates across all outreach channels (email, calls, social).",
            formula: "(Positive Responses / Total Outreach Attempts) × 100 for each segment, ranked by highest rate",
            whyItMatters: "High engagement indicates strong product-market resonance and effective messaging. This segment may convert faster and require less effort, making it ideal for scaling outbound efforts and testing new strategies.",
          }}
        />
      </div>
    </section>
  );
}

