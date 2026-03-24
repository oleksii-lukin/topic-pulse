import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { Doc, Id } from "./_generated/dataModel";

export const create = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
    icon: v.optional(v.string()),
    category: v.optional(v.string()),
    parentTopicId: v.optional(v.id("topics")),
    parentTopicIds: v.optional(v.array(v.id("topics"))),
    relatedTopicIds: v.optional(v.array(v.id("topics"))),
    keywords: v.optional(v.array(v.string())),
    vocabulary: v.optional(v.array(v.string())),
    questions: v.optional(v.array(v.string())),
    options: v.optional(v.array(v.string())),
    difficulty: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const topicId = await ctx.db.insert("topics", {
      ...args,
      childTopicIds: [],
      isActive: true,
      usageCount: 0,
      sessionCount: 0,
      keywords: args.keywords ?? [],
      vocabulary: args.vocabulary ?? [],
      questions: args.questions ?? [],
      options: args.options ?? [],
      relatedTopicIds: args.relatedTopicIds ?? [],
      parentTopicIds: args.parentTopicIds ?? [],
    });

    // Update parent's childTopicIds if single parent is specified
    if (args.parentTopicId) {
      const parent = await ctx.db.get(args.parentTopicId);
      if (parent) {
        await ctx.db.patch(args.parentTopicId, {
          childTopicIds: [...(parent.childTopicIds || []), topicId],
        });
      }
    }

    // Update multiple parents' childTopicIds
    if (args.parentTopicIds) {
      for (const parentId of args.parentTopicIds) {
        const parent = await ctx.db.get(parentId);
        if (parent) {
          await ctx.db.patch(parentId, {
            childTopicIds: [...(parent.childTopicIds || []), topicId],
          });
        }
      }
    }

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

export const list = query({
  args: { 
    limit: v.optional(v.number()),
    category: v.optional(v.string()),
    activeOnly: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    let topics = await ctx.db.query("topics").order("asc").take(args.limit ?? 200);
    
    if (args.category) {
      topics = topics.filter(topic => topic.category === args.category);
    }
    
    if (args.activeOnly ?? true) {
      topics = topics.filter(topic => topic.isActive === true);
    }
    
    return topics;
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

    // Fetch related data
    const parent = topic.parentTopicId ? await ctx.db.get(topic.parentTopicId) : null;
    const parents = topic.parentTopicIds ? await Promise.all(
      topic.parentTopicIds.map(id => ctx.db.get(id))
    ) : [];
    const children = await Promise.all(
      (topic.childTopicIds || []).map(id => ctx.db.get(id))
    );
    const related = await Promise.all(
      (topic.relatedTopicIds || []).map(id => ctx.db.get(id))
    );

    return {
      ...topic,
      parent,
      parents: parents.filter(Boolean),
      children: children.filter(Boolean),
      related: related.filter(Boolean),
    };
  },
});

export const getCategories = query({
  args: {},
  handler: async (ctx) => {
    const topics = await ctx.db.query("topics").collect();
    const categories = [...new Set(topics.map(t => t.category).filter(Boolean))];
    return categories.sort();
  },
});

export const getByEvent = query({
  args: { eventId: v.id("events") },
  handler: async (ctx, args) => {
    const event = await ctx.db.get(args.eventId);
    if (!event) return null;
    return await ctx.db.get(event.mainTopicId);
  },
});

export const update = mutation({
  args: {
    id: v.id("topics"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    icon: v.optional(v.string()),
    category: v.optional(v.string()),
    parentTopicId: v.optional(v.id("topics")),
    parentTopicIds: v.optional(v.array(v.id("topics"))),
    relatedTopicIds: v.optional(v.array(v.id("topics"))),
    keywords: v.optional(v.array(v.string())),
    vocabulary: v.optional(v.array(v.string())),
    questions: v.optional(v.array(v.string())),
    options: v.optional(v.array(v.string())),
    difficulty: v.optional(v.string()),
    isActive: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const { id, ...fields } = args;
    const existing = await ctx.db.get(id);
    if (!existing) throw new Error("Topic not found");

    const update: Record<string, unknown> = {};
    
    // Handle simple fields
    if (fields.name !== undefined) update.name = fields.name;
    if (fields.description !== undefined) update.description = fields.description;
    if (fields.icon !== undefined) update.icon = fields.icon;
    if (fields.category !== undefined) update.category = fields.category;
    if (fields.keywords !== undefined) update.keywords = fields.keywords;
    if (fields.vocabulary !== undefined) update.vocabulary = fields.vocabulary;
    if (fields.questions !== undefined) update.questions = fields.questions;
    if (fields.options !== undefined) update.options = fields.options;
    if (fields.difficulty !== undefined) update.difficulty = fields.difficulty;
    if (fields.isActive !== undefined) update.isActive = fields.isActive;

    // Handle single parent relationship changes
    if (fields.parentTopicId !== undefined && fields.parentTopicId !== existing.parentTopicId) {
      // Remove from old parent
      if (existing.parentTopicId) {
        const oldParent = await ctx.db.get(existing.parentTopicId);
        if (oldParent) {
          await ctx.db.patch(existing.parentTopicId, {
            childTopicIds: (oldParent.childTopicIds || []).filter(childId => childId !== id),
          });
        }
      }

      // Add to new parent
      if (fields.parentTopicId) {
        const newParent = await ctx.db.get(fields.parentTopicId);
        if (newParent) {
          await ctx.db.patch(fields.parentTopicId, {
            childTopicIds: [...(newParent.childTopicIds || []), id],
          });
        }
      }

      update.parentTopicId = fields.parentTopicId;
    }

    // Handle multiple parent relationship changes
    if (fields.parentTopicIds !== undefined) {
      // Remove from old parents
      if (existing.parentTopicIds) {
        for (const oldParentId of existing.parentTopicIds) {
          const oldParent = await ctx.db.get(oldParentId);
          if (oldParent) {
            await ctx.db.patch(oldParentId, {
              childTopicIds: (oldParent.childTopicIds || []).filter(childId => childId !== id),
            });
          }
        }
      }

      // Add to new parents
      if (fields.parentTopicIds) {
        for (const newParentId of fields.parentTopicIds) {
          const newParent = await ctx.db.get(newParentId);
          if (newParent) {
            await ctx.db.patch(newParentId, {
              childTopicIds: [...(newParent.childTopicIds || []), id],
            });
          }
        }
      }

      update.parentTopicIds = fields.parentTopicIds;
    }

    // Handle related topics
    if (fields.relatedTopicIds !== undefined) {
      update.relatedTopicIds = fields.relatedTopicIds;
    }

    await ctx.db.patch(id, update);
  },
});

export const getHierarchical = query({
  args: { 
    category: v.optional(v.string()),
    activeOnly: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    let topics = await ctx.db.query("topics").order("asc").take(200);
    
    if (args.category) {
      topics = topics.filter(topic => topic.category === args.category);
    }
    
    if (args.activeOnly ?? true) {
      topics = topics.filter(topic => topic.isActive === true);
    }

    // Build hierarchy
    type TopicWithChildren = Doc<"topics"> & { children: TopicWithChildren[] };
    const topicMap = new Map(topics.map(t => [t._id, { ...t, children: [] as TopicWithChildren[] }] as [Id<"topics">, TopicWithChildren]));
    const rootTopics: TopicWithChildren[] = [];

    for (const topic of topics) {
      const topicWithChildren = topicMap.get(topic._id)!;
      
      // Handle single parent (backward compatibility)
      if (topic.parentTopicId && topicMap.has(topic.parentTopicId)) {
        topicMap.get(topic.parentTopicId)!.children.push(topicWithChildren);
      } 
      // Handle multiple parents
      else if (topic.parentTopicIds && topic.parentTopicIds.length > 0) {
        for (const parentId of topic.parentTopicIds) {
          if (topicMap.has(parentId)) {
            topicMap.get(parentId)!.children.push(topicWithChildren);
          }
        }
      } 
      // If no parents, it's a root topic
      else {
        rootTopics.push(topicWithChildren);
      }
    }

    return rootTopics;
  },
});

export const remove = mutation({
  args: { id: v.id("topics") },
  handler: async (ctx, args) => {
    const topic = await ctx.db.get(args.id);
    if (!topic) return;

    // Remove from parent's children
    if (topic.parentTopicId) {
      const parent = await ctx.db.get(topic.parentTopicId);
      if (parent) {
        await ctx.db.patch(topic.parentTopicId, {
          childTopicIds: (parent.childTopicIds || []).filter(childId => childId !== args.id),
        });
      }
    }

    // Remove as parent from all children
    if (topic.childTopicIds) {
      for (const childId of topic.childTopicIds) {
        await ctx.db.patch(childId, { parentTopicId: undefined });
      }
    }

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
    
    // Get activation stats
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
    
    // Find upcoming events with this topic as main or modifier
    const upcomingEvents = await ctx.db
      .query("events")
      .withIndex("by_start", (q) => q.gte("start", now))
      .collect();
    
    const relevantEvents = upcomingEvents.filter(event => 
      event.mainTopicId === topicId || event.modifierIds.includes(topicId)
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
      isMain: nextEvent.mainTopicId === topicId,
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
    
    if (!stats) {
      return null;
    }
    
    const topic = await ctx.db.get(topicId);
    if (!topic) {
      return null;
    }
    
    return {
      topicId,
      topicName: topic.name,
      category: topic.category,
      totalInterestedUsers: stats.totalInterestedUsers,
      involvedUsers: stats.involvedUsers,
      interestToInvolvementRate: stats.interestToInvolvementRate,
      lastUpdated: stats.lastUpdated,
      // Additional alignment metrics
      highInterestLowInvolvement: stats.interestToInvolvementRate < 30 && stats.totalInterestedUsers > 5,
      goodAlignment: stats.interestToInvolvementRate >= 70,
      needsAttention: stats.interestToInvolvementRate < 20 && stats.totalInterestedUsers > 10,
    };
  },
});
