import { relations } from "drizzle-orm";
import {
  user,
  session,
  account,
  team,
  teamMember,
  teamInvite,
  accountEntity,
  prospect,
  touchpointMapping,
  integrationCredential,
  meeting,
  meetingFeedback,
  call,
  emailConversation,
  emailMessage,
  emailInsight,
  performanceMetric,
  slackMessage,
  agentRun,
} from "./schema";

// User relations
export const userRelations = relations(user, ({ many }) => ({
  // Auth relations
  sessions: many(session),
  accounts: many(account),
  
  // Team relations
  managedTeams: many(team, { relationName: "manager" }),
  teamMemberships: many(teamMember),
  sentInvites: many(teamInvite, { relationName: "inviter" }),
  
  // Integration relations
  integrationCredentials: many(integrationCredential),
  
  // Activity relations (as BDR)
  meetings: many(meeting, { relationName: "bdr_meetings" }),
  meetingFeedback: many(meetingFeedback),
  calls: many(call, { relationName: "bdr_calls" }),
  emailConversations: many(emailConversation, { relationName: "bdr_conversations" }),
  emailInsights: many(emailInsight, { relationName: "bdr_insights" }),
  performanceMetrics: many(performanceMetric),
  
  // Slack relations
  sentSlackMessages: many(slackMessage, { relationName: "bdm_sender" }),
  receivedSlackMessages: many(slackMessage, { relationName: "bdr_recipient" }),
  
  // Dismissed insights
  dismissedInsights: many(emailInsight, { relationName: "insight_dismisser" }),
}));

// Session relations
export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, {
    fields: [session.userId],
    references: [user.id],
  }),
}));

// Account relations
export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, {
    fields: [account.userId],
    references: [user.id],
  }),
}));

// Team relations
export const teamRelations = relations(team, ({ many, one }) => ({
  manager: one(user, {
    fields: [team.managerId],
    references: [user.id],
    relationName: "manager",
  }),
  members: many(teamMember),
  invites: many(teamInvite),
  accounts: many(accountEntity),
  prospects: many(prospect),
  touchpointMappings: many(touchpointMapping),
  integrationCredentials: many(integrationCredential),
  meetings: many(meeting),
  calls: many(call),
  emailConversations: many(emailConversation),
  emailInsights: many(emailInsight),
  performanceMetrics: many(performanceMetric),
  slackMessages: many(slackMessage),
}));

// Team member relations
export const teamMemberRelations = relations(teamMember, ({ one }) => ({
  team: one(team, {
    fields: [teamMember.teamId],
    references: [team.id],
  }),
  user: one(user, {
    fields: [teamMember.userId],
    references: [user.id],
  }),
}));

// Team invite relations
export const teamInviteRelations = relations(teamInvite, ({ one }) => ({
  team: one(team, {
    fields: [teamInvite.teamId],
    references: [team.id],
  }),
  inviter: one(user, {
    fields: [teamInvite.invitedBy],
    references: [user.id],
    relationName: "inviter",
  }),
}));

// Integration credential relations
export const integrationCredentialRelations = relations(integrationCredential, ({ one }) => ({
  user: one(user, {
    fields: [integrationCredential.userId],
    references: [user.id],
  }),
  team: one(team, {
    fields: [integrationCredential.teamId],
    references: [team.id],
  }),
}));

// Meeting relations
export const meetingRelations = relations(meeting, ({ one, many }) => ({
  bdr: one(user, {
    fields: [meeting.bdrId],
    references: [user.id],
    relationName: "bdr_meetings",
  }),
  team: one(team, {
    fields: [meeting.teamId],
    references: [team.id],
  }),
  account: one(accountEntity, {
    fields: [meeting.accountId],
    references: [accountEntity.id],
  }),
  prospect: one(prospect, {
    fields: [meeting.prospectId],
    references: [prospect.id],
  }),
  feedback: many(meetingFeedback),
}));

// Meeting feedback relations
export const meetingFeedbackRelations = relations(meetingFeedback, ({ one }) => ({
  meeting: one(meeting, {
    fields: [meetingFeedback.meetingId],
    references: [meeting.id],
  }),
  bdr: one(user, {
    fields: [meetingFeedback.bdrId],
    references: [user.id],
  }),
}));

// Call relations
export const callRelations = relations(call, ({ one }) => ({
  bdr: one(user, {
    fields: [call.bdrId],
    references: [user.id],
    relationName: "bdr_calls",
  }),
  team: one(team, {
    fields: [call.teamId],
    references: [team.id],
  }),
  account: one(accountEntity, {
    fields: [call.accountId],
    references: [accountEntity.id],
  }),
  prospect: one(prospect, {
    fields: [call.prospectId],
    references: [prospect.id],
  }),
}));

// Email conversation relations
export const emailConversationRelations = relations(emailConversation, ({ one, many }) => ({
  bdr: one(user, {
    fields: [emailConversation.bdrId],
    references: [user.id],
    relationName: "bdr_conversations",
  }),
  team: one(team, {
    fields: [emailConversation.teamId],
    references: [team.id],
  }),
  account: one(accountEntity, {
    fields: [emailConversation.accountId],
    references: [accountEntity.id],
  }),
  prospect: one(prospect, {
    fields: [emailConversation.prospectId],
    references: [prospect.id],
  }),
  messages: many(emailMessage),
}));

// Email message relations
export const emailMessageRelations = relations(emailMessage, ({ one }) => ({
  conversation: one(emailConversation, {
    fields: [emailMessage.conversationId],
    references: [emailConversation.id],
  }),
}));

// Email insight relations
export const emailInsightRelations = relations(emailInsight, ({ one }) => ({
  bdr: one(user, {
    fields: [emailInsight.bdrId],
    references: [user.id],
    relationName: "bdr_insights",
  }),
  team: one(team, {
    fields: [emailInsight.teamId],
    references: [team.id],
  }),
  dismissedByUser: one(user, {
    fields: [emailInsight.dismissedBy],
    references: [user.id],
    relationName: "insight_dismisser",
  }),
}));

// Performance metric relations
export const performanceMetricRelations = relations(performanceMetric, ({ one }) => ({
  bdr: one(user, {
    fields: [performanceMetric.bdrId],
    references: [user.id],
  }),
  team: one(team, {
    fields: [performanceMetric.teamId],
    references: [team.id],
  }),
}));

// Slack message relations
export const slackMessageRelations = relations(slackMessage, ({ one }) => ({
  bdm: one(user, {
    fields: [slackMessage.sentByBdmId],
    references: [user.id],
    relationName: "bdm_sender",
  }),
  bdr: one(user, {
    fields: [slackMessage.sentToBdrId],
    references: [user.id],
    relationName: "bdr_recipient",
  }),
  team: one(team, {
    fields: [slackMessage.teamId],
    references: [team.id],
  }),
}));

// Account entity relations
export const accountEntityRelations = relations(accountEntity, ({ one, many }) => ({
  team: one(team, {
    fields: [accountEntity.teamId],
    references: [team.id],
  }),
  prospects: many(prospect),
  meetings: many(meeting),
  calls: many(call),
  emailConversations: many(emailConversation),
  touchpointMappings: many(touchpointMapping),
}));

// Prospect relations
export const prospectRelations = relations(prospect, ({ one, many }) => ({
  team: one(team, {
    fields: [prospect.teamId],
    references: [team.id],
  }),
  account: one(accountEntity, {
    fields: [prospect.accountId],
    references: [accountEntity.id],
  }),
  meetings: many(meeting),
  calls: many(call),
  emailConversations: many(emailConversation),
  touchpointMappings: many(touchpointMapping),
}));

// Touchpoint mapping relations
export const touchpointMappingRelations = relations(touchpointMapping, ({ one }) => ({
  team: one(team, {
    fields: [touchpointMapping.teamId],
    references: [team.id],
  }),
  account: one(accountEntity, {
    fields: [touchpointMapping.accountId],
    references: [accountEntity.id],
  }),
  prospect: one(prospect, {
    fields: [touchpointMapping.prospectId],
    references: [prospect.id],
  }),
  createdByUser: one(user, {
    fields: [touchpointMapping.createdBy],
    references: [user.id],
  }),
}));

// Agent run relations (no foreign key relations, but included for completeness)
export const agentRunRelations = relations(agentRun, ({ }) => ({}));

