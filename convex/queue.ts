import { v } from "convex/values";
import { query, mutation, internalMutation } from "./_generated/server";
import { internal } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";

export const joinQueue = mutation({
  args: {
    eventId: v.id("events"),
    isBot: v.optional(v.boolean()),
    botUserId: v.optional(v.id("users")),
  },
  handler: async (ctx, args) => {
    let user;

    if (args.isBot) {
      if (!args.botUserId) throw new Error("botUserId required when isBot is true");
      user = await ctx.db.get(args.botUserId);
      if (!user) throw new Error("Bot user not found");
      if (!user.isBot) throw new Error("User is not a bot");
      if (user.deletedAt) throw new Error("Bot user has been deleted");
    } else {
      const identity = await ctx.auth.getUserIdentity();
      if (!identity) throw new Error("Not authenticated");

      user = await ctx.db
        .query("users")
        .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
        .unique();

      if (!user) throw new Error("User not found");
    }

    const existing = await ctx.db
      .query("queue")
      .withIndex("by_event", (q) => q.eq("eventId", args.eventId))
      .filter((q) =>
        q.and(
          q.eq(q.field("userId"), user._id),
          q.eq(q.field("status"), "waiting")
        )
      )
      .first();

    if (existing) throw new Error("Already in queue for this event");

    const queueId = await ctx.db.insert("queue", {
      userId: user._id,
      cefrLevel: user.cefrLevel ?? "B1",
      eloRating: user.eloRating,
      interests: user.interests.map((id) => id),
      joinTime: Date.now(),
      eventId: args.eventId,
      status: "waiting",
    });

    return queueId;
  },
});

export const leaveQueue = mutation({
  args: {
    eventId: v.id("events"),
    isBot: v.optional(v.boolean()),
    botUserId: v.optional(v.id("users")),
  },
  handler: async (ctx, args) => {
    let user;

    if (args.isBot) {
      if (!args.botUserId) throw new Error("botUserId required when isBot is true");
      user = await ctx.db.get(args.botUserId);
      if (!user) throw new Error("Bot user not found");
      if (!user.isBot) throw new Error("User is not a bot");
      if (user.deletedAt) throw new Error("Bot user has been deleted");
    } else {
      const identity = await ctx.auth.getUserIdentity();
      if (!identity) throw new Error("Not authenticated");

      user = await ctx.db
        .query("users")
        .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
        .unique();

      if (!user) throw new Error("User not found");
    }

    const entry = await ctx.db
      .query("queue")
      .withIndex("by_event", (q) => q.eq("eventId", args.eventId))
      .filter((q) =>
        q.and(
          q.eq(q.field("userId"), user._id),
          q.eq(q.field("status"), "waiting")
        )
      )
      .first();

    if (entry) {
      await ctx.db.delete(entry._id);
    }
  },
});

export const getMyQueueEntry = query({
  args: { eventId: v.id("events") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) return null;

    return await ctx.db
      .query("queue")
      .withIndex("by_event", (q) => q.eq("eventId", args.eventId))
      .filter((q) => q.eq(q.field("userId"), user._id))
      .first();
  },
});

export const matchUsers = internalMutation({
  args: {},
  handler: async (ctx) => {
    const startTime = Date.now();
    let matchCount = 0;
    let errorMsg: string | undefined;

    try {
      const waiting = await ctx.db
        .query("queue")
        .withIndex("by_status", (q) => q.eq("status", "waiting"))
        .collect();

      const byEvent = new Map<string, typeof waiting>();
      for (const entry of waiting) {
        const eventId = entry.eventId;
        const existing = byEvent.get(eventId) || [];
        existing.push(entry);
        byEvent.set(eventId, existing);
      }

      for (const [eventId, entries] of byEvent) {
        const event = await ctx.db.get(eventId as Id<"events">) as Doc<"events"> | null;
        if (!event || event.topicIds.length === 0) continue;

        const mainTopicId = event.topicIds[0];
        if (!mainTopicId) continue;
        const modifierId = event.topicIds.length > 1 && event.topicIds[1] !== null
          ? event.topicIds[1]
          : undefined;

        const userIds = [...new Set(entries.map((e) => e.userId))];
        const users = await Promise.all(
          userIds.map((uid) => ctx.db.get(uid))
        );
        const userMap = new Map(
          users.filter(Boolean).map((u) => [u!._id, u!])
        );

        entries.sort((a, b) => a.joinTime - b.joinTime);

        const matched = new Set<string>();

        for (const entry of entries) {
          if (matched.has(entry.userId)) continue;

          const partner = entries.find((other) => {
            if (matched.has(other.userId)) return false;
            if (other.userId === entry.userId) return false;

            const userA = userMap.get(entry.userId);
            const userB = userMap.get(other.userId);
            if (!userA || !userB) return false;

            if (userA.blacklist.includes(other.userId)) return false;
            if (userB.blacklist.includes(entry.userId)) return false;

            return true;
          });

          if (!partner) continue;

          const session = await ctx.runMutation(
            internal.sessions.createSession,
            {
              eventId: eventId as Id<"events">,
              mainTopicId,
              modifierId,
              duration: 15,
              participantUserIds: [entry.userId, partner.userId],
            }
          );

          await ctx.db.patch(entry._id, {
            status: "matched",
            matchedSessionId: session!._id,
          });
          await ctx.db.patch(partner._id, {
            status: "matched",
            matchedSessionId: session!._id,
          });

          const entryUser = userMap.get(entry.userId);
          const partnerUser = userMap.get(partner.userId);
          if (entryUser?.isBot || partnerUser?.isBot) {
            if (entryUser?.isBot) {
              try {
                await ctx.runMutation(internal.simulationLogger.logAction, {
                  runId: entryUser.botEnrolledInRunId!,
                  botId: entry.userId,
                  actionType: "queue_matched",
                  details: `${entryUser.name || "Bot"} matched in queue`,
                  metadata: { eventId: eventId as Id<"events">, sessionId: session!._id, cefrLevel: entry.cefrLevel },
                });
              } catch (logErr: any) {
                console.error("[matchUsers] Failed to log queue_matched for entry:", entry.userId, logErr.message);
              }
            }
            if (partnerUser?.isBot) {
              try {
                await ctx.runMutation(internal.simulationLogger.logAction, {
                  runId: partnerUser.botEnrolledInRunId!,
                  botId: partner.userId,
                  actionType: "queue_matched",
                  details: `${partnerUser.name || "Bot"} matched in queue`,
                  metadata: { eventId: eventId as Id<"events">, sessionId: session!._id, cefrLevel: partner.cefrLevel },
                });
              } catch (logErr: any) {
                console.error("[matchUsers] Failed to log queue_matched for partner:", partner.userId, logErr.message);
              }
            }
            try {
              await ctx.runMutation(internal.simulationLogger.logAction, {
                runId: (entryUser?.botEnrolledInRunId ?? partnerUser?.botEnrolledInRunId)!,
                actionType: "session_created",
                details: `Session ${session!._id} created (bot match)`,
                metadata: { sessionId: session!._id, eventId: eventId as Id<"events"> },
              });
            } catch (logErr: any) {
              console.error("[matchUsers] Failed to log session_created:", logErr.message);
            }
          }

          matched.add(entry.userId);
          matched.add(partner.userId);
          matchCount++;
        }
      }
    } catch (err: any) {
      errorMsg = err.message;
      console.error("[matchUsers] Error:", errorMsg);
    }

    await ctx.runMutation(internal.cronLogger.logCronRun, {
      jobName: "match-users",
      startTime,
      endTime: Date.now(),
      duration: Date.now() - startTime,
      status: errorMsg ? "failed" : "success",
      details: errorMsg ? undefined : `Matched ${matchCount} pairs`,
      error: errorMsg,
    });
  },
});
