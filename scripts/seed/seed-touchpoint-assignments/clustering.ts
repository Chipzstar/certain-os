/**
 * Clustering logic for grouping prospects by accounts
 */

import type { ProspectData, AccountData, ClusterResult } from "./types";

/**
 * Group prospects by account with realistic clustering
 * 
 * @param prospects - List of all prospects
 * @param accounts - List of all accounts
 * @param clusterRatio - Proportion of prospects to cluster (default: 0.7 = 70%)
 * @returns Clusters map and standalone prospects
 */
export function createProspectClusters(
  prospects: ProspectData[],
  accounts: AccountData[],
  clusterRatio = 0.7
): ClusterResult {
  const clusters = new Map<string, string[]>();
  const standaloneProspects: string[] = [];

  // First, group prospects that already have accountId
  for (const prospect of prospects) {
    if (prospect.accountId) {
      const existing = clusters.get(prospect.accountId) ?? [];
      existing.push(prospect.id);
      clusters.set(prospect.accountId, existing);
    }
  }

  // For prospects without accountId, decide which to cluster
  const unassigned = prospects.filter((p) => !p.accountId);
  const numToCluster = Math.floor(unassigned.length * clusterRatio);

  // Shuffle unassigned prospects
  const shuffled = [...unassigned].sort(() => Math.random() - 0.5);

  // Assign some prospects to accounts (clustering)
  const accountsToUse = accounts.filter((a) => {
    const count = clusters.get(a.id)?.length ?? 0;
    return count < 5; // Max 5 prospects per account
  });

  for (let i = 0; i < numToCluster && i < shuffled.length; i++) {
    const prospect = shuffled[i]!;
    const account = accountsToUse[i % accountsToUse.length];
    if (account) {
      const existing = clusters.get(account.id) ?? [];
      existing.push(prospect.id);
      clusters.set(account.id, existing);
    }
  }

  // Remaining prospects are standalone
  for (let i = numToCluster; i < shuffled.length; i++) {
    standaloneProspects.push(shuffled[i]!.id);
  }

  return { clusters, standaloneProspects };
}

/**
 * Calculate clustering statistics
 */
export function getClusteringStats(clusters: Map<string, string[]>): {
  clusterCount: number;
  totalClustered: number;
  avgProspectsPerCluster: number;
} {
  const totalClustered = Array.from(clusters.values()).reduce(
    (sum, arr) => sum + arr.length,
    0
  );

  return {
    clusterCount: clusters.size,
    totalClustered,
    avgProspectsPerCluster: clusters.size > 0 ? totalClustered / clusters.size : 0,
  };
}





