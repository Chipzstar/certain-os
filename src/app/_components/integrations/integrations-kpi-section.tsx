import { CustomCard } from "~/components/CustomCard";

export function IntegrationsKPISection() {
  return (
    <div className="mb-6 grid grid-cols-4 gap-6">
      <CustomCard>
        <div className="flex flex-col">
          <p className="text-sm text-gray-600">Active Integrations</p>
          <div className="mt-2 flex items-end gap-3">
            <h2 className="text-4xl font-bold">7</h2>
            <span className="text-sm text-gray-500">of 8</span>
          </div>
        </div>
      </CustomCard>

      <CustomCard>
        <div className="flex flex-col">
          <p className="text-sm text-gray-600">Sync Health</p>
          <div className="mt-2 flex items-end gap-3">
            <h2 className="text-4xl font-bold">97%</h2>
            <span className="mb-1 flex items-center text-sm font-medium text-emerald-600">
              <span className="mr-1">↑</span>
              2%
            </span>
          </div>
        </div>
      </CustomCard>

      <CustomCard>
        <div className="flex flex-col">
          <p className="text-sm text-gray-600">Last Sync</p>
          <div className="mt-2 flex items-end gap-3">
            <h2 className="text-4xl font-bold">2m</h2>
            <span className="text-sm text-gray-500">ago</span>
          </div>
        </div>
      </CustomCard>

      <CustomCard>
        <div className="flex flex-col">
          <p className="text-sm text-gray-600">Error Alerts</p>
          <div className="mt-2 flex items-end gap-3">
            <h2 className="text-4xl font-bold text-red-600">1</h2>
            <span className="text-sm text-gray-500">issue</span>
          </div>
        </div>
      </CustomCard>
    </div>
  );
}

