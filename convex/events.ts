import { v } from "convex/values";
import { internalMutation, internalAction, query } from "./_generated/server";
import { internal } from "./_generated/api";

/**
 * Logic for managing global "Pulse" events and modifiers.
 */

export const generateNewCycle = internalAction({
  args: {},
  handler: async (ctx) => {
    // In a real app, this would call the AI generator.
    // For now, we'll use a mutation to pick from existing topics or insert mocks.
    await ctx.runMutation(internal.events.createEvent, {
      startTime: Date.now(),
      durationHours: 6,
    });
  },
});

export const createEvent = internalMutation({
  args: { startTime: v.number(), durationHours: v.number() },
  handler: async (ctx, args) => {
    // Pick a random topic from the 'topics' table
    const topics = await ctx.db.query("topics").collect();
    if (topics.length === 0) return;

    const mainTopic = topics[Math.floor(Math.random() * topics.length)];

    // Pick 3 random modifiers (topics as well for simplicity in this schema)
    const modifiers = topics
      .filter(t => t._id !== mainTopic._id)
      .sort(() => 0.5 - Math.random())
      .slice(0, 3);

    await ctx.db.insert("events", {
      mainTopicId: mainTopic._id,
      modifierIds: modifiers.map(m => m._id),
      start: args.startTime,
      end: args.startTime + (args.durationHours * 60 * 60 * 1000),
      status: "active",
    });
  },
});

export const revealModifier = internalMutation({
  args: {},
  handler: async (ctx) => {
    // Logic to update UI or broadcast a new revealed modifier
    // Could involve updating an 'activeModifierId' in a global config table
    console.log("Modifier revealed at", new Date().toISOString());
  },
});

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
