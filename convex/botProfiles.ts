import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { requireAdmin } from "./utils";
import type { Id } from "./_generated/dataModel";

export const approveBotProfiles = mutation({
  args: {
    promptId: v.id("botGenerationPrompts"),
    selectedProfiles: v.array(
      v.object({
        name: v.string(),
        bio: v.string(),
        cefrLevel: v.string(),
        eloRating: v.number(),
        interests: v.array(v.string()),
        suggestedBehaviorRule: v.optional(v.string()),
        avatarSeed: v.string(),
      })
    ),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const prompt = await ctx.db.get(args.promptId);
    if (!prompt) throw new Error("Prompt not found");
    if (prompt.status !== "pending") throw new Error("Prompt is not pending");

    const allInterests = await ctx.db.query("interests").collect();
    const slugToInterestId = new Map(
      allInterests.map((i) => [i.slug, i._id])
    );

    const allRules = await ctx.db.query("botBehaviorRules").collect();
    const ruleNameToId = new Map(
      allRules.map((r) => [r.name, r._id])
    );

    const approvedIds: Id<"users">[] = [];

    for (const profile of args.selectedProfiles) {
      const clerkId = `bot_${crypto.randomUUID()}`;
      const avatarUrl = `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.avatarSeed}`;

      const interestIds = profile.interests
        .map((slug) => slugToInterestId.get(slug))
        .filter((id): id is Id<"interests"> => id !== undefined);

      let behaviorRuleId: Id<"botBehaviorRules"> | undefined;
      if (profile.suggestedBehaviorRule) {
        behaviorRuleId = ruleNameToId.get(profile.suggestedBehaviorRule);
      }

      const userId = await ctx.db.insert("users", {
        clerkId,
        email: `${clerkId}@bot.local`,
        name: profile.name,
        avatarUrl,
        cefrLevel: profile.cefrLevel,
        eloRating: profile.eloRating,
        interests: interestIds,
        buddies: [],
        buddyRequests: [],
        blacklist: [],
        goals: [],
        onboardingComplete: true,
        lastActive: Date.now(),
        isBot: true,
        botPresenceState: "offline",
        botBehaviorRuleId: behaviorRuleId,
      });

      approvedIds.push(userId);
    }

    await ctx.db.patch(args.promptId, {
      status: "approved",
      approvedBotIds: [...(prompt.approvedBotIds || []), ...approvedIds],
    });

    return approvedIds;
  },
});

export const listBots = query({
  args: {
    presenceState: v.optional(
      v.union(
        v.literal("offline"),
        v.literal("online"),
        v.literal("queued"),
        v.literal("in_session")
      )
    ),
    behaviorRuleId: v.optional(v.id("botBehaviorRules")),
    enrolledInRunId: v.optional(v.id("simulationRuns")),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    let bots = await ctx.db
      .query("users")
      .withIndex("by_bot", (q) => q.eq("isBot", true))
      .collect();

    if (args.presenceState) {
      bots = bots.filter((b) => b.botPresenceState === args.presenceState);
    }
    if (args.behaviorRuleId) {
      bots = bots.filter((b) => b.botBehaviorRuleId === args.behaviorRuleId);
    }
    if (args.enrolledInRunId) {
      bots = bots.filter((b) => b.botEnrolledInRunId === args.enrolledInRunId);
    }

    return bots;
  },
});

export const listRules = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("botBehaviorRules").collect();
  },
});

export const createRule = mutation({
  args: {
    name: v.string(),
    description: v.string(),
    parameters: v.object({
      type: v.union(
        v.literal("rrule"),
        v.literal("periodic"),
        v.literal("always_available")
      ),
      rrule: v.optional(v.string()),
      maxSessionsPerOccurrence: v.optional(v.number()),
      sessionDurationMinutes: v.optional(v.number()),
      joinProbability: v.optional(v.number()),
      sessionsBeforeBreak: v.optional(v.number()),
      offlineMinutes: v.optional(v.number()),
      interestMatchMode: v.optional(
        v.union(
          v.literal("strict"),
          v.literal("loose"),
          v.literal("any")
        )
      ),
      offInterestProbability: v.optional(v.number()),
      registrationBehavior: v.optional(
        v.object({
          enabled: v.boolean(),
          lookAheadDays: v.number(),
          registrationProbability: v.optional(v.number()),
        })
      ),
    }),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    return await ctx.db.insert("botBehaviorRules", {
      name: args.name,
      description: args.description,
      isBuiltIn: false,
      parameters: args.parameters,
    });
  },
});

export const deleteRule = mutation({
  args: { ruleId: v.id("botBehaviorRules") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const rule = await ctx.db.get(args.ruleId);
    if (!rule) throw new Error("Rule not found");
    if (rule.isBuiltIn) throw new Error("Cannot delete a built-in rule");

    const botsWithRule = await ctx.db
      .query("users")
      .withIndex("by_bot", (q) => q.eq("isBot", true))
      .filter((q) => q.eq(q.field("botBehaviorRuleId"), args.ruleId))
      .collect();

    for (const bot of botsWithRule) {
      await ctx.db.patch(bot._id, { botBehaviorRuleId: undefined });
    }

    await ctx.db.delete(args.ruleId);
  },
});

export const updateRule = mutation({
  args: {
    ruleId: v.id("botBehaviorRules"),
    name: v.string(),
    description: v.string(),
    parameters: v.object({
      type: v.union(
        v.literal("rrule"),
        v.literal("periodic"),
        v.literal("always_available")
      ),
      rrule: v.optional(v.string()),
      maxSessionsPerOccurrence: v.optional(v.number()),
      sessionDurationMinutes: v.optional(v.number()),
      joinProbability: v.optional(v.number()),
      sessionsBeforeBreak: v.optional(v.number()),
      offlineMinutes: v.optional(v.number()),
      interestMatchMode: v.optional(
        v.union(
          v.literal("strict"),
          v.literal("loose"),
          v.literal("any")
        )
      ),
      offInterestProbability: v.optional(v.number()),
      registrationBehavior: v.optional(
        v.object({
          enabled: v.boolean(),
          lookAheadDays: v.number(),
          registrationProbability: v.optional(v.number()),
        })
      ),
    }),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const rule = await ctx.db.get(args.ruleId);
    if (!rule) throw new Error("Rule not found");
    if (rule.isBuiltIn) throw new Error("Cannot modify a built-in rule");

    await ctx.db.patch(args.ruleId, {
      name: args.name,
      description: args.description,
      parameters: args.parameters,
    });
  },
});

export const assignRule = mutation({
  args: {
    botId: v.id("users"),
    ruleId: v.id("botBehaviorRules"),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const bot = await ctx.db.get(args.botId);
    if (!bot) throw new Error("Bot not found");
    if (!bot.isBot) throw new Error("User is not a bot");

    const rule = await ctx.db.get(args.ruleId);
    if (!rule) throw new Error("Rule not found");

    await ctx.db.patch(args.botId, { botBehaviorRuleId: args.ruleId });
  },
});

export const listGenerationPrompts = query({
  args: {},
  handler: async (ctx) => {
    const prompts = await ctx.db
      .query("botGenerationPrompts")
      .withIndex("by_created_at")
      .order("desc")
      .collect();
    return prompts;
  },
});

export const getBotNamesByIds = query({
  args: { ids: v.array(v.id("users")) },
  handler: async (ctx, args) => {
    const users = await Promise.all(args.ids.map((id) => ctx.db.get(id)));
    return users.filter((u): u is NonNullable<typeof u> => u !== null).map((u) => u.name);
  },
});

export const seedBuiltInRules = mutation({
  args: {},
  handler: async (ctx) => {
    const builtIns = [
      {
        name: "Session Cycler",
        description: "Rapid simulation cycling: join 2 sessions, then offline 30 minutes, repeat",
        parameters: {
          type: "periodic" as const,
          sessionsBeforeBreak: 2,
          offlineMinutes: 30,
        },
      },
      {
        name: "Evening Learner",
        description: "Available on weekday evenings (18:00–22:00 UTC)",
        parameters: {
          type: "rrule" as const,
          rrule: "FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR;BYHOUR=18,19,20,21",
          maxSessionsPerOccurrence: 2,
          sessionDurationMinutes: 60,
        },
      },
      {
        name: "Weekend Chatter",
        description: "Available on weekends (10:00–16:00 UTC)",
        parameters: {
          type: "rrule" as const,
          rrule: "FREQ=WEEKLY;BYDAY=SA,SU;BYHOUR=10,11,12,13,14,15",
          maxSessionsPerOccurrence: 3,
          sessionDurationMinutes: 60,
        },
      },
      {
        name: "Casual Browser",
        description: "Eligible every hour but only 20% chance to join",
        parameters: {
          type: "rrule" as const,
          rrule: "FREQ=HOURLY",
          joinProbability: 0.2,
          maxSessionsPerOccurrence: 1,
        },
      },
    ];

    const created: Id<"botBehaviorRules">[] = [];

    for (const rule of builtIns) {
      const existing = await ctx.db
        .query("botBehaviorRules")
        .withIndex("by_name", (q) => q.eq("name", rule.name))
        .first();

      if (existing) {
        created.push(existing._id);
        continue;
      }

      const id = await ctx.db.insert("botBehaviorRules", {
        name: rule.name,
        description: rule.description,
        isBuiltIn: true,
        parameters: rule.parameters as any,
      });
      created.push(id);
    }

    return created;
  },
});

export const createGenerationPrompt = mutation({
  args: {
    prompt: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await requireAdmin(ctx);
    return await ctx.db.insert("botGenerationPrompts", {
      prompt: args.prompt,
      approvedBotIds: [],
      status: "pending",
      createdBy: user._id,
      createdAt: Date.now(),
    });
  },
});

export const discardGenerationPrompt = mutation({
  args: { promptId: v.id("botGenerationPrompts") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const prompt = await ctx.db.get(args.promptId);
    if (!prompt) throw new Error("Prompt not found");
    if (prompt.status !== "pending") throw new Error("Prompt is not pending");
    await ctx.db.patch(args.promptId, { status: "discarded" });
  },
});

export const regenerateGenerationPrompt = mutation({
  args: { promptId: v.id("botGenerationPrompts") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const prompt = await ctx.db.get(args.promptId);
    if (!prompt) throw new Error("Prompt not found");
    await ctx.db.patch(args.promptId, {
      status: "pending",
    });
  },
});
