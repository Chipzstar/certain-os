"use client";

import { useState } from "react";
import { RiDownloadLine, RiAlertLine, RiTimeLine } from "@remixicon/react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";

interface ForecastDeal {
  id: string;
  account: string;
  owner: string;
  avatar: string;
  avatarColor: string;
  dealSize: string;
  stage: string;
  closeProb: string;
  aiConfidence: "High" | "Medium" | "Low";
  riskFlag: "warning" | "time" | null;
}

const forecastDeals: ForecastDeal[] = [
  {
    id: "1",
    account: "Acme Corporation",
    owner: "Sarah Johnson",
    avatar: "AC",
    avatarColor: "bg-blue-500",
    dealSize: "£180,000",
    stage: "Proposal",
    closeProb: "85%",
    aiConfidence: "High",
    riskFlag: "warning",
  },
  {
    id: "2",
    account: "TechFlow Systems",
    owner: "David Chen",
    avatar: "TF",
    avatarColor: "bg-emerald-500",
    dealSize: "£95,000",
    stage: "Negotiation",
    closeProb: "70%",
    aiConfidence: "Medium",
    riskFlag: "time",
  },
  {
    id: "3",
    account: "Global Industries",
    owner: "Mike Thompson",
    avatar: "GI",
    avatarColor: "bg-purple-500",
    dealSize: "£250,000",
    stage: "Discovery",
    closeProb: "45%",
    aiConfidence: "High",
    riskFlag: null,
  },
  {
    id: "4",
    account: "Innovate Labs",
    owner: "Sarah Johnson",
    avatar: "IL",
    avatarColor: "bg-orange-500",
    dealSize: "£120,000",
    stage: "Proposal",
    closeProb: "60%",
    aiConfidence: "Medium",
    riskFlag: null,
  },
];

export function ForecastBreakdownSection() {
  const [dealFilter, setDealFilter] = useState("all");

  const getConfidenceBadgeVariant = (confidence: string) => {
    switch (confidence) {
      case "High":
        return "success";
      case "Medium":
        return "warning";
      case "Low":
        return "error";
      default:
        return "neutral";
    }
  };

  return (
    <section className="mb-8">
      <div className="rounded-lg border border-gray-200 bg-white">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900">
            Forecast Breakdown
          </h2>
          <div className="flex items-center gap-3">
            <Select value={dealFilter} onValueChange={setDealFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="All Deals" />
              </SelectTrigger>
              <SelectContent className="bg-white">
                <SelectItem value="all">All Deals</SelectItem>
                <SelectItem value="high-risk">High Risk</SelectItem>
                <SelectItem value="late-stage">Late Stage</SelectItem>
                <SelectItem value="commit">Commit</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="default">
              <span>Export</span>
              <RiDownloadLine className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-b border-gray-200 bg-gray-50">
                <TableHead className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Account
                </TableHead>
                <TableHead className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Deal Size
                </TableHead>
                <TableHead className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Stage
                </TableHead>
                <TableHead className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Close Prob.
                </TableHead>
                <TableHead className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  AI Confidence
                </TableHead>
                <TableHead className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Risk Flags
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {forecastDeals.map((deal) => (
                <TableRow
                  key={deal.id}
                  className="border-b border-gray-200 hover:bg-gray-50"
                >
                  <TableCell className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${deal.avatarColor} text-sm font-semibold text-white`}
                      >
                        {deal.avatar}
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">
                          {deal.account}
                        </div>
                        <div className="text-sm text-gray-500">
                          Owner: {deal.owner}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="px-6 py-4 font-medium text-gray-900">
                    {deal.dealSize}
                  </TableCell>
                  <TableCell className="px-6 py-4 text-gray-700">
                    {deal.stage}
                  </TableCell>
                  <TableCell className="px-6 py-4 font-medium text-gray-900">
                    {deal.closeProb}
                  </TableCell>
                  <TableCell className="px-6 py-4">
                    <Badge variant={getConfidenceBadgeVariant(deal.aiConfidence)}>
                      {deal.aiConfidence}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-6 py-4">
                    {deal.riskFlag === "warning" && (
                      <RiAlertLine className="h-5 w-5 text-amber-500" />
                    )}
                    {deal.riskFlag === "time" && (
                      <RiTimeLine className="h-5 w-5 text-amber-500" />
                    )}
                    {!deal.riskFlag && <span className="text-gray-400">—</span>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </section>
  );
}

