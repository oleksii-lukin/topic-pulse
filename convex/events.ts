import { v } from "convex/values";
import { internalMutation, internalAction, query, mutation } from "./_generated/server";
import { internal } from "./_generated/api";

/**
 * Logic for managing global "Pulse" events and modifiers.
 */

export const generateNewCycle = internalAction({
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
    mainTopicId: v.optional(v.id("topics")),
    modifierIds: v.optional(v.array(v.id("topics"))),
    status: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { id, ...fields } = args;
    const update: Record<string, unknown> = {};
    if (fields.mainTopicId !== undefined) update.mainTopicId = fields.mainTopicId;
    if (fields.modifierIds !== undefined) update.modifierIds = fields.modifierIds;
    if (fields.status !== undefined) update.status = fields.status;
    await ctx.db.patch(id, update);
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
