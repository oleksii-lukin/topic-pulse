# Extract `useQueue` custom hook

## Problem

Three event-detail components (`EventStatus`, `BottomBar`, `AvailableTopics`) have identical queue join/leave/match-detection logic copy-pasted ~25 lines each. The dashboard page has nearly the same logic.

## Plan

### 1. Create `hooks/useQueue.ts`

Extract shared logic into a hook:

```ts
interface UseQueueReturn {
  inQueue: boolean;
  joining: boolean;
  handleJoin: () => Promise<void>;
  handleLeave: () => Promise<void>;
}

function useQueue(eventId: Id<"events"> | undefined | null): UseQueueReturn
```

**Behavior:**
- If `eventId` is falsy, query is skipped (`"skip"`), handlers are no-ops
- `inQueue` = `queueEntry?.status === "waiting"`
- Redirect effect: when status becomes `"matched"` → `router.push("/session/<matchedSessionId>")`
- `handleJoin`: calls `joinQueue`, sets `joining` state, resets on error
- `handleLeave`: calls `leaveQueue`, resets `joining`

### 2. Update components

| Component | Remove (lines) | Replace with |
|---|---|---|
| `EventStatus.tsx` | 27-57 (queue logic) | `const { inQueue, joining, handleJoin, handleLeave } = useQueue(event._id)` |
| `BottomBar.tsx` | 18-48 (queue logic) | `const { inQueue, joining, handleJoin: handleJoin, handleLeave: handleLeave } = useQueue(eventId as Id<"events">)` |
| `AvailableTopics.tsx` | 27-54 (queue logic) | `const { inQueue, joining, handleJoin: handleJoinQueue, handleLeave: handleLeaveQueue } = useQueue(eventId)` |
| `DashboardPage` (dashboard) | 128-161 | `const { inQueue, joining, handleJoin: handleJoinPulse, handleLeave: handleLeavePulse } = useQueue(firstPulseId)` |
