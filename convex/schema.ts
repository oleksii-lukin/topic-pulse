import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    clerkId: v.string(),
    email: v.string(),
    name: v.optional(v.string()),
    username: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
    cefrLevel: v.optional(v.string()), // A1-C2
    eloRating: v.number(), // Hidden ELO, default 1200
    role: v.optional(v.union(v.literal("admin"), v.literal("user"))), // Access control
    interests: v.array(v.id("interests")),
    goals: v.array(v.string()),
    weeklyAvailability: v.optional(
      v.array(
        v.object({
          day: v.string(),
          slots: v.array(v.string()),
        })
      )
    ),
    buddies: v.array(v.id("users")), // Mutual buddies
    buddyRequests: v.array(v.id("users")), // Silent outgoing requests
    blacklist: v.array(v.id("users")),
    onboardingComplete: v.boolean(),
    lastActive: v.number(), // Timestamp for online status
    deletedAt: v.optional(v.number()), // Soft delete
  })
    .index("by_clerk_id", ["clerkId"])
    .index("by_email", ["email"])
    .index("by_username", ["username"]),

  interests: defineTable({
    name: v.string(),
    category: v.optional(v.string()),
  })
    .index("by_name", ["name"])
    .index("by_category", ["category"]),

  topics: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    icon: v.optional(v.string()), // Icon name or emoji
    category: v.optional(v.string()), // Main category (e.g., "Technology", "Culture")
    parentTopicId: v.optional(v.id("topics")), // For backward compatibility - single parent
    parentTopicIds: v.optional(v.array(v.id("topics"))), // Multiple parent relationships
    childTopicIds: v.optional(v.array(v.id("topics"))), // Reverse relationship
    relatedTopicIds: v.array(v.id("topics")), // Cross-references
    keywords: v.array(v.string()), // AI-relevant search/discovery keywords (not vocabulary terms)
    vocabulary: v.array(v.string()), // Associated vocabulary terms
    questions: v.array(v.string()), // Sample discussion questions
    options: v.array(v.string()), // Multiple choice options for activities
    difficulty: v.optional(v.string()), // "beginner", "intermediate", "advanced"
    isActive: v.boolean(), // Whether topic is available for matching
    usageCount: v.number(), // Track popularity
    lastActivatedAsMainAt: v.optional(v.number()), // Timestamp when topic's time slot became active as main pulse
    lastActivatedAsModifierAt: v.optional(v.number()), // Timestamp when topic's time slot became active as modifier
    sessionCount: v.number(), // Total number of sessions involving this topic
  })
    .index("by_name", ["name"])
    .index("by_category", ["category"])
    .index("by_parent", ["parentTopicId"])
    .index("by_active", ["isActive"])
    .index("by_last_activated_main", ["lastActivatedAsMainAt"])
    .index("by_last_activated_modifier", ["lastActivatedAsModifierAt"]),

  keywords: defineTable({
    term: v.string(),
    definition: v.optional(v.string()),
    cefrLevel: v.optional(v.string()),
  }).index("by_term", ["term"]),

  events: defineTable({
    mainTopicId: v.id("topics"),
    modifierIds: v.array(v.id("topics")), // 2-hour secret modifiers
    start: v.number(),
    end: v.number(),
    status: v.string(), // "upcoming", "active", "completed"
  })
    .index("by_start", ["start"])
    .index("by_status", ["status"]),

  sessions: defineTable({
    eventId: v.id("events"),
    mainTopicId: v.id("topics"),
    modifierId: v.optional(v.id("topics")),
    participants: v.array(
      v.object({
        userId: v.id("users"),
        speakingTime: v.number(), // in seconds
      })
    ),
    startTime: v.number(),
    endTime: v.optional(v.number()),
    duration: v.number(), // target duration in minutes
    status: v.string(), // "active", "completed", "cancelled"
    deletedAt: v.optional(v.number()), // Soft delete
  }).index("by_status", ["status"]),

  queue: defineTable({
    userId: v.id("users"),
    cefrLevel: v.string(),
    eloRating: v.number(),
    interests: v.array(v.string()),
    joinTime: v.number(),
    eventId: v.id("events"),
    status: v.string(), // "waiting", "matched", "expired"
  })
    .index("by_status", ["status"])
    .index("by_event", ["eventId"]),

  feedback: defineTable({
    sessionId: v.id("sessions"),
    authorId: v.id("users"),
    targetId: v.id("users"),
    rating: v.string(), // "liked", "neutral", "not_liked"
    levelAssessment: v.string(), // "higher", "same", "lower"
  }).index("by_session", ["sessionId"]),

  generationCache: defineTable({
    key: v.string(), // e.g. "main:X:modifier:Y:level:Z"
    content: v.any(),
  }).index("by_key", ["key"]),

  webrtcSignals: defineTable({
    sessionId: v.id("sessions"),
    senderId: v.id("users"),
    receiverId: v.id("users"),
    type: v.string(), // "offer", "answer", "candidate"
    data: v.string(), // JSON stringified signal data
  })
    .index("by_session", ["sessionId"])
    .index("by_receiver", ["receiverId"]),

  adminSettings: defineTable({
    key: v.string(), // e.g. "llm_provider"
    value: v.any(),
  }).index("by_key", ["key"]),

  topicActivationHistory: defineTable({
    topicId: v.id("topics"), // Reference to topic
    timestamp: v.number(), // When activation occurred
    role: v.union(v.literal("main"), v.literal("modifier")), // Activation role
    eventId: v.id("events"), // Reference to event that triggered activation
  })
    .index("by_topic", ["topicId"])
    .index("by_timestamp", ["timestamp"])
    .index("by_event", ["eventId"]),

  sessionTopicUsage: defineTable({
    sessionId: v.id("sessions"), // Reference to session
    topicId: v.id("topics"), // Reference to topic
    role: v.union(v.literal("main"), v.literal("modifier")), // Topic role in session
    participantCount: v.number(), // Number of users who participated with this topic
  })
    .index("by_topic", ["topicId"]),

  topicInterestStats: defineTable({
    topicId: v.id("topics"), // Reference to topic
    totalInterestedUsers: v.number(), // Total users with this topic in interests
    temporaryInterestUsers: v.number(), // Users with temporary interest
    involvedUsers: v.number(), // Users who actually joined sessions with this topic
    interestToInvolvementRate: v.number(), // Percentage of interested users who participated
    lastUpdated: v.number(), // Timestamp of last calculation
    category: v.string(), // Topic category for filtering
    isActive: v.boolean(), // Whether topic is currently active
  })
    .index("by_topic", ["topicId"])
    .index("by_category", ["category"])
    .index("by_involvement_rate", ["interestToInvolvementRate"])
    .index("by_total_interested", ["totalInterestedUsers"]),
});
