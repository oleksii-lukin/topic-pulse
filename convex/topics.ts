import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { Id } from "./_generated/dataModel";
import { requireAdmin } from "./utils";

export const create = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
    icon: v.optional(v.string()),
    interestIds: v.array(v.id("interests")),
    relatedTopicIds: v.optional(v.array(v.id("topics"))),
    keywords: v.optional(v.array(v.string())),
    vocabulary: v.optional(v.array(v.object({
      vocabId: v.id("vocabulary"),
      isPrimary: v.boolean(),
    }))),
    questions: v.optional(v.array(v.string())),
    options: v.optional(v.array(v.string())),
    difficulty: v.optional(v.string()),
    isActive: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const { isActive, ...otherDetailArgs } = args;
    const topicId = await ctx.db.insert("topics", {
      ...otherDetailArgs,
      isActive: isActive ?? true,
      usageCount: 0,
      sessionCount: 0,
      keywords: args.keywords ?? [],
      vocabulary: args.vocabulary ?? [],
      questions: args.questions ?? [],
      options: args.options ?? [],
      relatedTopicIds: args.relatedTopicIds ?? [],
    });

    return topicId;
  },
});

export const listRecent = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("topics")
      .order("desc")
      .take(args.limit ?? 50);
  },
});

export const getTopicDetail = query({
  args: { id: v.id("topics") },
  handler: async (ctx, { id }) => {
    const topic = await ctx.db.get(id);
    if (!topic) return null;

    // Resolve related interests
    const interests = await Promise.all(
      topic.interestIds.map(interestId => ctx.db.get(interestId))
    );

    // Resolve related topics
    const relatedTopics = await Promise.all(
      topic.relatedTopicIds.map(topicId => ctx.db.get(topicId))
    );

    // Get usage statistics
    const stats = await ctx.db
      .query("topicInterestStats")
      .withIndex("by_topic", q => q.eq("topicId", id))
      .first();

    // Resolve vocabulary
    const vocabularyList = await Promise.all(
      topic.vocabulary.map(async (vItem) => {
        const vocab = await ctx.db.get(vItem.vocabId);
        if (!vocab) return null;
        return {
          ...vocab,
          isPrimary: vItem.isPrimary,
        };
      })
    );

    return {
      ...topic,
      vocabulary: vocabularyList.filter((v): v is NonNullable<typeof v> => v !== null),
      resolvedInterests: interests.filter(Boolean),
      resolvedRelatedTopics: relatedTopics.filter(Boolean),
      stats,
    };
  }
});

export const list = query({
  args: {
    limit: v.optional(v.number()),
    interestId: v.optional(v.id("interests")),
    activeOnly: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const activeOnly = args.activeOnly ?? true;

    let topics;
    if (activeOnly) {
      topics = await ctx.db
        .query("topics")
        .withIndex("by_active", (q) => q.eq("isActive", true))
        .take(args.limit ?? 200);
    } else {
      topics = await ctx.db
        .query("topics")
        .order("asc")
        .take(args.limit ?? 200);
    }

    if (args.interestId) {
      topics = topics.filter(topic => topic.interestIds.includes(args.interestId!));
    }

    return topics;
  },
});

export const listByInterestIds = query({
  args: {
    interestIds: v.array(v.id("interests")),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    if (args.interestIds.length === 0) {
      return await ctx.db
        .query("topics")
        .withIndex("by_active", (q) => q.eq("isActive", true))
        .take(args.limit ?? 100);
    }
    const allActive = await ctx.db
      .query("topics")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .collect();
    return allActive
      .filter((t) => t.interestIds.some((id) => args.interestIds.includes(id)))
      .slice(0, args.limit ?? 300);
  },
});

export const getById = query({
  args: { id: v.id("topics") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const getWithRelationships = query({
  args: { id: v.id("topics") },
  handler: async (ctx, args) => {
    const topic = await ctx.db.get(args.id);
    if (!topic) return null;

    // Fetch related interests
    const interests = await Promise.all(
      topic.interestIds.map(id => ctx.db.get(id))
    );

    // Fetch related topics
    const related = await Promise.all(
      (topic.relatedTopicIds || []).map(id => ctx.db.get(id))
    );

    return {
      ...topic,
      interests: interests.filter(Boolean),
      related: related.filter(Boolean),
    };
  },
});

export const getByEvent = query({
  args: { eventId: v.id("events") },
  handler: async (ctx, args) => {
    const event = await ctx.db.get(args.eventId);
    if (!event || event.topicIds.length === 0) return [];

    const topics = await Promise.all(
      event.topicIds
        .filter((id): id is Id<"topics"> => id !== null)
        .map(id => ctx.db.get(id))
    );
    return topics.filter(Boolean);
  },
});

export const update = mutation({
  args: {
    id: v.id("topics"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    icon: v.optional(v.string()),
    interestIds: v.optional(v.array(v.id("interests"))),
    relatedTopicIds: v.optional(v.array(v.id("topics"))),
    keywords: v.optional(v.array(v.string())),
    vocabulary: v.optional(v.array(v.object({
      vocabId: v.id("vocabulary"),
      isPrimary: v.boolean(),
    }))),
    questions: v.optional(v.array(v.string())),
    options: v.optional(v.array(v.string())),
    difficulty: v.optional(v.string()),
    isActive: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const { id, ...fields } = args;
    const existing = await ctx.db.get(id);
    if (!existing) throw new Error("Topic not found");

    const update: Record<string, unknown> = {};

    if (fields.name !== undefined) update.name = fields.name;
    if (fields.description !== undefined) update.description = fields.description;
    if (fields.icon !== undefined) update.icon = fields.icon;
    if (fields.interestIds !== undefined) update.interestIds = fields.interestIds;
    if (fields.keywords !== undefined) update.keywords = fields.keywords;
    if (fields.vocabulary !== undefined) update.vocabulary = fields.vocabulary;
    if (fields.questions !== undefined) update.questions = fields.questions;
    if (fields.options !== undefined) update.options = fields.options;
    if (fields.difficulty !== undefined) update.difficulty = fields.difficulty;
    if (fields.isActive !== undefined) update.isActive = fields.isActive;
    if (fields.relatedTopicIds !== undefined) update.relatedTopicIds = fields.relatedTopicIds;

    await ctx.db.patch(id, update);
  },
});

export const remove = mutation({
  args: { id: v.id("topics") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const topic = await ctx.db.get(args.id);
    if (!topic) return;

    // Remove from all related topics
    if (topic.relatedTopicIds) {
      for (const relatedId of topic.relatedTopicIds) {
        const related = await ctx.db.get(relatedId);
        if (related) {
          await ctx.db.patch(relatedId, {
            relatedTopicIds: related.relatedTopicIds.filter(id => id !== args.id),
          });
        }
      }
    }

    await ctx.db.delete(args.id);
  },
});

export const getTopicActivationStats = query({
  args: {
    topicId: v.id("topics"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { topicId, limit } = args;

    const activations = await ctx.db
      .query("topicActivationHistory")
      .withIndex("by_topic", (q) => q.eq("topicId", topicId))
      .order("desc")
      .take(limit ?? 50);

    const mainActivations = activations.filter(a => a.role === "main").length;
    const modifierActivations = activations.filter(a => a.role === "modifier").length;

    return {
      totalActivations: activations.length,
      mainActivations,
      modifierActivations,
      recentActivations: activations.slice(0, 10),
    };
  },
});

export const getTopicSessionStats = query({
  args: {
    topicId: v.id("topics"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { topicId, limit } = args;

    const usages = await ctx.db
      .query("sessionTopicUsage")
      .withIndex("by_topic", (q) => q.eq("topicId", topicId))
      .order("desc")
      .take(limit ?? 50);

    const mainSessions = usages.filter(u => u.role === "main").length;
    const modifierSessions = usages.filter(u => u.role === "modifier").length;
    const totalParticipants = usages.reduce((sum, usage) => sum + usage.participantCount, 0);

    return {
      totalSessions: usages.length,
      mainSessions,
      modifierSessions,
      totalParticipants,
      averageParticipants: usages.length > 0 ? totalParticipants / usages.length : 0,
      recentSessions: usages.slice(0, 10),
    };
  },
});

export const getTopicActivationHistory = query({
  args: {
    topicId: v.id("topics"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { topicId, limit } = args;

    return await ctx.db
      .query("topicActivationHistory")
      .withIndex("by_topic", (q) => q.eq("topicId", topicId))
      .order("desc")
      .take(limit ?? 100);
  },
});

export const getTopicActivationVsSession = query({
  args: {
    topicId: v.id("topics"),
  },
  handler: async (ctx, args) => {
    const { topicId } = args;

    // Get activation stats (directly from history table for accuracy)
    const activations = await ctx.db
      .query("topicActivationHistory")
      .withIndex("by_topic", (q) => q.eq("topicId", topicId))
      .collect();

    // Get session stats
    const sessions = await ctx.db
      .query("sessionTopicUsage")
      .withIndex("by_topic", (q) => q.eq("topicId", topicId))
      .collect();

    const totalActivations = activations.length;
    const totalSessions = sessions.length;
    const conversionRate = totalActivations > 0 ? (totalSessions / totalActivations) * 100 : 0;

    return {
      topicId,
      totalActivations,
      totalSessions,
      conversionRate,
      efficiency: conversionRate >= 70 ? "high" : conversionRate >= 40 ? "medium" : "low",
    };
  },
});

export const getTopicNextActivation = query({
  args: {
    topicId: v.id("topics"),
  },
  handler: async (ctx, args) => {
    const { topicId } = args;
    const now = Date.now();

    // Find upcoming events with this topic in their topicIds array
    const upcomingEvents = await ctx.db
      .query("events")
      .withIndex("by_start", (q) => q.gte("start", now))
      .collect();

    const relevantEvents = upcomingEvents.filter(event =>
      event.topicIds.includes(topicId)
    );

    if (relevantEvents.length === 0) {
      return null;
    }

    // Sort by start time and get the next one
    relevantEvents.sort((a, b) => a.start - b.start);
    const nextEvent = relevantEvents[0];

    return {
      eventId: nextEvent._id,
      start: nextEvent.start,
      role: nextEvent.role,
      timeUntilActivation: nextEvent.start - now,
    };
  },
});

export const getTopicInterestAlignment = query({
  args: {
    topicId: v.id("topics"),
  },
  handler: async (ctx, args) => {
    const { topicId } = args;

    const stats = await ctx.db
      .query("topicInterestStats")
      .withIndex("by_topic", (q) => q.eq("topicId", topicId))
      .first();

    if (!stats) return null;

    const topic = await ctx.db.get(topicId);
    if (!topic) return null;

    return {
      topicId,
      topicName: topic.name,
      totalInterestedUsers: stats.totalInterestedUsers,
      involvedUsers: stats.involvedUsers,
      interestToInvolvementRate: stats.interestToInvolvementRate,
      lastUpdated: stats.lastUpdated,
      highInterestLowInvolvement: stats.interestToInvolvementRate < 30 && stats.totalInterestedUsers > 5,
      goodAlignment: stats.interestToInvolvementRate >= 70,
      needsAttention: stats.interestToInvolvementRate < 20 && stats.totalInterestedUsers > 10,
    };
  },
});
