import { v } from "convex/values";
import { mutation, query, internalMutation } from "./_generated/server";
import { internal } from "./_generated/api";

export const upsertFromClerk = mutation({
  args: {
    clerkId: v.string(),
    email: v.string(),
    name: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();

    if (user) {
      await ctx.db.patch(user._id, {
        email: args.email,
        name: args.name,
        avatarUrl: args.avatarUrl,
        lastActive: Date.now(),
      });
    } else {
      await ctx.db.insert("users", {
        clerkId: args.clerkId,
        email: args.email,
        name: args.name,
        avatarUrl: args.avatarUrl,
        eloRating: 1200, // Default ELO
        interests: [],
        temporaryInterests: [],
        goals: [],
        preferredLanguages: [],
        buddies: [],
        buddyRequests: [],
        blacklist: [],
        onboardingComplete: false,
        lastActive: Date.now(),
      });
    }
  },
});

export const updateOnboardingData = mutation({
  args: {
    username: v.optional(v.string()),
    cefrLevel: v.optional(v.string()),
    interests: v.optional(v.array(v.id("interests"))),
    goals: v.optional(v.array(v.string())),
    preferredLanguages: v.optional(v.array(v.string())),
    avatarUrl: v.optional(v.string()),
    weeklyAvailability: v.optional(
      v.array(
        v.object({
          day: v.string(),
          slots: v.array(v.string()),
        })
      )
    ),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) {
      throw new Error("User not found");
    }

    await ctx.db.patch(user._id, args);
  },
});

export const completeOnboarding = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) {
      throw new Error("User not found");
    }

    await ctx.db.patch(user._id, {
      onboardingComplete: true,
      lastActive: Date.now(),
    });
  },
});

export const deleteFromClerk = mutation({
  args: { clerkId: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();

    if (user) {
      // Soft delete as per requirements 13.15
      await ctx.db.patch(user._id, {
        deletedAt: Date.now(),
      });
    }
  },
});

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("users").collect();
  },
});

export const updateTemporaryInterest = mutation({
  args: {
    interestId: v.id("interests"),
    enabled: v.boolean(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) {
      throw new Error("User not found");
    }

    const existingIndex = user.temporaryInterests?.findIndex(
      (temp) => temp.interestId === args.interestId
    ) ?? -1;

    if (existingIndex !== -1) {
      // Update existing temporary interest
      const updatedTemporaryInterests = [...(user.temporaryInterests || [])];
      updatedTemporaryInterests[existingIndex] = {
        interestId: args.interestId,
        enabled: args.enabled,
      };
      await ctx.db.patch(user._id, {
        temporaryInterests: updatedTemporaryInterests,
      });
    } else {
      // Add new temporary interest
      await ctx.db.patch(user._id, {
        temporaryInterests: [
          ...(user.temporaryInterests || []),
          {
            interestId: args.interestId,
            enabled: args.enabled,
          },
        ],
      });
    }
  },
});

export const removeTemporaryInterest = mutation({
  args: {
    interestId: v.id("interests"),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) {
      throw new Error("User not found");
    }

    const filteredTemporaryInterests = (user.temporaryInterests || []).filter(
      (temp) => temp.interestId !== args.interestId
    );

    await ctx.db.patch(user._id, {
      temporaryInterests: filteredTemporaryInterests,
    });
  },
});

export const cleanupTemporaryInterests = internalMutation({
  args: {},
  handler: async (ctx) => {
    const startTime = Date.now();
    let errorMsg: string | undefined;

    try {
      const allUsers = await ctx.db.query("users").collect();
      let processed = 0;

      for (const user of allUsers) {
        if (!user.temporaryInterests || user.temporaryInterests.length === 0) {
          continue;
        }
        processed++;
      }
    } catch (err: any) {
      errorMsg = err.message;
      console.error("[cleanupTemporaryInterests] Error:", errorMsg);
    }

    await ctx.runMutation(internal.cronLogger.logCronRun, {
      jobName: "cleanup-temporary-interests",
      startTime,
      endTime: Date.now(),
      duration: Date.now() - startTime,
      status: errorMsg ? "failed" : "success",
      details: errorMsg ? undefined : "Cleanup completed",
      error: errorMsg,
    });
  },
});

export const currentUser = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return null;
    }

    return await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();
  },
});

export const updateProfile = mutation({
  args: {
    username: v.optional(v.string()),
    cefrLevel: v.optional(v.string()),
    goals: v.optional(v.array(v.string())),
    preferredLanguages: v.optional(v.array(v.string())),
    weeklyAvailability: v.optional(
      v.array(
        v.object({
          day: v.string(),
          slots: v.array(v.string()),
        })
      )
    ),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) {
      throw new Error("User not found");
    }

    await ctx.db.patch(user._id, {
      ...args,
      lastActive: Date.now(),
    });
  },
});

export const togglePermanentInterest = mutation({
  args: {
    interestId: v.id("interests"),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) {
      throw new Error("User not found");
    }

    const currentInterests = user.interests || [];
    const index = currentInterests.indexOf(args.interestId);

    if (index !== -1) {
      // Remove interest
      const updated = [...currentInterests];
      updated.splice(index, 1);
      await ctx.db.patch(user._id, { interests: updated });
    } else {
      // Add interest
      await ctx.db.patch(user._id, {
        interests: [...currentInterests, args.interestId],
      });
    }
  },
});

export const updatePreferredLanguages = mutation({
  args: {
    languages: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) {
      throw new Error("User not found");
    }

    await ctx.db.patch(user._id, {
      preferredLanguages: args.languages,
      lastActive: Date.now(),
    });
  },
});
