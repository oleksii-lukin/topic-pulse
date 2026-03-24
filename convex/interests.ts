import { v } from "convex/values";
import { query, internalMutation } from "./_generated/server";

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("interests").collect();
  },
});

export const calculateInterestStats = internalMutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    
    // Get all topics and interests
    const topics = await ctx.db.query("topics").collect();
    const interests = await ctx.db.query("interests").collect();
    
    // Create a mapping from interest name to topic
    const interestToTopicMap = new Map();
    for (const topic of topics) {
      const matchingInterest = interests.find(interest => 
        interest.name.toLowerCase() === topic.name.toLowerCase()
      );
      if (matchingInterest) {
        interestToTopicMap.set(matchingInterest._id, topic._id);
      }
    }
    
    for (const topic of topics) {
      // Find users with this topic in their interests
      const allUsers = await ctx.db.query("users").collect();
      const usersWithInterest = allUsers.filter(user => 
        user.interests && user.interests.some(interestId => 
          interestToTopicMap.get(interestId) === topic._id
        )
      );

      // Find users who participated in sessions with this topic
      const sessionUsages = await ctx.db
        .query("sessionTopicUsage")
        .withIndex("by_topic", (q) => q.eq("topicId", topic._id))
        .collect();

      const involvedUserIds = new Set();
      for (const usage of sessionUsages) {
        const session = await ctx.db.get(usage.sessionId);
        if (session) {
          session.participants.forEach(p => involvedUserIds.add(p.userId));
        }
      }

      const totalInterestedUsers = usersWithInterest.length;
      const involvedUsers = involvedUserIds.size;
      const interestToInvolvementRate = totalInterestedUsers > 0 ? (involvedUsers / totalInterestedUsers) * 100 : 0;

      // Check if stats already exist for this topic
      const existingStats = await ctx.db
        .query("topicInterestStats")
        .withIndex("by_topic", (q) => q.eq("topicId", topic._id))
        .first();

      if (existingStats) {
        // Update existing stats
        await ctx.db.patch(existingStats._id, {
          totalInterestedUsers,
          involvedUsers,
          interestToInvolvementRate,
          lastUpdated: now,
        });
      } else {
        // Create new stats
        await ctx.db.insert("topicInterestStats", {
          topicId: topic._id,
          totalInterestedUsers,
          temporaryInterestUsers: 0, // TODO: Implement temporary interest tracking
          involvedUsers,
          interestToInvolvementRate,
          lastUpdated: now,
          category: topic.category || "Uncategorized",
          isActive: topic.isActive,
        });
      }
    }
  },
});

export const getInterestInvolvementMetrics = query({
  args: {
    categoryId: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { categoryId, limit } = args;
    
    let query = ctx.db.query("topicInterestStats");
    
    if (categoryId) {
      query = query.filter((q) => q.eq(q.field("category"), categoryId));
    }
    
    const stats = await query.order("desc").take(limit ?? 20);
    
    // Get topic details for each stat
    const results = [];
    for (const stat of stats) {
      const topic = await ctx.db.get(stat.topicId);
      if (topic) {
        results.push({
          ...stat,
          topicName: topic.name,
          topicDescription: topic.description,
        });
      }
    }
    
    return results;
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

export const getInterestOpportunities = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 10;
    
    // Find topics with high interest but low involvement
    const stats = await ctx.db
      .query("topicInterestStats")
      .withIndex("by_total_interested", (q) => q.gte("totalInterestedUsers", 5))
      .filter((q) => q.lt(q.field("interestToInvolvementRate"), 30))
      .take(limit);
    
    const results = [];
    for (const stat of stats) {
      const topic = await ctx.db.get(stat.topicId);
      if (topic) {
        results.push({
          ...stat,
          topicName: topic.name,
          category: topic.category,
          opportunityScore: (stat.totalInterestedUsers - stat.involvedUsers) * (100 - stat.interestToInvolvementRate) / 100,
        });
      }
    }
    
    // Sort by opportunity score (highest first)
    return results.sort((a, b) => b.opportunityScore - a.opportunityScore);
  },
});
