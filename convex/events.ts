import { v } from "convex/values";
import { mutation, query, internalMutation } from "./_generated/server";
import { internal } from "./_generated/api";
import { requireModerator, requireEventOwner, requireAdmin } from "./utils";
import { Id } from "./_generated/dataModel";

/**
 * Logic for managing global "Pulse" events and modifiers.
 */

export const generateNewCycle = internalMutation({
  args: { interestId: v.id("interests"), role: v.union(v.literal("main"), v.literal("modifier")) },
  handler: async (ctx, args) => {
    await ctx.runMutation(internal.events.createEventInternal, {
      interestId: args.interestId,
      role: args.role,
      startTime: Date.now(),
    });
  },
});

export const createEventInternal = internalMutation({
  args: {
    interestId: v.id("interests"),
    role: v.union(v.literal("main"), v.literal("modifier")),
    startTime: v.number()
  },
  handler: async (ctx, args) => {
    const { interestId, role, startTime } = args;

    // Find topics for this interest
    const topics = await ctx.db
      .query("topics")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .collect();

    const interestTopics = topics.filter(t => t.interestIds.includes(interestId));
    if (interestTopics.length === 0) return;

    // Pick 1-3 topics for this event slot
    const selectedTopics = interestTopics
      .sort(() => 0.5 - Math.random())
      .slice(0, Math.min(3, interestTopics.length));

    const durationHours = role === "main" ? 6 : 2;
    const endTime = startTime + (durationHours * 60 * 60 * 1000);

    // Reveal time for modifiers is usually at the start or mid-way? 
    // Spec says 15m secret reveals. For a 2h modifier, maybe it's revealed 15m in?
    // Let's keep it simple for now: revealed = true for main, false for modifier (planned)

    await ctx.db.insert("events", {
      interestId,
      topicIds: selectedTopics.map(t => t._id),
      role,
      start: startTime,
      end: endTime,
      status: "upcoming",
      revealTime: role === "modifier" ? startTime + (15 * 60 * 1000) : startTime,
      revealed: role === "main",
    });
  },
});

// ── Public queries ─────────────────────────────────────────────────────────────

export const listActive = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("events")
      .withIndex("by_status", (q) => q.eq("status", "active"))
      .order("desc")
      .collect();
  },
});

export const getById = query({
  args: { id: v.id("events") },
  handler: async (ctx, args) => {
    const event = await ctx.db.get(args.id);
    if (!event) return null;

    const interest = await ctx.db.get(event.interestId);

    // Resolve topics
    const resolvedTopics = await Promise.all(
      event.topicIds
        .filter((id): id is Id<"topics"> => id !== null)
        .map(async (topicId) => {
          const topic = await ctx.db.get(topicId);
          if (!topic) return null;

          // Resolve vocabulary from the new table
          const vocabulary = await Promise.all(
            (topic.vocabulary || []).map(async (vItem) => {
              const vocab = await ctx.db.get(vItem.vocabId);
              if (!vocab) return null;
              return {
                ...vocab,
                isPrimary: vItem.isPrimary
              };
            })
          );

          return {
            ...topic,
            vocabulary: vocabulary.filter(Boolean),
          };
        })
    );

    return {
      ...event,
      resolvedInterest: interest,
      resolvedTopics: resolvedTopics.filter((t): t is NonNullable<typeof t> => t !== null),
    };
  },
});


/**
 * List upcoming events within a given number of days.
 * Includes events that started earlier but are still running.
 * Returns events with resolved interests and topics.
 */
export const listUpcoming = query({
  args: { days: v.optional(v.number()), includeRegistrationCount: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    const horizon = (args.days ?? 14) * 24 * 60 * 60 * 1000;
    const now = Date.now();
    const cutoff = now + horizon;

    const futureEvents = await ctx.db
      .query("events")
      .withIndex("by_start", (q) => q.gte("start", now).lte("start", cutoff))
      .order("asc")
      .collect();

    const lookbackWindow = 6 * 60 * 60 * 1000;
    const pastCutoff = now - lookbackWindow;

    const ongoingEvents = await ctx.db
      .query("events")
      .withIndex("by_start", (q) => q.gte("start", pastCutoff).lt("start", now))
      .order("asc")
      .collect();

    const activeOngoingEvents = ongoingEvents.filter(event => event.end > now);

    const allEvents = [...activeOngoingEvents, ...futureEvents].sort((a, b) => a.start - b.start);

    const allInterestIds = [...new Set(allEvents.map(e => e.interestId))];
    const allTopicIds = [...new Set(allEvents.flatMap(e => e.topicIds.filter((id): id is Id<"topics"> => id !== null)))];

    const interests = await Promise.all(
      allInterestIds.map(id => ctx.db.get(id))
    );

    const topics = await Promise.all(
      allTopicIds.map(id => ctx.db.get(id))
    );

    const interestMap = new Map(interests.filter(Boolean).map(i => [i!._id, i!]));
    const topicMap = new Map(topics.filter(Boolean).map(t => [t!._id, t!]));

    const registrationCounts = new Map<string, number>();
    if (args.includeRegistrationCount) {
      for (const event of allEvents) {
        const entries = await ctx.db
          .query("eventRegistrations")
          .withIndex("by_event_status", (q) =>
            q.eq("eventId", event._id).eq("status", "registered")
          )
          .collect();
        registrationCounts.set(event._id, entries.length);
      }
    }

    return allEvents.map(event => ({
      ...event,
      resolvedInterest: interestMap.get(event.interestId),
      resolvedTopics: event.topicIds
        .filter((id): id is Id<"topics"> => id !== null)
        .map(topicId => topicMap.get(topicId))
        .filter(Boolean),
      registrationCount: args.includeRegistrationCount ? (registrationCounts.get(event._id) ?? 0) : undefined,
    }));
  },
});

export const listRange = query({
  args: { from: v.number(), to: v.number() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("events")
      .withIndex("by_start", (q) => q.gte("start", args.from).lte("start", args.to))
      .order("asc")
      .collect();
  },
});

// ── Owner-based queries ────────────────────────────────────────────────────────

export const listMyEvents = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) return [];

    return await ctx.db
      .query("events")
      .withIndex("by_owner", (q) => q.eq("ownerId", user._id))
      .collect();
  },
});

export const listModeratorEvents = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    // Get all events and filter for those with owners
    const allEvents = await ctx.db
      .query("events")
      .collect();

    return allEvents.filter(event => event.ownerId !== undefined);
  },
});

// ── Admin mutations ────────────────────────────────────────────────────────────

export const createEvent = mutation({
  args: {
    interestId: v.id("interests"),
    topicIds: v.array(v.union(v.id("topics"), v.null())),
    role: v.union(v.literal("main"), v.literal("modifier")),
    start: v.number(),
    end: v.number(),
    revealTime: v.optional(v.number()),
    capacity: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const user = await requireModerator(ctx);

    const ownerId = user.role === "moderator" ? user._id : undefined;

    return await ctx.db.insert("events", {
      ...args,
      status: "upcoming",
      revealed: args.role === "main",
      ownerId,
    });
  },
});

export const createEventWithTopic = mutation({
  args: {
    start: v.number(),
    end: v.number(),
    topicId: v.id("topics"),
    slotIndex: v.number(),
    role: v.union(v.literal("main"), v.literal("modifier")),
  },
  handler: async (ctx, args) => {
    const user = await requireModerator(ctx);
    const topic = await ctx.db.get(args.topicId);
    if (!topic || topic.interestIds.length === 0) throw new Error("Topic not found or has no interests");

    const topicIdsCount = args.role === "main" ? 12 : 4;
    const topicIds: (Id<"topics"> | null)[] = Array(topicIdsCount).fill(null);
    topicIds[args.slotIndex] = args.topicId;

    return await ctx.db.insert("events", {
      start: args.start,
      end: args.end,
      interestId: topic.interestIds[0],
      topicIds,
      role: args.role,
      status: "upcoming",
      ownerId: user.role === "moderator" ? user._id : undefined,
    });
  },
});

export const updateEvent = mutation({
  args: {
    id: v.id("events"),
    interestId: v.optional(v.id("interests")),
    topicIds: v.optional(v.array(v.union(v.id("topics"), v.null()))),
    role: v.optional(v.union(v.literal("main"), v.literal("modifier"))),
    status: v.optional(v.string()),
    start: v.optional(v.number()),
    end: v.optional(v.number()),
    revealed: v.optional(v.boolean()),
    capacity: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { id, ...fields } = args;
    await requireEventOwner(ctx, id);

    const event = await ctx.db.get(id);
    if (!event) throw new Error("Event not found");

    const isBecomingActive = event.status !== "active" && fields.status === "active";

    await ctx.db.patch(id, fields);

    if (isBecomingActive) {
      await ctx.scheduler.runAfter(0, internal.events.recordActivation, {
        eventId: id,
      });
    }

    return id;
  },
});

export const recordActivation = internalMutation({
  args: {
    eventId: v.id("events"),
  },
  handler: async (ctx, args) => {
    const { eventId } = args;
    const event = await ctx.db.get(eventId);
    if (!event) return;

    const now = Date.now();
    const role = event.role;

    // 1. Record Interest Activation
    const interestPatch = role === "main"
      ? { lastActivatedAsMainAt: now, isActive: true }
      : { lastActivatedAsModifierAt: now, isActive: true };

    await ctx.db.patch(event.interestId, interestPatch);

    await ctx.db.insert("interestActivationHistory", {
      interestId: event.interestId,
      timestamp: now,
      role,
      eventId,
    });

    // 2. Record Topic Activations
    for (const topicId of event.topicIds) {
      if (!topicId) continue;
      const topicPatch = role === "main"
        ? { lastActivatedAsMainAt: now, isActive: true }
        : { lastActivatedAsModifierAt: now, isActive: true };

      await ctx.db.patch(topicId, topicPatch);

      await ctx.db.insert("topicActivationHistory", {
        topicId,
        timestamp: now,
        role,
        eventId,
      });
    }
  },
});

export const deleteEvent = mutation({
  args: { id: v.id("events") },
  handler: async (ctx, args) => {
    await requireEventOwner(ctx, args.id);
    await ctx.db.delete(args.id);
  },
});

export const handleEventMaintenance = internalMutation({
  args: {},
  handler: async (ctx) => {
    const startTime = Date.now();
    let activated = 0;
    let completed = 0;
    let revealed = 0;
    let errorMsg: string | undefined;

    try {
      const now = Date.now();

      const upcoming = await ctx.db
        .query("events")
        .withIndex("by_status", (q) => q.eq("status", "upcoming"))
        .collect();

      for (const event of upcoming) {
        if (event.start <= now) {
          await ctx.db.patch(event._id, { status: "active" });
          await ctx.scheduler.runAfter(0, internal.events.recordActivation, {
            eventId: event._id,
          });
          activated++;
        }
      }

      const active = await ctx.db
        .query("events")
        .withIndex("by_status", (q) => q.eq("status", "active"))
        .collect();

      for (const event of active) {
        if (event.end <= now) {
          await ctx.db.patch(event._id, { status: "completed" });
          completed++;
        } else if (
          event.role === "modifier" &&
          !event.revealed &&
          event.revealTime &&
          event.revealTime <= now
        ) {
          await ctx.db.patch(event._id, { revealed: true });
          revealed++;
        }
      }
    } catch (err: any) {
      errorMsg = err.message;
      console.error("[handleEventMaintenance] Error:", errorMsg);
    }

    await ctx.runMutation(internal.cronLogger.logCronRun, {
      jobName: "event-maintenance",
      startTime,
      endTime: Date.now(),
      duration: Date.now() - startTime,
      status: errorMsg ? "failed" : "success",
      details: errorMsg ? undefined : `Activated ${activated}, completed ${completed}, revealed ${revealed}`,
      error: errorMsg,
    });
  },
});
