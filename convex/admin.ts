import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

/**
 * Admin-only Convex functions.
 * These are called from the admin panel UI. Route-level access control is
 * enforced in the Next.js layout; these functions do a secondary Convex-side
 * check so the data is never exposed even via direct API calls.
 */

async function requireAdmin(ctx: { auth: { getUserIdentity: () => Promise<{ subject: string } | null> }; db: any }) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new Error("Not authenticated");

  const user = await ctx.db
    .query("users")
    .withIndex("by_clerk_id", (q: any) => q.eq("clerkId", identity.subject))
    .unique();

  if (!user || user.role !== "admin") {
    throw new Error("Forbidden: admin access required");
  }

  return user;
}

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
      .withIndex("by_key", (q: any) => q.eq("key", args.key))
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
    const totalUsage = entries.reduce((sum: number, e: any) => sum + (e.usageCount ?? 0), 0);

    // Top 5 most-used entries
    const topEntries = [...entries]
      .sort((a: any, b: any) => (b.usageCount ?? 0) - (a.usageCount ?? 0))
      .slice(0, 5)
      .map((e: any) => ({ key: e.key, usageCount: e.usageCount ?? 0 }));

    return { totalEntries, totalUsage, topEntries };
  },
});

// ── User role management (admin can promote users) ───────────────────────────

export const setUserRole = mutation({
  args: { userId: v.id("users"), role: v.union(v.literal("admin"), v.literal("user")) },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await ctx.db.patch(args.userId, { role: args.role });
  },
});
