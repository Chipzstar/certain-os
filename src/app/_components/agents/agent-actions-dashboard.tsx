"use client";

import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  TrendingUp,
  Clock,
  CheckCircle,
  Plus,
  FilterX,
  Calendar,
} from "lucide-react";
import { Button } from "~/components/ui/button";
import { Card } from "~/components/ui/card";
import { Badge } from "~/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { api } from "~/trpc/react";
import { AgentActionsDataTable } from "~/components/agent-actions-data-table";
import { AgentActionDetailPanel } from "./agent-action-detail-panel";
import { TriggerAgentModal } from "./trigger-agent-modal";
import { AGENT_TYPE_LABELS } from "~/lib/types/agent-actions";
import { cn } from "~/lib/utils";

// KPI Card Component
interface KPICardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  subtitle?: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  isLoading?: boolean;
}

function KPICard({
  title,
  value,
  icon,
  subtitle,
  trend,
  isLoading,
}: KPICardProps) {
  return (
    <Card className="p-6">
      <div className="flex items-start justify-between">
        <div className="space-y-2 flex-1">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          {isLoading ? (
            <div className="h-8 w-24 bg-gray-200 animate-pulse rounded" />
          ) : (
            <p className="text-3xl font-bold text-gray-900">{value}</p>
          )}
          {subtitle && (
            <p className="text-xs text-gray-500">{subtitle}</p>
          )}
          {trend && (
            <div className="flex items-center gap-1">
              <TrendingUp
                className={cn(
                  "h-3 w-3",
                  trend.isPositive ? "text-green-600" : "text-red-600 rotate-180",
                )}
              />
              <span
                className={cn(
                  "text-xs font-medium",
                  trend.isPositive ? "text-green-600" : "text-red-600",
                )}
              >
                {Math.abs(trend.value)}%
              </span>
              <span className="text-xs text-gray-500">vs last period</span>
            </div>
          )}
        </div>
        <div className="rounded-full bg-indigo-50 p-3">{icon}</div>
      </div>
    </Card>
  );
}

export function AgentActionsDashboard() {
  const [showTriggerModal, setShowTriggerModal] = useState(false);
  const [agentTypeFilter, setAgentTypeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [scopeFilter, setScopeFilter] = useState<string>("all");
  const [daysFilter, setDaysFilter] = useState<number>(7);

  // Calculate date range
  const dateRange = useMemo(() => {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysFilter);
    return { startDate, endDate };
  }, [daysFilter]);

  // Fetch agent runs
  const {
    data: runsData,
    isLoading: isLoadingRuns,
    refetch: refetchRuns,
  } = api.agents.getAgentRuns.useQuery({
    ...(agentTypeFilter !== "all" && {
      agentType: agentTypeFilter as any,
    }),
    ...(statusFilter !== "all" && { status: statusFilter as any }),
    ...(scopeFilter !== "all" && { scope: scopeFilter as any }),
    startDate: dateRange.startDate,
    endDate: dateRange.endDate,
    limit: 100,
    offset: 0,
  });

  // Fetch agent stats
  const { data: stats, isLoading: isLoadingStats } =
    api.agents.getAgentStats.useQuery({
      days: daysFilter,
    });

  // Real-time polling for running agents (every 10 seconds)
  useEffect(() => {
    const hasRunningAgents =
      runsData?.runs.some((run) => run.status === "running") ?? false;

    if (!hasRunningAgents) return;

    const interval = setInterval(() => {
      void refetchRuns();
    }, 10000); // 10 seconds

    return () => clearInterval(interval);
  }, [runsData, refetchRuns]);

  const runs = runsData?.runs ?? [];
  const total = runsData?.total ?? 0;

  const handleClearFilters = () => {
    setAgentTypeFilter("all");
    setStatusFilter("all");
    setScopeFilter("all");
    setDaysFilter(7);
  };

  const hasActiveFilters =
    agentTypeFilter !== "all" ||
    statusFilter !== "all" ||
    scopeFilter !== "all" ||
    daysFilter !== 7;

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Agent Actions</h1>
          <p className="text-sm text-gray-600 mt-1">
            Monitor and manage AI agent runs across your team
          </p>
        </div>
        <Button onClick={() => setShowTriggerModal(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Trigger New Agent
        </Button>
      </div>

      {/* KPI Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <KPICard
          title="Total Agent Runs"
          value={stats?.totalRuns ?? 0}
          subtitle={`Last ${daysFilter} days`}
          icon={<Activity className="h-5 w-5 text-indigo-600" />}
          isLoading={isLoadingStats}
        />
        <KPICard
          title="Success Rate"
          value={stats ? `${stats.successRate}%` : "—"}
          subtitle="Completed successfully"
          icon={<CheckCircle className="h-5 w-5 text-green-600" />}
          isLoading={isLoadingStats}
        />
        <KPICard
          title="Running Agents"
          value={stats?.runningAgents ?? 0}
          subtitle="Currently active"
          icon={
            <Activity className="h-5 w-5 text-blue-600 animate-pulse" />
          }
          isLoading={isLoadingStats}
        />
        <KPICard
          title="Avg Processing Time"
          value={
            stats?.avgProcessingTime
              ? `${Math.floor(stats.avgProcessingTime / 60)}m ${stats.avgProcessingTime % 60}s`
              : "—"
          }
          subtitle="Per agent run"
          icon={<Clock className="h-5 w-5 text-purple-600" />}
          isLoading={isLoadingStats}
        />
      </motion.div>

      {/* Agent Type Distribution */}
      {stats && stats.totalRuns > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <Card className="p-6">
            <h3 className="text-sm font-medium text-gray-900 mb-4">
              Agent Type Distribution
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(stats.runsByType).map(([type, count]) => (
                <div key={type} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-gray-600">
                      {AGENT_TYPE_LABELS[type] ?? type}
                    </span>
                    <Badge variant="secondary" className="text-xs">
                      {count}
                    </Badge>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 rounded-full transition-all duration-300"
                      style={{
                        width: `${((count as number) / stats.totalRuns) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      )}

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.2 }}
      >
        <Card className="p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-gray-500" />
              <Select
                value={daysFilter.toString()}
                onValueChange={(value) => setDaysFilter(parseInt(value))}
              >
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Time range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Last 24 hours</SelectItem>
                  <SelectItem value="7">Last 7 days</SelectItem>
                  <SelectItem value="30">Last 30 days</SelectItem>
                  <SelectItem value="90">Last 90 days</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Select value={agentTypeFilter} onValueChange={setAgentTypeFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Agent type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="gmail_monitor">Gmail Monitor</SelectItem>
                <SelectItem value="calendar_sync">Calendar Sync</SelectItem>
                <SelectItem value="salesforce_sync">
                  Salesforce Sync
                </SelectItem>
                <SelectItem value="slack_bot">Slack Bot</SelectItem>
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="running">Running</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
                <SelectItem value="partial">Partial</SelectItem>
              </SelectContent>
            </Select>

            <Select value={scopeFilter} onValueChange={setScopeFilter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Scope" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Scopes</SelectItem>
                <SelectItem value="bdr">BDR</SelectItem>
                <SelectItem value="team">Team</SelectItem>
                <SelectItem value="company">Company</SelectItem>
              </SelectContent>
            </Select>

            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClearFilters}
                className="gap-2 text-gray-600"
              >
                <FilterX className="h-4 w-4" />
                Clear Filters
              </Button>
            )}

            <div className="ml-auto text-sm text-gray-600">
              Showing {runs.length} of {total} runs
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Agent Runs Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.3 }}
      >
        <AgentActionsDataTable
          data={runs}
          isLoading={isLoadingRuns}
          expandedContent={(run) => <AgentActionDetailPanel run={run} />}
        />
      </motion.div>

      {/* Trigger Agent Modal */}
      <TriggerAgentModal
        open={showTriggerModal}
        onOpenChange={setShowTriggerModal}
      />
    </div>
  );
}

