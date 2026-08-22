import { v } from "convex/values";
import { internalAction, internalMutation, internalQuery } from "./_generated/server";
import type { MutationCtx } from "./_generated/server";
import { internal, api } from "./_generated/api";
import type { Id, Doc } from "./_generated/dataModel";
import { RRule } from "rrule";

// ── 7.1 Enroll / Unenroll ──────────────────────────────────────────────────

export const enrollBot = internalMutation({
  args: { botId: v.id("users"), runId: v.id("simulationRuns") },
  handler: async (ctx, args) => {
    const bot = await ctx.db.get(args.botId);
    if (!bot) throw new Error("Bot not found");
    if (!bot.isBot) throw new Error("User is not a bot");

    if (bot.botEnrolledInRunId) {
      const existingRun = await ctx.db.get(bot.botEnrolledInRunId);
      if (existingRun && existingRun.status === "active") {
        throw new Error("Bot is already enrolled in an active run");
      }
    }

    await ctx.db.patch(args.botId, { botEnrolledInRunId: args.runId });

    await ctx.runMutation(internal.simulationLogger.logAction, {
      runId: args.runId,
      botId: args.botId,
      actionType: "enroll",
      details: `${bot.name || "Bot"} enrolled`,
    });

    const run = await ctx.db.get(args.runId);
    if (run) {
      await ctx.db.patch(args.runId, {
        stats: {
          ...run.stats,
          enrolledCount: run.stats.enrolledCount + 1,
        },
      });
    }
  },
});

export const unenrollBot = internalMutation({
  args: { botId: v.id("users") },
  handler: async (ctx, args) => {
    const bot = await ctx.db.get(args.botId);
    if (!bot) throw new Error("Bot not found");
    if (!bot.isBot) throw new Error("User is not a bot");

    const runId = bot.botEnrolledInRunId;
    await ctx.db.patch(args.botId, {
      botEnrolledInRunId: undefined,
      botPresenceState: "offline",
    });

    const queueEntry = await ctx.db
      .query("queue")
      .withIndex("by_status", (q) => q.eq("status", "waiting"))
      .filter((q) => q.eq(q.field("userId"), args.botId))
      .first();

    if (queueEntry) {
      await ctx.db.patch(queueEntry._id, { status: "expired" });
    }

    const activeSessions = await ctx.db
      .query("sessions")
      .withIndex("by_status", (q) => q.eq("status", "active"))
      .collect();

    for (const session of activeSessions) {
      const hasBot = session.participants.some((p) => p.userId === args.botId);
      if (hasBot) {
        const filtered = session.participants.filter(
          (p) => p.userId !== args.botId
        );
        await ctx.db.patch(session._id, { participants: filtered });
        break;
      }
    }

    if (runId) {
      await ctx.runMutation(internal.simulationLogger.logAction, {
        runId,
        botId: args.botId,
        actionType: "unenroll",
        details: `${bot.name || "Bot"} unenrolled`,
      });

      const run = await ctx.db.get(runId);
      if (run) {
        await ctx.db.patch(runId, {
          stats: {
            ...run.stats,
            enrolledCount: Math.max(0, run.stats.enrolledCount - 1),
          },
        });
      }
    }
  },
});

// ── 7.2 Bulk Enroll ────────────────────────────────────────────────────────

export const bulkEnroll = internalMutation({
  args: {
    runId: v.id("simulationRuns"),
    count: v.number(),
    strategy: v.union(v.literal("random"), v.literal("metric_based")),
  },
  handler: async (ctx, args) => {
    const allBots = await ctx.db
      .query("users")
      .withIndex("by_bot", (q) => q.eq("isBot", true))
      .collect();

    const inactiveBots = allBots.filter((b) => !b.botEnrolledInRunId);

    if (inactiveBots.length === 0) {
      console.warn("[BotOrchestrator] No inactive bots available for enrollment");
      return [];
    }

    const available = Math.min(args.count, inactiveBots.length);
    if (available < args.count) {
      console.warn(
        `[BotOrchestrator] Requested ${args.count} bots but only ${available} available`
      );
    }

    let selected: typeof inactiveBots;

    if (args.strategy === "random") {
      const shuffled = [...inactiveBots];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      selected = shuffled.slice(0, available);
    } else {
      const queueEntries = await ctx.db
        .query("queue")
        .withIndex("by_status", (q) => q.eq("status", "waiting"))
        .collect();

      const cefrCounts = new Map<string, number>();
      for (const entry of queueEntries) {
        cefrCounts.set(entry.cefrLevel, (cefrCounts.get(entry.cefrLevel) || 0) + 1);
      }

      selected = [...inactiveBots]
        .sort((a, b) => {
          const aLevel = a.cefrLevel ?? "B1";
          const bLevel = b.cefrLevel ?? "B1";
          return (cefrCounts.get(aLevel) || 0) - (cefrCounts.get(bLevel) || 0);
        })
        .slice(0, available);
    }

    const enrolledIds: Id<"users">[] = [];
    for (const bot of selected) {
      await ctx.runMutation(internal.botOrchestrator.enrollBot, {
        botId: bot._id,
        runId: args.runId,
      });
      enrolledIds.push(bot._id);
    }

    return enrolledIds;
  },
});

// ── 7.3 Clear queue by run ─────────────────────────────────────────────────

export const clearQueueByRunId = internalMutation({
  args: { runId: v.id("simulationRuns") },
  handler: async (ctx, args) => {
    const entries = await ctx.db
      .query("queue")
      .withIndex("by_status", (q) => q.eq("status", "waiting"))
      .filter((q) => q.eq(q.field("simulationRunId"), args.runId))
      .collect();

    for (const entry of entries) {
      await ctx.db.delete(entry._id);
    }
  },
});

// ── 7.4 Remove bot participants from sessions ──────────────────────────────

export const removeBotParticipantsFromSessions = internalMutation({
  args: { runId: v.id("simulationRuns") },
  handler: async (ctx, args) => {
    const botsInRun = await ctx.db
      .query("users")
      .withIndex("by_bot", (q) => q.eq("isBot", true))
      .filter((q) => q.eq(q.field("botEnrolledInRunId"), args.runId))
      .collect();

    const botIdSet = new Set(botsInRun.map((b) => b._id));

    const activeSessions = await ctx.db
      .query("sessions")
      .withIndex("by_status", (q) => q.eq("status", "active"))
      .collect();

    for (const session of activeSessions) {
      const filtered = session.participants.filter(
        (p) => !botIdSet.has(p.userId)
      );
      if (filtered.length < session.participants.length) {
        await ctx.db.patch(session._id, { participants: filtered });
      }
    }
  },
});

// ── 7.5 Execute Rule ──────────────────────────────────────────────────────

export const executeRule = internalMutation({
  args: { botId: v.id("users") },
  handler: async (ctx, args) => {
    const bot = await ctx.db.get(args.botId);
    if (!bot || !bot.isBot || !bot.botEnrolledInRunId) return;
    await executeRuleHandler(ctx, bot);
  },
});

async function executeRuleHandler(ctx: MutationCtx, bot: Doc<"users">) {
  if (!bot.botBehaviorRuleId) return;

  const rule = await ctx.db.get(bot.botBehaviorRuleId);
  if (!rule) return;

  const params = rule.parameters;
  const now = Date.now();

  // ── Queue Join Pass ──

  if (params.type === "rrule" && params.rrule) {
    const shouldJoin = await shouldJoinForRRule(params, now);
    if (!shouldJoin) return;
    if (bot.botPresenceState === "queued" || bot.botPresenceState === "in_session") return;

    const events = await findCandidateEvents(ctx, bot, params);
    if (events.length === 0) return;
    const event = selectEvent(events, params);

    await ctx.runMutation(internal.bots.goOnline, { botId: bot._id });
    await ctx.runMutation(internal.simulationLogger.logAction, {
      runId: bot.botEnrolledInRunId!,
      botId: bot._id,
      actionType: "bot_online",
      details: `${bot.name || "Bot"} went online`,
      metadata: { ruleType: "rrule" },
    });

    await ctx.runMutation(api.queue.joinQueue, {
      eventId: event._id,
      isBot: true,
      botUserId: bot._id,
    });

    await ctx.runMutation(internal.simulationLogger.logAction, {
      runId: bot.botEnrolledInRunId!,
      botId: bot._id,
      actionType: "queue_join",
      details: `${bot.name || "Bot"} joined queue for event ${event._id}`,
      metadata: { eventId: event._id, ruleType: "rrule", cefrLevel: bot.cefrLevel },
    });

    emitAnalytics("bot_joining_queue", {
      botId: bot._id,
      eventId: event._id,
      cefrLevel: bot.cefrLevel,
      runId: bot.botEnrolledInRunId,
    });
  }

  if (params.type === "periodic") {
    if (bot.botPresenceState === "offline") {
      const offlineMs = (params.offlineMinutes || 30) * 60 * 1000;
      if (now - bot.lastActive < offlineMs) return;

      await ctx.runMutation(internal.bots.goOnline, { botId: bot._id });
      await ctx.runMutation(internal.simulationLogger.logAction, {
        runId: bot.botEnrolledInRunId!,
        botId: bot._id,
        actionType: "bot_online",
        details: `${bot.name || "Bot"} went online (periodic)`,
        metadata: { ruleType: "periodic" },
      });

      const events = await findCandidateEvents(ctx, bot, params);
      if (events.length === 0) return;
      const event = selectEvent(events, params);

      await ctx.runMutation(api.queue.joinQueue, {
        eventId: event._id,
        isBot: true,
        botUserId: bot._id,
      });
      await ctx.runMutation(internal.simulationLogger.logAction, {
        runId: bot.botEnrolledInRunId!,
        botId: bot._id,
        actionType: "queue_join",
        details: `${bot.name || "Bot"} joined queue for event ${event._id} (periodic)`,
        metadata: { eventId: event._id, ruleType: "periodic", cefrLevel: bot.cefrLevel },
      });
      return;
    }

    if (bot.botPresenceState === "queued" || bot.botPresenceState === "in_session") return;

    const sessionsBeforeBreak = params.sessionsBeforeBreak || 2;
    const allSessions = await ctx.db.query("sessions").collect();
    const recentSessionCount = allSessions.filter(
      (s: Doc<"sessions">) =>
        s.participants.some((p) => p.userId === bot._id) &&
        s.startTime >= bot.lastActive
    ).length;

    if (recentSessionCount >= sessionsBeforeBreak) {
      await ctx.runMutation(internal.bots.goOffline, { botId: bot._id });
      await ctx.runMutation(internal.simulationLogger.logAction, {
        runId: bot.botEnrolledInRunId!,
        botId: bot._id,
        actionType: "bot_offline",
        details: `${bot.name || "Bot"} went offline after ${recentSessionCount} sessions (periodic)`,
        metadata: { ruleType: "periodic", duration: recentSessionCount },
      });
      emitAnalytics("bot_going_offline", {
        botId: bot._id,
        sessionsCompleted: recentSessionCount,
        runId: bot.botEnrolledInRunId,
      });
      return;
    }

    const events = await findCandidateEvents(ctx, bot, params);
    if (events.length === 0) return;
    const event = selectEvent(events, params);

    await ctx.runMutation(api.queue.joinQueue, {
      eventId: event._id,
      isBot: true,
      botUserId: bot._id,
    });
    await ctx.runMutation(internal.simulationLogger.logAction, {
      runId: bot.botEnrolledInRunId!,
      botId: bot._id,
      actionType: "queue_join",
      details: `${bot.name || "Bot"} joined queue for event ${event._id} (periodic)`,
      metadata: { eventId: event._id, ruleType: "periodic", cefrLevel: bot.cefrLevel },
    });
  }

  // ── Registration Pass ──

  if (params.registrationBehavior?.enabled) {
    const lastScan = bot.lastRegistrationScanAt || 0;
    if (now - lastScan < 24 * 60 * 60 * 1000) return;

    const reg = params.registrationBehavior;
    const lookAheadMs = reg.lookAheadDays * 24 * 60 * 60 * 1000;
    const upcomingEvents = await ctx.db
      .query("events")
      .withIndex("by_start", (q) => q.lte("start", now + lookAheadMs))
      .collect();

    const futureEvents = upcomingEvents.filter(
      (e: Doc<"events">) => e.start > now && e.status !== "cancelled"
    );

    const matchMode = params.interestMatchMode || "strict";
    const botInterests = bot.interests || [];
    const regProbability = reg.registrationProbability ?? 1.0;

    for (const event of futureEvents) {
      if (matchMode === "strict" && !botInterests.includes(event.interestId)) continue;
      if (matchMode === "loose" && !botInterests.includes(event.interestId)) {
        const offProb = params.offInterestProbability ?? 0.1;
        if (Math.random() >= offProb) continue;
      }

      if (Math.random() >= regProbability) continue;

      const existing = await ctx.db
        .query("eventRegistrations")
        .withIndex("by_event_user", (q) =>
          q.eq("eventId", event._id).eq("userId", bot._id)
        )
        .first();

      if (existing && existing.status === "registered") continue;

      try {
        await ctx.runMutation(api.eventRegistration.register, {
          eventId: event._id,
          isBot: true,
          botUserId: bot._id,
        });
        await ctx.runMutation(internal.simulationLogger.logAction, {
          runId: bot.botEnrolledInRunId!,
          botId: bot._id,
          actionType: "event_registration",
          details: `${bot.name || "Bot"} registered for event ${event._id}`,
          metadata: { eventId: event._id, ruleType: params.type },
        });
      } catch {
        // Event might be full or other transient error — skip
      }
    }

    await ctx.runMutation(internal.botOrchestrator.updateLastRegistrationScan, {
      botId: bot._id,
    });
  }
}

function selectEvent(events: Doc<"events">[], params: any): Doc<"events"> {
  if (params.type === "rrule" && params.maxSessionsPerOccurrence) {
    return events[0];
  }
  return events[0];
}

// This is added to bots.ts via internal
// We'll define it inline here as it's only used by the orchestrator

async function shouldJoinForRRule(
  params: any,
  now: number
): Promise<boolean> {
  try {
    const ruleObj = RRule.fromString(params.rrule);
    const nowDate = new Date(now);
    const before = new Date(now - 3600000);
    const after = new Date(now + 3600000);

    const occurrences = ruleObj.between(before, after);
    if (occurrences.length === 0) return false;

    if (params.joinProbability !== undefined && params.joinProbability < 1) {
      if (Math.random() > params.joinProbability) return false;
    }

    return true;
  } catch {
    return false;
  }
}

async function findCandidateEvents(
  ctx: MutationCtx,
  bot: Doc<"users">,
  params: any
): Promise<Doc<"events">[]> {
  const now = Date.now();

  const startedEvents = await ctx.db
    .query("events")
    .withIndex("by_start", (q) => q.lte("start", now))
    .collect();

  const liveEvents = startedEvents.filter(
    (e: Doc<"events">) => e.end >= now && e.status !== "cancelled"
  );

  if (liveEvents.length === 0) return [];

  const matchMode = params.interestMatchMode || "strict";
  const botInterests = bot.interests || [];

  if (matchMode === "any") return liveEvents;

  const matching = liveEvents.filter((e: Doc<"events">) =>
    botInterests.includes(e.interestId)
  );

  if (matchMode === "strict") return matching;

  const offProb = params.offInterestProbability ?? 0.1;
  const offInterest = liveEvents.filter(
    (e: Doc<"events">) => !botInterests.includes(e.interestId)
  );
  const selectedOff = offInterest.filter(() => Math.random() < offProb);

  return [...matching, ...selectedOff];
}

// ── 7.6 Analytics ──────────────────────────────────────────────────────────

function emitAnalytics(event: string, properties: Record<string, unknown>) {
  console.log(`[BotOrchestrator] ${event}:`, JSON.stringify(properties));
}

// ── Update lastRegistrationScan (companion to bots.ts) ──────────────────────

export const updateLastRegistrationScan = internalMutation({
  args: { botId: v.id("users") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.botId, { lastRegistrationScanAt: Date.now() });
  },
});

// ── Orchestrator Tick (called by cron every 5 min) ─────────────────────────

export const getEnrolledBots = internalQuery({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("users")
      .withIndex("by_bot", (q) => q.eq("isBot", true))
      .collect()
      .then((bots) => bots.filter((b) => b.botEnrolledInRunId !== undefined));
  },
});

export const botOrchestratorTick = internalAction({
  args: {},
  handler: async (ctx) => {
    const startTime = Date.now();
    let enrolledCount = 0;
    let errorMsg: string | undefined;

    try {
      const enrolledBots = await ctx.runQuery(internal.botOrchestrator.getEnrolledBots);
      enrolledCount = enrolledBots.length;

      for (const bot of enrolledBots) {
        await ctx.runMutation(internal.botOrchestrator.executeRule, { botId: bot._id });
      }

      const runIds = [...new Set(enrolledBots.map((b) => b.botEnrolledInRunId).filter(Boolean))];
      for (const runId of runIds) {
        const botsForRun = enrolledBots.filter((b) => b.botEnrolledInRunId === runId);
        try {
          await ctx.runMutation(internal.simulationLogger.logAction, {
            runId: runId as Id<"simulationRuns">,
            actionType: "tick",
            details: `Processed ${botsForRun.length} bots in ${Date.now() - startTime}ms`,
            metadata: {
              botsProcessed: botsForRun.length,
              duration: Date.now() - startTime,
            },
          });
        } catch (logErr: any) {
          console.error("[botOrchestratorTick] Failed to log tick for run", runId, logErr.message);
        }
      }

      emitAnalytics("orchestrator_tick_completed", {
        botsProcessed: enrolledBots.length,
        timestamp: Date.now(),
      });
    } catch (err: any) {
      errorMsg = err.message;
      console.error("[botOrchestratorTick] Error:", errorMsg);
    }

    await ctx.runMutation(internal.cronLogger.logCronRun, {
      jobName: "bot-orchestrator",
      startTime,
      endTime: Date.now(),
      duration: Date.now() - startTime,
      status: errorMsg ? "failed" : "success",
      details: `Processed ${enrolledCount} enrolled bots`,
      error: errorMsg,
    });
  },
});
