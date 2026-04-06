# Unifying Interests, Topics, and Events — v2 (Revised)

## Problem Summary

The three entities — **interests**, **topics**, and **events** — have diverged across spec, design, and implementation. The original intent was a clear hierarchy:

```
Interests → Topics → Events
(taxonomy)   (content)  (scheduling)
```

Topics accumulated properties that should belong to interests (hierarchy), events lost interest-awareness, and the link between interests and topics was dropped from the schema.

---

## Current State: What's Wrong

### 1. `interests` table is anemic

Only has `name` and `category`. Missing hierarchy (`parentIds`, `childIds`), `description`, `icon`, `isActive`, and activation tracking fields.

### 2. `topics` table is doing the job of interests

Has `parentTopicId`/`parentTopicIds`/`childTopicIds` (hierarchy belongs on interests), `category` (interests concept), and is **missing `interestIds`** — the critical link that design.md specified as `relatedInterests`.

### 3. `events` conflate topics and interests

`mainTopicId` and `modifierIds` reference `topics` table, but the "Main Topic of the Day" is an interest-level concept ("Technology") and modifiers are likewise interest-level ("Culture", "Anime"). The events table also conflates main events and modifier events into a single record with an embedded modifiers array — but they should be separate time-slotted events.

### 4. `interests.ts` has a fragile name-matching hack

[calculateInterestStats](file:///home/alukin/proj/demo/topic-pulse/convex/interests.ts#L21-L29) maps interests to topics by comparing lowercase names. This only works when an interest and topic share the same name.

### 5. Design doc schema ≠ actual schema

Design.md has fields not in schema (`relatedInterests`, `type`), schema has fields not in design (`parentTopicIds`, `childTopicIds`, `lastActivatedAsMainAt`, `sessionCount`, `options`).

---

## Proposed Unified Model

### Tier 1: Interests (Tags / Taxonomy)

High-level, hierarchical labels. Users select them during onboarding. Higher-order interests are promoted as main event themes, lower-order as modifiers.

```diff
 interests: defineTable({
   name: v.string(),
-  category: v.optional(v.string()),
+  slug: v.string(),
+  description: v.optional(v.string()),
+  icon: v.optional(v.string()),
+  parentInterestIds: v.optional(v.array(v.id('interests'))),
+  childInterestIds: v.optional(v.array(v.id('interests'))),
+  relatedInterestIds: v.optional(v.array(v.id('interests'))),
+  isActive: v.boolean(),
+  lastActivatedAsMainAt: v.optional(v.number()),
+  lastActivatedAsModifierAt: v.optional(v.number()),
 })
   .index('by_name', ['name'])
-  .index('by_category', ['category']),
+  .index('by_slug', ['slug'])
+  .index('by_active', ['isActive'])
+  .index('by_last_activated_main', ['lastActivatedAsMainAt'])
+  .index('by_last_activated_modifier', ['lastActivatedAsModifierAt']),
```

> [!NOTE]
> Hierarchy replaces flat `category`. "Tech" becomes a parent interest of "AI", "Web Dev", etc. The `lastActivatedAs*` fields enable sorting/filtering to prioritize non-recently-used interests during admin planning.

---

### Tier 2: Topics (Content-Rich Conversation Prompts)

AI-generated or admin-curated conversation prompts **built from interests**. Pre-planned alongside events by admins. No hierarchy on topics — that lives on interests.

```diff
 topics: defineTable({
   name: v.string(),
   description: v.optional(v.string()),
   icon: v.optional(v.string()),
-  category: v.optional(v.string()),
-  parentTopicId: v.optional(v.id('topics')),
-  parentTopicIds: v.optional(v.array(v.id('topics'))),
-  childTopicIds: v.optional(v.array(v.id('topics'))),
-  relatedTopicIds: v.array(v.id('topics')),
+  interestIds: v.array(v.id('interests')), // Which interests this topic covers
+  relatedTopicIds: v.optional(v.array(v.id('topics'))),
   keywords: v.array(v.string()),
   vocabulary: v.array(v.string()),
   questions: v.array(v.string()),
   options: v.array(v.string()),
   difficulty: v.optional(v.string()),
   isActive: v.boolean(),
   usageCount: v.number(),
   lastActivatedAsMainAt: v.optional(v.number()),   // KEEP
   lastActivatedAsModifierAt: v.optional(v.number()), // KEEP
   sessionCount: v.number(),
 })
```

> [!IMPORTANT]
> Topics have **no `type` field** — any topic can be used in either main or modifier role. The key addition is `interestIds`, which is the bridge that connects topics back to interests. Topics no longer have hierarchy fields; `category` is replaced by `interestIds`.

---

### Tier 3: Events (Single Time Slots)

**Complete rework.** Each event represents a **single time slot bound to a single interest**. Main events and modifier events are separate records that occupy overlapping time ranges.

```diff
 events: defineTable({
-  mainTopicId: v.id('topics'),
-  modifierIds: v.array(v.id('topics')),
+  interestId: v.id('interests'), // The single interest this event slot represents
+  topicIds: v.array(v.id('topics')), // Pre-planned topics for this event
+  role: v.union(v.literal('main'), v.literal('modifier')),
   start: v.number(),
   end: v.number(),
+  revealTime: v.optional(v.number()), // When modifier is revealed to users
+  revealed: v.optional(v.boolean()), // Whether currently visible
   status: v.string(), // "upcoming", "active", "completed"
 })
   .index('by_start', ['start'])
-  .index('by_status', ['status']),
+  .index('by_status', ['status'])
+  .index('by_interest', ['interestId'])
+  .index('by_role', ['role']),
```

**How this works:**
- A **main event** has `role: 'main'`, `start/end` spanning 6 hours
- A **modifier event** has `role: 'modifier'`, `start/end` spanning 2 hours within the main event's window
- All events in the same time range are siblings — no embedded modifiers array
- Same-day events can be mixed based on overlapping time ranges (future possibility)
- **Admin pre-plans topics** alongside events: `topicIds` holds the pre-approved topics for this slot

**Example — one 6-hour pulse:**
```
Event A: { role: "main",     interestId: "Tech",   start: 00:00, end: 06:00, topicIds: [...] }
Event B: { role: "modifier", interestId: "Anime",  start: 00:00, end: 02:00, topicIds: [...] }
Event C: { role: "modifier", interestId: "Travel", start: 02:00, end: 04:00, topicIds: [...] }
Event D: { role: "modifier", interestId: "Music",  start: 04:00, end: 06:00, topicIds: [...] }
```

---

### Sessions: Keep topic references

Sessions reference **topics** and their parent **event**:

```typescript
sessions: defineTable({
  eventId: v.id('events'),
  topicId: v.id('topics'), // The specific topic for this session
  // ... rest unchanged
})
```

---

### New: `interestActivationHistory` table

Counterpart to existing `topicActivationHistory`. Tracks when interests are activated in events.

```typescript
interestActivationHistory: defineTable({
  interestId: v.id('interests'),
  timestamp: v.number(),
  role: v.union(v.literal('main'), v.literal('modifier')),
  eventId: v.id('events'),
})
  .index('by_interest', ['interestId'])
  .index('by_timestamp', ['timestamp'])
  .index('by_event', ['eventId']),
```

---

### New: `interestStats` table

Counterpart to existing `topicInterestStats`. Tracks interest-level engagement metrics.

```typescript
interestStats: defineTable({
  interestId: v.id('interests'),
  totalInterestedUsers: v.number(),
  temporaryInterestUsers: v.number(),
  involvedUsers: v.number(),
  interestToInvolvementRate: v.number(),
  lastUpdated: v.number(),
  isActive: v.boolean(),
})
  .index('by_interest', ['interestId'])
  .index('by_involvement_rate', ['interestToInvolvementRate'])
  .index('by_total_interested', ['totalInterestedUsers']),
```

---

## Summary of Changes

| Table | Change | Rationale |
|---|---|---|
| `interests` | Add hierarchy, `slug`, `description`, `icon`, `isActive`, `lastActivatedAs*` fields | Becomes the taxonomy + scheduling layer |
| `topics` | Remove hierarchy, replace `category` with `interestIds`, keep `lastActivatedAs*` | Content containers linked to interests, no type restriction |
| `events` | **Rework**: single slot per interest, `role` field, `topicIds` for pre-planned topics | Each event = one time slot + one interest. Main/modifier are separate events |
| `sessions` | Keep `topicId` + `eventId` | Session uses one specific pre-planned topic |
| `topicActivationHistory` | **Keep as-is** | Continue tracking topic-level activation |
| `interestActivationHistory` | **New table** | Track interest-level activation separately |
| `topicInterestStats` | **Keep as-is** | Continue tracking topic-level stats |
| `interestStats` | **New table** | Track interest-level stats separately |
| `interests.ts` | Remove name-matching hack, use `interestIds` from topics | Clean foreign key relationship |
| `topics.ts` | Remove all parent/child hierarchy logic | Hierarchy lives on interests now |

---

## How the Flow Works After the Change

```mermaid
graph LR
    subgraph "User Onboarding"
        U[User] -->|selects| I[Interests: Tech, Anime, History]
    end
    
    subgraph "Admin Planning"
        I -->|admin schedules| E["Events: Main=Tech 6h, Mod=Anime 2h"]
        E -->|admin assigns pre-planned| T["Topics: Ethics of AI in Anime"]
    end
    
    subgraph "User-Facing"
        E -->|users see events + topics| J[Users join topics]
        J --> S[Session with vocabulary, questions, etc.]
    end
```

1. **User picks interests** → stored as `v.array(v.id('interests'))` on user
2. **Admin creates events** → each event = one interest + one time slot + role (main/modifier)
3. **Admin assigns pre-planned topics** → AI-generated but admin-approved topics attached to events via `topicIds`
4. **Users see both** → theme/interest for the day AND the specific topics they can join
5. **Session uses topic** → one specific pre-planned topic per session
6. **Matching uses interests** → users matched by overlapping interests

> [!NOTE]
> Topic selector UI should have a comment that main topics should focus on higher-order interests (promoted through sorting) and modifiers should promote lower-level interests. Implementation deferred to later.

---

## Verification Plan

Since this is a design document, verification happens after implementation:

- Schema compiles when `convex dev` runs (user manages dev server)
- Manual review of all Convex function files referencing changed tables
- Existing tests pass (if any)
