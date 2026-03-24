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
      },
      {
        name: "AI Ethics & Society",
        description: "The ethical implications of artificial intelligence and its impact on human society",
        icon: "⚖️",
        category: "Technology",
        keywords: ["AI ethics", "artificial intelligence", "society", "bias", "privacy", "governance"],
        vocabulary: ["algorithmic bias", "AI governance", "ethical AI", "privacy", "autonomous systems"],
        questions: [
          "Should AI have rights?",
          "How do we prevent AI bias?",
          "Is AI surveillance ethical?",
          "What are the limits of AI decision-making?"
        ],
        options: [
          "Debate AI ethics scenarios",
          "Analyze bias in AI systems",
          "Discuss AI governance frameworks",
          "Explore AI privacy implications"
        ],
        difficulty: "advanced"
      },
      {
        name: "Sustainable Technology",
        description: "Green technology solutions for environmental challenges and climate change",
        icon: "🌱",
        category: "Technology",
        keywords: ["sustainable tech", "green technology", "environment", "climate", "innovation"],
        vocabulary: ["sustainable innovation", "green tech", "environmental technology", "clean tech", "eco-friendly"],
        questions: [
          "Can technology solve climate change?",
          "What's the most promising sustainable technology?",
          "Should tech companies focus on sustainability?",
          "How do we balance growth and environmental impact?"
        ],
        options: [
          "Discuss green technology innovations",
          "Analyze sustainable tech solutions",
          "Share eco-friendly tech examples",
          "Debate tech's role in climate solutions"
        ],
        difficulty: "intermediate"
      },
      {
        name: "Digital Privacy & Security",
        description: "Protecting personal data and maintaining security in the digital age",
        icon: "🔒",
        category: "Technology",
        keywords: ["privacy", "security", "data protection", "cybersecurity", "digital rights"],
        vocabulary: ["encryption", "data privacy", "cybersecurity", "digital rights", "surveillance"],
        questions: [
          "Should we sacrifice privacy for security?",
          "How much data should companies collect?",
          "Is online anonymity a right?",
          "What are the biggest digital threats today?"
        ],
        options: [
          "Discuss privacy vs security trade-offs",
          "Analyze data breaches",
          "Share security best practices",
          "Debate digital rights issues"
        ],
        difficulty: "intermediate"
      },
      {
        name: "Climate Science & Policy",
        description: "Understanding climate change science and the policies needed to address it",
        icon: "🏛️",
        category: "Environment",
        keywords: ["climate science", "climate policy", "environmental policy", "regulation", "carbon"],
        vocabulary: ["carbon pricing", "climate policy", "environmental regulation", "emissions trading", "climate adaptation"],
        questions: [
          "Should climate policy be global or local?",
          "How effective are current climate policies?",
          "What's the role of government in climate action?",
          "Can we balance economy and climate goals?"
        ],
        options: [
          "Analyze climate policies",
          "Discuss international climate agreements",
          "Compare regulatory approaches",
          "Debate climate policy effectiveness"
        ],
        difficulty: "advanced"
      },
      {
        name: "Urban Sustainability",
        description: "Creating sustainable cities and communities for the future",
        icon: "🏙️",
        category: "Environment",
        keywords: ["urban sustainability", "smart cities", "green buildings", "urban planning", "sustainable communities"],
        vocabulary: ["smart city", "green building", "urban planning", "sustainable infrastructure", "eco-city"],
        questions: [
          "What makes a city sustainable?",
          "Should cities grow or densify?",
          "How do we make urban areas greener?",
          "What's the future of urban living?"
        ],
        options: [
          "Analyze sustainable city examples",
          "Discuss urban planning strategies",
          "Share green building innovations",
          "Debate urban development approaches"
        ],
        difficulty: "intermediate"
      },
      {
        name: "Remote Work Psychology",
        description: "The psychological aspects of remote work and its impact on human behavior",
        icon: "🧠",
        category: "Lifestyle",
        keywords: ["remote work psychology", "work psychology", "mental health", "work-life balance", "productivity"],
        vocabulary: ["psychological safety", "work-life integration", "remote burnout", "virtual teams", "distributed psychology"],
        questions: [
          "How does remote work affect mental health?",
          "Are we more productive at home?",
          "What's the psychological impact of isolation?",
          "How do we maintain team connection remotely?"
        ],
        options: [
          "Discuss remote work mental health",
          "Share productivity psychology tips",
          "Analyze virtual team dynamics",
          "Compare office vs remote psychology"
        ],
        difficulty: "intermediate"
      },
      {
        name: "Digital Art & NFTs",
        description: "The intersection of art, technology, and digital ownership",
        icon: "🎨",
        category: "Arts",
        keywords: ["digital art", "NFT", "blockchain", "crypto art", "digital creativity"],
        vocabulary: ["non-fungible token", "digital artist", "blockchain art", "crypto art", "digital ownership"],
        questions: [
          "Are NFTs art or speculation?",
          "How has technology changed art?",
          "Should digital art be valued differently?",
          "What's the future of digital creativity?"
        ],
        options: [
          "Discuss NFT art value",
          "Analyze digital art trends",
          "Share digital art examples",
          "Debate art and technology"
        ],
        difficulty: "intermediate"
      },
      {
        name: "Sustainable Finance",
        description: "Financial systems and investments that support environmental and social goals",
        icon: "💰",
        category: "Business",
        keywords: ["sustainable finance", "ESG", "green investing", "impact investing", "ethical finance"],
        vocabulary: ["ESG investing", "green bonds", "impact investing", "sustainable finance", "ethical banking"],
        questions: [
          "Can finance solve climate change?",
          "Should all investments be sustainable?",
          "How do we measure impact?",
          "Is sustainable investing profitable?"
        ],
        options: [
          "Discuss sustainable investment strategies",
          "Analyze ESG performance",
          "Share impact investing examples",
          "Debate finance's role in sustainability"
        ],
        difficulty: "advanced"
      },
      {
        name: "AI Bias & Fairness",
        description: "Understanding and addressing bias in artificial intelligence systems",
        icon: "⚖️",
        category: "Technology",
        keywords: ["AI bias", "algorithmic fairness", "machine learning bias", "ethical AI", "discrimination"],
        vocabulary: ["algorithmic bias", "fairness metrics", "discriminatory AI", "bias mitigation", "equitable AI"],
        questions: [
          "Can AI ever be truly unbiased?",
          "How do we measure AI fairness?",
          "Should AI be used in hiring decisions?",
          "What causes AI bias?"
        ],
        options: [
          "Analyze bias case studies",
          "Discuss fairness frameworks",
          "Share bias detection methods",
          "Debate AI regulation needs"
        ],
        difficulty: "advanced"
      },
      {
        name: "AI in Healthcare",
        description: "Applications of artificial intelligence in medical diagnosis and treatment",
        icon: "🏥",
        category: "Technology",
        keywords: ["AI healthcare", "medical AI", "health technology", "diagnostic AI", "AI medicine"],
        vocabulary: ["medical imaging AI", "diagnostic algorithms", "AI drug discovery", "personalized medicine", "healthcare automation"],
        questions: [
          "Should AI diagnose diseases?",
          "Is AI safe for medical decisions?",
          "How does AI affect doctor-patient relationships?",
          "What are the limits of AI in healthcare?"
        ],
        options: [
          "Discuss AI medical applications",
          "Analyze healthcare AI ethics",
          "Share diagnostic AI examples",
          "Debate AI regulation in medicine"
        ],
        difficulty: "advanced"
      },
      {
        name: "Autonomous Systems",
        description: "Self-operating systems from vehicles to drones and their societal impact",
        icon: "🤖",
        category: "Technology",
        keywords: ["autonomous vehicles", "self-driving cars", "drones", "robotics", "automation"],
        vocabulary: ["autonomous navigation", "self-driving technology", "unmanned aerial vehicles", "robotic automation", "sensor fusion"],
        questions: [
          "Are self-driving cars safe enough?",
          "Who is responsible for autonomous system failures?",
          "Should autonomous weapons be allowed?",
          "How will autonomous systems change jobs?"
        ],
        options: [
          "Discuss autonomous vehicle safety",
          "Analyze robotics ethics",
          "Share automation examples",
          "Debate regulatory frameworks"
        ],
        difficulty: "intermediate"
      },
      {
        name: "Data Privacy Rights",
        description: "Individual rights and protections for personal data in the digital age",
        icon: "🔐",
        category: "Technology",
        keywords: ["data privacy", "privacy rights", "GDPR", "data protection", "personal data"],
        vocabulary: ["data subject rights", "privacy by design", "data minimization", "consent management", "privacy legislation"],
        questions: [
          "Should data privacy be a human right?",
          "How do we protect children's data online?",
          "Is surveillance ever justified?",
          "What rights should we have over our data?"
        ],
        options: [
          "Discuss privacy legislation",
          "Analyze data rights frameworks",
          "Share privacy protection strategies",
          "Debate surveillance ethics"
        ],
        difficulty: "intermediate"
      },
      {
        name: "Climate Adaptation Strategies",
        description: "How communities and ecosystems adapt to changing climate conditions",
        icon: "🌊",
        category: "Environment",
        keywords: ["climate adaptation", "resilience", "climate preparedness", "adaptation planning", "climate resilience"],
        vocabulary: ["adaptive capacity", "climate resilience", "vulnerability assessment", "adaptation measures", "resilience planning"],
        questions: [
          "How do cities adapt to climate change?",
          "Should we build sea walls?",
          "What makes communities climate-resilient?",
          "How do we balance adaptation and mitigation?"
        ],
        options: [
          "Discuss adaptation examples",
          "Analyze resilience strategies",
          "Share climate preparedness plans",
          "Debate adaptation priorities"
        ],
        difficulty: "intermediate"
      },
      {
        name: "Circular Economy",
        description: "Economic systems designed to eliminate waste and maximize resource efficiency",
        icon: "♻️",
        category: "Environment",
        keywords: ["circular economy", "waste reduction", "resource efficiency", "sustainable business", "recycling"],
        vocabulary: ["closed-loop systems", "cradle-to-cradle", "waste-to-value", "resource recovery", "industrial symbiosis"],
        questions: [
          "Can circular economy stop climate change?",
          "Should all products be recyclable?",
          "How do we design for circularity?",
          "Is circular economy profitable?"
        ],
        options: [
          "Discuss circular business models",
          "Analyze waste reduction strategies",
          "Share circular design examples",
          "Debate circular economy policies"
        ],
        difficulty: "intermediate"
      },
      {
        name: "Smart Cities",
        description: "Technology-enabled urban environments for efficiency and quality of life",
        icon: "🏙️",
        category: "Environment",
        keywords: ["smart cities", "urban technology", "IoT cities", "digital infrastructure", "urban innovation"],
        vocabulary: ["urban IoT", "smart infrastructure", "digital twins", "intelligent transportation", "city analytics"],
        questions: [
          "Do smart cities improve quality of life?",
          "How do we protect smart city privacy?",
          "Should all cities become smart?",
          "What makes a city truly smart?"
        ],
        options: [
          "Discuss smart city examples",
          "Analyze urban technology impacts",
          "Share smart city innovations",
          "Debate digital city ethics"
        ],
        difficulty: "intermediate"
      },
      {
        name: "Virtual Team Management",
        description: "Leadership and management strategies for distributed and remote teams",
        icon: "👥",
        category: "Lifestyle",
        keywords: ["remote management", "virtual teams", "distributed leadership", "remote collaboration", "team management"],
        vocabulary: ["asynchronous leadership", "virtual team building", "remote performance management", "distributed coordination", "digital leadership"],
        questions: [
          "How do you manage a team you never see?",
          "Should remote managers work differently?",
          "What makes virtual teams successful?",
          "How do you build culture remotely?"
        ],
        options: [
          "Discuss remote leadership strategies",
          "Analyze virtual team challenges",
          "Share management best practices",
          "Debate remote vs office management"
        ],
        difficulty: "intermediate"
      },
      {
        name: "Digital Wellness",
        description: "Maintaining mental and physical health in an increasingly digital world",
        icon: "📱",
        category: "Lifestyle",
        keywords: ["digital wellness", "screen time", "tech balance", "digital health", "mindful technology"],
        vocabulary: ["digital detox", "screen time management", "tech-life balance", "mindful tech use", "digital boundaries"],
        questions: [
          "How much screen time is too much?",
          "Should we have digital-free days?",
          "Can technology improve mental health?",
          "How do we teach digital wellness?"
        ],
        options: [
          "Discuss digital balance strategies",
          "Analyze screen time impacts",
          "Share wellness apps and tools",
          "Debate technology addiction"
        ],
        difficulty: "beginner"
      },
      {
        name: "Generative Art",
        description: "Art created using algorithms, AI, and computational processes",
        icon: "🎨",
        category: "Arts",
        keywords: ["generative art", "algorithmic art", "AI art", "computational creativity", "digital art"],
        vocabulary: ["algorithmic generation", "procedural art", "AI creativity", "computational aesthetics", "generative design"],
        questions: [
          "Can AI be truly creative?",
          "Is generative art 'real' art?",
          "Should artists use AI tools?",
          "How does generative art change creativity?"
        ],
        options: [
          "Discuss generative art examples",
          "Analyze AI creativity",
          "Share computational art techniques",
          "Debate art and technology ethics"
        ],
        difficulty: "intermediate"
      },
      {
        name: "Interactive Media",
        description: "Digital experiences that respond to user input and participation",
        icon: "🎮",
        category: "Arts",
        keywords: ["interactive media", "immersive experiences", "user experience", "digital interaction", "participatory art"],
        vocabulary: ["user interaction", "immersive design", "interactive storytelling", "participatory media", "responsive design"],
        questions: [
          "What makes media interactive?",
          "Should all art be interactive?",
          "How does interaction change storytelling?",
          "What's the future of interactive experiences?"
        ],
        options: [
          "Discuss interactive examples",
          "Analyze user experience design",
          "Share interactive media projects",
          "Debate participation in art"
        ],
        difficulty: "intermediate"
      },
      {
        name: "Impact Investment",
        description: "Investments that generate both financial returns and positive social/environmental impact",
        icon: "🌍",
        category: "Business",
        keywords: ["impact investing", "social investment", "ethical finance", "social returns", "impact measurement"],
        vocabulary: ["impact metrics", "social return on investment", "blended value", "impact assessment", "social finance"],
        questions: [
          "Can impact investing change the world?",
          "Should all investments have impact goals?",
          "How do we measure social impact?",
          "Is impact investing profitable?"
        ],
        options: [
          "Discuss impact investment strategies",
          "Analyze social impact metrics",
          "Share impact investment examples",
          "Debate measurement challenges"
        ],
        difficulty: "advanced"
      },
      {
        name: "Social Entrepreneurship",
        description: "Business models that address social problems while generating revenue",
        icon: "🤝",
        category: "Business",
        keywords: ["social entrepreneurship", "social business", "impact business", "social innovation", "enterprise for good"],
        vocabulary: ["social enterprise", "double bottom line", "impact business model", "social innovation", "purpose-driven business"],
        questions: [
          "Can business solve social problems?",
          "Should all companies be social enterprises?",
          "How do social enterprises measure success?",
          "Is social entrepreneurship scalable?"
        ],
        options: [
          "Discuss social enterprise examples",
          "Analyze impact business models",
          "Share social innovation stories",
          "Debate business for good ethics"
        ],
        difficulty: "intermediate"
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
          usageCount: 0,
          sessionCount: 0
        });
        topicIds[topic.name] = topicId;
      } else {
        // Use existing topic ID and reset relationships for reseeding
        topicIds[topic.name] = existing._id;
        await ctx.db.patch(existing._id, {
          childTopicIds: [],
          relatedTopicIds: [],
          parentTopicId: undefined,
          parentTopicIds: []
        });
      }
    }

    // Then establish parent-child relationships including multiple parents
    const hierarchy = {
      "Technology": ["Artificial Intelligence & Machine Learning", "Natural Language Processing", "Computer Vision"],
      "Environment": ["Climate Change & Sustainability", "Renewable Energy Technologies", "Wildlife Conservation"],
      "Lifestyle": ["Digital Nomad Lifestyle", "Remote Work Tools"],
      "Arts & Culture": ["Modern Architecture & Urban Design", "Global Culinary Traditions"],
      "Science & Discovery": ["Space Exploration & Astronomy", "Quantum Physics"],
      "Business & Economics": ["Financial Markets & Investment"]
    };

    // Multiple parent relationships for testing
    const multipleParents = {
      "AI Ethics & Society": ["Artificial Intelligence & Machine Learning", "Technology"],
      "Sustainable Technology": ["Technology", "Climate Change & Sustainability"],
      "Digital Privacy & Security": ["Technology", "Artificial Intelligence & Machine Learning"],
      "Climate Science & Policy": ["Climate Change & Sustainability", "Environment"],
      "Urban Sustainability": ["Environment", "Modern Architecture & Urban Design"],
      "Remote Work Psychology": ["Remote Work Tools", "Mental Health & Wellness"],
      "Digital Art & NFTs": ["Arts & Culture", "Technology"],
      "Sustainable Finance": ["Business & Economics", "Climate Change & Sustainability"],
      "AI Bias & Fairness": ["AI Ethics & Society", "Artificial Intelligence & Machine Learning"],
      "AI in Healthcare": ["AI Ethics & Society", "Artificial Intelligence & Machine Learning"],
      "Autonomous Systems": ["AI Ethics & Society", "Technology"],
      "Data Privacy Rights": ["Digital Privacy & Security", "AI Ethics & Society"],
      "Climate Adaptation Strategies": ["Climate Science & Policy", "Environment"],
      "Circular Economy": ["Sustainable Technology", "Climate Change & Sustainability"],
      "Smart Cities": ["Urban Sustainability", "Sustainable Technology"],
      "Virtual Team Management": ["Remote Work Psychology", "Remote Work Tools"],
      "Digital Wellness": ["Remote Work Psychology", "Mental Health & Wellness"],
      "Generative Art": ["Digital Art & NFTs", "Arts & Culture"],
      "Interactive Media": ["Digital Art & NFTs", "Generative Art"],
      "Impact Investment": ["Sustainable Finance", "Business & Economics"],
      "Social Entrepreneurship": ["Impact Investment", "Business & Economics"]
    };

    // Update parent topics with child relationships (single parents)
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

    // Update child topics with single parent relationships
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

    // Update topics with multiple parent relationships
    for (const [topicName, parentNames] of Object.entries(multipleParents)) {
      if (topicIds[topicName]) {
        const parentIds = parentNames
          .map(parentName => topicIds[parentName])
          .filter(Boolean) as Id<"topics">[];
        
        await ctx.db.patch(topicIds[topicName], {
          parentTopicIds: parentIds
        });

        // Also update each parent to include this child (avoid duplicates)
        for (const parentId of parentIds) {
          const parent = await ctx.db.get(parentId);
          if (parent) {
            const existingChildren = parent.childTopicIds || [];
            const newChildId = topicIds[topicName];
            if (!existingChildren.includes(newChildId)) {
              await ctx.db.patch(parentId, {
                childTopicIds: [...existingChildren, newChildId]
              });
            }
          }
        }
      }
    }

    // Handle children of multiple parent topics (topics that have children but are only in multipleParents)
    const multipleParentChildren = {
      "Impact Investment": ["Social Entrepreneurship"],
      "Remote Work Psychology": ["Virtual Team Management", "Digital Wellness"],
      "Digital Art & NFTs": ["Generative Art", "Interactive Media"],
      "AI Ethics & Society": ["AI Bias & Fairness", "AI in Healthcare", "Autonomous Systems"],
      "Digital Privacy & Security": ["Data Privacy Rights"],
      "Climate Science & Policy": ["Climate Adaptation Strategies"],
      "Sustainable Technology": ["Circular Economy", "Smart Cities"]
    };

    for (const [parentName, childNames] of Object.entries(multipleParentChildren)) {
      if (topicIds[parentName]) {
        const childIds = childNames
          .map(childName => topicIds[childName])
          .filter(Boolean) as Id<"topics">[];
        
        // Get current parent to avoid duplicates
        const currentParent = await ctx.db.get(topicIds[parentName]);
        const existingChildren = currentParent?.childTopicIds || [];
        
        // Add only new children
        const newChildren = childIds.filter(childId => !existingChildren.includes(childId));
        
        if (newChildren.length > 0) {
          await ctx.db.patch(topicIds[parentName], {
            childTopicIds: [...existingChildren, ...newChildren]
          });
        }

        // Update children with parent relationship
        for (const childName of childNames) {
          if (topicIds[childName]) {
            const existingParents = multipleParents[childName as keyof typeof multipleParents] || [];
            const parentIds = [topicIds[parentName], ...existingParents.map(p => topicIds[p]).filter(Boolean)];
            await ctx.db.patch(topicIds[childName], {
              parentTopicIds: parentIds
            });
          }
        }
      }
    }
  },
});
