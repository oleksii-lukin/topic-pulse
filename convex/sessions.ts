import { v } from "convex/values";
import { internalMutation, query } from "./_generated/server";

export const cleanup = internalMutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const activeSessions = await ctx.db
      .query("sessions")
      .withIndex("by_status", (q) => q.eq("status", "active"))
      .collect();

    for (const session of activeSessions) {
      // If session passed its end time + 5 mins grace
      const gracePeriod = 5 * 60 * 1000;
      if (session.endTime && now > session.endTime + gracePeriod) {
        await ctx.db.patch(session._id, { status: "completed" });
      }
    }
  },
});

export const listRecent = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    // Basic query for user's history
    return await ctx.db
      .query("sessions")
      .filter((q) => q.eq(q.field("status"), "completed"))
      .collect(); // In production, filter by participants.userId
  },
});
