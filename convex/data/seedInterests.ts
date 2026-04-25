import { mutation } from "../_generated/server";
import { Id } from "../_generated/dataModel";

/**
 * Seed data for Interests (Taxonomy) and Topics (Content).
 * This follows the 3-tier model:
 * 1. Interests: Categorical hierarchy (e.g., Technology -> AI)
 * 2. Topics: Specific content containers (e.g., "AI Ethics") linked to one or more Interests.
 * 3. Events: (Not seeded here) Scheduled slots for Interests and Topics.
 */

export const seed = mutation({
  args: {},
  handler: async (ctx) => {
    // --- 1. SEED INTERESTS ---
    const interestsData = [
      { name: "Technology", slug: "tech", icon: "💻", isActive: true },
      { name: "Artificial Intelligence", slug: "ai", icon: "🤖", isActive: true },
      { name: "Software Development", slug: "software", icon: "⚙️", isActive: true },
      { name: "Environment", slug: "environment", icon: "🌍", isActive: true },
      { name: "Sustainability", slug: "sustainability", icon: "🌬️", isActive: true },
      { name: "Climate Science", slug: "climate", icon: "🌡️", isActive: true },
      { name: "Lifestyle", slug: "lifestyle", icon: "🏠", isActive: true },
      { name: "Digital Nomadism", slug: "nomad", icon: "🏝️", isActive: true },
      { name: "Wellness", slug: "wellness", icon: "🧠", isActive: true },
      { name: "Arts & Culture", slug: "arts", icon: "🎨", isActive: true },
      { name: "Architecture", slug: "architecture", icon: "🏗️", isActive: true },
      { name: "Business", slug: "business", icon: "💼", isActive: true },
    ];

    const interestIds: Record<string, Id<"interests">> = {};

    for (const interest of interestsData) {
      const existing = await ctx.db
        .query("interests")
        .withIndex("by_slug", (q) => q.eq("slug", interest.slug))
        .unique();

      if (!existing) {
        const id = await ctx.db.insert("interests", {
          ...interest,
          parentInterestIds: [],
          childInterestIds: [],
          relatedInterestIds: [],
        });
        interestIds[interest.slug] = id;
      } else {
        interestIds[interest.slug] = existing._id;
        await ctx.db.patch(existing._id, interest);
      }
    }

    // --- 2. INTEREST HIERARCHY ---
    const hierarchy = {
      "tech": ["ai", "software"],
      "environment": ["sustainability", "climate"],
      "lifestyle": ["nomad", "wellness"],
      "arts": ["architecture"],
    };

    for (const [parentSlug, childSlugs] of Object.entries(hierarchy)) {
      const parentId = interestIds[parentSlug];
      if (!parentId) continue;

      const children = childSlugs.map((s) => interestIds[s]).filter(Boolean) as Id<"interests">[];

      await ctx.db.patch(parentId, { childInterestIds: children });
      for (const childId of children) {
        await ctx.db.patch(childId, { parentInterestIds: [parentId] });
      }
    }

    // --- 3. SEED TOPICS ---
    const topicsData = [
      {
        name: "AI Ethics & Future",
        description: "Discussing the moral implications of artificial intelligence.",
        icon: "⚖️",
        interestSlugs: ["tech", "ai"],
        difficulty: "intermediate",
        keywords: ["ethics", "robotics", "automation"],
        vocabulary: ["alignment", "bias", "singularity"],
        questions: ["Should AI have rights?", "Can AI ever be creative?"],
        options: ["Debate Scenario A", "Watch AI Short"],
      },
      {
        name: "Climate Action Strategies",
        description: "Effective ways to combat global warming.",
        icon: "🌡️",
        interestSlugs: ["environment", "climate", "sustainability"],
        difficulty: "beginner",
        keywords: ["carbon", "green", "energy"],
        vocabulary: ["net-zero", "emissions", "reforestation"],
        questions: ["What's the best personal action?", "How do cities adapt?"],
        options: ["Calculate Footprint", "Policy Debate"],
      },
      {
        name: "Digital Nomad Hubs",
        description: "Best places to live and work remotely.",
        icon: "🌍",
        interestSlugs: ["lifestyle", "nomad", "business"],
        difficulty: "beginner",
        keywords: ["travel", "remote", "visa"],
        vocabulary: ["coliving", "connectivity", "arbitrage"],
        questions: ["What makes a city great for nomads?", "Is nomad life lonely?"],
        options: ["Share Destinations", "Budget Planning"],
      },
      {
        name: "Modern Urban Architecture",
        description: "How skyscrapers and parks define cities.",
        icon: "🏗️",
        interestSlugs: ["arts", "architecture", "tech"],
        difficulty: "advanced",
        keywords: ["design", "construction", "urban"],
        vocabulary: ["blueprint", "sustainability", "brutalist"],
        questions: ["Should we build up or out?", "What's the future of public spaces?"],
        options: ["Design Workshop", "Photo Tour"],
      },
    ];

    for (const topic of topicsData) {
      const { interestSlugs, vocabulary: vocabWords, ...fields } = topic;
      const linkedInterestIds = interestSlugs.map((s) => interestIds[s]).filter(Boolean) as Id<"interests">[];

      // Resolve or create vocabulary entries
      const resolvedVocabulary = [];
      for (const word of vocabWords) {
        const existingVocab = await ctx.db
          .query("vocabulary")
          .withIndex("by_word", (q) => q.eq("word", word))
          .unique();

        let vocabId;
        if (existingVocab) {
          vocabId = existingVocab._id;
        } else {
          vocabId = await ctx.db.insert("vocabulary", {
            word,
            definitions: [
              {
                text: `Definition for ${word} (Seed)`,
                language: "en",
                examples: [{ text: `Example sentence using ${word}.` }],
              },
            ],
          });
        }
        resolvedVocabulary.push({ vocabId, isPrimary: true });
      }

      const existing = await ctx.db
        .query("topics")
        .withIndex("by_name", (q) => q.eq("name", topic.name))
        .unique();

      const topicPayload = {
        ...fields,
        vocabulary: resolvedVocabulary,
        interestIds: linkedInterestIds,
        relatedTopicIds: [],
        isActive: true,
        usageCount: 0,
        sessionCount: 0,
      };

      if (!existing) {
        await ctx.db.insert("topics", topicPayload);
      } else {
        await ctx.db.patch(existing._id, topicPayload);
      }
    }
  },
});
