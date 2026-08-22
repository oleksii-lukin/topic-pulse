import { v } from "convex/values";
import { internalMutation } from "./_generated/server";

export const goOnline = internalMutation({
  args: { botId: v.id("users") },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.botId);
    if (!user) throw new Error("Bot user not found");
    if (!user.isBot) throw new Error("User is not a bot");

    await ctx.db.patch(args.botId, {
      botPresenceState: "online",
      lastActive: Date.now(),
    });
  },
});

export const goOffline = internalMutation({
  args: { botId: v.id("users") },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.botId);
    if (!user) throw new Error("Bot user not found");
    if (!user.isBot) throw new Error("User is not a bot");

    await ctx.db.patch(args.botId, {
      botPresenceState: "offline",
    });
  },
});
