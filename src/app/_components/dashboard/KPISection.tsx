import { RiArrowUpLine, RiArrowDownLine } from "@remixicon/react";
import { CustomCard } from "~/components/CustomCard";

export function KPISection() {
  return (
    <section className="mb-8">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        <CustomCard>
          <h3 className="mb-2 text-sm font-medium text-gray-500">
            Discovery → SQL Conversion
          </h3>
          <div className="mb-1 flex items-end justify-between">
            <span className="text-3xl font-bold text-gray-900">73%</span>
            <div className="flex items-center text-sm font-semibold text-green-600">
              <RiArrowUpLine className="mr-1 h-3 w-3" />
              <span>2.1%</span>
            </div>
          </div>
          <div className="text-xs text-gray-400">vs last 30 days</div>
        </CustomCard>

        <CustomCard>
          <h3 className="mb-2 text-sm font-medium text-gray-500">
            Forecast Confidence Score
          </h3>
          <div className="mb-1 flex items-end justify-between">
            <span className="text-3xl font-bold text-gray-900">78%</span>
            <div className="flex items-center text-sm font-semibold text-red-600">
              <RiArrowDownLine className="mr-1 h-3 w-3" />
              <span>1.5%</span>
            </div>
          </div>
          <div className="text-xs text-gray-400">vs manager commit</div>
        </CustomCard>

        <CustomCard>
          <h3 className="mb-2 text-sm font-medium text-gray-500">
            Pipeline Quality Index
          </h3>
          <div className="mb-1 flex items-end justify-between">
            <span className="text-3xl font-bold text-gray-900">86</span>
            <div className="flex items-center text-sm font-semibold text-green-600">
              <RiArrowUpLine className="mr-1 h-3 w-3" />
              <span>5 pts</span>
            </div>
          </div>
          <div className="text-xs text-gray-400">AI-detected risks</div>
        </CustomCard>

        <CustomCard>
          <h3 className="mb-2 text-sm font-medium text-gray-500">
            Revenue at Risk
          </h3>
          <div className="mb-1 flex items-end justify-between">
            <span className="text-3xl font-bold text-gray-900">£247K</span>
            <div className="flex items-center text-sm font-semibold text-red-600">
              <RiArrowUpLine className="mr-1 h-3 w-3" />
              <span>£12K</span>
            </div>
          </div>
          <div className="text-xs text-gray-400">next 30 days</div>
        </CustomCard>
      </div>
    </section>
  );
}

