# Per-User Session Leave

## Problem

`endSession` marks the entire session as completed for all users when only one clicks "End". Other participants get kicked out.

## Desired behavior

1. Each user leaves **independently** — their participation ends, but the session continues for others
2. Session ends globally **only when**: all participants have left, OR the duration timer expires
3. Leaving user's queue entry is expired (no redirect loop)

## Plan

### 1. Replace `endSession` mutation with `leaveSession`

**File:** `convex/sessions.ts`

```typescript
export const leaveSession = mutation({
  args: { sessionId: v.id("sessions") },
  handler: async (ctx, args) => {
    // 1. Auth — get current user
    // 2. Remove user from session.participants array
    // 3. If participants becomes empty → mark session "completed"
    //    Otherwise → keep session "active" for remaining users
    // 4. Expire current user's queue entry (matchedSessionId === this session)
  },
});
```

### 2. Session page — "End" button calls `leaveSession`

**File:** `app/session/[id]/page.tsx`

- Replace `endSession` call with `leaveSession`
- After leave, still redirect to feedback: `/session/${id}/feedback`
- Feedback page stays session-scoped

### 3. Session page — react to participant changes

Already works reactively via `useQuery(api.sessions.getById)`. When a participant leaves, the session's `participants` array shrinks and the remaining users see the update in their video grid.

### 4. Timer-based cleanup (future)

A cron (or effect in the session page) checks if session duration has elapsed and marks it completed globally. Not needed for v1.

### Side effects summary

| Who clicks End | Their experience | Other users' experience |
|---|---|---|
| User A | Removed from participants, redirected to feedback, queue entry expired | Session stays active with remaining participants, their video grid updates |
| Last user | Session marked completed, redirected to feedback, all queue entries expired | N/A — no one left |
