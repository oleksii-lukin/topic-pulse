# Implementation Plan: Bot Swarm Simulation

## Overview

Implement synthetic bot profiles that exercise the same Convex code paths as real users. The work spans schema changes, new Convex modules, an AI generation API route, and an admin simulation dashboard. Each task builds incrementally so the system is testable at every checkpoint.

## Tasks

- [x] 1. Schema changes — extend existing tables and add new ones
  - [x] 1.1 Add bot fields and indexes to `users` table in `convex/schema.ts`
    - Add `isBot`, `botPresenceState`, `botBehaviorRuleId`, `botEnrolledInRunId`, `lastRegistrationScanAt` fields
    - Add `.index("by_bot", ["isBot"])` and `.index("by_bot_presence", ["botPresenceState"])`
    - _Requirements: 1.4, 1.6, 2.1, 3.2, 4.4_
  - [x] 1.2 Add `simulationRunId` field to `queue` table in `convex/schema.ts`
    - Add `simulationRunId: v.optional(v.id("simulationRuns"))` to the queue table definition
    - _Requirements: 4.5, 8.1_
  - [x] 1.3 Add `botBehaviorRules` table to `convex/schema.ts`
    - Define table with `name`, `description`, `isBuiltIn`, `parameters` (union of `rrule`, `periodic`, `always_available` types with all sub-fields)
    - Add `.index("by_name", ["name"])`
    - _Requirements: 3.1, 3.4, 3.5_
  - [x] 1.4 Add `simulationRuns` table to `convex/schema.ts`
    - Define table with `status`, `startTime`, `endTime`, `config`, `stats` fields
    - Add `.index("by_status", ["status"])`
    - _Requirements: 8.1, 8.2, 8.3_
  - [x] 1.5 Add `botGenerationPrompts` table to `convex/schema.ts`
    - Define table with `prompt`, `approvedBotIds`, `status`, `createdBy`, `createdAt` fields
    - Add `.index("by_status", ["status"])` and `.index("by_created_at", ["createdAt"])`
    - _Requirements: 1.5_

- [x] 2. Auth bypass for User_Facing_Actions
  - [x] 2.1 Add `isBot` / `botUserId` bypass to `api.queue.joinQueue` in `convex/queue.ts`
    - Accept optional `isBot: v.optional(v.boolean())` and `botUserId: v.optional(v.id("users"))` args
    - When `isBot` is true: skip `ctx.auth.getUserIdentity()`, look up user by `botUserId`, assert `user.isBot === true` and `deletedAt` is unset
    - Existing Clerk auth path unchanged when `isBot` is absent/false
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_
  - [x] 2.2 Add `isBot` / `botUserId` bypass to `api.queue.leaveQueue` in `convex/queue.ts`
    - Same pattern as 2.1
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_
  - [x] 2.3 Add `isBot` / `botUserId` bypass to `api.eventRegistration.register` in `convex/eventRegistration.ts`
    - Same pattern as 2.1
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_
  - [x] 2.4 Add `isBot` / `botUserId` bypass to `api.eventRegistration.withdraw` in `convex/eventRegistration.ts`
    - Same pattern as 2.1
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_
  - [ ]* 2.5 Write unit tests for auth bypass logic
    - Test that `isBot: true` + valid `botUserId` skips Clerk auth and succeeds
    - Test that `isBot: true` + non-bot `botUserId` (missing `isBot` flag) throws
    - Test that `isBot: true` + deleted bot (`deletedAt` set) throws
    - Test that omitting `isBot` still uses Clerk auth path unchanged
    - _Requirements: 10.2, 10.3_

- [x] 3. Checkpoint — schema and auth bypass complete
  - Ensure all tests pass, ask the user if questions arise.

- [x] 4. Bot state management — `convex/bots.ts`
  - [x] 4.1 Create `convex/bots.ts` with `goOnline` and `goOffline` internal mutations
    - `goOnline(botId)`: sets `botPresenceState: "online"`, updates `lastActive`
    - `goOffline(botId)`: sets `botPresenceState: "offline"`
    - Both assert the target user has `isBot: true`
    - _Requirements: 2.1, 3.2, 4.4_
  - [ ]* 4.2 Write unit tests for `goOnline` / `goOffline` *(skipped)*
    - Test state transitions and `lastActive` update
    - Test that calling on a non-bot user throws
    - _Requirements: 2.1, 3.2_

- [x] 5. Bot profile management — `convex/botProfiles.ts`
  - [x] 5.1 Implement `approveBotProfiles(promptId, selectedProfiles)` mutation
    - Save each approved profile to `users` table with `isBot: true`, `onboardingComplete: true`, `botPresenceState: "offline"`, synthetic `clerkId: "bot_*"`, DiceBear `avatarUrl`
    - Update `botGenerationPrompts` record status to `"approved"` and populate `approvedBotIds`
    - _Requirements: 1.3, 1.4, 1.8_
  - [x] 5.2 Implement `listBots(filters)` admin query
    - Return bots filtered by presence state, assigned rule, and enrolled run
    - _Requirements: 1.7, 6.3, 7.5_
  - [x] 5.3 Implement `listRules()` and `createRule(params)` mutations
    - `listRules`: returns all `botBehaviorRules` records
    - `createRule`: validates params, inserts new rule with `isBuiltIn: false`
    - _Requirements: 3.5, 3.9_
  - [x] 5.4 Implement `deleteRule(ruleId)` mutation
    - Reject deletion of built-in rules (throw error)
    - Unassign rule from all bots that reference it (set `botBehaviorRuleId` to undefined)
    - _Requirements: 3.7, 3.8_
  - [x] 5.5 Implement `assignRule(botId, ruleId)` mutation
    - Patch bot's `botBehaviorRuleId`; apply immediately (next orchestrator tick picks it up)
    - _Requirements: 3.3, 3.9_
  - [x] 5.6 Implement `listGenerationPrompts()` query
    - Return prompt history ordered by `createdAt` desc, including status and `approvedBotIds`
    - _Requirements: 1.5_
  - [x] 5.7 Seed built-in behavior rule templates via a Convex mutation
    - Insert the 4 built-in rules: "Session Cycler", "Evening Learner", "Weekend Chatter", "Casual Browser" with `isBuiltIn: true`
    - _Requirements: 3.4_
  - [ ]* 5.8 Write unit tests for `botProfiles.ts` *(skipped)*
    - Test `approveBotProfiles` saves correct fields and generates DiceBear URL
    - Test `deleteRule` throws on built-in rules and unassigns from bots
    - Test `assignRule` updates `botBehaviorRuleId`
    - _Requirements: 1.3, 1.4, 3.7, 3.8_

- [x] 6. Simulation run lifecycle — `convex/simulationRuns.ts`
  - [x] 6.1 Implement `startRun(config)` mutation
    - Insert `simulationRuns` record with `status: "active"`, `startTime`, `config`, initial `stats`
    - _Requirements: 8.1_
  - [x] 6.2 Implement `stopRun(runId)` mutation
    - Set run `status: "cancelled"`, record `endTime`
    - Call `clearQueueByRunId(runId)` to batch-delete waiting bot queue entries
    - _Requirements: 8.2, 4.5_
  - [x] 6.3 Implement `resetRun(runId)` mutation
    - Expire all bot queue entries for the run
    - Remove bot participants from active sessions in the run
    - Set run `status: "reset"`
    - Do NOT delete the run record or analytics events
    - _Requirements: 8.4, 8.5_
  - [x] 6.4 Implement `getRun(runId)` and `listRuns()` queries
    - `getRun`: returns single run by ID
    - `listRuns`: returns all runs ordered by `startTime` desc
    - _Requirements: 6.2, 6.3_
  - [ ]* 6.5 Write unit tests for run lifecycle *(skipped)*
    - Test `stopRun` sets status and clears queue entries
    - Test `resetRun` does not delete the run record
    - _Requirements: 8.2, 8.4, 8.5_

- [x] 7. Bot Orchestrator — `convex/botOrchestrator.ts`
  - [x] 7.1 Implement `enrollBot(botId, runId)` and `unenrollBot(botId)` internal actions
    - `enrollBot`: set `botEnrolledInRunId`, assert bot not already enrolled in another active run
    - `unenrollBot`: clear `botEnrolledInRunId`, expire queue entry, remove from session if applicable
    - _Requirements: 2.1, 2.2, 2.7_
  - [x] 7.2 Implement `bulkEnroll(runId, count, strategy)` internal action
    - `random` strategy: uniform random sample from inactive bots
    - `metric_based` strategy: select bots whose CEFR distribution minimizes disparity with current queue
    - If fewer bots available than requested, enroll all available and emit a warning log
    - Update `simulationRuns` stats (`enrolledCount`, `leftoverCount`)
    - _Requirements: 2.4, 2.5, 2.6, 2.8_
  - [x] 7.3 Implement `clearQueueByRunId(runId)` internal mutation
    - Batch-delete all `queue` entries with matching `simulationRunId` and `status: "waiting"`
    - No PostHog events emitted
    - _Requirements: 4.5_
  - [x] 7.4 Implement `removeBotParticipantsFromSessions(runId)` internal mutation
    - Query active sessions containing bot participants enrolled in the given run
    - Remove bot participants from each session's `participants` array
    - _Requirements: 8.4_
  - [x] 7.5 Implement `executeRule(botId)` core logic (called by orchestrator cron tick)
    - Read bot's assigned rule and `botPresenceState`
    - **Queue join pass**: evaluate rule type (`rrule`, `periodic`, `always_available`), apply `interestMatchMode` filtering, call `goOnline` then `api.queue.joinQueue` when conditions met
    - **Registration pass**: if `registrationBehavior.enabled` and `lastRegistrationScanAt` > 24h ago, scan upcoming events, apply `interestMatchMode`, roll `registrationProbability`, call `api.eventRegistration.register`; update `lastRegistrationScanAt`
    - Verify `botPresenceState === "online"` before calling `joinQueue` (Req 4.4)
    - _Requirements: 3.2, 3.10, 3.11, 4.1, 4.4_
  - [x] 7.6 Implement `emitAnalytics(event, properties)` helper
    - Send PostHog event for bot-assigned-to-session and simulation-run-completed triggers
    - _Requirements: 5.1, 5.2_
  - [ ]* 7.7 Write unit tests for `bulkEnroll` strategies *(skipped)*
    - Test `random` returns correct count and only inactive bots
    - Test `metric_based` selects bots that reduce CEFR disparity
    - Test warning log when available bots < requested count
    - _Requirements: 2.5, 2.6, 2.8_
  - [ ]* 7.8 Write unit tests for `executeRule` interest filtering *(skipped)*
    - Test `strict` mode only selects events matching bot's interests
    - Test `loose` mode applies `offInterestProbability` for non-matching events
    - Test `any` mode selects all available events
    - _Requirements: 3.10_

- [x] 8. Register orchestrator cron tick in `convex/crons.ts`
  - Add a cron job running every 5 minutes that calls `internal.botOrchestrator.botOrchestratorTick`
  - The tick queries all enrolled bots and calls `executeRule` for each
  - _Requirements: 3.2_

- [x] 9. Checkpoint — backend complete
  - Ensure all tests pass, ask the user if questions arise.

- [x] 10. AI generation API route — `app/api/generate-bot-profiles/route.ts`
  - [x] 10.1 Create POST route handler
    - Accept `{ prompt: string }` body; require admin auth via Clerk
    - Call `generateAIResponse()` from `lib/ai/utils.ts` with structured system prompt requesting JSON array of candidate profiles (name, bio, cefrLevel, eloRating, interests, suggestedBehaviorRule, avatarSeed)
    - Return candidate array without saving to DB
    - _Requirements: 1.1, 1.2_
  - [ ]* 10.2 Write unit tests for the route handler *(skipped)*
    - Test that unauthenticated requests are rejected
    - Test that non-admin users are rejected
    - Test that a valid prompt returns a candidate array
    - _Requirements: 1.1, 1.2_

- [x] 11. Simulation Dashboard — `app/admin/simulation/page.tsx`
  - [x] 11.1 Create the `/admin/simulation` route and page scaffold
    - Add page file under `app/admin/simulation/page.tsx`
    - Protect with admin role check (consistent with existing admin pages)
    - _Requirements: 6.1_
  - [x] 11.2 Implement Profile Generator section
    - Text prompt input, submit button calling `POST /api/generate-bot-profiles`
    - Candidate preview panel showing name, bio, CEFR, ELO, interests, suggested rule
    - Approve / Regenerate / Discard controls calling `approveBotProfiles` or discarding
    - Prompt history list using `listGenerationPrompts` query
    - _Requirements: 1.1, 1.2, 1.3, 1.5_
  - [x] 11.3 Implement Run Controls section
    - Start new run form: bot count (10–50), strategy selector, target event picker
    - Stop and Reset buttons for active run, calling `stopRun` / `resetRun`
    - _Requirements: 6.4, 8.1, 8.2, 8.4_
  - [x] 11.4 Implement Run History section
    - List of past runs using `listRuns` query (reactive via `useQuery`)
    - Display: run ID, timestamp, Active_Bot count, assignment rate, avg queue wait
    - Warning indicator when Leftover_Bot count > 20% of Active_Bot count
    - _Requirements: 6.2, 6.6_
  - [x] 11.5 Implement Bot Pool Table section
    - Per-bot rows: name, CEFR, ELO, presenceState, assigned rule, session ID
    - Enroll / Unenroll toggle per bot calling `enrollBot` / `unenrollBot`
    - Rule reassignment control per bot calling `assignRule`
    - _Requirements: 2.3, 3.9, 6.3, 7.5_
  - [x] 11.6 Implement Rule Manager section
    - List all rules using `listRules` query
    - Create new rule form calling `createRule`
    - Delete rule button (disabled for built-in rules) calling `deleteRule`
    - _Requirements: 3.5, 3.7, 3.8_

- [ ] 12. Final checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Requirement 9 (Bot_Only_Session fast-completion) is explicitly deferred post-MVP and is not included in this task list
- The orchestrator cron tick (task 8) uses a single 5-minute cron rather than per-bot scheduled functions, as specified in the design
- All bot actions go through the same User_Facing_Actions as real users (tasks 2.x), ensuring the simulation validates real application logic
- The `simulationRunId` field on queue entries (task 1.2) enables efficient bulk cleanup without scanning all bot entries

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.3", "1.4", "1.5"] },
    { "id": 1, "tasks": ["2.1", "2.2", "2.3", "2.4"] },
    { "id": 2, "tasks": ["2.5", "4.1", "6.1", "6.2", "6.3", "6.4"] },
    { "id": 3, "tasks": ["4.2", "5.1", "5.2", "5.3", "5.4", "5.5", "5.6", "5.7", "6.5", "7.3", "7.4"] },
    { "id": 4, "tasks": ["5.8", "7.1", "7.2"] },
    { "id": 5, "tasks": ["7.5", "7.6", "7.7"] },
    { "id": 6, "tasks": ["7.8", "8"] },
    { "id": 7, "tasks": ["10.1"] },
    { "id": 8, "tasks": ["10.2", "11.1"] },
    { "id": 9, "tasks": ["11.2", "11.3", "11.4", "11.5", "11.6"] }
  ]
}
```
