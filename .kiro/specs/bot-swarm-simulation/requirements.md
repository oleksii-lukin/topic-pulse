# Requirements Document

## Introduction

The Bot Swarm Simulation feature introduces a pool of synthetic (fake) user profiles that can be activated to simulate real user behavior within Topic Pulse. The primary purpose is **Idea Validation**: simulate users being present on the site, joining the queue, and being assigned to conversation sessions, so the matching/assignment workflow can be validated without real users.

Bots are stored as full citizens of the `users` table (with `isBot: true`) so that all aspects of user interactions — friends, blocked list, interests, interest matching, topic generation, and admin analytics — can eventually be tested using the same infrastructure. At this stage there are no real users, so bots must appear everywhere a real user would appear — in queue counts, session participant lists, timetable registrations, and all other site UI — exactly as if they were real users. The `isBot` flag is retained for fast-completion logic, behavior rule execution, and analytics, but is not used to filter bots out of any user-facing query or display.

A core principle of this feature is that **bots must exercise the same code paths as real users**. When the Bot_Orchestrator performs any action on behalf of a bot — joining the queue, leaving the queue, registering for an event — it MUST do so by invoking the same User_Facing_Actions that real users invoke through the site UI. The Bot_Orchestrator decides when to trigger these actions, but the how always goes through the existing (or to-be-created) user-facing Convex functions. This ensures that the simulation validates the real application logic, not a parallel internal path.

---

## Glossary

- **Bot_Generation_Prompt**: A natural language description entered by an admin to instruct the AI to generate one or more bot profiles. Prompts are stored with their AI-generated candidates and approval status for audit and reuse.
- **Bot**: A synthetic user profile stored in the `users` table with `isBot: true` that mimics a real user. Bots appear in all site UI exactly as real users do; the `isBot` flag is used only for fast-completion logic, behavior rule execution, and analytics.
- **Bot_Pool**: The full set of 100–200 bot profiles available in the system.
- **Active_Bot**: A bot that has been enrolled in the simulation by an admin. Its Bot_Presence_State (offline, online, queued, in_session) is governed entirely by its assigned Bot_Behavior_Rule. Being enrolled does NOT imply the bot is currently online — the behavior rule decides when the bot first comes online, when it goes offline, and all other state transitions.
- **Bot_Presence_State**: The current activity state of a bot — one of: "offline" (enrolled in the simulation but currently offline per its behavior rule, e.g., simulating a user who has logged off for the evening), "online" (active on site, not in queue), "queued" (waiting in queue for session assignment), or "in_session" (currently participating in a session). "offline" is a valid state for an Active_Bot — being enrolled does not require the bot to be online.
- **Bot_Behavior_Rule**: A named configuration that defines the activity schedule and session participation pattern for a bot. Rules are stored server-side and executed by the Bot_Orchestrator.
- **Bot_Orchestrator**: The server-side component (Convex scheduled function or action) responsible for selecting Active_Bots, injecting them into the queue, and managing their lifecycle.
- **Queue**: The existing `queue` Convex table where users wait to be matched into sessions.
- **Matching_Engine**: The existing system logic that reads the Queue and assigns users to sessions.
- **Simulation_Run**: A single execution of the Bot_Orchestrator that activates a cohort of bots for one scheduling cycle.
- **Simulation_Dashboard**: An admin UI panel within the existing admin panel (under `/admin`) that displays real-time and historical metrics about bot activity and assignment outcomes.
- **Leftover_Bot**: An Active_Bot that was not assigned to any session by the end of a Simulation_Run.
- **CEFR_Level**: The Common European Framework of Reference language proficiency level (A1–C2) assigned to a bot profile.
- **ELO_Rating**: A numeric skill rating (default 1200) used by the Matching_Engine to group users.
- **Bot_Only_Session**: A session in which all participants are bots and no real users are present.
- **User_Facing_Action**: A Convex mutation or action that is (or will be) invoked by real users through the site UI. The Bot_Orchestrator must use User_Facing_Actions exclusively when performing actions on behalf of bots (e.g., joining the queue, leaving the queue, registering for an event), rather than manipulating Convex tables directly. Each User_Facing_Action that requires Clerk auth SHALL accept an optional `isBot` argument; when `true`, the function skips Clerk auth and uses the provided `botUserId` instead, confirming the user has `isBot: true` before proceeding.

---

## Requirements

### Requirement 1: Bot Profile Generation

**User Story:** As an admin, I want to describe a user persona in plain language and have AI generate realistic bot profiles for me to review and approve, so that I have a diverse and believable set of bots to simulate real user behavior.

#### Acceptance Criteria

1. THE system SHALL provide an admin UI where an admin can enter a natural language prompt describing one or more user personas (e.g. "generate 5 profiles for developers improving English for business, available once or twice in the evening").
2. WHEN an admin submits a generation prompt, THE system SHALL call the existing AI utility (`lib/ai/utils.ts`) and return a preview of candidate bot profiles — including name, bio, CEFR_Level, ELO_Rating, suggested interests, a suggested behavior rule, and an `avatarSeed` for deterministic avatar generation — without saving anything to the database.
3. THE admin SHALL be able to approve, regenerate (with the same or edited prompt), or discard the AI-generated candidates. Profiles are only saved to the `users` table after explicit admin approval.
4. WHEN an admin approves one or more candidate profiles, THE system SHALL save each approved profile to the `users` table with `isBot: true`, `onboardingComplete: true`, and `botPresenceState: "offline"`.
5. THE system SHALL save every generation prompt and its outcome (candidate profiles, approved bot IDs, status) to a `botGenerationPrompts` table for audit and reuse.
6. THE Bot_Pool SHALL mark each bot profile with `isBot: true` to distinguish bots from real users where needed (fast-completion logic, analytics, admin panel display).
7. THE Bot_Pool SHALL expose an admin-only Convex query that returns the total count of bot profiles, their CEFR_Level distribution, and their current presence state.
8. WHEN an admin approves candidate profiles, THE System SHALL generate an `avatarUrl` for each approved bot using the DiceBear Avataaars API with the candidate's `avatarSeed`: `https://api.dicebear.com/7.x/avataaars/svg?seed={avatarSeed}`, and SHALL store it in the bot's `avatarUrl` field.

---

### Requirement 2: Active Bot Management

**User Story:** As an admin, I want to dynamically add and remove individual bots from the active pool at any time during a running simulation, so that I can simulate users joining or leaving mid-run and observe how the system responds.

#### Acceptance Criteria

1. WHEN an admin adds an individual bot to the active pool, THE Bot_Orchestrator SHALL enroll that bot in the simulation and begin executing its Bot_Behavior_Rule; the bot's initial Bot_Presence_State is determined by its behavior rule and is NOT automatically set to "online".
2. WHEN an admin removes an individual bot from the active pool, THE Bot_Orchestrator SHALL immediately expire that bot's queue entry and remove it from any session it is currently in, if applicable.
3. THE Simulation_Dashboard SHALL display per-bot add and remove controls for every bot in the Bot_Pool, accessible at any time during a running simulation.
4. WHEN a Simulation_Run starts, THE Bot_Orchestrator SHALL support a bulk-activate convenience operation that adds between 10 and 50 bots to the active pool at once; this operation SHALL be equivalent to individually adding each bot and SHALL NOT be the only mechanism for activation.
5. THE Bot_Orchestrator SHALL support two bulk-selection strategies: **random** (uniform random sample) and **metric-based** (select bot profiles whose CEFR_Level distribution minimizes disparity with the current queue's CEFR_Level distribution).
6. THE Bot_Orchestrator SHALL accept a configuration parameter specifying which bulk-selection strategy to use when performing a bulk-activate operation.
7. WHILE a Simulation_Run is active, THE Bot_Orchestrator SHALL ensure no single bot is an Active_Bot in more than one concurrent Simulation_Run.
8. WHEN the number of bots requested for bulk activation exceeds the available inactive bots in the Bot_Pool, THE Bot_Orchestrator SHALL activate as many bots as are available and emit a warning log entry.

---

### Requirement 3: Bot Behavior Rules and Scheduling

**User Story:** As an admin, I want to assign behavior rules to bots that govern their activity patterns over time, so that I can simulate realistic and varied user engagement scenarios.

#### Acceptance Criteria

1. THE system SHALL associate exactly one Bot_Behavior_Rule with each bot at any given time; a bot with no assigned rule SHALL default to an "always available" behavior, meaning it is activated only when an admin manually adds it to the active pool.
2. THE Bot_Orchestrator SHALL execute each bot's assigned Bot_Behavior_Rule as a Convex scheduled function or action, governing ALL of that bot's state transitions — going online, going offline, joining the queue, and leaving the queue — according to the rule's defined pattern.
3. WHEN an admin assigns a Bot_Behavior_Rule to a bot from the Simulation_Dashboard, THE system SHALL apply the new rule immediately, replacing any previously assigned rule.
4. THE system SHALL ship with at least 3 built-in Bot_Behavior_Rule templates, including patterns such as: periodic join/offline cycles (e.g., join 2 sessions then go offline for 30 minutes), RRule-based calendar schedules (e.g., weekday evenings 18:00–22:00 UTC), and probabilistic calendar schedules (e.g., eligible every hour but only 20% chance to actually join, expressed as `rrule: "FREQ=HOURLY"` with `joinProbability: 0.2`). RRule strings follow the same format used by the existing `holidayRules` table. The `joinProbability` field (0.0–1.0) is optional on any `rrule` rule; when omitted it defaults to 1.0 (always joins when the schedule fires).
5. WHEN an admin creates a new Bot_Behavior_Rule from the admin panel, THE system SHALL persist the rule with a unique name, a description, and its scheduling parameters.
6. WHEN an admin edits an existing Bot_Behavior_Rule, THE Bot_Orchestrator SHALL apply the updated parameters to all bots currently assigned that rule at the start of their next scheduled execution cycle.
7. WHEN an admin deletes a Bot_Behavior_Rule, THE system SHALL unassign the rule from all bots that reference it, reverting those bots to the "always available" default behavior.
8. THE system SHALL prevent deletion of built-in Bot_Behavior_Rule templates; admins MAY clone a built-in template to create a customizable copy.
9. THE Simulation_Dashboard SHALL display the currently assigned Bot_Behavior_Rule name for each bot in the Bot_Pool and SHALL provide a control to reassign the rule per bot.
10. EACH Bot_Behavior_Rule SHALL include an `interestMatchMode` field controlling which events the bot considers joining: `"strict"` (only events matching the bot's assigned interests), `"loose"` (prefers matching interests but may join off-interest events at a configurable `offInterestProbability`), or `"any"` (joins any available event). This filtering applies to both live queue joining and future event registration. When omitted, `"strict"` is the default.
11. EACH Bot_Behavior_Rule SHALL include an optional `registrationBehavior` configuration that governs whether and how the bot registers for future planned events: whether registration is enabled, how many days ahead to scan for upcoming events, and a `registrationProbability` (0.0–1.0, defaults to 1.0). The registration pass runs on a daily cadence independent of the queue-join schedule, and uses the same `interestMatchMode` filtering as queue joining.

---

### Requirement 4: Queue Injection

**User Story:** As an admin, I want bots to join the queue just like real users when their behavior rule triggers it, so that the Matching_Engine processes them through the same code path.

#### Acceptance Criteria

1. WHEN a bot's Bot_Behavior_Rule triggers a queue-join action, THE Bot_Orchestrator SHALL invoke `api.queue.joinQueue({ eventId, isBot: true, botUserId })` — the same Convex mutation that real users call when joining the queue, implemented in `convex/queue.ts`. The Bot_Orchestrator calls this on behalf of the bot's userId via an internal action. Queue injection is NOT triggered automatically when a bot is added to the active pool.
2. THE existing `api.queue.joinQueue` sets `joinTime: Date.now()` at insertion time — no additional handling needed for bots.
3. WHEN a bot's Bot_Behavior_Rule triggers a queue-leave action, THE Bot_Orchestrator SHALL invoke `api.queue.leaveQueue({ eventId, isBot: true, botUserId })` — the same Convex mutation that real users call when leaving the queue, with `isBot` auth bypass. The existing mutation deletes the entry; no additional traceability logic is needed since assignment analytics are captured via PostHog (Requirement 5).
4. BEFORE calling `joinQueue` on behalf of a bot, THE Bot_Orchestrator SHALL verify the bot's `botPresenceState` is `"online"` to prevent duplicate queue entries. IF `botPresenceState` is not `"online"`, THE Bot_Orchestrator SHALL NOT call `joinQueue`.
5. WHEN a Simulation_Run ends or is cancelled, THE Bot_Orchestrator SHALL batch-delete all waiting queue entries for bots in that run via a single internal mutation (no PostHog events emitted for bulk cleanup).

---

### Requirement 5: Session Assignment Observation

**User Story:** As an admin, I want to observe which bots get assigned to sessions and which are left over, so that I can validate the Matching_Engine's correctness.

#### Acceptance Criteria

1. WHEN the Matching_Engine assigns a bot to a session, THE Bot_Orchestrator SHALL emit an analytics event to PostHog containing: bot user ID, session ID, event ID, CEFR_Level, ELO_Rating, time-in-queue (ms), and Simulation_Run ID. (Exact event names TBD.)
2. WHEN a Simulation_Run ends, THE Bot_Orchestrator SHALL emit an analytics event to PostHog containing: Simulation_Run ID, total Active_Bots, total assigned bots, total Leftover_Bots, and run duration (ms). (Exact event names TBD.)
3. THE Bot_Orchestrator SHALL detect Leftover_Bots by querying the `queue` table for bot entries with `status: "waiting"` after the Matching_Engine's assignment window has elapsed.
4. WHEN the Matching_Engine assigns a bot to a session, it SHALL set that bot's queue entry `status` to `"matched"` — this is handled by the existing `matchUsers` mutation in `convex/queue.ts` and requires no additional action from the Bot_Orchestrator.
5. THE Simulation_Dashboard SHALL display, for each Simulation_Run: run ID, start time, Active_Bot count, assigned count, Leftover_Bot count, average time-in-queue, and assignment rate (assigned / total Active_Bots).

---

### Requirement 6: Simulation Dashboard

**User Story:** As an admin, I want a dedicated dashboard view to monitor simulation runs and assignment metrics, so that I can quickly assess whether the workflow is functioning correctly.

#### Acceptance Criteria

1. THE Simulation_Dashboard SHALL be accessible at a route under `/admin` within the existing admin panel, and SHALL be accessible only to users with `role: "admin"` in the `users` table.
2. THE Simulation_Dashboard SHALL display a list of past Simulation_Runs with their key metrics (run ID, timestamp, Active_Bot count, assignment rate, average queue wait time).
3. WHEN an admin selects a Simulation_Run, THE Simulation_Dashboard SHALL display a per-bot breakdown showing each bot's ID, CEFR_Level, ELO_Rating, Bot_Presence_State (offline / online / queued / in_session), assigned session ID (or "unassigned"), and time-in-queue.
4. THE Simulation_Dashboard SHALL provide controls to start a new Simulation_Run, specifying: number of Active_Bots (10–50), selection strategy (random or metric-based), and target event ID.
5. WHEN a Simulation_Run is in progress, THE Simulation_Dashboard SHALL refresh the assignment metrics at most every 5 seconds without requiring a full page reload.
6. THE Simulation_Dashboard SHALL display a warning indicator WHEN the Leftover_Bot count exceeds 20% of the Active_Bot count for a completed run.

---

### Requirement 7: Bot Visibility and Transparency

**User Story:** As an admin, I want bots to appear in all real-site UI exactly like real users, so that I can see how the site looks and behaves with a populated user base, while still being able to identify which users are bots in the admin panel.

#### Acceptance Criteria

1. THE system SHALL include bot profiles in all queries that return user lists, queue counts, session participant displays, leaderboards, timetable registrations, and any other user-facing data — exactly as if bots were real users. In session-room UI features (WebRTC video, audio, speaking-time detection), bots SHALL display their profile picture as a video tile fallback, consistent with the behavior for real users who have not enabled their camera or microphone.
2. THE real site dashboard SHALL count only Active_Bots with Bot_Presence_State "online", "queued", or "in_session" in "active users on site" metrics; Active_Bots with Bot_Presence_State "offline" SHALL NOT be counted.
3. THE real site queue display SHALL count bots with Bot_Presence_State "queued" in "users in queue" counts.
4. THE real site timetable SHALL count bots registered for future events in "users planned to join future events" counts.
5. THE Simulation_Dashboard SHALL display the `isBot: true` flag for each bot profile so that admins can distinguish bots from real users within the admin panel.
6. THE Bot_Orchestrator SHALL invoke User_Facing_Actions on behalf of bots for all actions that real users can perform (e.g., joining the queue, leaving the queue, registering for future events via `api.eventRegistration.register`, withdrawing from events via `api.eventRegistration.withdraw`). Orchestration-only operations that have no user-facing equivalent — such as tracking simulation state, managing bot presence state (`goOnline`, `goOffline`), or emitting analytics events — MAY use internal Convex actions.

---

### Requirement 8: Simulation Run Lifecycle Management

**User Story:** As an admin, I want full control over starting, stopping, and resetting simulation runs, so that I can run clean experiments without leftover state polluting subsequent tests.

#### Acceptance Criteria

1. WHEN an admin starts a Simulation_Run, THE Bot_Orchestrator SHALL record the run start time, configuration, and a unique Simulation_Run ID in a dedicated `simulationRuns` Convex table.
2. WHEN an admin stops a Simulation_Run early, THE Bot_Orchestrator SHALL mark the run as `"cancelled"`, expire all remaining bot queue entries, and record the stop time.
3. WHEN a Simulation_Run completes naturally (all bots assigned or assignment window elapsed), THE Bot_Orchestrator SHALL mark the run as `"completed"` and record the end time.
4. THE Bot_Orchestrator SHALL support a "reset" operation that sets all bot queue entries to `"expired"`, removes bots from any active sessions they were placed in, and marks the Simulation_Run as `"reset"`.
5. THE system SHALL retain Simulation_Run records and their associated analytics events indefinitely for historical analysis, and SHALL NOT delete them during a reset operation.

---

### Requirement 9: Bot Session Fast-Completion *(Stretch / Post-MVP)*

**User Story:** As an admin, I want bot-only sessions to end quickly, so that the simulation can cycle through many sessions without waiting for normal session durations.

> **Note:** This requirement involves complex time-acceleration workflows (session lifecycle hooks, participant detection, scheduled completion) and is deferred to a later iteration. The MVP ships without fast-completion — bot-only sessions simply run their full duration like any other session. This requirement becomes relevant once the core simulation flow (generation, enrollment, queue injection, assignment observation) is stable.

#### Acceptance Criteria

1. WHEN all participants in a session are bots (a Bot_Only_Session), THE Bot_Orchestrator SHALL automatically end the session after a configurable duration (default: 5 seconds) rather than waiting for the normal session duration.
2. THE Bot_Orchestrator SHALL determine whether a session is a Bot_Only_Session by checking that every participant entry in the session has `isBot: true` in the `users` table.
3. WHEN a Bot_Only_Session ends, THE Bot_Orchestrator SHALL NOT submit post-session feedback on behalf of bot participants. Bot-to-bot social relations (buddies, blacklist) are pre-defined at profile generation time and SHALL NOT be modified by simulation activity. Bot ELO ratings SHALL remain unchanged throughout simulation.
4. THE fast-completion logic SHALL be implemented server-side in Convex and SHALL NOT affect any session that contains at least one real user participant.
5. THE configurable fast-completion duration SHALL be stored in `adminSettings` and SHALL default to 5000 milliseconds.

---

### Requirement 10: Bot Auth Bypass for User_Facing_Actions

**User Story:** As a developer, I want the Bot_Orchestrator to invoke User_Facing_Actions on behalf of bots without a Clerk session, so that bots can exercise the same code paths as real users.

#### Acceptance Criteria

1. EACH User_Facing_Action that the Bot_Orchestrator invokes on behalf of bots SHALL accept an optional `isBot: boolean` argument and a `botUserId: Id<"users">` argument. This applies to: `api.queue.joinQueue`, `api.queue.leaveQueue`, `api.eventRegistration.register`, and `api.eventRegistration.withdraw`.
2. WHEN `isBot` is `true`, THE User_Facing_Action SHALL skip the Clerk authentication check, look up the user by `botUserId`, and confirm the user has `isBot: true` and `deletedAt` is not set before performing the action.
3. WHEN `isBot` is `false` or absent (the default for real users), THE User_Facing_Action SHALL continue to use the existing Clerk authentication flow unchanged.
4. THE Bot_Orchestrator SHALL pass `isBot: true` and the bot's `_id` as `botUserId` whenever it calls a User_Facing_Action on behalf of a bot.
5. THE auth-bypass logic SHALL NOT make bot-invoked actions distinguishable from real-user-invoked actions in the Convex mutation result or side effects (queue entries, session participants, analytics events).
