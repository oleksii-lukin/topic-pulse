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
    role: v.optional(v.union(v.literal("admin"), v.literal("moderator"), v.literal("user"))), // Access control
    interests: v.array(v.id("interests")),
    temporaryInterests: v.optional(v.array(v.object({ interestId: v.id("interests"), enabled: v.boolean() }))),
    goals: v.array(v.string()),
    preferredLanguages: v.optional(v.array(v.string())), // BCP-47 language codes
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
    activeSessionId: v.optional(v.id("sessions")), // Current active session
    activeDeviceId: v.optional(v.string()), // Current device identifier for multi-device support
  })
    .index("by_clerk_id", ["clerkId"])
    .index("by_email", ["email"])
    .index("by_username", ["username"])
    .index("by_active_session", ["activeSessionId"]),

  interests: defineTable({
    name: v.string(),
    slug: v.string(),
    description: v.optional(v.string()),
    icon: v.optional(v.string()),
    parentInterestIds: v.optional(v.array(v.id("interests"))),
    childInterestIds: v.optional(v.array(v.id("interests"))),
    relatedInterestIds: v.optional(v.array(v.id("interests"))),
    isActive: v.boolean(),
    lastActivatedAsMainAt: v.optional(v.number()),
    lastActivatedAsModifierAt: v.optional(v.number()),
  })
    .index("by_name", ["name"])
    .index("by_slug", ["slug"])
    .index("by_active", ["isActive"])
    .index("by_last_activated_main", ["lastActivatedAsMainAt"])
    .index("by_last_activated_modifier", ["lastActivatedAsModifierAt"]),

  topics: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    icon: v.optional(v.string()), // Icon name or emoji
    interestIds: v.array(v.id("interests")), // Which interests this topic covers
    relatedTopicIds: v.array(v.id("topics")), // Cross-references
    keywords: v.array(v.string()), // AI-relevant search/discovery keywords
    vocabulary: v.array(v.object({
      vocabId: v.id("vocabulary"),
      isPrimary: v.boolean(),
    })), // Associated vocabulary terms with metadata
    questions: v.array(v.string()), // Sample discussion questions
    options: v.array(v.string()), // Multiple choice options for activities
    difficulty: v.optional(v.string()),
    isActive: v.boolean(),
    usageCount: v.number(),
    lastActivatedAsMainAt: v.optional(v.number()),
    lastActivatedAsModifierAt: v.optional(v.number()),
    sessionCount: v.number(),
  })
    .index("by_name", ["name"])
    .index("by_active", ["isActive"])
    .index("by_last_activated_main", ["lastActivatedAsMainAt"])
    .index("by_last_activated_modifier", ["lastActivatedAsModifierAt"]),

  vocabulary: defineTable({
    word: v.string(),
    definitions: v.array(v.object({
      text: v.string(),
      language: v.string(), // BCP-47, e.g. "en", "uk"
      examples: v.array(v.object({
        text: v.string(),
        translation: v.optional(v.string()),
      })),
    })),
  })
    .index("by_word", ["word"]),

  keywords: defineTable({
    term: v.string(),
    definition: v.optional(v.string()),
    cefrLevel: v.optional(v.string()),
  }).index("by_term", ["term"]),

  events: defineTable({
    interestId: v.id("interests"), // The single interest this event slot represents
    topicIds: v.array(v.union(v.id("topics"), v.null())), // Pre-planned topics for this event, index-matched to slots
    role: v.union(v.literal("main"), v.literal("modifier")),
    start: v.number(),
    end: v.number(),
    revealTime: v.optional(v.number()), // When modifier is revealed to users
    revealed: v.optional(v.boolean()), // Whether currently visible
    status: v.string(), // "upcoming", "active", "completed"
    ownerId: v.optional(v.id("users")), // User who created this event
  })
    .index("by_start", ["start"])
    .index("by_status", ["status"])
    .index("by_interest", ["interestId"])
    .index("by_role", ["role"])
    .index("by_owner", ["ownerId"]),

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
  }).index("by_status", ["status"])
    .index("by_eventId", ["eventId"]),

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
    usageCount: v.number(),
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
    topicId: v.id("topics"),
    timestamp: v.number(),
    role: v.union(v.literal("main"), v.literal("modifier")),
    eventId: v.id("events"),
  })
    .index("by_topic", ["topicId"])
    .index("by_timestamp", ["timestamp"])
    .index("by_event", ["eventId"]),

  interestActivationHistory: defineTable({
    interestId: v.id("interests"),
    timestamp: v.number(),
    role: v.union(v.literal("main"), v.literal("modifier")),
    eventId: v.id("events"),
  })
    .index("by_interest", ["interestId"])
    .index("by_timestamp", ["timestamp"])
    .index("by_event", ["eventId"]),

  sessionTopicUsage: defineTable({
    sessionId: v.id("sessions"),
    topicId: v.id("topics"),
    role: v.union(v.literal("main"), v.literal("modifier")),
    participantCount: v.number(),
  })
    .index("by_topic", ["topicId"]),

  topicInterestStats: defineTable({
    topicId: v.id("topics"),
    totalInterestedUsers: v.number(),
    temporaryInterestUsers: v.number(),
    involvedUsers: v.number(),
    interestToInvolvementRate: v.number(),
    lastUpdated: v.number(),
    isActive: v.boolean(),
  })
    .index("by_topic", ["topicId"])
    .index("by_involvement_rate", ["interestToInvolvementRate"])
    .index("by_total_interested", ["totalInterestedUsers"]),

  interestStats: defineTable({
    interestId: v.id("interests"),
    totalInterestedUsers: v.number(),
    temporaryInterestUsers: v.number(),
    involvedUsers: v.number(),
    interestToInvolvementRate: v.number(),
    lastUpdated: v.number(),
    isActive: v.boolean(),
  })
    .index("by_interest", ["interestId"])
    .index("by_involvement_rate", ["interestToInvolvementRate"])
    .index("by_total_interested", ["totalInterestedUsers"]),

  holidayRules: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    icon: v.optional(v.string()),
    image: v.optional(v.string()),
    type: v.union(v.literal("holiday"), v.literal("weekend")),
    color: v.optional(v.string()),
    backgroundColor: v.optional(v.string()),
    backgroundImage: v.optional(v.string()),
    region: v.string(), // e.g., "international", "usa", "ukraine"
    rrule: v.string(), // RRule string for date calculation
    isActive: v.boolean(),
  })
    .index("by_region", ["region"])
    .index("by_active", ["isActive"])
    .index("by_type", ["type"]),

  holidays: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    icon: v.optional(v.string()),
    image: v.optional(v.string()),
    date: v.string(), // YYYY-MM-DD format
    type: v.union(v.literal("holiday"), v.literal("weekend")),
    color: v.optional(v.string()),
    backgroundColor: v.optional(v.string()),
    backgroundImage: v.optional(v.string()),
    isActive: v.boolean(),
    ruleId: v.optional(v.id("holidayRules")), // Link to the rule that generated this
    year: v.number(), // Year this holiday occurs in
  })
    .index("by_date", ["date"])
    .index("by_type", ["type"])
    .index("by_active", ["isActive"])
    .index("by_rule_and_year", ["ruleId", "year"]),
});
