import { CustomCard } from "~/components/CustomCard";
import type { IntegrationData } from "./types";

interface IntegrationsKPISectionProps {
  integrationsData: IntegrationData;
}

export function IntegrationsKPISection({ integrationsData }: IntegrationsKPISectionProps) {
  // Calculate metrics from real data
  const totalIntegrations = integrationsData.integrations.length;
  const activeIntegrations = integrationsData.integrations.filter(integration => integration.connected).length;
  
  // Calculate sync health based on token expiration
  const now = new Date();
  const healthyIntegrations = integrationsData.integrations.filter(integration => {
    if (!integration.tokenExpiresAt) return true; // No expiration means healthy
    return integration.tokenExpiresAt > now;
  }).length;
  
  const syncHealthPercentage = activeIntegrations > 0 
    ? Math.round((healthyIntegrations / activeIntegrations) * 100)
    : 0;
  
  // Find the most recent sync
  const lastSyncTimes = integrationsData.integrations
    .map(integration => integration.lastSyncedAt)
    .filter(Boolean) as Date[];
  
  const mostRecentSync = lastSyncTimes.length > 0 
    ? new Date(Math.max(...lastSyncTimes.map(date => date.getTime())))
    : null;
  
  // Calculate time since last sync
  const getTimeSinceLastSync = () => {
    if (!mostRecentSync) return "Never";
    
    const diffMs = now.getTime() - mostRecentSync.getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffMinutes < 60) return `${diffMinutes}m`;
    if (diffHours < 24) return `${diffHours}h`;
    return `${diffDays}d`;
  };
  
  // Count error alerts (expired tokens or failed syncs)
  const errorAlerts = integrationsData.integrations.filter(integration => {
    if (!integration.tokenExpiresAt) return false;
    return integration.tokenExpiresAt <= now;
  }).length;

  return (
    <div className="mb-6 grid grid-cols-4 gap-6">
      <CustomCard>
        <div className="flex flex-col">
          <p className="text-sm text-gray-600">Active Integrations</p>
          <div className="mt-2 flex items-end gap-3">
            <h2 className="text-4xl font-bold">{activeIntegrations}</h2>
            <span className="text-sm text-gray-500">of {totalIntegrations}</span>
          </div>
        </div>
      </CustomCard>

      <CustomCard>
        <div className="flex flex-col">
          <p className="text-sm text-gray-600">Sync Health</p>
          <div className="mt-2 flex items-end gap-3">
            <h2 className="text-4xl font-bold">{syncHealthPercentage}%</h2>
            <span className="mb-1 flex items-center text-sm font-medium text-emerald-600">
              <span className="mr-1">↑</span>
              {healthyIntegrations}/{activeIntegrations}
            </span>
          </div>
        </div>
      </CustomCard>

      <CustomCard>
        <div className="flex flex-col">
          <p className="text-sm text-gray-600">Last Sync</p>
          <div className="mt-2 flex items-end gap-3">
            <h2 className="text-4xl font-bold">{getTimeSinceLastSync()}</h2>
            <span className="text-sm text-gray-500">ago</span>
          </div>
        </div>
      </CustomCard>

      <CustomCard>
        <div className="flex flex-col">
          <p className="text-sm text-gray-600">Error Alerts</p>
          <div className="mt-2 flex items-end gap-3">
            <h2 className={`text-4xl font-bold ${errorAlerts > 0 ? 'text-red-600' : 'text-gray-900'}`}>
              {errorAlerts}
            </h2>
            <span className="text-sm text-gray-500">issue{errorAlerts !== 1 ? 's' : ''}</span>
          </div>
        </div>
      </CustomCard>
    </div>
  );
}

