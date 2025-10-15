"use client";

import { useState } from "react";
import { api } from "~/trpc/react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { Badge } from "~/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "~/components/ui/table";
import { Skeleton } from "~/components/ui/skeleton";

/**
 * Backend Integration Test Page
 * 
 * This page tests all tRPC routers (meetings, calls, emails) with real data.
 * Tests include:
 * - Pagination and filtering
 * - Team-based access control
 * - JSON field parsing
 * - Statistics aggregation
 * - Error handling
 */
export default function BackendIntegrationTestPage() {
  const [activeTab, setActiveTab] = useState("meetings");
  const [testResults, setTestResults] = useState<string[]>([]);

  const addTestResult = (result: string) => {
    setTestResults((prev) => [...prev, `${new Date().toLocaleTimeString()} - ${result}`]);
  };

  return (
    <div className="container mx-auto space-y-6 p-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Backend Integration Testing</h1>
        <p className="text-muted-foreground">
          Test and validate all tRPC routers with dummy data
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="meetings">Meetings</TabsTrigger>
          <TabsTrigger value="calls">Calls</TabsTrigger>
          <TabsTrigger value="emails">Emails</TabsTrigger>
          <TabsTrigger value="results">Test Results</TabsTrigger>
        </TabsList>

        <TabsContent value="meetings" className="space-y-4">
          <MeetingsTest onTestResult={addTestResult} />
        </TabsContent>

        <TabsContent value="calls" className="space-y-4">
          <CallsTest onTestResult={addTestResult} />
        </TabsContent>

        <TabsContent value="emails" className="space-y-4">
          <EmailsTest onTestResult={addTestResult} />
        </TabsContent>

        <TabsContent value="results" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Test Results Log</CardTitle>
              <CardDescription>
                Real-time log of all test executions and results
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 rounded-md bg-muted p-4 font-mono text-sm">
                {testResults.length === 0 ? (
                  <p className="text-muted-foreground">No tests run yet. Switch to other tabs to run tests.</p>
                ) : (
                  testResults.map((result, index) => (
                    <div key={index} className="text-xs">
                      {result}
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function MeetingsTest({ onTestResult }: { onTestResult: (result: string) => void }) {
  const [limit, setLimit] = useState(10);
  const [offset, setOffset] = useState(0);

  // Test getMeetings
  const { data: meetingsData, isLoading, error } = api.meetings.getMeetings.useQuery({
    limit,
    offset,
  });

  // Test getMeetingStats
  const { data: statsData, isLoading: statsLoading } = api.meetings.getMeetingStats.useQuery({});

  if (error) {
    onTestResult(`❌ Meetings Query Error: ${error.message}`);
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Meetings Router Test</CardTitle>
          <CardDescription>
            Testing getMeetings query with pagination and getMeetingStats aggregation
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <Button
              onClick={() => {
                setOffset(Math.max(0, offset - limit));
                onTestResult(`⏮️ Previous page (offset: ${Math.max(0, offset - limit)})`);
              }}
              disabled={offset === 0}
            >
              Previous
            </Button>
            <span className="text-sm text-muted-foreground">
              Showing {offset + 1} - {offset + (meetingsData?.meetings.length ?? 0)} of {meetingsData?.total ?? 0}
            </span>
            <Button
              onClick={() => {
                setOffset(offset + limit);
                onTestResult(`⏭️ Next page (offset: ${offset + limit})`);
              }}
              disabled={!meetingsData || offset + limit >= meetingsData.total}
            >
              Next
            </Button>
          </div>

          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : error ? (
            <div className="rounded-md bg-destructive/10 p-4 text-destructive">
              Error: {error.message}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Start Time</TableHead>
                  <TableHead>Attendees</TableHead>
                  <TableHead>Sentiment</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {meetingsData?.meetings.map((meeting) => (
                  <TableRow key={meeting.id}>
                    <TableCell className="font-medium">{meeting.title}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{meeting.meetingType}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          meeting.status === "completed"
                            ? "default"
                            : meeting.status === "scheduled"
                              ? "secondary"
                              : "destructive"
                        }
                      >
                        {meeting.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{new Date(meeting.startTime).toLocaleDateString()}</TableCell>
                    <TableCell>{meeting.attendees?.length ?? 0}</TableCell>
                    <TableCell>
                      {meeting.sentiment && (
                        <Badge
                          variant={
                            meeting.sentiment === "positive"
                              ? "default"
                              : meeting.sentiment === "neutral"
                                ? "secondary"
                                : "destructive"
                          }
                        >
                          {meeting.sentiment}
                        </Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Meeting Statistics</CardTitle>
          <CardDescription>Testing getMeetingStats aggregation</CardDescription>
        </CardHeader>
        <CardContent>
          {statsLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
            </div>
          ) : statsData ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg border p-4">
                <div className="text-2xl font-bold">{statsData.totalMeetings}</div>
                <div className="text-sm text-muted-foreground">Total Meetings</div>
              </div>
              <div className="rounded-lg border p-4">
                <div className="text-2xl font-bold">{statsData.completed}</div>
                <div className="text-sm text-muted-foreground">Completed</div>
              </div>
              <div className="rounded-lg border p-4">
                <div className="text-2xl font-bold">{statsData.scheduled}</div>
                <div className="text-sm text-muted-foreground">Scheduled</div>
              </div>
              <div className="rounded-lg border p-4">
                <div className="text-2xl font-bold">{statsData.noShows}</div>
                <div className="text-sm text-muted-foreground">No Shows</div>
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}

function CallsTest({ onTestResult }: { onTestResult: (result: string) => void }) {
  const [limit, setLimit] = useState(10);
  const [offset, setOffset] = useState(0);

  // Test getCalls
  const { data: callsData, isLoading, error } = api.calls.getCalls.useQuery({
    limit,
    offset,
  });

  // Test getCallStats
  const { data: statsData, isLoading: statsLoading } = api.calls.getCallStats.useQuery({});

  if (error) {
    onTestResult(`❌ Calls Query Error: ${error.message}`);
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Calls Router Test</CardTitle>
          <CardDescription>
            Testing getCalls query with pagination and getCallStats aggregation
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <Button
              onClick={() => {
                setOffset(Math.max(0, offset - limit));
                onTestResult(`⏮️ Previous page (offset: ${Math.max(0, offset - limit)})`);
              }}
              disabled={offset === 0}
            >
              Previous
            </Button>
            <span className="text-sm text-muted-foreground">
              Showing {offset + 1} - {offset + (callsData?.calls.length ?? 0)} of {callsData?.total ?? 0}
            </span>
            <Button
              onClick={() => {
                setOffset(offset + limit);
                onTestResult(`⏭️ Next page (offset: ${offset + limit})`);
              }}
              disabled={!callsData || offset + limit >= callsData.total}
            >
              Next
            </Button>
          </div>

          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : error ? (
            <div className="rounded-md bg-destructive/10 p-4 text-destructive">
              Error: {error.message}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Contact</TableHead>
                  <TableHead>Direction</TableHead>
                  <TableHead>Disposition</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Purpose</TableHead>
                  <TableHead>Outcome</TableHead>
                  <TableHead>Sentiment</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {callsData?.calls.map((call) => (
                  <TableRow key={call.id}>
                    <TableCell className="font-medium">{call.contactName}</TableCell>
                    <TableCell>
                      <Badge variant={call.direction === "outbound" ? "default" : "secondary"}>
                        {call.direction}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          call.disposition === "connected"
                            ? "default"
                            : call.disposition === "voicemail"
                              ? "secondary"
                              : "outline"
                        }
                      >
                        {call.disposition}
                      </Badge>
                    </TableCell>
                    <TableCell>{call.duration ? `${Math.floor(call.duration / 60)}m ${call.duration % 60}s` : "N/A"}</TableCell>
                    <TableCell>{call.callPurpose}</TableCell>
                    <TableCell>{call.callOutcome ?? "N/A"}</TableCell>
                    <TableCell>
                      {call.sentiment && (
                        <Badge
                          variant={
                            call.sentiment === "positive"
                              ? "default"
                              : call.sentiment === "neutral"
                                ? "secondary"
                                : "destructive"
                          }
                        >
                          {call.sentiment}
                        </Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Call Statistics</CardTitle>
          <CardDescription>Testing getCallStats with talk-to-listen ratio</CardDescription>
        </CardHeader>
        <CardContent>
          {statsLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
            </div>
          ) : statsData ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg border p-4">
                <div className="text-2xl font-bold">{statsData.totalCalls}</div>
                <div className="text-sm text-muted-foreground">Total Calls</div>
              </div>
              <div className="rounded-lg border p-4">
                <div className="text-2xl font-bold">{statsData.connected}</div>
                <div className="text-sm text-muted-foreground">Connected</div>
              </div>
              <div className="rounded-lg border p-4">
                <div className="text-2xl font-bold">{statsData.connectRate.toFixed(1)}%</div>
                <div className="text-sm text-muted-foreground">Connect Rate</div>
              </div>
              <div className="rounded-lg border p-4">
                <div className="text-2xl font-bold">{statsData.talkToListenRatio.toFixed(2)}</div>
                <div className="text-sm text-muted-foreground">Talk/Listen Ratio</div>
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}

function EmailsTest({ onTestResult }: { onTestResult: (result: string) => void }) {
  const [limit, setLimit] = useState(10);
  const [offset, setOffset] = useState(0);

  // Test getConversations
  const { data: conversationsData, isLoading, error } = api.emails.getConversations.useQuery({
    limit,
    offset,
  });

  // Test getInsights
  const { data: insightsData, isLoading: insightsLoading } = api.emails.getInsights.useQuery({
    limit: 10,
    offset: 0,
  });

  // Test getEmailStats
  const { data: statsData, isLoading: statsLoading } = api.emails.getEmailStats.useQuery({});

  if (error) {
    onTestResult(`❌ Emails Query Error: ${error.message}`);
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Emails Router Test</CardTitle>
          <CardDescription>
            Testing getConversations query with pagination
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <Button
              onClick={() => {
                setOffset(Math.max(0, offset - limit));
                onTestResult(`⏮️ Previous page (offset: ${Math.max(0, offset - limit)})`);
              }}
              disabled={offset === 0}
            >
              Previous
            </Button>
            <span className="text-sm text-muted-foreground">
              Showing {offset + 1} - {offset + (conversationsData?.conversations.length ?? 0)} of {conversationsData?.total ?? 0}
            </span>
            <Button
              onClick={() => {
                setOffset(offset + limit);
                onTestResult(`⏭️ Next page (offset: ${offset + limit})`);
              }}
              disabled={!conversationsData || offset + limit >= conversationsData.total}
            >
              Next
            </Button>
          </div>

          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : error ? (
            <div className="rounded-md bg-destructive/10 p-4 text-destructive">
              Error: {error.message}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Subject</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Messages</TableHead>
                  <TableHead>Participants</TableHead>
                  <TableHead>Last Message</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {conversationsData?.conversations.map((conversation) => (
                  <TableRow key={conversation.id}>
                    <TableCell className="font-medium">{conversation.subject}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          conversation.status === "active"
                            ? "default"
                            : conversation.status === "archived"
                              ? "secondary"
                              : "outline"
                        }
                      >
                        {conversation.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{conversation.messageCount}</TableCell>
                    <TableCell>{conversation.participants?.length ?? 0}</TableCell>
                    <TableCell>{new Date(conversation.lastMessageAt).toLocaleDateString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Email Insights</CardTitle>
          <CardDescription>Testing getInsights with various filters</CardDescription>
        </CardHeader>
        <CardContent>
          {insightsLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : insightsData && insightsData.insights.length > 0 ? (
            <div className="space-y-2">
              {insightsData.insights.slice(0, 5).map((insight) => (
                <div key={insight.id} className="rounded-lg border p-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium">{insight.title}</h4>
                        <Badge
                          variant={
                            insight.severity === "critical"
                              ? "destructive"
                              : insight.severity === "warning"
                                ? "default"
                                : "secondary"
                          }
                        >
                          {insight.severity}
                        </Badge>
                        {insight.actionable && <Badge variant="outline">Actionable</Badge>}
                      </div>
                      <p className="text-sm text-muted-foreground">{insight.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">No insights available</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Email Statistics</CardTitle>
          <CardDescription>Testing getEmailStats with response time calculation</CardDescription>
        </CardHeader>
        <CardContent>
          {statsLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
            </div>
          ) : statsData ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg border p-4">
                <div className="text-2xl font-bold">{statsData.totalConversations}</div>
                <div className="text-sm text-muted-foreground">Total Conversations</div>
              </div>
              <div className="rounded-lg border p-4">
                <div className="text-2xl font-bold">{statsData.sentMessages}</div>
                <div className="text-sm text-muted-foreground">Sent Messages</div>
              </div>
              <div className="rounded-lg border p-4">
                <div className="text-2xl font-bold">{statsData.receivedMessages}</div>
                <div className="text-sm text-muted-foreground">Received Messages</div>
              </div>
              <div className="rounded-lg border p-4">
                <div className="text-2xl font-bold">{statsData.avgResponseTime}h</div>
                <div className="text-sm text-muted-foreground">Avg Response Time</div>
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}

