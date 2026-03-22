import { v } from "convex/values";
import { mutation } from "../_generated/server";

export const seed = mutation({
  args: {},
  handler: async (ctx) => {
    // Seed interests first (for user profiles)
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

    // Seed comprehensive topics
    const topics = [
      {
        name: "Artificial Intelligence & Machine Learning",
        description: "Exploring the impact of AI on society, ethics, and future technology",
        icon: "🤖",
        category: "Technology",
        keywords: ["AI", "machine learning", "automation", "ethics", "neural networks"],
        vocabulary: ["algorithm", "neural network", "deep learning", "automation", "singularity"],
        questions: [
          "How will AI change job markets in the next decade?",
          "What ethical guidelines should govern AI development?",
          "Can AI truly understand human emotions?",
          "Should we regulate AI research?"
        ],
        options: [
          "Debate AI ethics scenarios",
          "Discuss personal AI experiences",
          "Predict future AI applications",
          "Analyze AI in current media"
        ],
        difficulty: "intermediate"
      },
      {
        name: "Climate Change & Sustainability",
        description: "Environmental challenges and sustainable solutions for our planet",
        icon: "🌍",
        category: "Environment",
        keywords: ["climate", "sustainability", "renewable energy", "carbon footprint", "conservation"],
        vocabulary: ["carbon neutral", "renewable energy", "sustainability", "ecosystem", "greenhouse effect"],
        questions: [
          "What individual actions most effectively combat climate change?",
          "Should governments mandate environmental policies?",
          "Can technology solve our environmental crisis?",
          "How does climate change affect different regions?"
        ],
        options: [
          "Share local environmental initiatives",
          "Discuss sustainable lifestyle changes",
          "Analyze climate news and policies",
          "Brainstorm green innovations"
        ],
        difficulty: "beginner"
      },
      {
        name: "Digital Nomad Lifestyle",
        description: "Remote work, travel, and the future of work-life balance",
        icon: "🏝️",
        category: "Lifestyle",
        keywords: ["remote work", "travel", "digital nomad", "location independence", "freelancing"],
        vocabulary: ["digital nomad", "remote work", "location independent", "freelance", "workation"],
        questions: [
          "Is remote work the future of all industries?",
          "What skills are essential for digital nomads?",
          "How does nomadic life affect relationships?",
          "Which countries are best for remote work?"
        ],
        options: [
          "Share remote work stories",
          "Discuss travel planning strategies",
          "Compare work-life balance approaches",
          "Analyze remote work tools"
        ],
        difficulty: "beginner"
      },
      {
        name: "Modern Architecture & Urban Design",
        description: "Contemporary buildings, sustainable cities, and architectural innovation",
        icon: "🏗️",
        category: "Design",
        keywords: ["architecture", "urban design", "sustainable building", "modern design", "city planning"],
        vocabulary: ["sustainable architecture", "urban planning", "minimalist design", "green building", "smart city"],
        questions: [
          "Should cities prioritize cars or pedestrians?",
          "How can architecture address social inequality?",
          "What makes a building timeless vs trendy?",
          "Is sustainable architecture affordable?"
        ],
        options: [
          "Analyze local architecture",
          "Discuss dream home designs",
          "Debate urban planning decisions",
          "Share architectural photography"
        ],
        difficulty: "intermediate"
      },
      {
        name: "Global Culinary Traditions",
        description: "Food culture, cooking techniques, and culinary heritage around the world",
        icon: "🍳",
        category: "Culture",
        keywords: ["cooking", "food culture", "cuisine", "culinary traditions", "gastronomy"],
        vocabulary: ["culinary", "gastronomy", "cuisine", "authentic", "fusion cooking"],
        questions: [
          "How does food preserve cultural identity?",
          "Should culinary traditions evolve or stay authentic?",
          "What role does food play in social gatherings?",
          "Is fusion cooking cultural appreciation or appropriation?"
        ],
        options: [
          "Share favorite family recipes",
          "Discuss food travel experiences",
          "Analyze cooking show techniques",
          "Compare regional food cultures"
        ],
        difficulty: "beginner"
      },
      {
        name: "Space Exploration & Astronomy",
        description: "The cosmos, space missions, and humanity's future among the stars",
        icon: "🚀",
        category: "Science",
        keywords: ["space", "astronomy", "exploration", "planets", "cosmos", "NASA"],
        vocabulary: ["light year", "galaxy", "orbit", "astronautical", "extraterrestrial"],
        questions: [
          "Should we prioritize space exploration over Earth's problems?",
          "Will humans colonize Mars in our lifetime?",
          "What's the most exciting space discovery?",
          "Is there intelligent life beyond Earth?"
        ],
        options: [
          "Discuss space mission news",
          "Share stargazing experiences",
          "Debate space colonization ethics",
          "Analyze sci-fi vs reality"
        ],
        difficulty: "intermediate"
      },
      {
        name: "Financial Markets & Investment",
        description: "Stock markets, cryptocurrency, personal finance, and economic trends",
        icon: "📈",
        category: "Business",
        keywords: ["investing", "stocks", "cryptocurrency", "finance", "economics", "trading"],
        vocabulary: ["portfolio", "diversification", "bull market", "cryptocurrency", "ROI"],
        questions: [
          "Should everyone learn to invest in stocks?",
          "Is cryptocurrency the future of money?",
          "How do economic cycles affect daily life?",
          "What's better: saving or investing?"
        ],
        options: [
          "Discuss investment strategies",
          "Analyze market news trends",
          "Share financial learning resources",
          "Debate economic policies"
        ],
        difficulty: "advanced"
      },
      {
        name: "Mental Health & Wellness",
        description: "Psychological well-being, stress management, and modern mental health challenges",
        icon: "🧠",
        category: "Wellness",
        keywords: ["mental health", "wellness", "psychology", "stress", "mindfulness", "therapy"],
        vocabulary: ["mindfulness", "cognitive behavioral therapy", "burnout", "resilience", "self-care"],
        questions: [
          "How has social media affected mental health?",
          "Should mental health education be mandatory in schools?",
          "What's the difference between stress and burnout?",
          "Is self-care selfish or necessary?"
        ],
        options: [
          "Share wellness strategies",
          "Discuss mental health stigma",
          "Analyze workplace wellness programs",
          "Compare cultural approaches to mental health"
        ],
        difficulty: "beginner"
      }
    ];

    for (const topic of topics) {
      const existing = await ctx.db
        .query("topics")
        .withIndex("by_name", (q) => q.eq("name", topic.name))
        .unique();

      if (!existing) {
        await ctx.db.insert("topics", {
          ...topic,
          childTopicIds: [],
          relatedTopicIds: [],
          isActive: true,
          usageCount: 0
        });
      }
    }
  },
});
