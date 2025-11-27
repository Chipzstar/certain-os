/**
 * Type definitions for touchpoint assignment seeding
 */

export interface TouchpointAssignment {
  touchpointId: string;
  touchpointType: "call" | "meeting" | "email";
  accountId: string | null;
  prospectId: string;
  teamId: string;
  prospectEmail?: string;
}

export interface ProspectData {
  id: string;
  accountId: string | null;
  email: string;
  teamId: string;
}

export interface AccountData {
  id: string;
  domain: string | null;
}

export interface TouchpointData {
  id: string;
  teamId: string;
}

export interface ClusterResult {
  clusters: Map<string, string[]>;
  standaloneProspects: string[];
}

export interface StatisticsData {
  total: number;
  withAccount: number;
  withProspect: number;
}

export interface EngagementData {
  accounts_with_touchpoints?: number;
  avg_touchpoints?: number;
  max_touchpoints?: number;
  prospects_with_touchpoints?: number;
}





