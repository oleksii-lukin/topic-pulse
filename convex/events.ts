import { v } from "convex/values";
import { mutation, query, internalMutation } from "./_generated/server";
import { internal } from "./_generated/api";

/**
 * Logic for managing global "Pulse" events and modifiers.
 */

export const generateNewCycle = internalMutation({
  args: {},
  handler: async (ctx) => {
    await ctx.runMutation(internal.events.createEventInternal, {
      startTime: Date.now(),
      durationHours: 6,
    });
  },
});

export const createEventInternal = internalMutation({
  args: { startTime: v.number(), durationHours: v.number() },
  handler: async (ctx, args) => {
    const topics = await ctx.db.query("topics").collect();
    if (topics.length === 0) return;

    const mainTopic = topics[Math.floor(Math.random() * topics.length)];
    const modifiers = topics
      .filter(t => t._id !== mainTopic._id)
      .sort(() => 0.5 - Math.random())
      .slice(0, 3);

    await ctx.db.insert("events", {
      mainTopicId: mainTopic._id,
      modifierIds: modifiers.map(m => m._id),
      start: args.startTime,
      end: args.startTime + (args.durationHours * 60 * 60 * 1000),
      status: "upcoming",
    });
  },
});

export const revealModifier = internalMutation({
  args: {},
  handler: async (ctx) => {
    console.log("Modifier revealed at", new Date().toISOString());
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
      .first();
  },
});

/**
 * List upcoming events within a given number of days.
 * Default 14 days (for regular users); pass 30 for admin views.
 */
export const listUpcoming = query({
  args: { days: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const horizon = (args.days ?? 14) * 24 * 60 * 60 * 1000;
    const now = Date.now();
    const cutoff = now + horizon;

    return await ctx.db
      .query("events")
      .withIndex("by_start", (q) => q.gte("start", now).lte("start", cutoff))
      .order("asc")
      .collect();
  },
});

// ── Admin mutations ────────────────────────────────────────────────────────────

/**
 * Create a new Pulse event (admin only — client-facing wrapper).
 */
export const createEvent = mutation({
  args: {
    start: v.number(),
    durationHours: v.number(),
    mainTopicId: v.id("topics"),
    modifierIds: v.array(v.id("topics")),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("events", {
      mainTopicId: args.mainTopicId,
      modifierIds: args.modifierIds,
      start: args.start,
      end: args.start + args.durationHours * 60 * 60 * 1000,
      status: "upcoming",
    });
  },
});

/**
 * Update an existing event's topic or modifier assignments.
 */
export const updateEvent = mutation({
  args: {
    id: v.id("events"),
    mainTopicId: v.id("topics"),
    modifierIds: v.array(v.id("topics")),
    status: v.string(),
  },
  handler: async (ctx, args) => {
    const { id, mainTopicId, modifierIds, status } = args;
    
    const event = await ctx.db.get(id);
    if (!event) {
      throw new Error("Event not found");
    }

    // Check if event is becoming active
    const isBecomingActive = event.status !== "active" && status === "active";
    
    await ctx.db.patch(id, {
      mainTopicId,
      modifierIds,
      status,
    });

    // Record topic activation if event is becoming active
    if (isBecomingActive) {
      await ctx.scheduler.runAfter(0, internal.events.recordTopicActivation, {
        eventId: id,
        mainTopicId,
        modifierIds,
      });
    }

    return id;
  },
});

export const recordTopicActivation = internalMutation({
  args: {
    eventId: v.id("events"),
    mainTopicId: v.id("topics"),
    modifierIds: v.array(v.id("topics")),
  },
  handler: async (ctx, args) => {
    const { eventId, mainTopicId, modifierIds } = args;
    const now = Date.now();

    // Record main topic activation
    await ctx.db.patch(mainTopicId, {
      lastActivatedAsMainAt: now,
    });

    await ctx.db.insert("topicActivationHistory", {
      topicId: mainTopicId,
      timestamp: now,
      role: "main",
      eventId,
    });

    // Record modifier activations
    for (const modifierId of modifierIds) {
      await ctx.db.patch(modifierId, {
        lastActivatedAsModifierAt: now,
      });

      await ctx.db.insert("topicActivationHistory", {
        topicId: modifierId,
        timestamp: now,
        role: "modifier",
        eventId,
      });
    }
  },
});

/**
 * Hard-delete an event (admin convenience during content planning).
 */
export const deleteEvent = mutation({
  args: { id: v.id("events") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});
