import { v } from "convex/values";
import { query, internalMutation } from "./_generated/server";

export const logCronRun = internalMutation({
  args: {
    jobName: v.string(),
    startTime: v.number(),
    endTime: v.number(),
    duration: v.number(),
    status: v.union(v.literal("success"), v.literal("failed")),
    details: v.optional(v.string()),
    error: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("cronLogs", args);
  },
});

export const getCronStatus = query({
  args: {},
  handler: async (ctx) => {
    const logs = await ctx.db
      .query("cronLogs")
      .withIndex("by_startTime")
      .order("desc")
      .collect();

    const latestByJob = new Map<string, typeof logs[number]>();
    for (const log of logs) {
      if (!latestByJob.has(log.jobName)) {
        latestByJob.set(log.jobName, log);
      }
    }

    return Array.from(latestByJob.entries()).map(([jobName, entry]) => ({
      jobName,
      lastRun: entry.endTime,
      lastDuration: entry.duration,
      lastStatus: entry.status,
      lastDetails: entry.details ?? null,
      lastError: entry.error ?? null,
    }));
  },
});
