import type { Node, Edge } from "@xyflow/react";
import type React from "react";
import { RiMailLine, RiFileTextLine, RiAlarmWarningLine, RiDatabaseLine } from "@remixicon/react";

export interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  category: string;
  estimatedTimeSaved: string;
  nodes: Node[];
  edges: Edge[];
  tags: string[];
}

export const workflowTemplates: WorkflowTemplate[] = [
  {
    id: "missed-meeting",
    name: "Missed Meeting Follow-up",
    description: "Auto-send a reschedule link after a no-show.",
    icon: RiMailLine,
    category: "Calendar & Scheduling",
    estimatedTimeSaved: "2.5 hours/month",
    tags: ["calendar", "email", "automation"],
    nodes: [
      {
        id: "trigger-1",
        type: "input",
        position: { x: 250, y: 50 },
        data: { 
          label: "🎯 Trigger: Meeting No-Show",
          description: "Detects when a scheduled meeting is missed"
        },
        style: {
          background: "#EEF2FF",
          border: "2px solid #818CF8",
          borderRadius: "12px",
          padding: "16px",
          width: 200,
        },
      },
      {
        id: "condition-1",
        type: "default",
        position: { x: 250, y: 180 },
        data: { 
          label: "⚡ Check: Within 1 Hour?",
          description: "Verifies if meeting ended < 1 hour ago"
        },
        style: {
          background: "#FEF3C7",
          border: "2px solid #FBBF24",
          borderRadius: "12px",
          padding: "16px",
          width: 200,
        },
      },
      {
        id: "action-1",
        type: "default",
        position: { x: 250, y: 310 },
        data: { 
          label: "📧 Send Reschedule Email",
          description: "Sends email with calendar link"
        },
        style: {
          background: "#D1FAE5",
          border: "2px solid #34D399",
          borderRadius: "12px",
          padding: "16px",
          width: 200,
        },
      },
      {
        id: "action-2",
        type: "output",
        position: { x: 250, y: 440 },
        data: { 
          label: "📝 Log to CRM",
          description: "Creates follow-up task in HubSpot"
        },
        style: {
          background: "#DBEAFE",
          border: "2px solid #3B82F6",
          borderRadius: "12px",
          padding: "16px",
          width: 200,
        },
      },
    ],
    edges: [
      { 
        id: "e1-2", 
        source: "trigger-1", 
        target: "condition-1",
        animated: true,
        style: { stroke: "#818CF8", strokeWidth: 2 }
      },
      { 
        id: "e2-3", 
        source: "condition-1", 
        target: "action-1",
        animated: true,
        label: "Yes",
        style: { stroke: "#FBBF24", strokeWidth: 2 }
      },
      { 
        id: "e3-4", 
        source: "action-1", 
        target: "action-2",
        animated: true,
        style: { stroke: "#34D399", strokeWidth: 2 }
      },
    ],
  },
  {
    id: "log-notes",
    name: "Log Meeting Notes",
    description: "Sync call summaries to your CRM automatically.",
    icon: RiFileTextLine,
    category: "CRM & Documentation",
    estimatedTimeSaved: "3 hours/month",
    tags: ["crm", "notes", "automation"],
    nodes: [
      {
        id: "trigger-1",
        type: "input",
        position: { x: 250, y: 50 },
        data: { 
          label: "🎯 Trigger: Meeting Ends",
          description: "Activated when calendar event completes"
        },
        style: {
          background: "#EEF2FF",
          border: "2px solid #818CF8",
          borderRadius: "12px",
          padding: "16px",
          width: 200,
        },
      },
      {
        id: "action-1",
        type: "default",
        position: { x: 250, y: 180 },
        data: { 
          label: "🤖 Generate AI Summary",
          description: "Creates meeting summary with Gemini"
        },
        style: {
          background: "#FCE7F3",
          border: "2px solid #EC4899",
          borderRadius: "12px",
          padding: "16px",
          width: 200,
        },
      },
      {
        id: "action-2",
        type: "default",
        position: { x: 100, y: 310 },
        data: { 
          label: "📝 Update HubSpot Deal",
          description: "Logs notes to associated deal"
        },
        style: {
          background: "#DBEAFE",
          border: "2px solid #3B82F6",
          borderRadius: "12px",
          padding: "16px",
          width: 180,
        },
      },
      {
        id: "action-3",
        type: "default",
        position: { x: 400, y: 310 },
        data: { 
          label: "📧 Email Summary",
          description: "Sends summary to participants"
        },
        style: {
          background: "#D1FAE5",
          border: "2px solid #34D399",
          borderRadius: "12px",
          padding: "16px",
          width: 180,
        },
      },
      {
        id: "output-1",
        type: "output",
        position: { x: 250, y: 440 },
        data: { 
          label: "✅ Complete",
          description: "All actions completed"
        },
        style: {
          background: "#F3F4F6",
          border: "2px solid #6B7280",
          borderRadius: "12px",
          padding: "16px",
          width: 200,
        },
      },
    ],
    edges: [
      { 
        id: "e1-2", 
        source: "trigger-1", 
        target: "action-1",
        animated: true,
        style: { stroke: "#818CF8", strokeWidth: 2 }
      },
      { 
        id: "e2-3", 
        source: "action-1", 
        target: "action-2",
        animated: true,
        style: { stroke: "#EC4899", strokeWidth: 2 }
      },
      { 
        id: "e2-4", 
        source: "action-1", 
        target: "action-3",
        animated: true,
        style: { stroke: "#EC4899", strokeWidth: 2 }
      },
      { 
        id: "e3-5", 
        source: "action-2", 
        target: "output-1",
        animated: true,
        style: { stroke: "#3B82F6", strokeWidth: 2 }
      },
      { 
        id: "e4-5", 
        source: "action-3", 
        target: "output-1",
        animated: true,
        style: { stroke: "#34D399", strokeWidth: 2 }
      },
    ],
  },
  {
    id: "stalled-deal",
    name: "Stalled Deal Alert",
    description: "Notify team when an opp is inactive for 14 days.",
    icon: RiAlarmWarningLine,
    category: "Sales & Pipeline",
    estimatedTimeSaved: "4 hours/month",
    tags: ["crm", "alerts", "sales"],
    nodes: [
      {
        id: "trigger-1",
        type: "input",
        position: { x: 250, y: 50 },
        data: { 
          label: "🎯 Trigger: Daily Check",
          description: "Runs every day at 9 AM"
        },
        style: {
          background: "#EEF2FF",
          border: "2px solid #818CF8",
          borderRadius: "12px",
          padding: "16px",
          width: 200,
        },
      },
      {
        id: "action-1",
        type: "default",
        position: { x: 250, y: 180 },
        data: { 
          label: "🔍 Query CRM",
          description: "Finds deals with no activity > 14 days"
        },
        style: {
          background: "#FEF3C7",
          border: "2px solid #FBBF24",
          borderRadius: "12px",
          padding: "16px",
          width: 200,
        },
      },
      {
        id: "condition-1",
        type: "default",
        position: { x: 250, y: 310 },
        data: { 
          label: "⚡ Check: Any Stalled?",
          description: "Checks if query returned results"
        },
        style: {
          background: "#FFEDD5",
          border: "2px solid #FB923C",
          borderRadius: "12px",
          padding: "16px",
          width: 200,
        },
      },
      {
        id: "action-2",
        type: "default",
        position: { x: 250, y: 440 },
        data: { 
          label: "🔔 Send Slack Alert",
          description: "Notifies sales team channel"
        },
        style: {
          background: "#FEE2E2",
          border: "2px solid #EF4444",
          borderRadius: "12px",
          padding: "16px",
          width: 200,
        },
      },
      {
        id: "action-3",
        type: "output",
        position: { x: 250, y: 570 },
        data: { 
          label: "📋 Create Task",
          description: "Assigns follow-up task to owner"
        },
        style: {
          background: "#DBEAFE",
          border: "2px solid #3B82F6",
          borderRadius: "12px",
          padding: "16px",
          width: 200,
        },
      },
    ],
    edges: [
      { 
        id: "e1-2", 
        source: "trigger-1", 
        target: "action-1",
        animated: true,
        style: { stroke: "#818CF8", strokeWidth: 2 }
      },
      { 
        id: "e2-3", 
        source: "action-1", 
        target: "condition-1",
        animated: true,
        style: { stroke: "#FBBF24", strokeWidth: 2 }
      },
      { 
        id: "e3-4", 
        source: "condition-1", 
        target: "action-2",
        animated: true,
        label: "Yes",
        style: { stroke: "#FB923C", strokeWidth: 2 }
      },
      { 
        id: "e4-5", 
        source: "action-2", 
        target: "action-3",
        animated: true,
        style: { stroke: "#EF4444", strokeWidth: 2 }
      },
    ],
  },
  {
    id: "crm-hygiene",
    name: "CRM Hygiene",
    description: "Find and flag missing fields in your CRM.",
    icon: RiDatabaseLine,
    category: "Data Quality",
    estimatedTimeSaved: "5 hours/month",
    tags: ["crm", "data", "quality"],
    nodes: [
      {
        id: "trigger-1",
        type: "input",
        position: { x: 250, y: 50 },
        data: { 
          label: "🎯 Trigger: Weekly Audit",
          description: "Runs every Monday at 8 AM"
        },
        style: {
          background: "#EEF2FF",
          border: "2px solid #818CF8",
          borderRadius: "12px",
          padding: "16px",
          width: 200,
        },
      },
      {
        id: "action-1",
        type: "default",
        position: { x: 250, y: 180 },
        data: { 
          label: "🔍 Scan CRM Records",
          description: "Checks all contacts for missing data"
        },
        style: {
          background: "#FEF3C7",
          border: "2px solid #FBBF24",
          borderRadius: "12px",
          padding: "16px",
          width: 200,
        },
      },
      {
        id: "action-2",
        type: "default",
        position: { x: 100, y: 310 },
        data: { 
          label: "🏷️ Tag Incomplete",
          description: "Adds 'Needs Update' tag"
        },
        style: {
          background: "#FFEDD5",
          border: "2px solid #FB923C",
          borderRadius: "12px",
          padding: "16px",
          width: 180,
        },
      },
      {
        id: "action-3",
        type: "default",
        position: { x: 400, y: 310 },
        data: { 
          label: "📊 Generate Report",
          description: "Creates hygiene scorecard"
        },
        style: {
          background: "#E0E7FF",
          border: "2px solid #6366F1",
          borderRadius: "12px",
          padding: "16px",
          width: 180,
        },
      },
      {
        id: "action-4",
        type: "output",
        position: { x: 250, y: 440 },
        data: { 
          label: "📧 Email Report",
          description: "Sends summary to sales ops"
        },
        style: {
          background: "#D1FAE5",
          border: "2px solid #34D399",
          borderRadius: "12px",
          padding: "16px",
          width: 200,
        },
      },
    ],
    edges: [
      { 
        id: "e1-2", 
        source: "trigger-1", 
        target: "action-1",
        animated: true,
        style: { stroke: "#818CF8", strokeWidth: 2 }
      },
      { 
        id: "e2-3", 
        source: "action-1", 
        target: "action-2",
        animated: true,
        style: { stroke: "#FBBF24", strokeWidth: 2 }
      },
      { 
        id: "e2-4", 
        source: "action-1", 
        target: "action-3",
        animated: true,
        style: { stroke: "#FBBF24", strokeWidth: 2 }
      },
      { 
        id: "e3-5", 
        source: "action-2", 
        target: "action-4",
        animated: true,
        style: { stroke: "#FB923C", strokeWidth: 2 }
      },
      { 
        id: "e4-5", 
        source: "action-3", 
        target: "action-4",
        animated: true,
        style: { stroke: "#6366F1", strokeWidth: 2 }
      },
    ],
  },
];

