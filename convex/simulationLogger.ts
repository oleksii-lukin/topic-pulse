import { v } from "convex/values";
import { query, internalMutation } from "./_generated/server";
import { requireAdmin } from "./utils";

export const logAction = internalMutation({
  args: {
    runId: v.id("simulationRuns"),
    botId: v.optional(v.id("users")),
    actionType: v.union(
      v.literal("enroll"),
      v.literal("unenroll"),
      v.literal("queue_join"),
      v.literal("queue_leave"),
      v.literal("queue_matched"),
      v.literal("event_registration"),
      v.literal("session_created"),
      v.literal("session_completed"),
      v.literal("bot_online"),
      v.literal("bot_offline"),
      v.literal("tick"),
      v.literal("rule_executed"),
      v.literal("run_start"),
      v.literal("run_stop"),
      v.literal("run_reset"),
      v.literal("error"),
    ),
    details: v.optional(v.string()),
    metadata: v.optional(
      v.object({
        eventId: v.optional(v.id("events")),
        sessionId: v.optional(v.id("sessions")),
        queueEntryId: v.optional(v.id("queue")),
        ruleId: v.optional(v.id("botBehaviorRules")),
        ruleType: v.optional(
          v.union(
            v.literal("rrule"),
            v.literal("periodic"),
            v.literal("always_available")
          )
        ),
        error: v.optional(v.string()),
        duration: v.optional(v.number()),
        botsProcessed: v.optional(v.number()),
        cefrLevel: v.optional(v.string()),
      })
    ),
  },
  handler: async (ctx, args) => {
    const { botId, metadata, ...rest } = args;
    await ctx.db.insert("simulationActionLogs", {
      ...rest,
      botId: botId ?? undefined,
      metadata: metadata ?? undefined,
      timestamp: Date.now(),
    });
  },
});

export const getRunActions = query({
  args: {
    runId: v.id("simulationRuns"),
    limit: v.optional(v.number()),
    actionType: v.optional(
      v.union(
        v.literal("enroll"),
        v.literal("unenroll"),
        v.literal("queue_join"),
        v.literal("queue_leave"),
        v.literal("queue_matched"),
        v.literal("event_registration"),
        v.literal("session_created"),
        v.literal("session_completed"),
        v.literal("bot_online"),
        v.literal("bot_offline"),
        v.literal("tick"),
        v.literal("rule_executed"),
        v.literal("run_start"),
        v.literal("run_stop"),
        v.literal("run_reset"),
        v.literal("error"),
      )
    ),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const { runId, limit, actionType } = args;
    let query = ctx.db
      .query("simulationActionLogs")
      .withIndex("by_runId_timestamp", (q) => q.eq("runId", runId));

    if (actionType) {
      query = query.filter((q) => q.eq(q.field("actionType"), actionType));
    }

    return await query.order("desc").take(limit ?? 200);
  },
});

export const getRunStats = query({
  args: { runId: v.id("simulationRuns") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const actions = await ctx.db
      .query("simulationActionLogs")
      .withIndex("by_runId", (q) => q.eq("runId", args.runId))
      .collect();

    const counts: Record<string, number> = {};
    for (const a of actions) {
      counts[a.actionType] = (counts[a.actionType] || 0) + 1;
    }

    const botActions = new Set<string>();
    const matchedBots = new Set<string>();
    for (const a of actions) {
      if (a.actionType === "enroll" && a.botId) botActions.add(a.botId);
      if (a.actionType === "queue_matched" && a.botId) matchedBots.add(a.botId);
    }

    return {
      totalActions: actions.length,
      actionBreakdown: counts,
      uniqueBotsEnrolled: botActions.size,
      uniqueBotsMatched: matchedBots.size,
    };
  },
});


