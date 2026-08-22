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
    isBot: v.optional(v.boolean()),
    botPresenceState: v.optional(
      v.union(
        v.literal("offline"),
        v.literal("online"),
        v.literal("queued"),
        v.literal("in_session")
      )
    ),
    botBehaviorRuleId: v.optional(v.id("botBehaviorRules")),
    botEnrolledInRunId: v.optional(v.id("simulationRuns")),
    lastRegistrationScanAt: v.optional(v.number()),
  })
    .index("by_clerk_id", ["clerkId"])
    .index("by_email", ["email"])
    .index("by_username", ["username"])
    .index("by_active_session", ["activeSessionId"])
    .index("by_bot", ["isBot"])
    .index("by_bot_presence", ["botPresenceState"]),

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
    interestId: v.id("interests"),
    topicIds: v.array(v.union(v.id("topics"), v.null())),
    role: v.union(v.literal("main"), v.literal("modifier")),
    start: v.number(),
    end: v.number(),
    revealTime: v.optional(v.number()),
    revealed: v.optional(v.boolean()),
    status: v.string(),
    ownerId: v.optional(v.id("users")),
    capacity: v.optional(v.number()),
  })
    .index("by_start", ["start"])
    .index("by_status", ["status"])
    .index("by_interest", ["interestId"])
    .index("by_role", ["role"])
    .index("by_owner", ["ownerId"]),

  eventRegistrations: defineTable({
    eventId: v.id("events"),
    userId: v.id("users"),
    registeredAt: v.number(),
    status: v.union(v.literal("registered"), v.literal("cancelled")),
  })
    .index("by_event", ["eventId"])
    .index("by_user", ["userId"])
    .index("by_event_user", ["eventId", "userId"])
    .index("by_event_status", ["eventId", "status"]),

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
    matchedSessionId: v.optional(v.id("sessions")),
    simulationRunId: v.optional(v.id("simulationRuns")),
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
    color: v.optional(v.string()),
    backgroundColor: v.optional(v.string()),
    backgroundImage: v.optional(v.string()),
    rrule: v.string(), // RRule string for date calculation
    isActive: v.boolean(),
  })
    .index("by_active", ["isActive"]),

  holidays: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    icon: v.optional(v.string()),
    image: v.optional(v.string()),
    date: v.string(), // YYYY-MM-DD format
    color: v.optional(v.string()),
    backgroundColor: v.optional(v.string()),
    backgroundImage: v.optional(v.string()),
    isActive: v.boolean(),
    ruleId: v.optional(v.id("holidayRules")), // Link to the rule that generated this
    year: v.number(), // Year this holiday occurs in
  })
    .index("by_date", ["date"])
    .index("by_active", ["isActive"])
    .index("by_rule_and_year", ["ruleId", "year"]),

  botBehaviorRules: defineTable({
    name: v.string(),
    description: v.string(),
    isBuiltIn: v.boolean(),
    parameters: v.object({
      type: v.union(
        v.literal("rrule"),
        v.literal("periodic"),
        v.literal("always_available")
      ),
      rrule: v.optional(v.string()),
      maxSessionsPerOccurrence: v.optional(v.number()),
      sessionDurationMinutes: v.optional(v.number()),
      joinProbability: v.optional(v.number()),
      sessionsBeforeBreak: v.optional(v.number()),
      offlineMinutes: v.optional(v.number()),
      interestMatchMode: v.optional(
        v.union(
          v.literal("strict"),
          v.literal("loose"),
          v.literal("any")
        )
      ),
      offInterestProbability: v.optional(v.number()),
      registrationBehavior: v.optional(
        v.object({
          enabled: v.boolean(),
          lookAheadDays: v.number(),
          registrationProbability: v.optional(v.number()),
        })
      ),
    }),
  })
    .index("by_name", ["name"]),

  simulationRuns: defineTable({
    status: v.union(
      v.literal("active"),
      v.literal("completed"),
      v.literal("cancelled"),
      v.literal("reset")
    ),
    startTime: v.number(),
    endTime: v.optional(v.number()),
    config: v.object({
      targetBotCount: v.number(),
      selectionStrategy: v.union(v.literal("random"), v.literal("metric_based")),
      targetEventId: v.optional(v.id("events")),
    }),
    stats: v.object({
      enrolledCount: v.number(),
      assignedCount: v.number(),
      leftoverCount: v.number(),
    }),
  })
    .index("by_status", ["status"]),

  botGenerationPrompts: defineTable({
    prompt: v.string(),
    approvedBotIds: v.array(v.id("users")),
    status: v.union(
      v.literal("pending"),
      v.literal("approved"),
      v.literal("discarded")
    ),
    createdBy: v.id("users"),
    createdAt: v.number(),
  })
    .index("by_status", ["status"])
    .index("by_created_at", ["createdAt"]),

  cronLogs: defineTable({
    jobName: v.string(),
    startTime: v.number(),
    endTime: v.number(),
    duration: v.number(),
    status: v.union(
      v.literal("success"),
      v.literal("failed")
    ),
    details: v.optional(v.string()),
    error: v.optional(v.string()),
  })
    .index("by_jobName", ["jobName"])
    .index("by_startTime", ["startTime"])
    .index("by_jobName_startTime", ["jobName", "startTime"]),

  simulationActionLogs: defineTable({
    runId: v.id("simulationRuns"),
    botId: v.optional(v.id("users")),
    actionType: v.union(
      v.literal("enroll"),
      v.literal("unenroll"),
      v.literal("queue_join"),
      v.literal("queue_leave"),
      v.literal("queue_matched"),
      v.literal("event_registration"),
      v.literal("session_created"),
      v.literal("session_completed"),
      v.literal("bot_online"),
      v.literal("bot_offline"),
      v.literal("tick"),
      v.literal("rule_executed"),
      v.literal("run_start"),
      v.literal("run_stop"),
      v.literal("run_reset"),
      v.literal("error"),
    ),
    details: v.optional(v.string()),
    timestamp: v.number(),
    metadata: v.optional(
      v.object({
        eventId: v.optional(v.id("events")),
        sessionId: v.optional(v.id("sessions")),
        queueEntryId: v.optional(v.id("queue")),
        ruleId: v.optional(v.id("botBehaviorRules")),
        ruleType: v.optional(
          v.union(
            v.literal("rrule"),
            v.literal("periodic"),
            v.literal("always_available")
          )
        ),
        error: v.optional(v.string()),
        duration: v.optional(v.number()),
        botsProcessed: v.optional(v.number()),
        cefrLevel: v.optional(v.string()),
      })
    ),
  })
    .index("by_runId", ["runId"])
    .index("by_runId_timestamp", ["runId", "timestamp"])
    .index("by_botId", ["botId"])
    .index("by_actionType", ["actionType"])
    .index("by_timestamp", ["timestamp"]),
});
