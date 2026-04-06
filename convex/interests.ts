import { v } from "convex/values";
import { query, mutation, internalMutation } from "./_generated/server";
import { Doc, Id } from "./_generated/dataModel";
import { requireAdmin } from "./utils";

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("interests").collect();
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    slug: v.string(),
    description: v.optional(v.string()),
    icon: v.optional(v.string()),
    parentInterestIds: v.optional(v.array(v.id("interests"))),
    childInterestIds: v.optional(v.array(v.id("interests"))),
    relatedInterestIds: v.optional(v.array(v.id("interests"))),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const { childInterestIds, ...rest } = args;
    const interestId = await ctx.db.insert("interests", {
      ...rest,
      childInterestIds: childInterestIds || [],
      isActive: true,
    });

    // Update parents' childInterestIds
    if (args.parentInterestIds) {
      for (const parentId of args.parentInterestIds) {
        const parent = await ctx.db.get(parentId);
        if (parent) {
          const children = parent.childInterestIds || [];
          if (!children.includes(interestId)) {
            await ctx.db.patch(parentId, {
              childInterestIds: [...children, interestId],
            });
          }
        }
      }
    }

    // Update children's parentInterestIds
    if (childInterestIds) {
      for (const childId of childInterestIds) {
        const child = await ctx.db.get(childId);
        if (child) {
          const parents = child.parentInterestIds || [];
          if (!parents.includes(interestId)) {
            await ctx.db.patch(childId, {
              parentInterestIds: [...parents, interestId],
            });
          }
        }
      }
    }

    return interestId;
  },
});

export const update = mutation({
  args: {
    id: v.id("interests"),
    name: v.optional(v.string()),
    slug: v.optional(v.string()),
    description: v.optional(v.string()),
    icon: v.optional(v.string()),
    isActive: v.optional(v.boolean()),
    parentInterestIds: v.optional(v.array(v.id("interests"))),
    relatedInterestIds: v.optional(v.array(v.id("interests"))),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const { id, ...fields } = args;
    const existing = await ctx.db.get(id);
    if (!existing) throw new Error("Interest not found");

    await ctx.db.patch(id, fields);

    // If parents changed, update relationships
    if (args.parentInterestIds) {
      const oldParents = existing.parentInterestIds || [];
      const newParents = args.parentInterestIds;

      // Remove from old parents
      for (const parentId of oldParents) {
        if (!newParents.includes(parentId)) {
          const parent = await ctx.db.get(parentId);
          if (parent) {
            await ctx.db.patch(parentId, {
              childInterestIds: (parent.childInterestIds || []).filter((cid: Id<"interests">) => cid !== id),
            });
          }
        }
      }

      // Add to new parents
      for (const parentId of newParents) {
        if (!oldParents.includes(parentId)) {
          const parent = await ctx.db.get(parentId);
          if (parent) {
            const children = parent.childInterestIds || [];
            if (!children.includes(id)) {
              await ctx.db.patch(parentId, {
                childInterestIds: [...children, id],
              });
            }
          }
        }
      }
    }
  },
});

export const remove = mutation({
  args: { id: v.id("interests") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const interest = await ctx.db.get(args.id);
    if (!interest) return;

    // Remove from parents
    if (interest.parentInterestIds) {
      for (const parentId of interest.parentInterestIds) {
        const parent = await ctx.db.get(parentId);
        if (parent) {
          await ctx.db.patch(parentId, {
            childInterestIds: (parent.childInterestIds || []).filter((cid: Id<"interests">) => cid !== args.id),
          });
        }
      }
    }

    // Unlink from children
    if (interest.childInterestIds) {
      for (const childId of interest.childInterestIds) {
        const child = await ctx.db.get(childId);
        if (child) {
          await ctx.db.patch(childId, {
            parentInterestIds: (child.parentInterestIds || []).filter((pid: Id<"interests">) => pid !== args.id),
          });
        }
      }
    }

    await ctx.db.delete(args.id);
  },
});

export const calculateInterestStats = internalMutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();

    const allUsers = await ctx.db.query("users").collect();
    const topics = await ctx.db.query("topics").collect();
    const interests = await ctx.db.query("interests").collect();

    // 1. Calculate Interest Stats
    for (const interest of interests) {
      const usersWithInterest = allUsers.filter(user =>
        user.interests && user.interests.includes(interest._id)
      );

      // Find sessions where topics covering this interest were used
      const topicsWithInterest = topics.filter(t => t.interestIds.includes(interest._id));
      const topicIds = topicsWithInterest.map(t => t._id);

      const involvedUserIds = new Set();
      for (const topicId of topicIds) {
        const sessionUsages = await ctx.db
          .query("sessionTopicUsage")
          .withIndex("by_topic", (q) => q.eq("topicId", topicId))
          .collect();

        for (const usage of sessionUsages) {
          const session = await ctx.db.get(usage.sessionId);
          if (session) {
            session.participants.forEach(p => involvedUserIds.add(p.userId));
          }
        }
      }

      const totalInterestedUsers = usersWithInterest.length;
      const involvedUsers = involvedUserIds.size;
      const interestToInvolvementRate = totalInterestedUsers > 0 ? (involvedUsers / totalInterestedUsers) * 100 : 0;

      const existingStats = await ctx.db
        .query("interestStats")
        .withIndex("by_interest", (q) => q.eq("interestId", interest._id))
        .first();

      if (existingStats) {
        await ctx.db.patch(existingStats._id, {
          totalInterestedUsers,
          involvedUsers,
          interestToInvolvementRate,
          lastUpdated: now,
          isActive: interest.isActive,
        });
      } else {
        await ctx.db.insert("interestStats", {
          interestId: interest._id,
          totalInterestedUsers,
          temporaryInterestUsers: 0,
          involvedUsers,
          interestToInvolvementRate,
          lastUpdated: now,
          isActive: interest.isActive,
        });
      }
    }

    // 2. Calculate Topic Stats
    for (const topic of topics) {
      // Find users with any of the topic's interests
      const usersWithInterest = allUsers.filter(user =>
        user.interests && user.interests.some(interestId =>
          topic.interestIds.includes(interestId)
        )
      );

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

      const existingStats = await ctx.db
        .query("topicInterestStats")
        .withIndex("by_topic", (q) => q.eq("topicId", topic._id))
        .first();

      if (existingStats) {
        await ctx.db.patch(existingStats._id, {
          totalInterestedUsers,
          involvedUsers,
          interestToInvolvementRate,
          lastUpdated: now,
          isActive: topic.isActive,
        });
      } else {
        await ctx.db.insert("topicInterestStats", {
          topicId: topic._id,
          totalInterestedUsers,
          temporaryInterestUsers: 0,
          involvedUsers,
          interestToInvolvementRate,
          lastUpdated: now,
          isActive: topic.isActive,
        });
      }
    }
  },
});

export const getInterestInvolvementMetrics = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { limit } = args;
    const stats = await ctx.db.query("interestStats").order("desc").take(limit ?? 20);

    const results = [];
    for (const stat of stats) {
      const interest = await ctx.db.get(stat.interestId);
      if (interest) {
        results.push({
          ...stat,
          interestName: interest.name,
          interestDescription: interest.description,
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

export const getInterestOpportunities = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 10;

    const stats = await ctx.db
      .query("interestStats")
      .withIndex("by_total_interested", (q) => q.gte("totalInterestedUsers", 5))
      .filter((q) => q.lt(q.field("interestToInvolvementRate"), 30))
      .take(limit);

    const results = [];
    for (const stat of stats) {
      const interest = await ctx.db.get(stat.interestId);
      if (interest) {
        results.push({
          ...stat,
          interestName: interest.name,
          opportunityScore: (stat.totalInterestedUsers - stat.involvedUsers) * (100 - stat.interestToInvolvementRate) / 100,
        });
      }
    }

    return results.sort((a, b) => b.opportunityScore - a.opportunityScore);
  },
});

export const getHierarchical = query({
  args: {
    activeOnly: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    let interests = await ctx.db.query("interests").collect();

    if (args.activeOnly ?? true) {
      interests = interests.filter((i) => i.isActive === true);
    }

    // Build hierarchy
    type InterestWithChildren = Doc<"interests"> & {
      children: InterestWithChildren[];
    };
    const interestMap = new Map(
      interests.map(
        (i) =>
          [i._id, { ...i, children: [] as InterestWithChildren[] }] as [
            Id<"interests">,
            InterestWithChildren,
          ],
      ),
    );
    const rootInterests: InterestWithChildren[] = [];

    for (const interest of interests) {
      const interestWithChildren = interestMap.get(interest._id)!;

      if (
        interest.parentInterestIds &&
        interest.parentInterestIds.length > 0
      ) {
        for (const parentId of interest.parentInterestIds) {
          if (interestMap.has(parentId)) {
            interestMap.get(parentId)!.children.push(interestWithChildren);
          }
        }
      } else {
        rootInterests.push(interestWithChildren);
      }
    }

    return rootInterests;
  },
});
