import { CustomCard } from "~/components/CustomCard";

export function AgentsKPISection() {
  return (
    <div className="mb-6 grid grid-cols-3 gap-6">
      <CustomCard>
        <div className="flex flex-col">
          <p className="text-sm text-gray-600">Total Actions this Month</p>
          <div className="mt-2 flex items-end gap-3">
            <h2 className="text-4xl font-bold">1,247</h2>
            <span className="mb-1 flex items-center text-sm font-medium text-emerald-600">
              <span className="mr-1">↑</span>
              18%
            </span>
          </div>
        </div>
      </CustomCard>

      <CustomCard>
        <div className="flex flex-col">
          <p className="text-sm text-gray-600">Resolution Rate</p>
          <div className="mt-2 flex items-end gap-3">
            <h2 className="text-4xl font-bold">87%</h2>
            <span className="mb-1 flex items-center text-sm font-medium text-emerald-600">
              <span className="mr-1">↑</span>
              5.2%
            </span>
          </div>
        </div>
      </CustomCard>

      <CustomCard>
        <div className="flex flex-col">
          <p className="text-sm text-gray-600">Estimated ROI</p>
          <div className="mt-2 flex items-end gap-3">
            <h2 className="text-4xl font-bold">£12.4k</h2>
            <span className="mb-1 flex items-center text-sm font-medium text-emerald-600">
              <span className="mr-1">↑</span>
              21%
            </span>
          </div>
        </div>
      </CustomCard>
    </div>
  );
}

