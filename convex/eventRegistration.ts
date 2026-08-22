import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { requireAdmin } from "./utils";
import type { Doc } from "./_generated/dataModel";

export const register = mutation({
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

    const event = await ctx.db.get(args.eventId);
    if (!event) throw new Error("Event not found");

    const existing = await ctx.db
      .query("eventRegistrations")
      .withIndex("by_event_user", (q) =>
        q.eq("eventId", args.eventId).eq("userId", user._id)
      )
      .first();

    if (existing && existing.status === "registered") return existing._id;

    if (event.capacity) {
      const activeCount = await ctx.db
        .query("eventRegistrations")
        .withIndex("by_event_status", (q) =>
          q.eq("eventId", args.eventId).eq("status", "registered")
        )
        .collect();

      if (activeCount.length >= event.capacity) {
        throw new Error("Event is full");
      }
    }

    if (existing && existing.status === "cancelled") {
      await ctx.db.patch(existing._id, { status: "registered", registeredAt: Date.now() });
      return existing._id;
    }

    return await ctx.db.insert("eventRegistrations", {
      eventId: args.eventId,
      userId: user._id,
      registeredAt: Date.now(),
      status: "registered",
    });
  },
});

export const withdraw = mutation({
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
      .query("eventRegistrations")
      .withIndex("by_event_user", (q) =>
        q.eq("eventId", args.eventId).eq("userId", user._id)
      )
      .first();

    if (existing && existing.status === "registered") {
      await ctx.db.patch(existing._id, { status: "cancelled" });
    }
  },
});

export const getMyRegistration = query({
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
      .query("eventRegistrations")
      .withIndex("by_event_user", (q) =>
        q.eq("eventId", args.eventId).eq("userId", user._id)
      )
      .first();
  },
});

export const countByEvent = query({
  args: { eventId: v.id("events") },
  handler: async (ctx, args) => {
    const entries = await ctx.db
      .query("eventRegistrations")
      .withIndex("by_event_status", (q) =>
        q.eq("eventId", args.eventId).eq("status", "registered")
      )
      .collect();

    return entries.length;
  },
});

export const listByUser = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) return [];

    const registrations = await ctx.db
      .query("eventRegistrations")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .filter((q) => q.eq(q.field("status"), "registered"))
      .collect();

    const events = await Promise.all(
      registrations.map((r) => ctx.db.get(r.eventId))
    );

    return registrations.map((r, i) => ({
      ...r,
      event: events[i],
    }));
  },
});

export const listByEvent = query({
  args: { eventId: v.id("events") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const registrations = await ctx.db
      .query("eventRegistrations")
      .withIndex("by_event", (q) => q.eq("eventId", args.eventId))
      .collect();

    const users = await Promise.all(
      registrations.map((r) => ctx.db.get(r.userId))
    );

    return registrations.map((r, i) => ({
      ...r,
      user: users[i],
    }));
  },
});
