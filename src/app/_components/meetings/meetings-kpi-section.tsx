import { RiArrowUpLine, RiArrowDownLine } from "@remixicon/react";
import { CustomCard } from "~/components/CustomCard";

interface MeetingKPI {
  title: string;
  value: string;
  change: string;
  changeType: "positive" | "negative";
}

interface MeetingsKPISectionProps {
  meetingStats: {
    totalMeetings: number;
    scheduled: number;
    completed: number;
    cancelled: number;
    noShows: number;
    byType: Record<string, number>;
    bySentiment: Record<string, number>;
  };
}

export function MeetingsKPISection({ meetingStats }: MeetingsKPISectionProps) {
  // Calculate show rate (completed / (completed + no-shows))
  const showRate = meetingStats.completed + meetingStats.noShows > 0 
    ? Math.round((meetingStats.completed / (meetingStats.completed + meetingStats.noShows)) * 100)
    : 0;

  // For now, we'll use mock change percentages since we don't have historical data
  // In a real implementation, you'd calculate these based on previous periods
  const kpiData: MeetingKPI[] = [
    {
      title: "Total Meetings",
      value: meetingStats.totalMeetings.toString(),
      change: "8.2%", // Mock data - would need historical comparison
      changeType: "positive",
    },
    {
      title: "Completed",
      value: meetingStats.completed.toString(),
      change: "12.1%", // Mock data - would need historical comparison
      changeType: "positive",
    },
    {
      title: "Scheduled",
      value: meetingStats.scheduled.toString(),
      change: "3.1%", // Mock data - would need historical comparison
      changeType: "negative",
    },
    {
      title: "Show Rate",
      value: `${showRate}%`,
      change: "5.2%", // Mock data - would need historical comparison
      changeType: "positive",
    },
  ];

  return (
    <section className="mb-8">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {kpiData.map((kpi, index) => (
          <CustomCard key={index}>
            <h3 className="mb-2 text-sm font-medium text-gray-500">
              {kpi.title}
            </h3>
            <div className="mb-1 flex items-end justify-between">
              <span className="text-3xl font-bold text-gray-900">
                {kpi.value}
              </span>
              <div
                className={`flex items-center text-sm font-semibold ${
                  kpi.changeType === "positive"
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {kpi.changeType === "positive" ? (
                  <RiArrowUpLine className="mr-1 h-3 w-3" />
                ) : (
                  <RiArrowDownLine className="mr-1 h-3 w-3" />
                )}
                <span>{kpi.change}</span>
              </div>
            </div>
          </CustomCard>
        ))}
      </div>
    </section>
  );
}

