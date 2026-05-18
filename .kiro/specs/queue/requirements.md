# Queue System — Requirements

## Overview

Simple queue mechanism that replaces the current direct session creation. Users join a queue for an event, a periodic matcher pairs compatible users, and creates a session for each pair.

---

## Implementation Tasks

### 1. Schema: Add `matchedSessionId` to queue table

**File:** `convex/schema.ts`

Add field to existing `queue` table:

```typescript
matchedSessionId: v.optional(v.id("sessions"))
```

### 2. New file: `convex/queue.ts`

#### 2.1 `joinQueue` (mutation)

- **Args:** `{ eventId: v.id("events") }`
- Gets authenticated user
- Rejects if user already has a `"waiting"` entry for this event (no duplicates)
- Reads user's `cefrLevel`, `eloRating`, `interests` from user doc
- Inserts queue entry with `userId`, `cefrLevel`, `eloRating`, `interests` (as `v.array(v.string())`), `joinTime: Date.now()`, `eventId`, `status: "waiting"`
- Returns queue entry ID

#### 2.2 `leaveQueue` (mutation)

- **Args:** `{ eventId: v.id("events") }`
- Gets authenticated user
- Finds their `"waiting"` queue entry for this event
- Deletes it
- Returns success

#### 2.3 `getMyQueueEntry` (query)

- **Args:** `{ eventId: v.id("events") }`
- Gets authenticated user
- Returns their queue entry for this event (any status), or null if none
- Client subscribes via `useQuery` to detect when matched (status becomes `"matched"`)

#### 2.4 `matchUsers` (internalMutation — called by cron)

- No args
- Fetches all `status: "waiting"` queue entries
- Groups by `eventId`
- For each group:
  1. Fetch user docs for all entries in group (need `blacklist` arrays)
  2. Build a `Set<userId>` of already-matched entries
  3. Sort entries by `joinTime` ascending (FIFO)
  4. Iterate through entries:
     - Skip if already matched
     - For current entry, scan forward for first compatible partner:
       - Not already matched
       - `A.blacklist` does NOT include B's userId
       - `B.blacklist` does NOT include A's userId
     - If compatible partner found:
       - Call `sessions.createSession` (updated to accept multiple participants) to create session with both users
       - Patch both queue entries: `{ status: "matched", matchedSessionId: <sessionId> }`
       - Add both to matched set
     - If no partner found, leave entry as `"waiting"` (next cycle)
  - (Lone leftovers remain for next 10s cycle)

### 3. Update `convex/sessions.ts` — `createSession`

**Replace** existing `createSession` mutation. Since current is a mock/solo function, rewrite it to accept multiple participants.

- **Type:** mutation
- **Args:**
  ```typescript
  {
    eventId: v.id("events"),
    mainTopicId: v.id("topics"),
    modifierId: v.optional(v.id("topics")),
    duration: v.number(),
    participantUserIds: v.array(v.id("users")),
  }
  ```
- No auth check required (called by internal matcher; participants already validated)
- Creates session with all `participantUserIds` mapped to `{ userId, speakingTime: 0 }`
- Returns created session

### 4. Cron: Add matchUsers to `convex/crons.ts`

```typescript
crons.interval(
  "match-users",
  { seconds: 10 },
  internal.queue.matchUsers
);
```

### 5. Session page: `app/session/[id]/page.tsx`

- The `[id]` param is now a **session ID** (matchedSessionId), not an event ID
- Remove the `createSession` auto-call on mount (user arrives pre-matched)
- Fetch session by ID: `useQuery(api.sessions.getById, { id })`
- Load event data from `session.eventId` for topic/mission card
- Replace `MOCK_PARTICIPANTS` with actual `session.participants`
- Keep existing layout, video grid, controls, sidebar

### 6. Join button wiring (keep labels, change actions)

Existing buttons keep their labels — only the underlying action/logic changes:

| Location | Label | New action |
|---|---|---|
| `app/dashboard/page.tsx:154` | "Join Pulse" | Call `joinQueue` for the active event, then show queue status |
| `components/event-detail/BottomBar.tsx:48` | "Join Session Now" | Call `joinQueue` for this eventId |
| `components/event-detail/AvailableTopics.tsx:125` | "Join Session" | Call `joinQueue` for this event |
| `components/event-detail/EventStatus.tsx:141` | "Join Event Now" | Call `joinQueue` for this event |

### 7. Match detection & redirect

- Components that call `joinQueue` should then subscribe to `getMyQueueEntry({ eventId })`
- When `useQuery` returns an entry with `status === "matched"`:
  - Auto-redirect to `/session/<matchedSessionId>`
- Show a "In queue..." indicator while waiting (later task — v1 can just show nothing)

### 8. Session loading: `convex/sessions.ts` — `getById` query

If not already present, add a `getById` query:

```typescript
export const getById = query({
  args: { id: v.id("sessions") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});
```

---

## Matching Rules (v1 — simple)

| Rule | Behavior |
|---|---|
| Blacklist | Hard block: A and B never matched if either has the other blacklisted |
| Group size | Pairs of 2 only |
| FIFO | Earlier joiners matched first |
| No ELO filtering | Everyone compatible regardless of level |
| No interest filtering | Everyone compatible regardless of interests |
| Threshold | Minimum 2 users to form a pair |
