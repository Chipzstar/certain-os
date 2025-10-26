"use client";

import { useState } from "react";
import { 
  RiZoomInLine, 
  RiAddLine, 
  RiSettingsLine, 
  RiDeleteBinLine,
  RiCheckboxCircleLine,
  RiArrowRightLine,
  RiExternalLinkLine,
  RiInformationLine,
  RiShieldCheckLine,
  RiTimeLine,
  RiUserLine,
  RiVideoLine
} from "@remixicon/react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { Separator } from "~/components/ui/separator";

export function ZoomIntegrationGuide() {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <div className="flex items-center justify-center mb-6">
          <div className="flex items-center justify-center w-16 h-16 bg-indigo-100 rounded-2xl">
            <RiZoomInLine className="w-8 h-8 text-indigo-600" />
          </div>
        </div>
        <h1 className="text-4xl font-bold text-slate-900 mb-4">
          Zoom Integration Guide
        </h1>
        <p className="text-xl text-slate-600 max-w-3xl mx-auto">
          Seamlessly connect your Zoom account to CertainOS and unlock powerful meeting insights, 
          participant tracking, and automated workflows.
        </p>
        <div className="flex items-center justify-center gap-4 mt-6">
          <Badge variant="secondary" className="px-3 py-1">
            <RiShieldCheckLine className="w-4 h-4 mr-1" />
            Secure OAuth Integration
          </Badge>
          <Badge variant="secondary" className="px-3 py-1">
            <RiTimeLine className="w-4 h-4 mr-1" />
            Real-time Sync
          </Badge>
          <Badge variant="secondary" className="px-3 py-1">
            <RiUserLine className="w-4 h-4 mr-1" />
            User-level Access
          </Badge>
        </div>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4 mb-8">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="adding">Adding Integration</TabsTrigger>
          <TabsTrigger value="using">Using Integration</TabsTrigger>
          <TabsTrigger value="removing">Removing Integration</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <RiInformationLine className="w-5 h-5 text-blue-600" />
                  What You Get
                </CardTitle>
                <CardDescription>
                  Powerful features unlocked with Zoom integration
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <RiVideoLine className="w-5 h-5 text-green-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-slate-900">Meeting Tracking</h4>
                    <p className="text-sm text-slate-600">Automatically sync all your Zoom meetings and participants</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <RiUserLine className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-slate-900">Participant Insights</h4>
                    <p className="text-sm text-slate-600">Track attendance, engagement, and follow-up opportunities</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <RiTimeLine className="w-5 h-5 text-purple-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-slate-900">Recording Access</h4>
                    <p className="text-sm text-slate-600">Access meeting recordings for analysis and review</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <RiShieldCheckLine className="w-5 h-5 text-green-600" />
                  Security & Privacy
                </CardTitle>
                <CardDescription>
                  Your data is protected with enterprise-grade security
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <RiCheckboxCircleLine className="w-5 h-5 text-green-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-slate-900">OAuth 2.0 Authentication</h4>
                    <p className="text-sm text-slate-600">Secure, industry-standard authentication flow</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <RiCheckboxCircleLine className="w-5 h-5 text-green-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-slate-900">Encrypted Storage</h4>
                    <p className="text-sm text-slate-600">All tokens encrypted with Fernet encryption</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <RiCheckboxCircleLine className="w-5 h-5 text-green-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-slate-900">Minimal Permissions</h4>
                    <p className="text-sm text-slate-600">Only requests necessary meeting and user data</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Required Permissions</CardTitle>
              <CardDescription>
                CertainOS requests the following Zoom permissions to provide full functionality
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 border border-slate-200 rounded-lg">
                  <h4 className="font-medium text-slate-900 mb-2">meeting:read</h4>
                  <p className="text-sm text-slate-600">Read meeting details, participants, and schedules</p>
                </div>
                <div className="p-4 border border-slate-200 rounded-lg">
                  <h4 className="font-medium text-slate-900 mb-2">recording:read</h4>
                  <p className="text-sm text-slate-600">Access meeting recordings for analysis</p>
                </div>
                <div className="p-4 border border-slate-200 rounded-lg">
                  <h4 className="font-medium text-slate-900 mb-2">user:read</h4>
                  <p className="text-sm text-slate-600">Get user profile information</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Adding Integration Tab */}
        <TabsContent value="adding" className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <RiAddLine className="w-5 h-5 text-green-600" />
                Step-by-Step Integration Setup
              </CardTitle>
              <CardDescription>
                Follow these steps to connect your Zoom account to CertainOS
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="flex items-center justify-center w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full font-semibold text-sm">
                    1
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-slate-900 mb-2">Sign in to CertainOS</h4>
                    <p className="text-sm text-slate-600 mb-3">
                      Log in to your CertainOS account. If you don&apos;t have an account, you can create one for free.
                    </p>
                    <Button size="sm" asChild>
                      <a href="/sign-in" target="_blank" rel="noopener noreferrer">
                        Sign In <RiExternalLinkLine className="w-4 h-4 ml-1" />
                      </a>
                    </Button>
                  </div>
                </div>

                <Separator />

                <div className="flex items-start gap-4">
                  <div className="flex items-center justify-center w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full font-semibold text-sm">
                    2
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-slate-900 mb-2">Navigate to Integrations</h4>
                    <p className="text-sm text-slate-600 mb-3">
                      Go to the Integrations page in your CertainOS dashboard. You can find this in the main navigation menu.
                    </p>
                    <div className="bg-slate-50 p-3 rounded-lg">
                      <p className="text-sm text-slate-700">
                        <strong>Path:</strong> Dashboard → Integrations → Zoom
                      </p>
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="flex items-start gap-4">
                  <div className="flex items-center justify-center w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full font-semibold text-sm">
                    3
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-slate-900 mb-2">Click &quot;Connect Zoom&quot;</h4>
                    <p className="text-sm text-slate-600 mb-3">
                      Find the Zoom integration card and click the &quot;Connect&quot; button. This will initiate the OAuth flow.
                    </p>
                    <div className="bg-slate-50 p-3 rounded-lg">
                      <p className="text-sm text-slate-700">
                        <strong>Look for:</strong> The Zoom card with the Zoom logo and &quot;Connect&quot; button
                      </p>
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="flex items-start gap-4">
                  <div className="flex items-center justify-center w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full font-semibold text-sm">
                    4
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-slate-900 mb-2">Authorize on Zoom</h4>
                    <p className="text-sm text-slate-600 mb-3">
                      You&apos;ll be redirected to Zoom&apos;s authorization page. Review the permissions and click &quot;Allow&quot; to grant access.
                    </p>
                    <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-lg">
                      <p className="text-sm text-yellow-800">
                        <strong>Important:</strong> Make sure you&apos;re signed in to the correct Zoom account
                      </p>
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="flex items-start gap-4">
                  <div className="flex items-center justify-center w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full font-semibold text-sm">
                    5
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-slate-900 mb-2">Complete Integration</h4>
                    <p className="text-sm text-slate-600 mb-3">
                      After authorization, you&apos;ll be redirected back to CertainOS. The integration will be automatically configured and ready to use.
                    </p>
                    <div className="bg-green-50 border border-green-200 p-3 rounded-lg">
                      <p className="text-sm text-green-800">
                        <strong>Success:</strong> You should see a green checkmark and &quot;Connected&quot; status
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Troubleshooting Integration Issues</CardTitle>
              <CardDescription>
                Common issues and solutions when setting up Zoom integration
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="p-4 border border-slate-200 rounded-lg">
                  <h4 className="font-medium text-slate-900 mb-2">Authorization Failed</h4>
                  <p className="text-sm text-slate-600 mb-2">
                    If the authorization fails, ensure you&apos;re using the correct Zoom account and have the necessary permissions.
                  </p>
                  <ul className="text-sm text-slate-600 space-y-1 ml-4">
                    <li>• Check that you&apos;re signed in to the right Zoom account</li>
                    <li>• Verify your Zoom account has meeting hosting permissions</li>
                    <li>• Try clearing your browser cache and cookies</li>
                  </ul>
                </div>

                <div className="p-4 border border-slate-200 rounded-lg">
                  <h4 className="font-medium text-slate-900 mb-2">Integration Not Syncing</h4>
                  <p className="text-sm text-slate-600 mb-2">
                    If meetings aren&apos;t appearing after integration, check the following:
                  </p>
                  <ul className="text-sm text-slate-600 space-y-1 ml-4">
                    <li>• Wait 5-10 minutes for initial sync to complete</li>
                    <li>• Check if your Zoom account has recent meetings</li>
                    <li>• Verify the integration status in CertainOS</li>
                  </ul>
                </div>

                <div className="p-4 border border-slate-200 rounded-lg">
                  <h4 className="font-medium text-slate-900 mb-2">Permission Denied</h4>
                  <p className="text-sm text-slate-600 mb-2">
                    If you see permission errors, contact your Zoom administrator:
                  </p>
                  <ul className="text-sm text-slate-600 space-y-1 ml-4">
                    <li>• Ensure third-party app integrations are enabled</li>
                    <li>• Check if OAuth apps are allowed in your organization</li>
                    <li>• Verify the app has been approved by your admin</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Using Integration Tab */}
        <TabsContent value="using" className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <RiSettingsLine className="w-5 h-5 text-blue-600" />
                Using Your Zoom Integration
              </CardTitle>
              <CardDescription>
                Learn how to make the most of your connected Zoom account
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-medium text-slate-900">Meeting Management</h4>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <RiCheckboxCircleLine className="w-5 h-5 text-green-600 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-slate-900">Automatic Sync</p>
                        <p className="text-sm text-slate-600">All your Zoom meetings are automatically synced to CertainOS</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <RiCheckboxCircleLine className="w-5 h-5 text-green-600 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-slate-900">Participant Tracking</p>
                        <p className="text-sm text-slate-600">See who attended each meeting and their engagement</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <RiCheckboxCircleLine className="w-5 h-5 text-green-600 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-slate-900">Recording Access</p>
                        <p className="text-sm text-slate-600">Access meeting recordings directly from CertainOS</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-medium text-slate-900">Analytics & Insights</h4>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <RiCheckboxCircleLine className="w-5 h-5 text-blue-600 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-slate-900">Meeting Analytics</p>
                        <p className="text-sm text-slate-600">Track meeting frequency, duration, and attendance patterns</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <RiCheckboxCircleLine className="w-5 h-5 text-blue-600 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-slate-900">Participant Insights</p>
                        <p className="text-sm text-slate-600">Understand participant behavior and engagement levels</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <RiCheckboxCircleLine className="w-5 h-5 text-blue-600 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-slate-900">Follow-up Automation</p>
                        <p className="text-sm text-slate-600">Automatically trigger follow-up actions based on meeting data</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Key Features Available</CardTitle>
              <CardDescription>
                Explore the powerful features unlocked by your Zoom integration
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-4 border border-slate-200 rounded-lg">
                  <div className="flex items-center gap-2 mb-3">
                    <RiVideoLine className="w-5 h-5 text-indigo-600" />
                    <h4 className="font-medium text-slate-900">Meeting Dashboard</h4>
                  </div>
                  <p className="text-sm text-slate-600 mb-3">
                    View all your meetings in one place with detailed information about participants, duration, and outcomes.
                  </p>
                  <Button size="sm" variant="outline" className="w-full">
                    View Meetings <RiArrowRightLine className="w-4 h-4 ml-1" />
                  </Button>
                </div>

                <div className="p-4 border border-slate-200 rounded-lg">
                  <div className="flex items-center gap-2 mb-3">
                    <RiUserLine className="w-5 h-5 text-green-600" />
                    <h4 className="font-medium text-slate-900">Participant Analysis</h4>
                  </div>
                  <p className="text-sm text-slate-600 mb-3">
                    Analyze participant engagement, attendance patterns, and identify key stakeholders across meetings.
                  </p>
                  <Button size="sm" variant="outline" className="w-full">
                    Analyze Participants <RiArrowRightLine className="w-4 h-4 ml-1" />
                  </Button>
                </div>

                <div className="p-4 border border-slate-200 rounded-lg">
                  <div className="flex items-center gap-2 mb-3">
                    <RiTimeLine className="w-5 h-5 text-purple-600" />
                    <h4 className="font-medium text-slate-900">Recording Management</h4>
                  </div>
                  <p className="text-sm text-slate-600 mb-3">
                    Access and manage meeting recordings, with AI-powered transcription and key moment extraction.
                  </p>
                  <Button size="sm" variant="outline" className="w-full">
                    Manage Recordings <RiArrowRightLine className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Removing Integration Tab */}
        <TabsContent value="removing" className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <RiDeleteBinLine className="w-5 h-5 text-red-600" />
                Removing Zoom Integration
              </CardTitle>
              <CardDescription>
                Learn how to safely disconnect your Zoom account from CertainOS
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
                <div className="flex items-start gap-3">
                  <RiInformationLine className="w-5 h-5 text-yellow-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-yellow-800 mb-1">Before You Disconnect</h4>
                    <p className="text-sm text-yellow-700">
                      Disconnecting will stop all data synchronization and you&apos;ll lose access to meeting insights. 
                      Make sure to export any important data before proceeding.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="flex items-center justify-center w-8 h-8 bg-red-100 text-red-600 rounded-full font-semibold text-sm">
                    1
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-slate-900 mb-2">Go to Integrations Page</h4>
                    <p className="text-sm text-slate-600 mb-3">
                      Navigate to the Integrations page in your CertainOS dashboard.
                    </p>
                    <div className="bg-slate-50 p-3 rounded-lg">
                      <p className="text-sm text-slate-700">
                        <strong>Path:</strong> Dashboard → Integrations
                      </p>
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="flex items-start gap-4">
                  <div className="flex items-center justify-center w-8 h-8 bg-red-100 text-red-600 rounded-full font-semibold text-sm">
                    2
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-slate-900 mb-2">Find Zoom Integration</h4>
                    <p className="text-sm text-slate-600 mb-3">
                      Locate the Zoom integration card. It should show as &quot;Connected&quot; with a green status indicator.
                    </p>
                    <div className="bg-slate-50 p-3 rounded-lg">
                      <p className="text-sm text-slate-700">
                        <strong>Look for:</strong> Zoom card with &quot;Connected&quot; status and disconnect option
                      </p>
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="flex items-start gap-4">
                  <div className="flex items-center justify-center w-8 h-8 bg-red-100 text-red-600 rounded-full font-semibold text-sm">
                    3
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-slate-900 mb-2">Click Disconnect</h4>
                    <p className="text-sm text-slate-600 mb-3">
                      Click the &quot;Disconnect&quot; button on the Zoom integration card. You&apos;ll be asked to confirm the action.
                    </p>
                    <div className="bg-red-50 border border-red-200 p-3 rounded-lg">
                      <p className="text-sm text-red-800">
                        <strong>Warning:</strong> This action cannot be undone. All synced data will be removed.
                      </p>
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="flex items-start gap-4">
                  <div className="flex items-center justify-center w-8 h-8 bg-red-100 text-red-600 rounded-full font-semibold text-sm">
                    4
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-slate-900 mb-2">Confirm Disconnection</h4>
                    <p className="text-sm text-slate-600 mb-3">
                      Review the confirmation dialog and click &quot;Yes, Disconnect&quot; to proceed with the removal.
                    </p>
                    <div className="bg-slate-50 p-3 rounded-lg">
                      <p className="text-sm text-slate-700">
                        <strong>Note:</strong> This will revoke all permissions and remove stored tokens
                      </p>
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="flex items-start gap-4">
                  <div className="flex items-center justify-center w-8 h-8 bg-red-100 text-red-600 rounded-full font-semibold text-sm">
                    5
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-slate-900 mb-2">Verification</h4>
                    <p className="text-sm text-slate-600 mb-3">
                      The integration will be immediately disconnected. The Zoom card will show as &quot;Not Connected&quot; and you can reconnect anytime.
                    </p>
                    <div className="bg-green-50 border border-green-200 p-3 rounded-lg">
                      <p className="text-sm text-green-800">
                        <strong>Success:</strong> Integration disconnected successfully. You can reconnect anytime.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>What Happens After Disconnection</CardTitle>
              <CardDescription>
                Understand the impact of removing your Zoom integration
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="p-4 border border-slate-200 rounded-lg">
                  <h4 className="font-medium text-slate-900 mb-2">Data Access</h4>
                  <ul className="text-sm text-slate-600 space-y-1 ml-4">
                    <li>• Previously synced meeting data remains accessible for historical reference</li>
                    <li>• No new meetings will be automatically synced</li>
                    <li>• Meeting recordings will no longer be accessible through CertainOS</li>
                  </ul>
                </div>

                <div className="p-4 border border-slate-200 rounded-lg">
                  <h4 className="font-medium text-slate-900 mb-2">Analytics Impact</h4>
                  <ul className="text-sm text-slate-600 space-y-1 ml-4">
                    <li>• Meeting analytics will stop updating in real-time</li>
                    <li>• Historical data remains available for reporting</li>
                    <li>• Participant insights will no longer be refreshed</li>
                  </ul>
                </div>

                <div className="p-4 border border-slate-200 rounded-lg">
                  <h4 className="font-medium text-slate-900 mb-2">Reconnection</h4>
                  <ul className="text-sm text-slate-600 space-y-1 ml-4">
                    <li>• You can reconnect your Zoom account anytime</li>
                    <li>• Reconnection will restore all functionality</li>
                    <li>• Previous data will be available after reconnection</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Call to Action */}
      <Card className="mt-12 bg-gradient-to-r from-indigo-50 to-blue-50 border-indigo-200">
        <CardContent className="p-8 text-center">
          <h3 className="text-2xl font-bold text-slate-900 mb-4">
            Ready to Get Started?
          </h3>
          <p className="text-lg text-slate-600 mb-6 max-w-2xl mx-auto">
            Connect your Zoom account today and unlock powerful meeting insights, 
            participant tracking, and automated workflows.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" asChild>
              <a href="/sign-in">
                Sign In to Connect Zoom
                <RiArrowRightLine className="w-5 h-5 ml-2" />
              </a>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <a href="/sign-up">
                Create Free Account
                <RiExternalLinkLine className="w-5 h-5 ml-2" />
              </a>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
