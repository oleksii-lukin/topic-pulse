import { v } from "convex/values";
import { query, mutation, internalMutation } from "./_generated/server";
import { internal } from "./_generated/api";

export const cleanup = internalMutation({
  args: {},
  handler: async (ctx) => {
    const startTime = Date.now();
    let cleaned = 0;
    let errorMsg: string | undefined;

    try {
      const now = Date.now();
      const twentyFourHoursAgo = now - 24 * 60 * 60 * 1000;

      const staleSessions = await ctx.db
        .query("sessions")
        .withIndex("by_status", (q) => q.eq("status", "active"))
        .filter((q) => q.lt(q.field("_creationTime"), twentyFourHoursAgo))
        .collect();

      for (const session of staleSessions) {
        await ctx.db.patch(session._id, { status: "cancelled" });
        cleaned++;
      }
    } catch (err: any) {
      errorMsg = err.message;
      console.error("[cleanup] Error:", errorMsg);
    }

    await ctx.runMutation(internal.cronLogger.logCronRun, {
      jobName: "cleanup-stale-sessions",
      startTime,
      endTime: Date.now(),
      duration: Date.now() - startTime,
      status: errorMsg ? "failed" : "success",
      details: errorMsg ? undefined : `Cancelled ${cleaned} stale sessions`,
      error: errorMsg,
    });
  },
});

export const listActive = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("sessions")
      .withIndex("by_status", (q) => q.eq("status", "active"))
      .collect();
  },
});

export const getByTopic = query({
  args: { 
    topicId: v.id("topics"), 
    limit: v.optional(v.number()) 
  },
  handler: async (ctx, { topicId, limit }) => {
    // Find sessions that used this topic as main topic or modifier
    const mainTopicSessions = await ctx.db
      .query("sessions")
      .filter((q) => q.eq(q.field("mainTopicId"), topicId))
      .order("desc")
      .take(limit ?? 5);

    const modifierSessions = await ctx.db
      .query("sessions")
      .filter((q) => 
        q.and(
          q.eq(q.field("modifierId"), topicId),
          q.neq(q.field("status"), "cancelled")
        )
      )
      .order("desc")
      .take(limit ?? 5);

    // Combine and deduplicate, then sort by creation time
    const allSessions = [...mainTopicSessions, ...modifierSessions];
    const uniqueSessions = allSessions.filter((session, index, self) => 
      index === self.findIndex((s) => s._id === session._id)
    );

    return uniqueSessions
      .sort((a, b) => b._creationTime - a._creationTime)
      .slice(0, limit ?? 5);
  },
});

export const listRecent = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("sessions")
      .withIndex("by_status", (q) => q.eq("status", "completed"))
      .order("desc")
      .take(args.limit ?? 10);
  },
});

export const recordSessionTopicUsage = internalMutation({
  args: {
    sessionId: v.id("sessions"),
    mainTopicId: v.id("topics"),
    modifierId: v.optional(v.id("topics")),
    participantCount: v.number(),
  },
  handler: async (ctx, args) => {
    const { sessionId, mainTopicId, modifierId, participantCount } = args;

    // Record main topic usage
    await ctx.db.insert("sessionTopicUsage", {
      sessionId,
      topicId: mainTopicId,
      role: "main",
      participantCount,
    });

    // Update topic session count
    const mainTopic = await ctx.db.get(mainTopicId);
    if (mainTopic) {
      await ctx.db.patch(mainTopicId, {
        sessionCount: mainTopic.sessionCount + 1,
      });
    }

    // Record modifier usage if present
    if (modifierId) {
      await ctx.db.insert("sessionTopicUsage", {
        sessionId,
        topicId: modifierId,
        role: "modifier",
        participantCount,
      });

      const modifierTopic = await ctx.db.get(modifierId);
      if (modifierTopic) {
        await ctx.db.patch(modifierId, {
          sessionCount: modifierTopic.sessionCount + 1,
        });
      }
    }
  },
});

export const getSessionTopicUsage = query({
  args: {
    topicId: v.id("topics"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { topicId, limit } = args;
    
    return await ctx.db
      .query("sessionTopicUsage")
      .withIndex("by_topic", (q) => q.eq("topicId", topicId))
      .order("desc")
      .take(limit ?? 50);
  },
});

export const getSessionStats = query({
  args: {
    topicId: v.id("topics"),
  },
  handler: async (ctx, args) => {
    const { topicId } = args;
    
    const usages = await ctx.db
      .query("sessionTopicUsage")
      .withIndex("by_topic", (q) => q.eq("topicId", topicId))
      .collect();

    const totalSessions = usages.length;
    const totalParticipants = usages.reduce((sum, usage) => sum + usage.participantCount, 0);
    const mainRoleSessions = usages.filter(u => u.role === "main").length;
    const modifierRoleSessions = usages.filter(u => u.role === "modifier").length;

    return {
      totalSessions,
      totalParticipants,
      averageParticipants: totalSessions > 0 ? totalParticipants / totalSessions : 0,
      mainRoleSessions,
      modifierRoleSessions,
    };
  },
});

export const getByEventId = query({
  args: {
    eventId: v.id("events"),
  },
  handler: async (ctx, args) => {
    const session = await ctx.db
      .query("sessions")
      .withIndex("by_eventId", (q) => q.eq("eventId", args.eventId))
      .unique();
    
    return session;
  },
});

export const leaveSession = mutation({
  args: { sessionId: v.id("sessions") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) throw new Error("User not found");

    const session = await ctx.db.get(args.sessionId);
    if (!session) throw new Error("Session not found");

    const remaining = session.participants.filter(
      (p) => p.userId !== user._id
    );

    if (remaining.length === 0) {
      await ctx.db.patch(args.sessionId, {
        status: "completed",
        endTime: Date.now(),
        participants: [],
      });

      const queueEntries = await ctx.db
        .query("queue")
        .withIndex("by_status", (q) => q.eq("status", "matched"))
        .filter((q) => q.eq(q.field("matchedSessionId"), args.sessionId))
        .collect();

      for (const entry of queueEntries) {
        await ctx.db.patch(entry._id, { status: "expired" });
      }
    } else {
      await ctx.db.patch(args.sessionId, {
        participants: remaining,
      });

      const queueEntries = await ctx.db
        .query("queue")
        .withIndex("by_status", (q) => q.eq("status", "matched"))
        .filter((q) =>
          q.and(
            q.eq(q.field("matchedSessionId"), args.sessionId),
            q.eq(q.field("userId"), user._id)
          )
        )
        .collect();

      for (const entry of queueEntries) {
        await ctx.db.patch(entry._id, { status: "expired" });
      }
    }
  },
});

export const getById = query({
  args: { id: v.id("sessions") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const createSession = internalMutation({
  args: {
    eventId: v.id("events"),
    mainTopicId: v.id("topics"),
    modifierId: v.optional(v.id("topics")),
    duration: v.number(),
    participantUserIds: v.array(v.id("users")),
  },
  handler: async (ctx, args) => {
    const { eventId, mainTopicId, modifierId, duration, participantUserIds } = args;

    const sessionId = await ctx.db.insert("sessions", {
      eventId,
      mainTopicId,
      modifierId,
      participants: participantUserIds.map((userId) => ({
        userId,
        speakingTime: 0,
      })),
      startTime: Date.now(),
      duration,
      status: "active",
    });

    return await ctx.db.get(sessionId);
  },
});
