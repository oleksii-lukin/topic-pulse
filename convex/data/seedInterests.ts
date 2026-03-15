import { v } from "convex/values";
import { mutation } from "../_generated/server";

export const seed = mutation({
  args: {},
  handler: async (ctx) => {
    const interests = [
      { name: "Artificial Intelligence", category: "Tech" },
      { name: "Climate Change", category: "Environment" },
      { name: "Digital Nomads", category: "Lifestyle" },
      { name: "Modern Architecture", category: "Design" },
      { name: "Culinary Arts", category: "Culture" },
      { name: "Space Exploration", category: "Science" },
      { name: "Financial Markets", category: "Business" },
      { name: "Mental Health", category: "Wellness" },
    ];

    for (const interest of interests) {
      const existing = await ctx.db
        .query("interests")
        .withIndex("by_name", (q) => q.eq("name", interest.name))
        .unique();

      if (!existing) {
        await ctx.db.insert("interests", interest);
      }
    }
  },
});
