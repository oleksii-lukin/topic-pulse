import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const getByKey = query({
  args: { key: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("generationCache")
      .withIndex("by_key", (q) => q.eq("key", args.key))
      .unique();
  },
});

export const insert = mutation({
  args: {
    key: v.string(),
    content: v.any(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("generationCache")
      .withIndex("by_key", (q) => q.eq("key", args.key))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, { content: args.content });
      return existing._id;
    }

    return await ctx.db.insert("generationCache", {
      ...args,
      usageCount: 1,
    });
  },
});
