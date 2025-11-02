"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { ReportsDataTableWrapper } from "~/components/reports-data-table-wrapper";
import type { Report } from "~/lib/types";

interface UnifiedReportsViewProps {
  initialMeetingsReports: Report[];
  initialCallsReports: Report[];
  initialEmailsReports: Report[];
}

export function UnifiedReportsView({
  initialMeetingsReports,
  initialCallsReports,
  initialEmailsReports,
}: UnifiedReportsViewProps) {
  const [activeTab, setActiveTab] = useState<"meetings" | "calls" | "emails">("meetings");

  return (
    <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "meetings" | "calls" | "emails")}>
      <TabsList className="mb-6">
        <TabsTrigger value="meetings">Meetings</TabsTrigger>
        <TabsTrigger value="calls">Calls</TabsTrigger>
        <TabsTrigger value="emails">Emails</TabsTrigger>
      </TabsList>

      <TabsContent value="meetings" className="mt-0">
        <ReportsDataTableWrapper 
          initialData={initialMeetingsReports} 
          context="meetings" 
        />
      </TabsContent>

      <TabsContent value="calls" className="mt-0">
        <ReportsDataTableWrapper 
          initialData={initialCallsReports} 
          context="calls" 
        />
      </TabsContent>

      <TabsContent value="emails" className="mt-0">
        <ReportsDataTableWrapper 
          initialData={initialEmailsReports} 
          context="emails" 
        />
      </TabsContent>
    </Tabs>
  );
}

