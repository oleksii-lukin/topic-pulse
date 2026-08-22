# Design Document: Bot Swarm Simulation

## Overview

The Bot Swarm Simulation feature adds synthetic user profiles to Topic Pulse for idea validation. Bots live in the existing `users` table, appear in all real-site UI, and exercise the same Convex functions real users do. A server-side Bot_Orchestrator drives their behavior via scheduled Convex functions.

---

## Architecture

```
Admin Dashboard (/admin/simulation)
        │
        ▼
Bot_Orchestrator (Convex internal actions)
        │
        ├── enrollBot / unenrollBot (internal)
        ├── executeRule (scheduled per-bot)
        ├── goOnline / goOffline (internal, no real-user equivalent)
        │
        ▼
User_Facing_Actions (same as real users, with isBot bypass)
   joinQueue · leaveQueue · register · withdraw
        │
        ▼
Existing tables: users · queue · sessions · queue gets simulationRunId
        │
        ▼
PostHog (analytics events)
```

---

## Schema Changes

### 1. `users` table — add fields

```ts
isBot: v.optional(v.boolean()),           // true for all bot profiles
botPresenceState: v.optional(             // current state
  v.union(
    v.literal("offline"),
    v.literal("online"),
    v.literal("queued"),
    v.literal("in_session")
  )
),
botBehaviorRuleId: v.optional(v.id("botBehaviorRules")), // assigned rule
botEnrolledInRunId: v.optional(v.id("simulationRuns")),  // active run
lastRegistrationScanAt: v.optional(v.number()),          // timestamp of last registration pass
```

New indexes on `users` table (added alongside `by_clerk_id`, `by_email`, etc.):

```ts
.index("by_bot", ["isBot"])
.index("by_bot_presence", ["botPresenceState"])
```

### 2. New table: `botBehaviorRules`

```ts
botBehaviorRules: defineTable({
  name: v.string(),
  description: v.string(),
  isBuiltIn: v.boolean(),
  parameters: v.object({
    type: v.union(
      v.literal("rrule"),           // calendar-based schedule; optional probability per occurrence
      v.literal("periodic"),        // rapid cycle: join N sessions, offline M minutes, repeat
      v.literal("always_available") // manual admin control only, no auto-scheduling
    ),
    // rrule type — uses RRule string (same library as holidayRules)
    rrule: v.optional(v.string()),                    // e.g. "FREQ=WEEKLY;BYDAY=TU,TH;BYHOUR=18,19,20,21"
    maxSessionsPerOccurrence: v.optional(v.number()), // sessions to join per scheduled trigger
    sessionDurationMinutes: v.optional(v.number()),   // how long before going offline again
    joinProbability: v.optional(v.number()),          // 0.0–1.0; omit or 1.0 = always joins when triggered
                                                      // e.g. 0.3 = 30% chance to join each occurrence
    // periodic type — for rapid simulation cycling, no calendar awareness
    sessionsBeforeBreak: v.optional(v.number()),
    offlineMinutes: v.optional(v.number()),
    // interest-based event filtering (applies to both queue joining and registration)
    interestMatchMode: v.optional(v.union(
      v.literal("strict"),  // only events whose interestId is in bot's interests array
      v.literal("loose"),   // prefers matching interests; may join others at offInterestProbability
      v.literal("any")      // joins any available event regardless of interest
    )),                     // defaults to "strict" when omitted
    offInterestProbability: v.optional(v.number()), // 0.0–1.0; only used when interestMatchMode="loose"
                                                    // e.g. 0.1 = 10% chance to join off-interest events
    // registration behavior for future/planned events (runs on a separate daily cadence)
    registrationBehavior: v.optional(v.object({
      enabled: v.boolean(),                           // whether this bot registers for future events
      lookAheadDays: v.number(),                      // how far ahead to scan for upcoming events
      registrationProbability: v.optional(v.number()) // 0.0–1.0; defaults to 1.0
    })),
  }),
})
.index("by_name", ["name"])
```

**Rule type comparison:**

| Type | Use case | Calendar-aware | Probabilistic |
|---|---|---|---|
| `rrule` | Realistic user schedules (evenings, weekends, specific days) | Yes | Optional via `joinProbability` |
| `periodic` | Rapid simulation cycling (join 2 sessions, break 30 min, repeat) | No | No |
| `always_available` | Manual admin control only | No | No |

**`joinProbability` on `rrule` type** — when set, the RRule defines the *eligible window* and the probability decides whether the bot actually joins within that window. This allows realistic "sometimes skips" behavior without needing a separate rule type. The old standalone `probabilistic` type is replaced by `rrule` with `FREQ=HOURLY` and a `joinProbability`.

### 3. `queue` table — add field

```ts
simulationRunId: v.optional(v.id("simulationRuns")),  // links queue entry to run for cleanup
```

### 4. New table: `simulationRuns`

```ts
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
.index("by_status", ["status"])
```

---

## New Convex Files

### `convex/bots.ts` — Bot state management (internal mutations only)

Bot-specific internal mutations for presence state (no real-user equivalent):

- `goOnline(botId)` — sets `botPresenceState: "online"`, updates `lastActive`
- `goOffline(botId)` — sets `botPresenceState: "offline"`

These are internal mutations, NOT User_Facing_Actions — real users have no "go offline" action. The Bot_Orchestrator calls these directly before triggering queue actions.

**Queue and registration operations reuse existing mutations with `isBot` bypass:**

- `api.queue.joinQueue({ eventId, isBot: true, botUserId })` — passes `isBot` param to skip Clerk auth and operate on the bot's userId directly.
- `api.queue.leaveQueue({ eventId, isBot: true, botUserId })` — same bypass; deletes the entry.
- `api.eventRegistration.register({ eventId, isBot: true, botUserId })` — registers a bot for a future event, implemented in `convex/eventRegistration.ts`. Same function real users call via `useRegistration` hook.
- `api.eventRegistration.withdraw({ eventId, isBot: true, botUserId })` — withdraws a bot's registration. Same function real users call.

The `matchUsers` internal mutation in `convex/queue.ts` is the existing Matching_Engine — no changes needed for bots to flow through it. The cron runs every 10s and picks up bot queue entries naturally; simulation runs do not modify the cron.

**No feedback submissions for bots.** Bot social relations (buddies, blacklist) and ELO ratings are static and pre-defined at profile generation time.

### `convex/botOrchestrator.ts` — Internal orchestration

Internal actions only (not callable from public API):

- `enrollBot(botId, runId)` — marks bot as enrolled, starts rule execution
- `unenrollBot(botId)` — admin force-remove; expires queue entry directly (no user-facing equivalent)
- `bulkEnroll(runId, count, strategy)` — convenience wrapper calling enrollBot N times
- `executeRule(botId)` — reads bot's behavior rule, decides next action, schedules next tick
- `checkBotOnlySession(sessionId)` — detects Bot_Only_Session, schedules fast-completion
- `completeBotSession(sessionId)` — ends session without feedback submission
- `emitAnalytics(event, properties)` — sends PostHog event

**Batch operations** (internal mutations, one Convex call per operation type):

- `clearQueueByRunId(runId)` — deletes all waiting queue entries with matching `simulationRunId` (no PostHog events emitted)
- `removeBotParticipantsFromSessions(runId)` — removes bot participants from active sessions in one pass

### `convex/simulationRuns.ts` — Run lifecycle

- `startRun(config)` — creates simulationRuns record, calls bulkEnroll
- `stopRun(runId)` — cancels run, expires all bot queue entries
- `resetRun(runId)` — expires queues, removes bots from sessions, marks reset
- `getRun(runId)` — query
- `listRuns()` — query for dashboard

### `convex/botProfiles.ts` — Profile management

- `approveBotProfiles(promptId, selectedProfiles)` — saves approved AI-generated profiles to `users` table, updates prompt record
- `listBots(filters)` — admin query with presence state, rule, run filters
- `assignRule(botId, ruleId)` — assigns behavior rule to bot
- `listRules()` — returns all behavior rules
- `createRule(params)` — creates custom rule
- `deleteRule(ruleId)` — deletes non-built-in rule, unassigns from bots
- `listGenerationPrompts()` — returns prompt history with status and approved bot IDs

### `app/api/generate-bot-profiles/route.ts` — AI generation endpoint

- Accepts admin's natural language prompt
- Calls `generateAIResponse()` from `lib/ai/utils.ts` with a structured system prompt
- Returns candidate profile array for admin preview
- Does NOT save anything — saving happens only after admin approval via `approveBotProfiles`

---

## Bot Behavior Rule Execution

### Execution Strategy: Single Orchestrator Cron (Recommended for MVP)

Rather than one scheduled function per bot, a **single cron job** runs every 5 minutes and evaluates all enrolled bots in one pass. This is simpler to debug, uses far fewer Convex scheduled function slots, and is well within free tier limits.

**Free tier math (worst case):**
- 1 cron tick every 5 min = 288 ticks/day = ~8,640/month
- Each tick processes up to 50 active bots: ~432,000 mutation calls/month
- Well within the ~1M function call free tier limit

**Trade-off:** Per-bot timing precision is ±5 minutes instead of exact. Acceptable for simulation purposes.

**Alternative (per-bot scheduled functions):** Each enrolled bot gets its own Convex scheduled function that reschedules itself after each tick. More precise timing, but 50 pending scheduled jobs at all times and harder to debug. Suitable if precise timing becomes a requirement later.

### Cron-based `executeRule` pseudocode

```
// Runs every 5 minutes via convex/crons.ts
botOrchestratorTick():
  1. Query all enrolled bots (botEnrolledInRunId is set)
  2. For each bot:
     a. Read bot's assigned rule + bot's interests array
     b. Read bot's current presenceState + session history

     === QUEUE JOIN PASS ===
     c. Decide action based on rule type:
        - rrule:         parse rrule string; check if now falls within an occurrence window
                         if yes and joinProbability check passes:
                           select candidate live events filtered by interestMatchMode
                           → call goOnline (internal)
                           → call api.queue.joinQueue({eventId, isBot: true, botUserId})
                           track sessionsThisOccurrence; if >= maxSessionsPerOccurrence → goOffline
        - periodic:      if sessionsThisCycle < sessionsBeforeBreak:
                           apply interestMatchMode to select event
                           → call goOnline, then api.queue.joinQueue(...)
                         else → call goOffline, schedule resume after offlineMinutes
        - always_available: no-op

     === REGISTRATION PASS (runs once per day per bot, not every tick) ===
     d. If registrationBehavior.enabled AND lastRegistrationScanAt < 24h ago:
          scan upcoming events within lookAheadDays
          filter by interestMatchMode
          for each candidate event not already registered:
            roll registrationBehavior.registrationProbability
            if pass → call api.eventRegistration.register({eventId, isBot: true, botUserId})
          update bot's lastRegistrationScanAt timestamp
```

This requires adding `lastRegistrationScanAt: v.optional(v.number())` to the `users` table bot fields.

```
executeRule(botId):
  1. Read bot's assigned rule + bot's interests array
  2. Read bot's current presenceState + session history

  === QUEUE JOIN PASS (per rule schedule) ===
  3. Decide action based on rule type:
     - rrule:         parse rrule string; compute next occurrence(s) from now
                      if current time matches an occurrence window:
                        if joinProbability set: roll; if fail → skip, schedule next tick
                        select candidate live events:
                          if interestMatchMode="strict": only events matching bot's interests
                          if interestMatchMode="loose":  prefer matching; roll offInterestProbability for others
                          if interestMatchMode="any":    all live events
                        → call goOnline (internal)
                        → call api.queue.joinQueue({eventId, isBot: true, botUserId}) for selected event
                        track sessionsThisOccurrence; if >= maxSessionsPerOccurrence → goOffline
                      else → schedule next executeRule tick at next occurrence start
     - periodic:      if sessionsThisCycle < sessionsBeforeBreak:
                        apply interestMatchMode to select event
                        → call goOnline, then api.queue.joinQueue(...)
                      else → call goOffline, schedule resume after offlineMinutes
     - always_available: no-op (admin controls manually)

  === REGISTRATION PASS (daily cadence, independent of queue pass) ===
  4. If registrationBehavior.enabled:
       scan upcoming events within lookAheadDays
       filter by interestMatchMode (same logic as queue pass)
       for each candidate event not already registered:
         roll registrationBehavior.registrationProbability (default 1.0)
         if pass → call api.eventRegistration.register({eventId, isBot: true, botUserId})
       schedule next registration pass in 24 hours

  5. Schedule next executeRule queue-join tick (interval depends on rule type)
```

---

## Bot_Only_Session Fast-Completion

When the Matching_Engine creates a session:

1. `checkBotOnlySession` is called (triggered by session creation hook or cron)
2. Checks all `session.participants` — if every `userId` has `isBot: true`
3. Schedules `completeBotSession` after `adminSettings["botSessionDurationMs"]` (default 5000ms)
4. `completeBotSession`:
   - Sets session `status: "completed"`, records `endTime`
   - No feedback is submitted — bot social relations and ELO are static

---

## Admin Force-Remove vs Behavior Rule Offline

| Trigger | Mechanism | Rationale |
|---|---|---|
| Behavior rule says "go offline" | Calls `goOffline` internal mutation | No real-user "go offline" action exists |
| Admin removes bot from pool | Internal `unenrollBot` action | No real-user equivalent; admin override |

---

## Session Room UI — Bot Tile Behavior

Bots appear in the session video grid like real users. Since bots have no camera or microphone, their tile renders their `avatarUrl` as a static image fallback — the same behavior as a real user who has disabled their camera. No special-casing is needed in the session UI; the existing "camera off" fallback path handles this automatically.

---

## Simulation Dashboard — `/admin/simulation`

New page added to existing admin panel. Uses Convex `useQuery` for live updates (Convex reactivity handles the ≤5s refresh requirement automatically).

**Sections:**
1. **Profile Generator** — text prompt input, AI preview panel (candidate profiles), approve/regenerate/discard controls, prompt history
2. **Run Controls** — start new run (bot count, strategy, event), stop/reset active run
3. **Run History** — list of past runs with key metrics
4. **Bot Pool Table** — per-bot: name, CEFR, ELO, presenceState, assigned rule, session ID, enroll/unenroll toggle
5. **Rule Manager** — list/create/edit/delete behavior rules

---

## Bot Profile Generation

### AI-Driven Generation Flow

Bot profiles are created via an AI generation workflow, not random data. The admin writes a natural language prompt describing the user story, the AI generates one or more profiles, the admin reviews and approves or regenerates before any profile is saved.

**Flow:**

```
Admin writes prompt
        │
        ▼
POST /api/generate-bot-profiles
  → calls generateAIResponse() from lib/ai/utils.ts
  → returns structured JSON: array of candidate profiles
        │
        ▼
Admin sees preview in dashboard (name, CEFR, interests, bio, behavior suggestion)
        │
        ├── Approve → saves profiles to users table + saves prompt to botGenerationPrompts
        ├── Regenerate → re-runs AI with same or edited prompt
        └── Discard → nothing saved
```

**Example prompts:**
- `"generate me a woman medic serving in the military who likes to chat on weekends"`
- `"generate 10 profiles for students who join sessions when they have free time during the week"`
- `"generate 5 profiles for developers improving English for business, available once or twice in the evening"`

**AI prompt to system:** The API route sends the admin's natural language description plus a structured schema instruction, asking the AI to return a JSON array of profiles with: `name`, `bio`, `cefrLevel`, `eloRating`, `interests` (matched to existing interest slugs), `suggestedBehaviorRule` (one of the built-in rule types), `avatarSeed`.

### New table: `botGenerationPrompts`

Stores every generation request for audit and reuse:

```ts
botGenerationPrompts: defineTable({
  prompt: v.string(),                          // admin's original text
  approvedBotIds: v.array(v.id("users")),      // IDs of profiles the admin approved
  status: v.union(
    v.literal("pending"),    // awaiting admin review
    v.literal("approved"),   // at least one profile approved
    v.literal("discarded"),  // admin discarded all
  ),
  createdBy: v.id("users"),
  createdAt: v.number(),
})
.index("by_status", ["status"])
.index("by_created_at", ["createdAt"])
```

### Bot profile fields (set at approval time)

- `clerkId`: synthetic ID prefixed `bot_` (e.g. `bot_abc123`) — never authenticated via Clerk
- `name`: from AI response
- `avatarUrl`: deterministic avatar from DiceBear using `avatarSeed` from AI response
- `cefrLevel`: from AI response
- `eloRating`: from AI response (or derived from cefrLevel if not specified)
- `interests`: matched from AI-suggested interest slugs to existing `interests` table IDs
- `isBot: true`
- `onboardingComplete: true` (so they appear as full users in the UI)
- `botPresenceState: "offline"` (initial state)
- `botBehaviorRuleId`: pre-assigned from AI's `suggestedBehaviorRule` if a matching built-in exists

---

## Built-in Behavior Rule Templates

| Name | Type | RRule | joinProbability |
|---|---|---|---|
| Session Cycler | periodic | — | — |
| Evening Learner | rrule | `FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR;BYHOUR=18,19,20,21` | 1.0 (always) |
| Weekend Chatter | rrule | `FREQ=WEEKLY;BYDAY=SA,SU;BYHOUR=10,11,12,13,14,15` | 1.0 (always) |
| Casual Browser | rrule | `FREQ=HOURLY` | 0.2 (20% per hour) |

**Example row — "join 2 times a week in the evening, but only 30% of the time":**
```json
{
  "name": "Occasional Evening Learner",
  "description": "Eligible on weekday evenings, joins ~30% of the time",
  "isBuiltIn": false,
  "parameters": {
    "type": "rrule",
    "rrule": "FREQ=WEEKLY;COUNT=2;BYDAY=MO,TU,WE,TH,FR;BYHOUR=18,19,20,21",
    "joinProbability": 0.3,
    "maxSessionsPerOccurrence": 1,
    "sessionDurationMinutes": 60
  }
}
```

---

## Analytics Events (PostHog)

All event names TBD. Properties to capture per event type:

| Trigger | Key Properties |
|---|---|
| Bot assigned to session | botId, sessionId, cefrLevel, eloRating, timeInQueueMs, runId |
| Simulation run completed | runId, enrolledCount, assignedCount, leftoverCount, durationMs |

---

## Key Design Decisions

1. **Bots use `clerkId: "bot_*"` but never authenticate** — the Bot_Orchestrator calls User_Facing_Actions on behalf of the bot's userId directly, bypassing Clerk auth. Each of the following accepts an optional `isBot: boolean` and `botUserId: Id<"users">` argument: `api.queue.joinQueue`, `api.queue.leaveQueue`, `api.eventRegistration.register`, `api.eventRegistration.withdraw`. When `isBot: true`, the function skips `ctx.auth.getUserIdentity()`, looks up the user by `botUserId`, and confirms `isBot: true` before performing the action. When `isBot` is absent (the default for real users), the existing Clerk auth flow runs unchanged.

2. **`onboardingComplete: true` for bots** — so they appear in all real-site queries without special-casing.

3. **Convex reactivity replaces polling** — the dashboard uses `useQuery` which is reactive; no manual 5s polling needed.

4. **No separate bot queue table** — bots use the existing `queue` table identically to real users.

5. **Rule execution via Convex scheduler** — each bot's rule tick is a scheduled Convex action, not a cron. This allows per-bot timing without a global loop.
