"use client";

import { useState } from "react";
import { CustomCard } from "~/components/CustomCard";

const industries = ['FinTech', 'SaaS', 'Healthcare', 'LegalTech', 'InsurTech', 'PropTech', 'EdTech', 'RetailTech'];
const companySizes = ['Small (1-50)', 'Mid (51-200)', 'Large (201-500)', 'Enterprise (500+)'];

// Revenue data in format [industry, size, value]
const revenueData = [
  // FinTech
  [0, 0, 850], [0, 1, 1200], [0, 2, 2100], [0, 3, 1800],
  // SaaS  
  [1, 0, 650], [1, 1, 980], [1, 2, 1650], [1, 3, 1400],
  // Healthcare
  [2, 0, 420], [2, 1, 720], [2, 2, 1100], [2, 3, 950],
  // LegalTech
  [3, 0, 380], [3, 1, 580], [3, 2, 850], [3, 3, 680],
  // InsurTech
  [4, 0, 320], [4, 1, 480], [4, 2, 720], [4, 3, 580],
  // PropTech
  [5, 0, 280], [5, 1, 420], [5, 2, 640], [5, 3, 520],
  // EdTech
  [6, 0, 240], [6, 1, 360], [6, 2, 580], [6, 3, 460],
  // RetailTech
  [7, 0, 200], [7, 1, 320], [7, 2, 480], [7, 3, 380]
];

interface RevenueHeatmapSectionProps {
  onSegmentClick: (industry: string, companySize: string, revenue: number) => void;
}

export function RevenueHeatmapSection({ onSegmentClick }: RevenueHeatmapSectionProps) {
  const [selectedMode, setSelectedMode] = useState<'revenue' | 'engagement' | 'winrate'>('revenue');

  // Create a matrix for easy lookup
  const dataMatrix: number[][] = Array.from({ length: industries.length }, () =>
    Array<number>(companySizes.length).fill(0)
  );
  revenueData.forEach((item) => {
    const industry = typeof item[0] === "number" ? item[0] : 0;
    const size = typeof item[1] === "number" ? item[1] : 0;
    const value = typeof item[2] === "number" ? item[2] : 0;
    if (
      industry >= 0 && industry < industries.length &&
      size >= 0 && size < companySizes.length
    ) {
      dataMatrix[industry]![size] = value;
    }
  });

  // Calculate color intensity
  const maxValue = Math.max(...revenueData.map(d => typeof d[2] === 'number' ? d[2] : 0));
  const getColor = (value: number) => {
    const safeMax = maxValue > 0 ? maxValue : 1;
    const intensity = value / safeMax;
    // From light gray to green
    const r = Math.round(243 - (243 - 16) * intensity);
    const g = Math.round(244 - (244 - 185) * intensity);
    const b = Math.round(246 - (246 - 129) * intensity);
    return `rgb(${r}, ${g}, ${b})`;
  };

  return (
    <section className="mb-8">
      <CustomCard>
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h3 className="mb-1 text-lg font-semibold text-gray-900">Revenue Intelligence Map</h3>
            <p className="text-sm text-gray-600">Performance by Industry × Company Size</p>
          </div>
          <div className="flex rounded-lg border border-gray-200">
            <button
              onClick={() => setSelectedMode('revenue')}
              className={`rounded-l-lg px-4 py-2 text-sm font-medium transition-colors ${
                selectedMode === 'revenue'
                  ? 'bg-indigo-600 text-white'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              Revenue
            </button>
            <button
              onClick={() => setSelectedMode('engagement')}
              className={`px-4 py-2 text-sm font-medium transition-colors ${
                selectedMode === 'engagement'
                  ? 'bg-indigo-600 text-white'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              Engagement
            </button>
            <button
              onClick={() => setSelectedMode('winrate')}
              className={`rounded-r-lg px-4 py-2 text-sm font-medium transition-colors ${
                selectedMode === 'winrate'
                  ? 'bg-indigo-600 text-white'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              Win Rate
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <div className="inline-block min-w-full">
            <div className="flex">
              {/* Y-axis labels */}
              <div className="flex flex-col justify-around pr-4 pt-8">
                {companySizes.map((size) => (
                  <div key={size} className="h-20 flex items-center">
                    <span className="text-xs text-gray-600">{size}</span>
                  </div>
                ))}
              </div>

              {/* Heatmap grid */}
              <div className="flex-1">
                {/* X-axis labels */}
                <div className="mb-2 flex">
                  {industries.map((industry) => (
                    <div key={industry} className="flex-1 text-center">
                      <span className="text-xs text-gray-600">{industry}</span>
                    </div>
                  ))}
                </div>

                {/* Grid */}
                <div className="space-y-1">
                  {companySizes.map((size, sizeIdx) => (
                    <div key={size} className="flex space-x-1">
                      {industries.map((industry, industryIdx) => {
                        const value = dataMatrix[industryIdx]![sizeIdx]!;
                        return (
                          <div
                            key={`${industry}-${size}`}
                            className="flex-1 cursor-pointer rounded transition-all duration-200 hover:scale-105 hover:shadow-lg"
                            style={{ 
                              backgroundColor: getColor(value),
                              minHeight: '80px'
                            }}
                            onClick={() => onSegmentClick(industry, size, value)}
                          >
                            <div className="flex h-full items-center justify-center">
                              <span className="text-xs font-bold text-gray-900">
                                £{value}k
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </CustomCard>
    </section>
  );
}

