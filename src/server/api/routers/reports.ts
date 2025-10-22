import { TRPCError } from "@trpc/server";
import { and, desc, eq, gte, lte } from "drizzle-orm";
import { z } from "zod";
import { report } from "~/server/db/schema";
import { createTRPCRouter, protectedProcedure } from "../trpc";
import { generateReportDownloadUrl } from "~/lib/gcs-utils";
import { logger } from "~/lib/logger";

/**
 * Reports tRPC Router
 * 
 * Manages generated reports (PDFs, Excel, etc.) stored in GCS.
 * Reports are user-scoped - users can only access their own reports.
 */
export const reportsRouter = createTRPCRouter({
  /**
   * Get reports for the current user with pagination and filtering
   */
  getReports: protectedProcedure
    .input(
      z.object({
        context: z.enum(["forecasts", "pipeline", "revenue", "home", "deals", "meetings", "calls", "emails"]),
        dateFrom: z.date().optional(),
        dateTo: z.date().optional(),
        limit: z.number().min(1).max(100).default(50),
        offset: z.number().min(0).default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      const { context, dateFrom, dateTo, limit, offset } = input;

      // Build where conditions
      const conditions = [
        eq(report.context, context),
        eq(report.userId, ctx.user.id),
      ];

      // Filter by date range
      if (dateFrom) {
        conditions.push(gte(report.createdAt, dateFrom));
      }
      if (dateTo) {
        conditions.push(lte(report.createdAt, dateTo));
      }

      // Query reports
      const reports = await ctx.db
        .select()
        .from(report)
        .where(and(...conditions))
        .orderBy(desc(report.createdAt))
        .limit(limit)
        .offset(offset);

      return reports;
    }),

  /**
   * Get a single report by ID
   */
  getReportById: protectedProcedure
    .input(z.object({ reportId: z.string() }))
    .query(async ({ ctx, input }) => {
      const reportData = await ctx.db
        .select()
        .from(report)
        .where(
          and(
            eq(report.id, input.reportId),
            eq(report.userId, ctx.user.id)
          )
        )
        .limit(1);

      if (reportData.length === 0) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Report not found",
        });
      }

      return reportData[0];
    }),

  /**
   * Archive a report (soft delete)
   */
  archiveReport: protectedProcedure
    .input(z.object({ reportId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      // Verify ownership before archiving
      const existingReport = await ctx.db
        .select()
        .from(report)
        .where(
          and(
            eq(report.id, input.reportId),
            eq(report.userId, ctx.user.id)
          )
        )
        .limit(1);

      if (existingReport.length === 0) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Report not found",
        });
      }

      // Update status to archived
      await ctx.db
        .update(report)
        .set({ status: "archived", updatedAt: new Date() })
        .where(
          and(
            eq(report.id, input.reportId),
            eq(report.userId, ctx.user.id)
          )
        );

      return { success: true };
    }),

  /**
   * Create a new report entry (when generation is initiated)
   */
  createReport: protectedProcedure
    .input(
      z.object({
        reportName: z.string(),
        context: z.enum(["forecasts", "pipeline", "revenue", "home", "deals", "meetings", "calls", "emails"]),
        fileType: z.enum(["excel", "sheets", "pdf", "docs", "csv"]),
        promptUsed: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { nanoid } = await import("nanoid");
      const reportId = nanoid();

      // Create report entry with status 'generating'
      await ctx.db.insert(report).values({
        id: reportId,
        userId: ctx.user.id,
        teamId: null, // TODO: Add team context if needed
        reportName: input.reportName,
        context: input.context,
        fileType: input.fileType,
        gcsPath: "", // Will be updated when file is uploaded
        status: "generating",
        promptUsed: input.promptUsed,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      return { reportId };
    }),

  /**
   * Generate a signed download URL for a report
   */
  getDownloadUrl: protectedProcedure
    .input(z.object({ reportId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      // Verify ownership and get report
      const [reportRecord] = await ctx.db
        .select()
        .from(report)
        .where(
          and(
            eq(report.id, input.reportId),
            eq(report.userId, ctx.user.id)
          )
        )
        .limit(1);

      if (!reportRecord) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Report not found",
        });
      }

      // Check if report is completed
      if (reportRecord.status !== "completed") {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Report is not ready for download",
        });
      }

      try {
        // Generate signed URL (valid for 15 minutes)
        const downloadUrl = await generateReportDownloadUrl(reportRecord.gcsPath, 15);
        return { downloadUrl };
      } catch (error) {
        logger.error("Failed to generate download URL", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to generate download URL",
        });
      }
    }),

  /**
   * Update report status and GCS path (called by backend after generation)
   */
  updateReportStatus: protectedProcedure
    .input(
      z.object({
        reportId: z.string(),
        status: z.enum(["generating", "completed", "failed", "archived"]),
        gcsPath: z.string().optional(),
        fileSize: z.number().optional(),
        errorMessage: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Verify ownership
      const existingReport = await ctx.db
        .select()
        .from(report)
        .where(
          and(
            eq(report.id, input.reportId),
            eq(report.userId, ctx.user.id)
          )
        )
        .limit(1);

      if (existingReport.length === 0) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Report not found",
        });
      }

      // Update report
      const updateData: Record<string, unknown> = {
        status: input.status,
        updatedAt: new Date(),
      };

      if (input.gcsPath) {
        updateData.gcsPath = input.gcsPath;
      }
      if (input.fileSize) {
        updateData.fileSize = input.fileSize;
      }
      if (input.errorMessage) {
        updateData.errorMessage = input.errorMessage;
      }

      await ctx.db
        .update(report)
        .set(updateData)
        .where(
          and(
            eq(report.id, input.reportId),
            eq(report.userId, ctx.user.id)
          )
        );

      return { success: true };
    }),
});

