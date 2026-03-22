import { v } from "convex/values";
import { mutation } from "../_generated/server";
import { Id } from "../_generated/dataModel";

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

    // Seed comprehensive topics with hierarchy
    const topics = [
      {
        name: "Technology",
        description: "Broad category covering all aspects of technology and digital innovation",
        icon: "💻",
        category: "Technology",
        keywords: ["technology", "digital", "innovation", "software", "hardware"],
        vocabulary: ["technology", "digital", "innovation", "software", "hardware"],
        questions: [
          "How has technology changed daily life in the past decade?",
          "What technological advancement excites you most?",
          "Should there be limits on technological development?",
          "How do you stay updated with tech trends?"
        ],
        options: [
          "Discuss favorite tech gadgets",
          "Debate technology's impact on society",
          "Share tech learning resources",
          "Analyze emerging technologies"
        ],
        difficulty: "beginner"
      },
      {
        name: "Artificial Intelligence & Machine Learning",
        description: "Exploring the impact of AI on society, ethics, and future technology",
        icon: "🤖",
        category: "Technology",
        keywords: ["AI", "machine learning", "automation", "ethics", "neural networks"],
        vocabulary: ["algorithm", "neural network", "deep learning", "automation", "singularity"],
        questions: [
          "How will AI change job markets in next decade?",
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
        name: "Natural Language Processing",
        description: "How computers understand and generate human language",
        icon: "🗣️",
        category: "Technology",
        keywords: ["NLP", "language models", "text analysis", "chatbots", "translation"],
        vocabulary: ["natural language processing", "language model", "sentiment analysis", "chatbot", "translation"],
        questions: [
          "Can machines truly understand language nuance?",
          "How do chatbots affect customer service?",
          "Should students use AI for writing assistance?",
          "What's the future of human-computer conversation?"
        ],
        options: [
          "Test chatbot capabilities",
          "Discuss AI writing tools",
          "Analyze language model outputs",
          "Share translation experiences"
        ],
        difficulty: "advanced"
      },
      {
        name: "Computer Vision",
        description: "How computers see and interpret visual information",
        icon: "👁️",
        category: "Technology",
        keywords: ["computer vision", "image recognition", "facial recognition", "object detection", "visual AI"],
        vocabulary: ["computer vision", "image recognition", "facial recognition", "object detection", "convolutional neural network"],
        questions: [
          "Is facial recognition technology too invasive?",
          "How can computer vision help disabled people?",
          "Should AI be used in surveillance?",
          "What are the limits of visual AI?"
        ],
        options: [
          "Discuss computer vision applications",
          "Analyze image recognition accuracy",
          "Debate visual AI ethics",
          "Share computer vision projects"
        ],
        difficulty: "advanced"
      },
      {
        name: "Environment",
        description: "Environmental issues, conservation, and sustainability",
        icon: "🌍",
        category: "Environment",
        keywords: ["environment", "conservation", "sustainability", "ecology", "climate"],
        vocabulary: ["environment", "conservation", "sustainability", "ecosystem", "biodiversity"],
        questions: [
          "What's the most pressing environmental issue today?",
          "How can individuals help the environment?",
          "Should governments prioritize economy or environment?",
          "What gives you hope for environmental future?"
        ],
        options: [
          "Share environmental actions",
          "Discuss climate change solutions",
          "Analyze environmental policies",
          "Compare conservation efforts"
        ],
        difficulty: "beginner"
      },
      {
        name: "Climate Change & Sustainability",
        description: "Environmental challenges and sustainable solutions for our planet",
        icon: "🌡️",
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
        name: "Renewable Energy Technologies",
        description: "Solar, wind, hydro, and other clean energy solutions",
        icon: "⚡",
        category: "Environment",
        keywords: ["renewable energy", "solar", "wind power", "hydroelectric", "clean energy"],
        vocabulary: ["photovoltaic", "wind turbine", "hydroelectric dam", "geothermal", "energy storage"],
        questions: [
          "Can renewable energy fully replace fossil fuels?",
          "What's the biggest obstacle to clean energy adoption?",
          "Should governments subsidize renewable energy?",
          "Which renewable technology has most potential?"
        ],
        options: [
          "Discuss renewable energy experiences",
          "Analyze energy policies",
          "Share solar/wind project stories",
          "Debate energy transition strategies"
        ],
        difficulty: "intermediate"
      },
      {
        name: "Wildlife Conservation",
        description: "Protecting endangered species and natural habitats",
        icon: "🦁",
        category: "Environment",
        keywords: ["wildlife", "conservation", "endangered species", "habitat protection", "biodiversity"],
        vocabulary: ["endangered species", "habitat loss", "biodiversity", "conservation", "ecosystem"],
        questions: [
          "Should we prioritize saving charismatic animals over less popular ones?",
          "How effective are zoos in conservation?",
          "Can tourism help or hurt wildlife conservation?",
          "What's the most successful conservation story?"
        ],
        options: [
          "Share wildlife encounters",
          "Discuss conservation strategies",
          "Analyze habitat protection policies",
          "Debate human-wildlife coexistence"
        ],
        difficulty: "intermediate"
      },
      {
        name: "Lifestyle",
        description: "Daily living, personal development, and life choices",
        icon: "🏠",
        category: "Lifestyle",
        keywords: ["lifestyle", "personal development", "daily life", "choices", "wellbeing"],
        vocabulary: ["lifestyle", "personal development", "work-life balance", "mindfulness", "habits"],
        questions: [
          "What does 'successful lifestyle' mean to you?",
          "How do you balance work and personal life?",
          "Should people follow trends or create their own path?",
          "What lifestyle change improved your life most?"
        ],
        options: [
          "Share daily routines",
          "Discuss life philosophies",
          "Analyze lifestyle trends",
          "Compare cultural approaches to living"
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
        name: "Remote Work Tools",
        description: "Software and strategies for effective remote collaboration",
        icon: "🛠️",
        category: "Lifestyle",
        keywords: ["remote tools", "collaboration software", "productivity", "virtual teams", "communication"],
        vocabulary: ["asynchronous communication", "productivity tools", "virtual collaboration", "remote first", "distributed teams"],
        questions: [
          "What's your essential remote work tool?",
          "How do you maintain team cohesion remotely?",
          "Are video calls helpful or exhausting?",
          "What makes remote work successful?"
        ],
        options: [
          "Share favorite remote tools",
          "Discuss virtual meeting strategies",
          "Analyze productivity techniques",
          "Compare remote work setups"
        ],
        difficulty: "intermediate"
      },
      {
        name: "Arts & Culture",
        description: "Creative expression, cultural heritage, and artistic traditions",
        icon: "🎨",
        category: "Arts",
        keywords: ["arts", "culture", "creativity", "artistic expression", "cultural heritage"],
        vocabulary: ["artistic expression", "cultural heritage", "creativity", "fine arts", "performing arts"],
        questions: [
          "Should art be beautiful or meaningful?",
          "How does culture shape artistic expression?",
          "Is digital art 'real' art?",
          "What role should arts play in education?"
        ],
        options: [
          "Share artistic creations",
          "Discuss cultural traditions",
          "Analyze art movements",
          "Compare cultural expressions"
        ],
        difficulty: "beginner"
      },
      {
        name: "Modern Architecture & Urban Design",
        description: "Contemporary buildings, sustainable cities, and architectural innovation",
        icon: "🏗️",
        category: "Arts",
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
        category: "Arts",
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
        name: "Science & Discovery",
        description: "Scientific research, discoveries, and understanding our world",
        icon: "🔬",
        category: "Science",
        keywords: ["science", "research", "discovery", "scientific method", "innovation"],
        vocabulary: ["scientific method", "research", "hypothesis", "experiment", "peer review"],
        questions: [
          "What scientific discovery changed your worldview?",
          "Should scientists be politically active?",
          "How do you distinguish good science from bad?",
          "What field needs more research funding?"
        ],
        options: [
          "Discuss scientific breakthroughs",
          "Analyze research methodologies",
          "Share science news stories",
          "Debate ethical science practices"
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
        name: "Quantum Physics",
        description: "The strange world of quantum mechanics and quantum computing",
        icon: "⚛️",
        category: "Science",
        keywords: ["quantum", "quantum mechanics", "quantum computing", "entanglement", "superposition"],
        vocabulary: ["quantum mechanics", "quantum entanglement", "superposition", "quantum computing", "wave function"],
        questions: [
          "Can anyone truly understand quantum physics?",
          "Will quantum computers break modern encryption?",
          "Is quantum theory complete or are we missing something?",
          "How does quantum mechanics affect daily life?"
        ],
        options: [
          "Discuss quantum concepts",
          "Analyze quantum computing news",
          "Share quantum thought experiments",
          "Debate quantum interpretations"
        ],
        difficulty: "advanced"
      },
      {
        name: "Business & Economics",
        description: "Markets, entrepreneurship, and economic systems",
        icon: "💼",
        category: "Business",
        keywords: ["business", "economics", "entrepreneurship", "markets", "finance"],
        vocabulary: ["entrepreneurship", "market economy", "supply chain", "revenue", "investment"],
        questions: [
          "What makes a business successful today?",
          "Should everyone learn basic economics?",
          "Is entrepreneurship for everyone?",
          "How do economic cycles affect your life?"
        ],
        options: [
          "Discuss business strategies",
          "Analyze market trends",
          "Share entrepreneurial stories",
          "Compare economic systems"
        ],
        difficulty: "beginner"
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

    // First, insert all topics without parent relationships
    const topicIds: Record<string, Id<"topics">> = {};
    for (const topic of topics) {
      const existing = await ctx.db
        .query("topics")
        .withIndex("by_name", (q) => q.eq("name", topic.name))
        .unique();

      if (!existing) {
        const topicId = await ctx.db.insert("topics", {
          ...topic,
          childTopicIds: [],
          relatedTopicIds: [],
          isActive: true,
          usageCount: 0
        });
        topicIds[topic.name] = topicId;
      }
    }

    // Then establish parent-child relationships
    const hierarchy = {
      "Technology": ["Artificial Intelligence & Machine Learning", "Natural Language Processing", "Computer Vision"],
      "Environment": ["Climate Change & Sustainability", "Renewable Energy Technologies", "Wildlife Conservation"],
      "Lifestyle": ["Digital Nomad Lifestyle", "Remote Work Tools"],
      "Arts & Culture": ["Modern Architecture & Urban Design", "Global Culinary Traditions"],
      "Science & Discovery": ["Space Exploration & Astronomy", "Quantum Physics"],
      "Business & Economics": ["Financial Markets & Investment"]
    };

    // Update parent topics with child relationships
    for (const [parentName, childNames] of Object.entries(hierarchy)) {
      if (topicIds[parentName]) {
        const childIds = childNames
          .map(childName => topicIds[childName])
          .filter(Boolean) as Id<"topics">[];
        
        await ctx.db.patch(topicIds[parentName], {
          childTopicIds: childIds
        });
      }
    }

    // Update child topics with parent relationships
    for (const childNames of Object.values(hierarchy)) {
      for (const childName of childNames) {
        const parentName = Object.keys(hierarchy).find(key => 
          hierarchy[key as keyof typeof hierarchy].includes(childName)
        );
        
        if (parentName && topicIds[childName] && topicIds[parentName]) {
          await ctx.db.patch(topicIds[childName], {
            parentTopicId: topicIds[parentName]
          });
        }
      }
    }
  },
});
