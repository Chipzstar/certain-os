"use client";

import { useState } from "react";
import { RiDownloadLine } from "@remixicon/react";
import { CustomCard } from "~/components/CustomCard";
import { Badge } from "~/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { Button } from "~/components/ui/button";

interface Meeting {
  rep: {
    name: string;
    avatar: string;
  };
  account: string;
  time: string;
  status: "accepted" | "pending" | "declined";
}

const meetingsData: Meeting[] = [
  {
    rep: {
      name: "Sarah Johnson",
      avatar:
        "https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-1.jpg",
    },
    account: "Acme Corp",
    time: "Today, 2:00 PM",
    status: "accepted",
  },
  {
    rep: {
      name: "Mike Chen",
      avatar:
        "https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-2.jpg",
    },
    account: "TechFlow Inc",
    time: "Tomorrow, 10:30 AM",
    status: "pending",
  },
  {
    rep: {
      name: "Alex Rivera",
      avatar:
        "https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-3.jpg",
    },
    account: "DataCore Systems",
    time: "Tomorrow, 3:15 PM",
    status: "accepted",
  },
  {
    rep: {
      name: "Emma Thompson",
      avatar:
        "https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-4.jpg",
    },
    account: "GlobalTech Solutions",
    time: "Friday, 11:00 AM",
    status: "declined",
  },
];

const statusConfig = {
  accepted: { label: "Accepted", variant: "success" as const },
  pending: { label: "Pending", variant: "warning" as const },
  declined: { label: "Declined", variant: "error" as const },
};

export function UpcomingMeetingsSection() {
  const [selectedRep, setSelectedRep] = useState("all");

  return (
    <section className="mb-8">
      <CustomCard>
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">
            Upcoming Meetings
          </h2>
          <div className="flex items-center gap-3">
            <Select value={selectedRep} onValueChange={setSelectedRep}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="All Reps" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Reps</SelectItem>
                <SelectItem value="sarah">Sarah Johnson</SelectItem>
                <SelectItem value="mike">Mike Chen</SelectItem>
                <SelectItem value="alex">Alex Rivera</SelectItem>
                <SelectItem value="emma">Emma Thompson</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm">
              <RiDownloadLine className="mr-2 h-4 w-4" />
              Export
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="pb-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Rep
                </th>
                <th className="pb-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Account
                </th>
                <th className="pb-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Time
                </th>
                <th className="pb-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {meetingsData.map((meeting, index) => (
                <tr key={index} className="group hover:bg-gray-50">
                  <td className="py-4">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={meeting.rep.avatar}
                        alt={meeting.rep.name}
                        className="h-8 w-8 rounded-full"
                      />
                      <span className="font-medium text-gray-900">
                        {meeting.rep.name}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 text-gray-700">{meeting.account}</td>
                  <td className="py-4 text-gray-700">{meeting.time}</td>
                  <td className="py-4">
                    <Badge variant={statusConfig[meeting.status].variant}>
                      {statusConfig[meeting.status].label}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CustomCard>
    </section>
  );
}

