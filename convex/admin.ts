import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

import { requireAdmin } from "./utils";

// ── Settings ─────────────────────────────────────────────────────────────────

export const getAdminSettings = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.db.query("adminSettings").collect();
  },
});

export const setAdminSetting = mutation({
  args: { key: v.string(), value: v.any() },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const existing = await ctx.db
      .query("adminSettings")
      .withIndex("by_key", (q) => q.eq("key", args.key))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, { value: args.value });
    } else {
      await ctx.db.insert("adminSettings", { key: args.key, value: args.value });
    }
  },
});

// ── Cache stats ───────────────────────────────────────────────────────────────

export const getCacheStats = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    const entries = await ctx.db.query("generationCache").collect();

    const totalEntries = entries.length;
    const totalUsage = entries.reduce((sum: number, e) => sum + (e.usageCount ?? 0), 0);

    // Top 5 most-used entries
    const topEntries = [...entries]
      .sort((a, b) => (b.usageCount ?? 0) - (a.usageCount ?? 0))
      .slice(0, 5)
      .map((e) => ({ key: e.key, usageCount: e.usageCount ?? 0 }));

    return { totalEntries, totalUsage, topEntries };
  },
});

// ── User role management (admin can promote users) ───────────────────────────

export const setUserRole = mutation({
  args: { userId: v.id("users"), role: v.union(v.literal("admin"), v.literal("moderator"), v.literal("user")) },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await ctx.db.patch(args.userId, { role: args.role });
  },
});
