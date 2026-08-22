import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { requireAdmin } from "./utils";

export const startRun = mutation({
  args: {
    config: v.object({
      targetBotCount: v.number(),
      selectionStrategy: v.union(v.literal("random"), v.literal("metric_based")),
      targetEventId: v.optional(v.id("events")),
    }),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const runId = await ctx.db.insert("simulationRuns", {
      status: "active",
      startTime: Date.now(),
      endTime: undefined,
      config: args.config,
      stats: {
        enrolledCount: 0,
        assignedCount: 0,
        leftoverCount: 0,
      },
    });

    await ctx.runMutation(internal.simulationLogger.logAction, {
      runId,
      actionType: "run_start",
      details: `Run started: ${args.config.targetBotCount} bots, ${args.config.selectionStrategy}${args.config.targetEventId ? `, event ${args.config.targetEventId}` : ""}`,
    });

    return runId;
  },
});

export const stopRun = mutation({
  args: { runId: v.id("simulationRuns") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const run = await ctx.db.get(args.runId);
    if (!run) throw new Error("Simulation run not found");
    if (run.status !== "active") throw new Error("Run is not active");

    await ctx.runMutation(internal.botOrchestrator.clearQueueByRunId, {
      runId: args.runId,
    });

    await ctx.db.patch(args.runId, {
      status: "cancelled",
      endTime: Date.now(),
    });

    await ctx.runMutation(internal.simulationLogger.logAction, {
      runId: args.runId,
      actionType: "run_stop",
      details: "Run stopped/cancelled",
    });
  },
});

export const resetRun = mutation({
  args: { runId: v.id("simulationRuns") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const run = await ctx.db.get(args.runId);
    if (!run) throw new Error("Simulation run not found");

    const waitingEntries = await ctx.db
      .query("queue")
      .withIndex("by_status", (q) => q.eq("status", "waiting"))
      .filter((q) => q.eq(q.field("simulationRunId"), args.runId))
      .collect();

    for (const entry of waitingEntries) {
      await ctx.db.patch(entry._id, { status: "expired" });
    }

    await ctx.runMutation(internal.botOrchestrator.removeBotParticipantsFromSessions, {
      runId: args.runId,
    });

    await ctx.db.patch(args.runId, {
      status: "reset",
      endTime: Date.now(),
    });

    await ctx.runMutation(internal.simulationLogger.logAction, {
      runId: args.runId,
      actionType: "run_reset",
      details: "Run reset",
    });
  },
});

export const getRun = query({
  args: { runId: v.id("simulationRuns") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    return await ctx.db.get(args.runId);
  },
});

export const listRuns = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const runs = await ctx.db.query("simulationRuns").collect();
    return runs.sort((a, b) => b.startTime - a.startTime);
  },
});

export const startRunAndEnroll = mutation({
  args: {
    config: v.object({
      targetBotCount: v.number(),
      selectionStrategy: v.union(v.literal("random"), v.literal("metric_based")),
      targetEventId: v.optional(v.id("events")),
    }),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const runId = await ctx.db.insert("simulationRuns", {
      status: "active",
      startTime: Date.now(),
      endTime: undefined,
      config: args.config,
      stats: { enrolledCount: 0, assignedCount: 0, leftoverCount: 0 },
    });

    await ctx.runMutation(internal.simulationLogger.logAction, {
      runId,
      actionType: "run_start",
      details: `Run started: ${args.config.targetBotCount} bots, ${args.config.selectionStrategy}${args.config.targetEventId ? `, event ${args.config.targetEventId}` : ""}`,
    });

    await ctx.runMutation(internal.botOrchestrator.bulkEnroll, {
      runId,
      count: args.config.targetBotCount,
      strategy: args.config.selectionStrategy,
    });

    return runId;
  },
});

export const enrollSingleBot = mutation({
  args: { botId: v.id("users"), runId: v.id("simulationRuns") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await ctx.runMutation(internal.botOrchestrator.enrollBot, args);
  },
});

export const unenrollSingleBot = mutation({
  args: { botId: v.id("users") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await ctx.runMutation(internal.botOrchestrator.unenrollBot, args);
  },
});
