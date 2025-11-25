"use client";

import { useState, useEffect, useMemo } from "react";
import type { PaginationState } from "@tanstack/react-table";
import { motion } from "framer-motion";
import {
  Activity,
  TrendingUp,
  Clock,
  CheckCircle,
  Plus,
  FilterX,
  Calendar,
  Search,
} from "lucide-react";
import { Button } from "~/components/ui/button";
import { Card } from "~/components/ui/card";
import { Badge } from "~/components/ui/badge";
import { Input } from "~/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { api } from "~/trpc/react";
import { AgentActionsDataTable } from "~/components/agent-actions-data-table";
import { TriggerAgentModal } from "./trigger-agent-modal";
import { AgentActionDetailPanel } from "./agent-action-detail-panel";
import {
  AGENT_TYPE_LABELS,
  type UnifiedAction,
  type AgentRunSummary,
  type UnifiedActionType,
} from "~/lib/types/agent-actions";
import { cn, labelize } from "~/lib/utils";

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

type ActionType = "all" | UnifiedActionType;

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
  const [actionTypeFilter, setActionTypeFilter] = useState("all");
  const [agentTypeFilter, setAgentTypeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [scopeFilter, setScopeFilter] = useState<string>("all");
  const [daysFilter, setDaysFilter] = useState<number>(7);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  // Calculate date range
  const dateRange = useMemo(() => {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysFilter);
    return { startDate, endDate };
  }, [daysFilter]);

  // Fetch unified actions (agent runs + salesforce notes + crm actions + slack messages)
  const {
    data: actionsData,
    isLoading: isLoadingActions,
    refetch: refetchActions,
  } = api.agents.getUnifiedActions.useQuery({
    actionType:  actionTypeFilter as ActionType,
    status: statusFilter !== "all" ? (statusFilter as "running" | "completed" | "failed" | "partial") : undefined,
    startDate: dateRange.startDate,
    endDate: dateRange.endDate,
    search: searchQuery || undefined,
    limit: pagination.pageSize,
    offset: pagination.pageIndex * pagination.pageSize,
  });

  // Fetch agent stats
  const { data: stats, isLoading: isLoadingStats } =
    api.agents.getAgentStats.useQuery({
      days: daysFilter,
    });

  // Reset to first page when filters change
  useEffect(() => {
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  }, [actionTypeFilter, statusFilter, daysFilter, searchQuery]);
  
  // Handle pagination changes from the table
  const handlePaginationChange = (updater: PaginationState | ((old: PaginationState) => PaginationState)) => {
    setPagination(updater);
  };

  // Real-time polling for running agents (every 30 seconds)
  useEffect(() => {
    const hasRunningActions =
      actionsData?.actions.some((action) => action.status === "running") ?? false;

    if (!hasRunningActions) return;

    const interval = setInterval(() => {
      void refetchActions();
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, [actionsData, refetchActions]);

  const actions = actionsData?.actions ?? [];
  const total = actionsData?.total ?? 0;

  // Helper function to check if an action is an agent run and convert it to AgentRunSummary format
  const isAgentRun = (
    item: UnifiedAction | AgentRunSummary,
  ): item is UnifiedAction & { type: "agent_run" } => {
    return "type" in item && item.type === "agent_run";
  };

  // Convert UnifiedAction (agent_run) to AgentRunSummary format for the detail panel
  const convertToAgentRunSummary = (
    item: UnifiedAction | AgentRunSummary,
  ): AgentRunSummary | null => {
    // If it's already an AgentRunSummary, return it
    if ("agentType" in item && !("type" in item)) {
      return item;
    }

    // If it's a UnifiedAction with type "agent_run", convert it
    if (isAgentRun(item)) {
      const metadata = item.metadata as {
        agentType?: string;
        scope?: string;
        itemsProcessed?: number;
        itemsFailed?: number;
        duration?: number | null;
      };

      return {
        id: item.id,
        agentType: metadata.agentType ?? "unknown",
        scope: metadata.scope ?? "bdr",
        scopeId: item.bdrId ?? null,
        scopeUserName: item.bdrName ?? null,
        scopeUserEmail: item.bdrEmail ?? null,
        status: (item.status as "running" | "completed" | "failed" | "partial") ?? "unknown",
        startedAt: item.timestamp,
        completedAt: null, // We don't have this in UnifiedAction, but the detail panel will fetch it
        itemsProcessed: metadata.itemsProcessed ?? 0,
        itemsFailed: metadata.itemsFailed ?? 0,
        duration: metadata.duration ?? null,
        errorMessage: null, // Will be fetched by detail panel
        createdAt: item.timestamp,
      } as AgentRunSummary;
    }

    return null;
  };

  // Expanded content renderer
  const renderExpandedContent = (item: UnifiedAction | AgentRunSummary) => {
    const agentRun = convertToAgentRunSummary(item);
    
    // Only show detail panel for agent runs
    if (agentRun) {
      return <AgentActionDetailPanel run={agentRun} />;
    }

    // For other action types, show a simple detail view
    if ("type" in item) {
      return (
        <div className="p-6 space-y-4">
          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-2">Action Details</h4>
            <div className="space-y-2 text-sm">
              <div>
                <span className="text-gray-500">Type:</span>{" "}
                <span className="text-gray-900">{labelize(item.type)}</span>
              </div>
              {item.title && (
                <div>
                  <span className="text-gray-500">Title:</span>{" "}
                  <span className="text-gray-900">{item.title}</span>
                </div>
              )}
              {item.description && (
                <div>
                  <span className="text-gray-500">Description:</span>{" "}
                  <span className="text-gray-900">{item.description}</span>
                </div>
              )}
              {item.bdrName && (
                <div>
                  <span className="text-gray-500">BDR:</span>{" "}
                  <span className="text-gray-900">{item.bdrName}</span>
                </div>
              )}
            </div>
          </div>
          {Object.keys(item.metadata).length > 0 && (
            <div className="min-w-0 flex flex-col">
              <h4 className="text-sm font-medium text-gray-900 mb-2">Metadata</h4>
              <pre className="text-xs bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-wrap max-w-full break-words">
                {JSON.stringify(item.metadata, null, 2)}
              </pre>
            </div>
          )}
        </div>
      );
    }

    return null;
  };

  const handleClearFilters = () => {
    setActionTypeFilter("all");
    setAgentTypeFilter("all");
    setStatusFilter("all");
    setScopeFilter("all");
    setDaysFilter(7);
    setSearchQuery("");
    setPagination({ pageIndex: 0, pageSize: 10 });
  };

  const hasActiveFilters =
    actionTypeFilter !== "all" ||
    agentTypeFilter !== "all" ||
    statusFilter !== "all" ||
    scopeFilter !== "all" ||
    daysFilter !== 7 ||
    searchQuery !== "";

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
        <Button disabled onClick={() => setShowTriggerModal(true)} className="gap-2">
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
      {stats && Object.keys(stats.runsByType).length > 0 && (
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
              {Object.entries(stats.runsByType).map(([type, count]) => {
                const totalActions = Object.values(stats.runsByType).reduce((sum, c) => sum + c, 0);
                return (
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
                          width: `${(count / totalActions) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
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

            <Select value={actionTypeFilter} onValueChange={(value) => setActionTypeFilter(value as ActionType)}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Action type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Actions</SelectItem>
                <SelectItem value="agent_run">Agent Runs</SelectItem>
                <SelectItem value="salesforce_note">Salesforce Notes</SelectItem>
                <SelectItem value="crm_action">CRM Actions</SelectItem>
                <SelectItem value="slack_message">Slack Messages</SelectItem>
              </SelectContent>
            </Select>

            {actionTypeFilter === "agent_run" && (
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[160px]">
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
            )}

            {/* Search Bar */}
            <div className="relative flex-1 min-w-[200px] max-w-[400px]">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search by action title..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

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
              Showing {actions.length} of {total} actions
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Unified Actions Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.3 }}
      >
        <AgentActionsDataTable
          data={actions}
          isLoading={isLoadingActions}
          expandedContent={renderExpandedContent}
          pagination={pagination}
          onPaginationChange={handlePaginationChange}
          pageCount={Math.ceil((actionsData?.total ?? 0) / pagination.pageSize)}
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

