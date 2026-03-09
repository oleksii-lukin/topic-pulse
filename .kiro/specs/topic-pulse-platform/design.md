# Design Document: Topic-Pulse Language Exchange Platform

## Overview

The Topic-Pulse Language Exchange Platform is a real-time, AI-enhanced language learning application that connects 2-4 learners through video conversations organized around dynamic topics. The platform uses a unique temporal architecture with 6-hour "Pulse" blocks, 15-minute surprise reveals, and intelligent matching to create engaging learning experiences.

### Core Design Principles

1. **Real-time First**: All user-facing data (occupancy, buddy status, topic reveals) updates instantly via Convex subscriptions
2. **Peer-to-Peer Video**: Mesh WebRTC topology eliminates media server costs and reduces latency
3. **AI-Enhanced Content**: LLM-generated topics and mission cards with aggressive caching to minimize API costs
4. **Hidden Complexity**: ELO ratings and matching algorithms work invisibly; users see only simple CEFR levels
5. **Progressive Relaxation**: Matching criteria loosen over time to balance quality with wait times
6. **Surprise-Driven Engagement**: Secret modifiers revealed on schedule create anticipation and variety

### Technology Stack

- **Frontend**: Next.js 15 (App Router, React Server Components, Server Actions)
- **Backend**: Convex (real-time database, functions, cron jobs, file storage)
- **Authentication**: Clerk (email/password, OAuth, session management)
- **Video**: Mesh WebRTC via simple-peer or PeerJS
- **AI**: Vercel AI SDK (configurable provider: OpenAI, Anthropic, etc.)
- **File Upload**: UploadThing (avatar images)
- **Analytics**: PostHog (product analytics, error tracking, session replay)
- **Security**: Arcjet (rate limiting, bot protection, email validation)
- **Deployment**: Vercel (Next.js hosting, edge functions)

## Architecture

### System Architecture Diagram

```mermaid
graph TB
    subgraph "Client Layer"
        Browser[Next.js Browser Client]
        RSC[React Server Components]
    end
    
    subgraph "Authentication"
        Clerk[Clerk Auth Service]
    end
    
    subgraph "Application Layer"
        API[Next.js API Routes]
        SA[Server Actions]
        Middleware[Auth Middleware]
    end
    
    subgraph "Backend Services"
        Convex[Convex Backend]
        ConvexDB[(Convex Database)]
        ConvexCron[Convex Cron Jobs]
        ConvexFiles[Convex File Storage]
    end
    
    subgraph "External Services"
        LLM[LLM Provider via AI SDK]
        UploadThing[UploadThing Storage]
        PostHog[PostHog Analytics]
        Arcjet[Arcjet Security]
    end
    
    subgraph "WebRTC Layer"
        Peer1[Peer 1]
        Peer2[Peer 2]
        Peer3[Peer 3]
        Peer4[Peer 4]
    end
    
    Browser --> Middleware
    RSC --> Middleware
    Middleware --> Clerk
    Middleware --> API
    Middleware --> SA
    
    API --> Arcjet
    API --> Convex
    SA --> Convex
    Browser --> Convex
    
    Convex --> ConvexDB
    Convex --> ConvexCron
    Convex --> ConvexFiles
    
    ConvexCron --> API
    API --> LLM
    
    Browser --> UploadThing
    Browser --> PostHog
    
    Browser -.Mesh WebRTC.-> Peer1
    Browser -.Mesh WebRTC.-> Peer2
    Browser -.Mesh WebRTC.-> Peer3
    Browser -.Mesh WebRTC.-> Peer4
    
    Peer1 -.P2P.-> Peer2
    Peer1 -.P2P.-> Peer3
    Peer1 -.P2P.-> Peer4
    Peer2 -.P2P.-> Peer3
    Peer2 -.P2P.-> Peer4
    Peer3 -.P2P.-> Peer4
```

### Component Interactions

#### Authentication Flow
1. User accesses protected route
2. Next.js middleware checks Clerk session
3. If valid, request proceeds; if invalid, redirect to Clerk login
4. On successful login, Clerk webhook triggers Convex user creation/sync
5. Convex stores user profile with references to Clerk user ID

#### Real-Time Data Flow
1. Client components subscribe to Convex queries via `useQuery` hook
2. Convex maintains WebSocket connection for each client
3. When data changes (e.g., occupancy update), Convex pushes to all subscribed clients
4. React re-renders components with new data automatically
5. No polling required; updates are instant and efficient

#### Video Session Flow
1. User joins queue → Convex mutation creates queue entry
2. Matching cron runs every 10s → finds compatible users
3. Match found → Convex creates session document
4. All matched users receive session ID via subscription
5. Clients establish WebRTC mesh using Convex for signaling:
   - Each peer generates offer/answer SDP
   - ICE candidates exchanged via Convex mutations
   - Direct P2P connections established
6. Video/audio streams flow peer-to-peer (not through server)
7. Session timer managed client-side with Convex timestamp sync
8. Session end → WebRTC cleanup, transition to feedback

#### Topic Generation Flow
1. Convex cron job runs daily at midnight UTC
2. Cron checks if topics exist for next 2 weeks
3. If missing, cron calls Next.js API route `/api/generate-topics`
4. API route protected by Arcjet rate limiting
5. API uses Vercel AI SDK to call LLM provider
6. Generated topics stored in Convex with cache keys
7. Secret modifiers scheduled with reveal timestamps
8. At reveal time, cron updates modifier visibility flag
9. All subscribed clients receive instant update

## Components and Interfaces

### Frontend Components

#### Page Components (App Router)
- `app/page.tsx` - Landing page (public)
- `app/dashboard/page.tsx` - Main dashboard (protected)
- `app/timetable/page.tsx` - Schedule view (protected)
- `app/session/[id]/page.tsx` - Video session room (protected)
- `app/profile/page.tsx` - User profile and settings (protected)
- `app/onboarding/page.tsx` - New user onboarding flow (protected)
- `app/admin/page.tsx` - Admin interface for content management (protected, admin only)

#### Shared Components
- `components/TopicCard.tsx` - Displays main topic with styling
- `components/ModifierCard.tsx` - Shows secret modifier with countdown
- `components/OccupancyIndicator.tsx` - Real-time participant count
- `components/BuddyList.tsx` - Online buddies with status
- `components/MissionCard.tsx` - Combined topic + modifier + vocabulary
- `components/VideoGrid.tsx` - Responsive 2-4 participant layout
- `components/SessionTimer.tsx` - Countdown with warnings
- `components/FeedbackForm.tsx` - Post-session rating interface
- `components/QueueStatus.tsx` - Wait time and position display
- `components/SpeakingTimeIndicator.tsx` - Audio-level-based speaking duration display

#### WebRTC Components
- `components/WebRTCProvider.tsx` - Context provider for peer connections
- `components/VideoTile.tsx` - Individual participant video feed
- `components/MediaControls.tsx` - Mute/video toggle buttons
- `hooks/useWebRTC.ts` - WebRTC connection management hook
- `hooks/useMediaStream.ts` - Camera/microphone access hook
- `hooks/useAudioLevel.ts` - Audio level detection for speaking time tracking

### Backend Components (Convex)

#### Convex Functions

**Queries** (read-only, reactive)
- `users.ts`
  - `getCurrentUser()` - Get authenticated user profile
  - `getUserById(userId)` - Get specific user
  - `getBuddies(userId)` - Get user's buddy list with online status
  - `getBlacklist(userId)` - Get user's blacklist
  
- `topics.ts`
  - `getCurrentPulse()` - Get active 6-hour pulse with main topic
  - `getUpcomingPulses(days)` - Get future pulses for timetable
  - `getModifiersForPulse(pulseId)` - Get secret modifiers (respecting reveal time)
  - `getCachedContent(topicKey)` - Get pre-generated LLM content
  
- `sessions.ts`
  - `getSession(sessionId)` - Get session details and participants
  - `getActiveSessions()` - Get all active sessions for occupancy
  - `getOccupancyByTopic(topicId)` - Get participant count for topic
  
- `queue.ts`
  - `getQueuePosition(userId)` - Get user's position in queue
  - `getQueueStats()` - Get estimated wait time
  
- `feedback.ts`
  - `getUserFeedbackHistory(userId)` - Get past feedback given/received

**Mutations** (write operations)
- `users.ts`
  - `createUser(clerkUserId, email)` - Create user from Clerk webhook
  - `updateProfile(userId, data)` - Update user profile
  - `addBuddy(userId, buddyId)` - Add buddy request; if mutual, both become buddies
  - `removeBuddy(userId, buddyId)` - Remove buddy relationship (unilateral)
  - `addToBlacklist(userId, blockedId)` - Add to blacklist
  - `removeFromBlacklist(userId, blockedId)` - Remove from blacklist
  - `updateELO(userId, newRating)` - Update hidden ELO rating
  
- `queue.ts`
  - `joinQueue(userId, preferences)` - Add user to matching queue
  - `leaveQueue(userId)` - Remove user from queue
  - `removeUsersFromQueue(userIds)` - Batch remove after match
  
- `sessions.ts`
  - `createSession(userIds, topicId, modifierId)` - Create new session
  - `endSession(sessionId)` - Mark session as ended
  - `updateSpeakingTime(sessionId, userId, duration)` - Update speaking time tracking
  
- `feedback.ts`
  - `submitFeedback(sessionId, userId, ratings)` - Store post-session feedback
  
- `webrtc.ts`
  - `sendSignal(sessionId, fromUserId, toUserId, signal)` - Exchange WebRTC signals
  - `sendICECandidate(sessionId, fromUserId, toUserId, candidate)` - Exchange ICE candidates

**Actions** (can call external APIs)
- `topics.ts`
  - `generateTopics(count, type)` - Call LLM API to generate topics
  - `generateMissionCard(mainTopicId, modifierId, cefrLevel)` - Generate mission card content
  
- `calendar.ts`
  - `syncToGoogleCalendar(userId, pulseId)` - Sync pulse to Google Calendar
  - `syncToOutlookCalendar(userId, pulseId)` - Sync pulse to Outlook Calendar

**Cron Jobs** (scheduled functions)
- `crons.ts`
  - `matchUsers()` - Run every 10s, match compatible queue users
  - `revealSecretModifiers()` - Run every minute, check for modifiers to reveal
  - `generateUpcomingTopics()` - Run daily at midnight, ensure 2 weeks of topics
  - `cleanupOldSessions()` - Run hourly, archive sessions older than 24 hours
  - `updateOccupancyCache()` - Run every 30s, update occupancy indicators

### API Routes (Next.js)

- `app/api/webhooks/clerk/route.ts` - Clerk user sync webhook
- `app/api/generate-topics/route.ts` - LLM topic generation (called by cron)
- `app/api/generate-mission/route.ts` - LLM mission card generation
- `app/api/uploadthing/route.ts` - UploadThing configuration
- `app/api/calendar/google/route.ts` - Google Calendar OAuth and sync
- `app/api/calendar/outlook/route.ts` - Outlook Calendar OAuth and sync

All API routes protected by:
1. Clerk authentication check
2. Arcjet rate limiting
3. Arcjet bot protection (on auth endpoints)

### External Service Interfaces

#### Clerk Integration
```typescript
// Authentication check in middleware
import { clerkMiddleware } from '@clerk/nextjs/server'

export default clerkMiddleware()

// Get current user in Server Components
import { auth } from '@clerk/nextjs/server'

const { userId } = await auth()

// Webhook payload for user sync
interface ClerkWebhookEvent {
  type: 'user.created' | 'user.updated' | 'user.deleted'
  data: {
    id: string
    email_addresses: Array<{ email_address: string }>
    first_name?: string
    last_name?: string
    image_url?: string
  }
}
```

#### Vercel AI SDK Integration
```typescript
import { generateText } from 'ai'
import { openai } from '@ai-sdk/openai' // or anthropic, etc.

// Generate topic with configurable provider
const result = await generateText({
  model: openai('gpt-4-turbo'), // configurable
  prompt: `Generate an engaging conversation topic for language learners...`,
  temperature: 0.8,
})
```

#### UploadThing Integration
```typescript
import { createUploadthing } from 'uploadthing/next'

const f = createUploadthing()

export const uploadRouter = {
  avatarUploader: f({ image: { maxFileSize: '4MB' } })
    .middleware(async ({ req }) => {
      const { userId } = await auth()
      if (!userId) throw new Error('Unauthorized')
      return { userId }
    })
    .onUploadComplete(async ({ metadata, file }) => {
      // Store file.url in Convex user profile
      await convex.mutation(api.users.updateProfile, {
        userId: metadata.userId,
        avatarUrl: file.url,
      })
    }),
}
```

#### PostHog Integration
```typescript
// Client-side tracking
import posthog from 'posthog-js'

posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY!, {
  api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
  capture_pageview: true,
  session_recording: {
    maskAllInputs: false,
    maskInputOptions: { password: true },
  },
})

// Track events
posthog.capture('session_joined', {
  session_id: sessionId,
  participant_count: participants.length,
  topic_id: topicId,
})

// Error tracking
posthog.capture('error', {
  error_message: error.message,
  error_stack: error.stack,
  user_id: userId,
})
```

#### Arcjet Integration
```typescript
import arcjet, { tokenBucket, detectBot, validateEmail } from '@arcjet/next'

const aj = arcjet({
  key: process.env.ARCJET_KEY!,
  rules: [
    tokenBucket({
      mode: 'LIVE',
      refillRate: 10,
      interval: 60,
      capacity: 100,
    }),
    detectBot({
      mode: 'LIVE',
      allow: ['CATEGORY:SEARCH_ENGINE'],
    }),
  ],
})

// Protect API route
export async function POST(req: Request) {
  const decision = await aj.protect(req)
  if (decision.isDenied()) {
    return Response.json({ error: 'Rate limited' }, { status: 429 })
  }
  // ... handle request
}
```

## Buddy System Implementation

### Silent Mutual Buddy Logic

The buddy system requires mutual consent from both users before they can see each other's activity and receive matching priority. Importantly, the system is completely silent - users never see notifications or requests from others, preventing any social pressure.

**State Transitions**:

1. **Initial State**: Users A and B are strangers
   - Neither can see the other's online status
   - No matching priority
   - No activity visibility

2. **User A adds User B** (silent): 
   - A's `buddyRequests` array includes B's ID
   - B does NOT see any notification or indication that A added them
   - B does NOT see A in any list
   - A does NOT see B in their buddy list yet (still pending mutual)
   - Still no matching priority or activity visibility

3. **User B independently adds User A** (mutual):
   - System detects mutual request
   - Both users' `buddies` arrays updated to include each other
   - Both users' `buddyRequests` arrays cleaned up
   - Now both can see each other's online status in their buddy list
   - Matching algorithm prioritizes pairing them
   - Both can see each other's activity
   - Neither user knows who added whom first

4. **Either user removes buddy**:
   - Unilateral action removes from both users' `buddies` arrays
   - Reverts to stranger state
   - No notification sent to the other user
   - No activity visibility
   - No matching priority

### Implementation Logic

```typescript
// convex/users.ts - addBuddy mutation
export const addBuddy = mutation({
  args: { userId: v.id('users'), buddyId: v.id('users') },
  handler: async (ctx, { userId, buddyId }) => {
    const user = await ctx.db.get(userId)
    const buddy = await ctx.db.get(buddyId)
    
    if (!user || !buddy) throw new Error('User not found')
    
    // Check if already buddies
    if (user.buddies.includes(buddyId)) {
      return { status: 'already_buddies' }
    }
    
    // Check if user already added this person
    if (user.buddyRequests.includes(buddyId)) {
      return { status: 'already_added' }
    }
    
    // Add to user's buddy requests (silent - no notification to buddy)
    await ctx.db.patch(userId, {
      buddyRequests: [...user.buddyRequests, buddyId],
    })
    
    // Check if buddy has also independently added user (mutual)
    if (buddy.buddyRequests.includes(userId)) {
      // Mutual! Make them buddies (both independently added each other)
      await ctx.db.patch(userId, {
        buddies: [...user.buddies, buddyId],
        buddyRequests: user.buddyRequests.filter(id => id !== buddyId),
      })
      
      await ctx.db.patch(buddyId, {
        buddies: [...buddy.buddies, userId],
        buddyRequests: buddy.buddyRequests.filter(id => id !== userId),
      })
      
      return { status: 'mutual_buddies' }
    }
    
    return { status: 'added' }
  },
})

// convex/users.ts - removeBuddy mutation
export const removeBuddy = mutation({
  args: { userId: v.id('users'), buddyId: v.id('users') },
  handler: async (ctx, { userId, buddyId }) => {
    const user = await ctx.db.get(userId)
    const buddy = await ctx.db.get(buddyId)
    
    if (!user || !buddy) throw new Error('User not found')
    
    // Remove from both users' buddy lists (unilateral removal, silent)
    await ctx.db.patch(userId, {
      buddies: user.buddies.filter(id => id !== buddyId),
      buddyRequests: user.buddyRequests.filter(id => id !== buddyId),
    })
    
    await ctx.db.patch(buddyId, {
      buddies: buddy.buddies.filter(id => id !== userId),
      buddyRequests: buddy.buddyRequests.filter(id => id !== userId),
    })
    
    return { status: 'removed' }
  },
})

// convex/users.ts - getBuddies query
export const getBuddies = query({
  args: { userId: v.id('users') },
  handler: async (ctx, { userId }) => {
    const user = await ctx.db.get(userId)
    if (!user) return []
    
    // Only return mutual buddies with their online status
    const buddies = await Promise.all(
      user.buddies.map(async (buddyId) => {
        const buddy = await ctx.db.get(buddyId)
        if (!buddy) return null
        
        const isOnline = Date.now() - buddy.lastActive < 5 * 60 * 1000 // 5 minutes
        
        return {
          userId: buddyId,
          firstName: buddy.firstName,
          lastName: buddy.lastName,
          avatarUrl: buddy.avatarUrl,
          isOnline,
          lastActive: buddy.lastActive,
        }
      })
    )
    
    return buddies.filter(Boolean)
  },
})

// Note: No getPendingBuddyRequests query - users never see who added them
```

### UI Implications

**Dashboard - Active Buddies Section**:
- Only shows mutual buddies who are online
- No indication of pending/non-mutual connections
- Clean, pressure-free interface

**Profile - Buddy Management**:
- "Buddies" tab: Shows only mutual buddies with remove option
- No "Pending" or "Requests" tabs
- Users never see who has added them (unless mutual)
- Users never see their own outgoing non-mutual adds

**Post-Session Feedback**:
- "Add to Buddies" button silently adds the user
- No indication to the other user that they were added
- If mutual, both users will see each other appear in their buddy list
- User sees simple confirmation: "Added to your buddy list"
- No pressure, no notifications, completely private

**Matching Priority**:
- Only mutual buddies receive matching priority
- Non-mutual adds have no effect on matching
- System remains completely silent about non-mutual connections

**Privacy Benefits**:
- No social pressure to reciprocate
- No awkward "pending request" states
- No notifications that might make users uncomfortable
- Users can freely add people they enjoyed talking to
- Natural, organic buddy formation based on genuine mutual interest

## Data Models

### Convex Schema


```typescript
// convex/schema.ts
import { defineSchema, defineTable } from 'convex/server'
import { v } from 'convex/values'

export default defineSchema({
  users: defineTable({
    clerkId: v.string(), // Reference to Clerk user ID
    email: v.string(),
    firstName: v.optional(v.string()),
    lastName: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
    cefrLevel: v.union(
      v.literal('A1'),
      v.literal('A2'),
      v.literal('B1'),
      v.literal('B2'),
      v.literal('C1'),
      v.literal('C2')
    ),
    eloRating: v.number(), // Hidden from users, used for matching
    goals: v.array(
      v.union(
        v.literal('Business'),
        v.literal('Social'),
        v.literal('Travel'),
        v.literal('Academic')
      )
    ),
    interests: v.array(v.id('interests')), // References to interest documents
    buddyRequests: v.array(v.id('users')), // User IDs who this user has added (outgoing requests)
    buddies: v.array(v.id('users')), // User IDs of mutual buddies (both users added each other)
    blacklist: v.array(v.id('users')), // User IDs to avoid
    onboardingComplete: v.boolean(),
    notificationPreferences: v.object({
      email: v.boolean(),
      push: v.boolean(),
      inApp: v.boolean(),
    }),
    calendarConnections: v.object({
      google: v.optional(v.object({
        connected: v.boolean(),
        refreshToken: v.optional(v.string()),
      })),
      outlook: v.optional(v.object({
        connected: v.boolean(),
        refreshToken: v.optional(v.string()),
      })),
    }),
    lastActive: v.number(), // Timestamp for online status
    createdAt: v.number(),
    updatedAt: v.number(),
    deletedAt: v.optional(v.number()), // Soft delete
  })
    .index('by_clerk_id', ['clerkId'])
    .index('by_email', ['email'])
    .index('by_last_active', ['lastActive'])
    .index('by_elo', ['eloRating']),

  interests: defineTable({
    name: v.string(), // e.g., "Technology", "Sports", "Music"
    category: v.string(), // e.g., "Hobbies", "Professional", "Entertainment"
    description: v.optional(v.string()),
    createdAt: v.number(),
  }).index('by_name', ['name']),

  topics: defineTable({
    name: v.string(), // e.g., "Remote Work Culture"
    description: v.string(),
    keywords: v.array(v.id('keywords')), // References to keyword documents
    relatedInterests: v.array(v.id('interests')), // Topics aligned with interests
    difficulty: v.union(
      v.literal('beginner'), // A1-A2
      v.literal('intermediate'), // B1-B2
      v.literal('advanced') // C1-C2
    ),
    type: v.union(
      v.literal('main'), // Can be used as Main_Topic
      v.literal('modifier'), // Can be used as Secret_Modifier
      v.literal('both') // Can be used as either
    ),
    usageCount: v.number(), // Track how often used
    lastUsed: v.optional(v.number()), // Timestamp of last use
    createdAt: v.number(),
  })
    .index('by_type', ['type'])
    .index('by_difficulty', ['difficulty'])
    .index('by_last_used', ['lastUsed']),

  keywords: defineTable({
    word: v.string(), // e.g., "collaboration"
    definition: v.string(),
    cefrLevel: v.union(
      v.literal('A1'),
      v.literal('A2'),
      v.literal('B1'),
      v.literal('B2'),
      v.literal('C1'),
      v.literal('C2')
    ),
    exampleSentence: v.optional(v.string()),
    createdAt: v.number(),
  }).index('by_word', ['word']),

  events: defineTable({
    startTime: v.number(), // Unix timestamp for 6-hour pulse start
    endTime: v.number(), // Unix timestamp for 6-hour pulse end
    mainTopicId: v.id('topics'), // Reference to main topic
    modifiers: v.array(
      v.object({
        topicId: v.id('topics'), // Reference to modifier topic
        revealTime: v.number(), // When to reveal (15 min before 2-hour cycle)
        revealed: v.boolean(), // Whether currently visible to users
        cycleStart: v.number(), // Start of 2-hour cycle
        cycleEnd: v.number(), // End of 2-hour cycle
      })
    ), // 3 modifiers per 6-hour pulse
    status: v.union(
      v.literal('upcoming'),
      v.literal('active'),
      v.literal('completed')
    ),
    createdAt: v.number(),
  })
    .index('by_start_time', ['startTime'])
    .index('by_status', ['status']),

  sessions: defineTable({
    eventId: v.id('events'), // Reference to pulse event
    mainTopicId: v.id('topics'),
    modifierId: v.id('topics'),
    participants: v.array(
      v.object({
        userId: v.id('users'),
        joinedAt: v.number(),
        leftAt: v.optional(v.number()),
        speakingTime: v.number(), // Milliseconds of speaking time
      })
    ),
    status: v.union(
      v.literal('waiting'), // Created but not all participants joined
      v.literal('active'),
      v.literal('ended')
    ),
    startTime: v.number(),
    endTime: v.optional(v.number()),
    scheduledDuration: v.number(), // Based on participant count
    actualDuration: v.optional(v.number()),
    createdAt: v.number(),
    deletedAt: v.optional(v.number()), // Soft delete after 24 hours
  })
    .index('by_status', ['status'])
    .index('by_event', ['eventId'])
    .index('by_start_time', ['startTime']),

  queue: defineTable({
    userId: v.id('users'),
    eventId: v.id('events'), // Which pulse they want to join
    preferredModifierId: v.optional(v.id('topics')), // Specific modifier preference
    joinedAt: v.number(),
    preferences: v.object({
      cefrLevel: v.string(),
      eloRating: v.number(),
      interests: v.array(v.id('interests')),
      buddyIds: v.array(v.id('users')),
      blacklistIds: v.array(v.id('users')),
    }),
    status: v.union(
      v.literal('waiting'),
      v.literal('matched'),
      v.literal('expired')
    ),
    matchedSessionId: v.optional(v.id('sessions')),
    createdAt: v.number(),
  })
    .index('by_user', ['userId'])
    .index('by_status', ['status'])
    .index('by_event', ['eventId'])
    .index('by_joined_at', ['joinedAt']),

  feedback: defineTable({
    sessionId: v.id('sessions'),
    fromUserId: v.id('users'),
    toUserId: v.id('users'),
    rating: v.union(
      v.literal('liked'),
      v.literal('neutral'),
      v.literal('not_liked')
    ),
    levelAssessment: v.union(
      v.literal('higher'),
      v.literal('same'),
      v.literal('lower')
    ),
    addedToBuddies: v.boolean(),
    addedToBlacklist: v.boolean(),
    createdAt: v.number(),
  })
    .index('by_session', ['sessionId'])
    .index('by_from_user', ['fromUserId'])
    .index('by_to_user', ['toUserId']),

  generationCache: defineTable({
    cacheKey: v.string(), // Composite key: "main:{topicId}:modifier:{modifierId}:level:{cefrLevel}"
    contentType: v.union(
      v.literal('mission_card'),
      v.literal('vocabulary'),
      v.literal('discussion_questions'),
      v.literal('topic_description')
    ),
    content: v.string(), // JSON-serialized content
    mainTopicId: v.optional(v.id('topics')),
    modifierId: v.optional(v.id('topics')),
    cefrLevel: v.optional(v.string()),
    usageCount: v.number(),
    lastUsed: v.number(),
    createdAt: v.number(),
    expiresAt: v.optional(v.number()), // Optional expiration for stale content
  })
    .index('by_cache_key', ['cacheKey'])
    .index('by_content_type', ['contentType'])
    .index('by_last_used', ['lastUsed']),

  webrtcSignals: defineTable({
    sessionId: v.id('sessions'),
    fromUserId: v.id('users'),
    toUserId: v.id('users'),
    signalType: v.union(
      v.literal('offer'),
      v.literal('answer'),
      v.literal('ice_candidate')
    ),
    signalData: v.string(), // JSON-serialized SDP or ICE candidate
    processed: v.boolean(), // Whether recipient has retrieved this signal
    createdAt: v.number(),
  })
    .index('by_session', ['sessionId'])
    .index('by_recipient', ['toUserId', 'processed'])
    .index('by_created_at', ['createdAt']),

  adminSettings: defineTable({
    key: v.string(), // e.g., "llm_provider", "default_session_duration"
    value: v.string(), // JSON-serialized value
    description: v.string(),
    updatedBy: v.optional(v.id('users')),
    updatedAt: v.number(),
  }).index('by_key', ['key']),
})
```

### Data Model Relationships

```mermaid
erDiagram
    USERS ||--o{ QUEUE : "joins"
    USERS ||--o{ SESSIONS : "participates"
    USERS ||--o{ FEEDBACK : "gives/receives"
    USERS }o--o{ INTERESTS : "has"
    USERS }o--o{ USERS : "buddies/blacklist"
    
    TOPICS ||--o{ EVENTS : "main_topic"
    TOPICS ||--o{ EVENTS : "modifier"
    TOPICS }o--o{ KEYWORDS : "has"
    TOPICS }o--o{ INTERESTS : "related_to"
    
    EVENTS ||--o{ SESSIONS : "contains"
    EVENTS ||--o{ QUEUE : "target"
    
    SESSIONS ||--o{ FEEDBACK : "receives"
    SESSIONS ||--o{ WEBRTC_SIGNALS : "coordinates"
    
    TOPICS ||--o{ GENERATION_CACHE : "cached_content"
```

### Key Data Constraints

1. **ELO Rating**: Initialized to 1200 on user creation, updated after each session based on feedback
2. **Buddy System**: Mutual relationship requiring both users to add each other
   - User A adds User B → A can see B in their "pending" list
   - User B adds User A → Both become buddies and can see each other's online status
   - Until mutual, neither can see the other's activity or online status
   - Removing buddy is unilateral (either user can remove the relationship)
3. **Blacklist**: Unilateral blocking (if A blocks B, they never match, regardless of B's actions)
4. **Event Timing**: Events must not overlap; each 6-hour pulse has exactly 3 modifiers
5. **Session Participants**: Minimum 2, maximum 4 participants
6. **Queue Expiry**: Queue entries older than 10 minutes marked as expired
7. **Soft Deletes**: Users and sessions soft-deleted to preserve historical data
8. **Cache Expiry**: Generation cache entries expire after 30 days of non-use

## WebRTC Implementation

### Mesh Topology

In a mesh topology, each participant establishes direct peer-to-peer connections with every other participant. For a 4-person session, this creates 6 connections:

```
Peer A ←→ Peer B
Peer A ←→ Peer C
Peer A ←→ Peer D
Peer B ←→ Peer C
Peer B ←→ Peer D
Peer C ←→ Peer D
```

**Advantages**:
- No media server costs
- Lowest latency (direct P2P)
- No single point of failure

**Limitations**:
- Upload bandwidth scales with participant count
- Maximum 4 participants practical limit
- Each peer must encode/upload stream multiple times

### Connection Establishment Flow

```mermaid
sequenceDiagram
    participant P1 as Peer 1
    participant Convex
    participant P2 as Peer 2
    
    P1->>Convex: Join session
    P2->>Convex: Join session
    
    Note over P1,P2: Both peers subscribe to session
    
    P1->>P1: Create RTCPeerConnection
    P1->>P1: Add local media stream
    P1->>P1: Create offer
    P1->>Convex: Send offer signal to P2
    
    Convex-->>P2: Deliver offer
    P2->>P2: Create RTCPeerConnection
    P2->>P2: Add local media stream
    P2->>P2: Set remote description (offer)
    P2->>P2: Create answer
    P2->>Convex: Send answer signal to P1
    
    Convex-->>P1: Deliver answer
    P1->>P1: Set remote description (answer)
    
    Note over P1,P2: ICE candidate exchange
    
    P1->>Convex: Send ICE candidates
    Convex-->>P2: Deliver ICE candidates
    P2->>Convex: Send ICE candidates
    Convex-->>P1: Deliver ICE candidates
    
    Note over P1,P2: Connection established
    P1<-->P2: Direct media stream (P2P)
```

### WebRTC Hook Implementation

```typescript
// hooks/useWebRTC.ts
import { useEffect, useRef, useState } from 'react'
import SimplePeer from 'simple-peer'
import { useMutation, useQuery } from 'convex/react'
import { api } from '@/convex/_generated/api'

interface Peer {
  userId: string
  peer: SimplePeer.Instance
  stream?: MediaStream
}

export function useWebRTC(sessionId: string, localStream: MediaStream | null) {
  const [peers, setPeers] = useState<Map<string, Peer>>(new Map())
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'failed'>('connecting')
  
  const session = useQuery(api.sessions.getSession, { sessionId })
  const sendSignal = useMutation(api.webrtc.sendSignal)
  const signals = useQuery(api.webrtc.getSignalsForUser, { sessionId })
  
  const peersRef = useRef(peers)
  peersRef.current = peers
  
  useEffect(() => {
    if (!session || !localStream) return
    
    const currentUserId = session.participants.find(p => p.isCurrentUser)?.userId
    if (!currentUserId) return
    
    // Create peer connections for all other participants
    session.participants.forEach(participant => {
      if (participant.userId === currentUserId) return
      if (peersRef.current.has(participant.userId)) return
      
      const isInitiator = currentUserId < participant.userId // Deterministic initiator
      
      const peer = new SimplePeer({
        initiator: isInitiator,
        stream: localStream,
        trickle: true,
        config: {
          iceServers: [
            { urls: 'stun:stun.l.google.com:19302' },
            { urls: 'stun:stun1.l.google.com:19302' },
          ],
        },
      })
      
      peer.on('signal', (signal) => {
        sendSignal({
          sessionId,
          fromUserId: currentUserId,
          toUserId: participant.userId,
          signalType: signal.type === 'offer' ? 'offer' : signal.type === 'answer' ? 'answer' : 'ice_candidate',
          signalData: JSON.stringify(signal),
        })
      })
      
      peer.on('stream', (remoteStream) => {
        setPeers(prev => {
          const updated = new Map(prev)
          const existing = updated.get(participant.userId)
          if (existing) {
            updated.set(participant.userId, { ...existing, stream: remoteStream })
          }
          return updated
        })
      })
      
      peer.on('connect', () => {
        setConnectionStatus('connected')
      })
      
      peer.on('error', (err) => {
        console.error('Peer connection error:', err)
        setConnectionStatus('failed')
      })
      
      setPeers(prev => new Map(prev).set(participant.userId, {
        userId: participant.userId,
        peer,
      }))
    })
  }, [session, localStream])
  
  // Process incoming signals
  useEffect(() => {
    if (!signals) return
    
    signals.forEach(signal => {
      const peer = peersRef.current.get(signal.fromUserId)
      if (!peer) return
      
      try {
        const signalData = JSON.parse(signal.signalData)
        peer.peer.signal(signalData)
      } catch (err) {
        console.error('Error processing signal:', err)
      }
    })
  }, [signals])
  
  const cleanup = () => {
    peers.forEach(({ peer }) => {
      peer.destroy()
    })
    setPeers(new Map())
  }
  
  useEffect(() => {
    return cleanup
  }, [])
  
  return {
    peers: Array.from(peers.values()),
    connectionStatus,
    cleanup,
  }
}
```

### Audio Level Detection for Speaking Time

```typescript
// hooks/useAudioLevel.ts
import { useEffect, useRef, useState } from 'react'

const SPEAKING_THRESHOLD = -50 // dB threshold for "speaking"
const UPDATE_INTERVAL = 100 // ms

export function useAudioLevel(stream: MediaStream | null) {
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [speakingTime, setSpeakingTime] = useState(0)
  const audioContextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const speakingStartRef = useRef<number | null>(null)
  
  useEffect(() => {
    if (!stream) return
    
    const audioContext = new AudioContext()
    const analyser = audioContext.createAnalyser()
    const microphone = audioContext.createMediaStreamSource(stream)
    
    analyser.fftSize = 512
    analyser.smoothingTimeConstant = 0.8
    microphone.connect(analyser)
    
    audioContextRef.current = audioContext
    analyserRef.current = analyser
    
    const dataArray = new Uint8Array(analyser.frequencyBinCount)
    
    const checkAudioLevel = () => {
      if (!analyserRef.current) return
      
      analyserRef.current.getByteFrequencyData(dataArray)
      
      // Calculate average volume
      const average = dataArray.reduce((sum, value) => sum + value, 0) / dataArray.length
      const dB = 20 * Math.log10(average / 255)
      
      const speaking = dB > SPEAKING_THRESHOLD
      setIsSpeaking(speaking)
      
      const now = Date.now()
      
      if (speaking && !speakingStartRef.current) {
        speakingStartRef.current = now
      } else if (!speaking && speakingStartRef.current) {
        const duration = now - speakingStartRef.current
        setSpeakingTime(prev => prev + duration)
        speakingStartRef.current = null
      }
    }
    
    const interval = setInterval(checkAudioLevel, UPDATE_INTERVAL)
    
    return () => {
      clearInterval(interval)
      microphone.disconnect()
      audioContext.close()
    }
  }, [stream])
  
  return { isSpeaking, speakingTime }
}
```

## Matching Algorithm

### ELO Rating System

The platform uses a hidden ELO rating system to match users of similar skill levels while displaying only their self-selected CEFR level.

**Initial Rating**: 1200 (assigned on user creation)

**Rating Update Formula**:
```
New Rating = Old Rating + K * (Actual Score - Expected Score)

Where:
- K = 32 (sensitivity factor)
- Actual Score = 1 if partner rated you "higher", 0.5 if "same", 0 if "lower"
- Expected Score = 1 / (1 + 10^((Partner Rating - Your Rating) / 400))
```

**Example**:
- User A (ELO 1200) receives "higher" assessment from User B (ELO 1250)
- Expected Score = 1 / (1 + 10^((1250-1200)/400)) = 0.464
- Actual Score = 1 (rated higher)
- New Rating = 1200 + 32 * (1 - 0.464) = 1217

### Matching Algorithm Flow

```typescript
// convex/crons.ts - matchUsers function
export const matchUsers = internalMutation({
  handler: async (ctx) => {
    const queueEntries = await ctx.db
      .query('queue')
      .withIndex('by_status', q => q.eq('status', 'waiting'))
      .collect()
    
    // Group by event
    const byEvent = new Map<string, typeof queueEntries>()
    queueEntries.forEach(entry => {
      const existing = byEvent.get(entry.eventId) || []
      byEvent.set(entry.eventId, [...existing, entry])
    })
    
    // Match within each event
    for (const [eventId, entries] of byEvent) {
      await matchWithinEvent(ctx, eventId, entries)
    }
  },
})

async function matchWithinEvent(ctx, eventId, entries) {
  // Sort by wait time (FIFO within compatibility groups)
  entries.sort((a, b) => a.joinedAt - b.joinedAt)
  
  const matched = new Set<string>()
  
  for (const entry of entries) {
    if (matched.has(entry.userId)) continue
    
    const waitTime = Date.now() - entry.joinedAt
    const relaxationFactor = Math.min(waitTime / 120000, 1) // 0-1 over 2 minutes
    
    // Find compatible users
    const compatible = entries.filter(other => {
      if (matched.has(other.userId)) return false
      if (other.userId === entry.userId) return false
      
      // Check blacklist
      if (entry.preferences.blacklistIds.includes(other.userId)) return false
      if (other.preferences.blacklistIds.includes(entry.userId)) return false
      
      // ELO range (relaxes over time)
      const eloRange = 100 + (relaxationFactor * 200) // 100-300 range
      const eloDiff = Math.abs(entry.preferences.eloRating - other.preferences.eloRating)
      if (eloDiff > eloRange) return false
      
      // Interest overlap (relaxes over time)
      const minOverlap = Math.max(1, 2 - Math.floor(relaxationFactor * 2)) // 2->0
      const overlap = entry.preferences.interests.filter(i =>
        other.preferences.interests.includes(i)
      ).length
      if (overlap < minOverlap) return false
      
      return true
    })
    
    // Prioritize buddies
    const buddyMatches = compatible.filter(other =>
      entry.preferences.buddyIds.includes(other.userId)
    )
    
    const candidates = buddyMatches.length > 0 ? buddyMatches : compatible
    
    // Try to form group of 2-4
    const groupSize = Math.min(4, candidates.length + 1)
    if (groupSize >= 2) {
      const group = [entry, ...candidates.slice(0, groupSize - 1)]
      
      // Create session
      const sessionId = await createSession(ctx, eventId, group)
      
      // Mark as matched
      group.forEach(g => matched.add(g.userId))
      
      // Remove from queue
      await Promise.all(
        group.map(g =>
          ctx.db.patch(g._id, {
            status: 'matched',
            matchedSessionId: sessionId,
          })
        )
      )
    }
  }
}
```

### Matching Criteria Priority

1. **Blacklist** (hard constraint): Never match blacklisted users
2. **Buddy preference** (high priority): Prioritize matching with buddies
3. **ELO range** (medium priority): ±100 initially, relaxes to ±300 over 2 minutes
4. **Interest overlap** (medium priority): Require 2+ shared interests initially, relaxes to 0
5. **Wait time** (FIFO within compatibility groups)
6. **Group size** (prefer 4, accept 3, minimum 2)

## Topic Generation and Caching

### Generation Strategy

**Pre-generation**: Admin interface allows preparing topics 2 weeks in advance
**On-demand generation**: Cron job generates missing topics daily at midnight UTC
**Cache-first**: Always check generation cache before calling LLM API

### Cache Key Structure

```typescript
// Mission card cache key
const cacheKey = `main:${mainTopicId}:modifier:${modifierId}:level:${cefrLevel}`

// Topic description cache key
const cacheKey = `topic:${topicId}:type:description`

// Vocabulary cache key
const cacheKey = `topic:${topicId}:level:${cefrLevel}:type:vocabulary`
```

### LLM Prompt Templates

```typescript
// Generate main topic
const mainTopicPrompt = `
Generate an engaging conversation topic for language learners.

Requirements:
- Suitable for ${difficulty} level (${cefrLevel})
- Related to interests: ${interests.join(', ')}
- Should spark discussion and debate
- Culturally neutral and appropriate
- 3-5 words maximum

Format:
{
  "name": "Topic name",
  "description": "Brief description (1-2 sentences)",
  "keywords": ["word1", "word2", "word3"]
}
`

// Generate mission card
const missionCardPrompt = `
Create a conversation mission card combining two topics.

Main Topic: ${mainTopic.name}
Secret Modifier: ${modifier.name}
Participant Level: ${cefrLevel}

Generate:
1. A creative title combining both topics
2. 3-5 discussion questions
3. 5-7 vocabulary words with definitions
4. 2-3 conversation tips

Format as JSON with keys: title, questions, vocabulary, tips
`
```

### Cron Job Schedule

```typescript
// convex/crons.ts
import { cronJobs } from 'convex/server'
import { internal } from './_generated/api'

const crons = cronJobs()

// Match users every 10 seconds
crons.interval(
  'match-users',
  { seconds: 10 },
  internal.crons.matchUsers
)

// Reveal secret modifiers every minute
crons.interval(
  'reveal-modifiers',
  { seconds: 60 },
  internal.crons.revealSecretModifiers
)

// Generate upcoming topics daily at midnight UTC
crons.daily(
  'generate-topics',
  { hourUTC: 0, minuteUTC: 0 },
  internal.crons.generateUpcomingTopics
)

// Cleanup old sessions hourly
crons.hourly(
  'cleanup-sessions',
  { minuteUTC: 0 },
  internal.crons.cleanupOldSessions
)

// Update occupancy cache every 30 seconds
crons.interval(
  'update-occupancy',
  { seconds: 30 },
  internal.crons.updateOccupancyCache
)

export default crons
```

### Admin Interface for Content Preparation

The admin interface allows administrators to:
1. View upcoming 2 weeks of pulses and modifiers
2. Pre-generate and edit topics before they go live
3. View live user interest trends
4. Adjust planned content based on changing interests
5. Configure LLM provider settings
6. View generation cache statistics

Secret modifiers remain hidden from regular users until their scheduled reveal time.


## Security Implementation

### Arcjet Configuration

```typescript
// lib/arcjet.ts
import arcjet, { tokenBucket, detectBot, validateEmail, shield } from '@arcjet/next'

// Base configuration
export const aj = arcjet({
  key: process.env.ARCJET_KEY!,
  rules: [
    // Rate limiting for authenticated users
    tokenBucket({
      mode: 'LIVE',
      characteristics: ['userId'],
      refillRate: 60,
      interval: 60,
      capacity: 100,
    }),
    // Bot detection
    detectBot({
      mode: 'LIVE',
      allow: ['CATEGORY:SEARCH_ENGINE'],
    }),
    // Shield for common attacks
    shield({ mode: 'LIVE' }),
  ],
})

// Stricter limits for unauthenticated users
export const ajPublic = arcjet({
  key: process.env.ARCJET_KEY!,
  rules: [
    tokenBucket({
      mode: 'LIVE',
      characteristics: ['ip'],
      refillRate: 10,
      interval: 60,
      capacity: 20,
    }),
    detectBot({
      mode: 'LIVE',
      allow: [],
    }),
  ],
})

// LLM endpoint protection (expensive operations)
export const ajLLM = arcjet({
  key: process.env.ARCJET_KEY!,
  rules: [
    tokenBucket({
      mode: 'LIVE',
      characteristics: ['userId'],
      refillRate: 5,
      interval: 60,
      capacity: 10,
    }),
  ],
})

// Email validation for signup
export const ajSignup = arcjet({
  key: process.env.ARCJET_KEY!,
  rules: [
    validateEmail({
      mode: 'LIVE',
      block: ['DISPOSABLE', 'NO_MX_RECORDS'],
    }),
    detectBot({
      mode: 'LIVE',
      allow: [],
    }),
  ],
})
```

### Protected API Routes

```typescript
// app/api/generate-topics/route.ts
import { auth } from '@clerk/nextjs/server'
import { ajLLM } from '@/lib/arcjet'

export async function POST(req: Request) {
  // Check authentication
  const { userId } = await auth()
  if (!userId) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }
  
  // Check rate limit
  const decision = await ajLLM.protect(req, { userId })
  if (decision.isDenied()) {
    return Response.json(
      { error: 'Rate limit exceeded', resetAt: decision.resetTime },
      { status: 429 }
    )
  }
  
  // Process request...
}
```

## Analytics and Error Tracking

### PostHog Configuration

```typescript
// lib/posthog.ts
import posthog from 'posthog-js'

export function initPostHog() {
  if (typeof window !== 'undefined') {
    posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY!, {
      api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://app.posthog.com',
      capture_pageview: true,
      capture_pageleave: true,
      session_recording: {
        maskAllInputs: false,
        maskInputOptions: {
          password: true,
          email: false,
        },
      },
      autocapture: {
        dom_event_allowlist: ['click', 'submit', 'change'],
        url_allowlist: ['/dashboard', '/session', '/timetable'],
      },
    })
  }
}

// Track custom events
export function trackEvent(eventName: string, properties?: Record<string, any>) {
  posthog.capture(eventName, properties)
}

// Track errors
export function trackError(error: Error, context?: Record<string, any>) {
  posthog.capture('error', {
    error_message: error.message,
    error_stack: error.stack,
    error_name: error.name,
    ...context,
  })
}

// Identify user
export function identifyUser(userId: string, traits?: Record<string, any>) {
  posthog.identify(userId, traits)
}
```

### Key Events to Track

- `user_signed_up` - New user registration
- `onboarding_completed` - User finished onboarding
- `queue_joined` - User entered matching queue
- `session_started` - Video session began
- `session_ended` - Video session completed
- `feedback_submitted` - Post-session feedback given
- `buddy_added` - User added someone to buddy list
- `blacklist_added` - User blocked someone
- `topic_viewed` - User viewed a topic
- `calendar_connected` - User connected external calendar
- `webrtc_connection_failed` - Connection establishment failed
- `error` - Any application error

## Error Handling

### Error Boundaries

```typescript
// components/ErrorBoundary.tsx
'use client'

import { Component, ReactNode } from 'react'
import { trackError } from '@/lib/posthog'

interface Props {
  children: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
  error?: Error
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: any) {
    trackError(error, {
      component_stack: errorInfo.componentStack,
      error_boundary: true,
    })
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <div className="error-container">
            <h2>Something went wrong</h2>
            <p>We've been notified and are looking into it.</p>
            <button onClick={() => window.location.reload()}>
              Reload Page
            </button>
          </div>
        )
      )
    }

    return this.props.children
  }
}
```

### Error Types and Handling

```typescript
// lib/errors.ts
export class AppError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 500,
    public userMessage?: string
  ) {
    super(message)
    this.name = 'AppError'
  }
}

export class WebRTCError extends AppError {
  constructor(message: string, userMessage?: string) {
    super(message, 'WEBRTC_ERROR', 500, userMessage)
    this.name = 'WebRTCError'
  }
}

export class MatchingError extends AppError {
  constructor(message: string, userMessage?: string) {
    super(message, 'MATCHING_ERROR', 500, userMessage)
    this.name = 'MatchingError'
  }
}

export class RateLimitError extends AppError {
  constructor(resetAt?: number) {
    super(
      'Rate limit exceeded',
      'RATE_LIMIT',
      429,
      `Too many requests. Please try again ${resetAt ? `at ${new Date(resetAt).toLocaleTimeString()}` : 'later'}.`
    )
    this.name = 'RateLimitError'
  }
}

// Error handler utility
export function handleError(error: unknown): { message: string; statusCode: number } {
  if (error instanceof AppError) {
    trackError(error, { code: error.code })
    return {
      message: error.userMessage || error.message,
      statusCode: error.statusCode,
    }
  }

  if (error instanceof Error) {
    trackError(error)
    return {
      message: 'An unexpected error occurred',
      statusCode: 500,
    }
  }

  return {
    message: 'An unknown error occurred',
    statusCode: 500,
  }
}
```

## Testing Strategy

### Testing Approach

The platform will use a dual testing approach combining unit tests and property-based tests:

**Unit Tests**: Focus on specific examples, edge cases, and integration points
- Authentication flows
- API endpoint responses
- Component rendering
- Error handling
- Edge cases (empty inputs, boundary conditions)

**Property-Based Tests**: Verify universal properties across all inputs
- Matching algorithm correctness
- ELO rating calculations
- Data validation
- State transitions
- Round-trip operations (serialization, parsing)

### Testing Tools

- **Unit Testing**: Vitest + React Testing Library
- **Property-Based Testing**: fast-check (JavaScript/TypeScript PBT library)
- **E2E Testing**: Playwright
- **WebRTC Testing**: Manual testing + monitoring in production

### Property-Based Testing Configuration

Each property test will:
- Run minimum 100 iterations (due to randomization)
- Reference the design document property it validates
- Use tag format: `Feature: topic-pulse-platform, Property {number}: {property_text}`

Example:
```typescript
import { test } from 'vitest'
import * as fc from 'fast-check'

test('Feature: topic-pulse-platform, Property 1: ELO rating updates preserve ordering', () => {
  fc.assert(
    fc.property(
      fc.integer({ min: 800, max: 2000 }),
      fc.integer({ min: 800, max: 2000 }),
      (rating1, rating2) => {
        // Property test implementation
      }
    ),
    { numRuns: 100 }
  )
})
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Based on the requirements analysis, here are the testable correctness properties for the Topic-Pulse platform:

### Property 1: Onboarding Completion Creates Valid User Profile

*For any* user who completes all onboarding steps (language, CEFR level, goals, interests, avatar), the system should create a user profile with all required fields populated and `onboardingComplete` set to true.

**Validates: Requirements 1.10**

### Property 2: Blacklist Exclusion is Bidirectional

*For any* two users A and B, if A adds B to their blacklist, then the matching algorithm should never match A and B together, regardless of other compatibility factors.

**Validates: Requirements 5.9**

### Property 3: ELO Rating Update Preserves Relative Ordering

*For any* two users with ELO ratings R1 and R2 where R1 > R2, after both receive feedback from sessions, if the higher-rated user receives "same" or "higher" assessments and the lower-rated user receives "same" or "lower" assessments, then R1 should remain greater than or equal to R2.

**Validates: Requirements 5.2, 5.14**

### Property 4: Session Duration Matches Participant Count

*For any* session created with N participants (where 2 ≤ N ≤ 4), the scheduled duration should be 12 minutes for N=2, 20 minutes for N=3, and 30 minutes for N=4.

**Validates: Requirements 15.1, 15.2, 15.3**

### Property 5: Queue FIFO Within Compatibility Groups

*For any* set of users in the queue with compatible matching criteria, users who joined earlier should be matched before users who joined later, assuming all other factors are equal.

**Validates: Requirements 14.6**

### Property 6: Buddy Prioritization in Matching

*For any* user A in the queue with buddies B and C also in the queue, and non-buddy users D and E in the queue, if all users are compatible, then A should be matched with B or C before being matched with D or E.

**Validates: Requirements 5.8**

### Property 7: Secret Modifier Visibility Respects Reveal Time

*For any* secret modifier with reveal time T, the modifier should not be visible to regular users (non-admins) when current time < T, and should be visible when current time ≥ T.

**Validates: Requirements 4.9, 4.17**

### Property 8: Generation Cache Reduces LLM API Calls

*For any* topic combination (main topic + modifier + CEFR level), if content exists in the generation cache, the system should return cached content without calling the LLM API.

**Validates: Requirements 4.13, 4.14**

### Property 9: Real-Time Updates Propagate Within Time Bound

*For any* data change (occupancy update, buddy status change, modifier reveal), all subscribed clients should receive the update within 2 seconds.

**Validates: Requirements 12.2, 12.3, 12.4**

### Property 10: WebRTC Mesh Connections are Complete

*For any* session with N participants, the system should establish N*(N-1)/2 peer-to-peer connections (complete mesh topology).

**Validates: Requirements 7.3**

### Property 11: Rate Limiting Blocks Excessive Requests

*For any* user making requests to a rate-limited endpoint, if the number of requests exceeds the configured capacity within the time window, subsequent requests should be denied with a 429 status code.

**Validates: Requirements 19.1, 19.6**

### Property 12: Matching Criteria Relaxation Over Time

*For any* user waiting in the queue, the ELO range tolerance should increase from ±100 to ±300 over 2 minutes, and interest overlap requirement should decrease from 2 to 0 over the same period.

**Validates: Requirements 5.12**

### Property 13: Soft Delete Preserves Historical Data

*For any* user or session that is deleted, the record should remain in the database with a `deletedAt` timestamp, and should not appear in normal queries but should be accessible for historical analysis.

**Validates: Requirements 13.15**

### Property 14: Avatar Upload Size Validation

*For any* image file uploaded as an avatar, if the file size exceeds 4MB, the system should reject the upload and display an error message.

**Validates: Requirements 11.3, 11.4**

### Property 15: Session Participant Count Bounds

*For any* session created by the matching algorithm, the number of participants should be at least 2 and at most 4.

**Validates: Requirements 5.10**

### Property 16: Calendar Sync Prevents Manual Export

*For any* user who has connected an external calendar (Google or Outlook), the system should not display manual "Add to Calendar" export buttons.

**Validates: Requirements 3.12**

### Property 17: Topic Diversity Within Time Window

*For any* 7-day period, the same main topic should not be assigned to multiple pulse events.

**Validates: Requirements 4.11**

### Property 18: Feedback Updates ELO Bidirectionally

*For any* session with participants A and B, if A rates B as "higher" and B rates A as "lower", then A's ELO should decrease and B's ELO should increase.

**Validates: Requirements 5.14, 8.3**

### Property 19: Speaking Time Calculation is Non-Negative

*For any* participant in a session, the calculated speaking time should be greater than or equal to zero and less than or equal to the session duration.

**Validates: Requirements 15.11, 15.15**

### Property 20: Queue Expiry After Timeout

*For any* queue entry that has been waiting for more than 10 minutes without being matched, the system should mark the entry as expired and suggest alternative topics.

**Validates: Requirements 14.10**

### Property 21: Pulse Event Non-Overlap

*For any* two pulse events E1 and E2, the time ranges [E1.startTime, E1.endTime] and [E2.startTime, E2.endTime] should not overlap.

**Validates: Requirements 4.1, 13.6**

### Property 22: Interest Selection Minimum Requirement

*For any* user in the onboarding flow, the system should not allow progression to profile setup unless the user has selected at least 3 interests.

**Validates: Requirements 1.7**

### Property 23: WebRTC Reconnection Timeout

*For any* participant whose connection drops during a session, if reconnection does not succeed within 30 seconds, the system should remove them from the session.

**Validates: Requirements 6.8**

### Property 24: Admin-Only Secret Modifier Access

*For any* secret modifier that has not yet been revealed, only users with admin privileges should be able to view the modifier content.

**Validates: Requirements 4.16, 4.17**

### Property 25: Occupancy Count Accuracy

*For any* topic at any given time, the displayed occupancy count should equal the number of users currently in active sessions for that topic.

**Validates: Requirements 2.3**


## Implementation Roadmap

### Phase 1: Foundation (Weeks 1-2)
- Set up Next.js 15 project with App Router
- Configure Convex backend and schema
- Integrate Clerk authentication
- Implement basic routing and navigation
- Set up PostHog analytics
- Configure Arcjet security

### Phase 2: Core Features (Weeks 3-5)
- Build onboarding flow
- Implement dashboard with real-time subscriptions
- Create timetable view
- Build topic generation system with LLM integration
- Implement generation cache
- Set up cron jobs for automated tasks

### Phase 3: Matching and Queue (Weeks 6-7)
- Implement queue management
- Build matching algorithm with ELO system
- Create buddy/blacklist functionality
- Implement progressive criteria relaxation
- Add occupancy indicators

### Phase 4: Video Sessions (Weeks 8-10)
- Integrate WebRTC with simple-peer
- Build session room UI
- Implement signaling via Convex
- Add audio level detection for speaking time
- Create session timer and controls
- Handle connection failures and reconnection

### Phase 5: Feedback and Social (Week 11)
- Build post-session feedback interface
- Implement ELO rating updates
- Add buddy/blacklist management
- Create profile and settings pages

### Phase 6: Calendar and Admin (Week 12)
- Integrate Google Calendar and Outlook
- Build admin interface for content preparation
- Add manual calendar export (.ics files)
- Implement admin-only secret modifier access

### Phase 7: Polish and Testing (Weeks 13-14)
- Write unit tests for critical paths
- Implement property-based tests for algorithms
- Conduct E2E testing with Playwright
- Optimize performance and bundle size
- Fix bugs and improve error handling
- Conduct accessibility audit

### Phase 8: Deployment and Monitoring (Week 15)
- Deploy to Vercel production
- Configure production environment variables
- Set up PostHog dashboards for monitoring
- Configure Arcjet production rules
- Load testing and performance optimization
- Documentation and handoff

## Deployment Configuration

### Environment Variables

```bash
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
CLERK_WEBHOOK_SECRET=whsec_...

# Convex
NEXT_PUBLIC_CONVEX_URL=https://...convex.cloud
CONVEX_DEPLOY_KEY=prod:...

# Vercel AI SDK
OPENAI_API_KEY=sk-...
# or ANTHROPIC_API_KEY=sk-ant-...

# UploadThing
UPLOADTHING_SECRET=sk_live_...
UPLOADTHING_APP_ID=...

# PostHog
NEXT_PUBLIC_POSTHOG_KEY=phc_...
NEXT_PUBLIC_POSTHOG_HOST=https://app.posthog.com

# Arcjet
ARCJET_KEY=ajkey_...

# Google Calendar (OAuth)
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...

# Outlook Calendar (OAuth)
OUTLOOK_CLIENT_ID=...
OUTLOOK_CLIENT_SECRET=...
```

### Vercel Configuration

```json
{
  "buildCommand": "npm run build",
  "devCommand": "npm run dev",
  "installCommand": "npm install",
  "framework": "nextjs",
  "outputDirectory": ".next",
  "regions": ["iad1"],
  "env": {
    "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY": "@clerk-publishable-key",
    "CLERK_SECRET_KEY": "@clerk-secret-key",
    "NEXT_PUBLIC_CONVEX_URL": "@convex-url",
    "OPENAI_API_KEY": "@openai-api-key",
    "UPLOADTHING_SECRET": "@uploadthing-secret",
    "NEXT_PUBLIC_POSTHOG_KEY": "@posthog-key",
    "ARCJET_KEY": "@arcjet-key"
  }
}
```

### Convex Deployment

```bash
# Deploy Convex functions
npx convex deploy --prod

# Set up cron jobs (automatically deployed with functions)
# Cron jobs defined in convex/crons.ts
```

## Performance Optimization

### Code Splitting Strategy

- Lazy load video session components (only when joining session)
- Lazy load admin interface (only for admin users)
- Lazy load calendar integration components
- Use dynamic imports for heavy libraries (simple-peer, posthog)

### Image Optimization

- Use Next.js Image component for all images
- Serve avatars in WebP format
- Implement responsive images with srcset
- Use Convex file storage CDN for fast delivery

### Database Query Optimization

- Use Convex indexes on frequently queried fields
- Batch related queries using Promise.all
- Implement pagination for large lists
- Cache occupancy counts (updated every 30s via cron)

### Bundle Size Optimization

- Tree-shake unused code
- Use dynamic imports for route-specific code
- Minimize third-party dependencies
- Use production builds with minification

## Security Considerations

### Authentication Security

- All protected routes require valid Clerk session
- API routes validate authentication before processing
- WebRTC signaling requires authenticated user
- Admin routes check for admin role

### Data Privacy

- User ELO ratings never exposed to clients
- Secret modifiers hidden until reveal time
- Blacklist relationships are private
- Session recordings (PostHog) mask sensitive inputs

### API Security

- Rate limiting on all endpoints (Arcjet)
- Bot protection on auth endpoints (Arcjet)
- Email validation on signup (Arcjet)
- CORS configured for known origins only
- Input validation on all mutations

### WebRTC Security

- Peer connections use STUN servers only (no TURN for privacy)
- Media streams are peer-to-peer (not routed through server)
- Signaling data validated before processing
- Connection attempts limited by rate limiting

## Monitoring and Observability

### Key Metrics to Monitor

**User Engagement**:
- Daily active users
- Session completion rate
- Average session duration
- Feedback submission rate
- Buddy additions per user

**System Performance**:
- Dashboard load time
- WebRTC connection success rate
- Average queue wait time
- Matching success rate
- API response times

**Business Metrics**:
- User retention (7-day, 30-day)
- Onboarding completion rate
- Sessions per user per week
- Topic engagement by category
- Calendar integration adoption

**Error Tracking**:
- WebRTC connection failures
- API errors by endpoint
- Rate limit violations
- LLM API failures
- Authentication errors

### PostHog Dashboards

1. **User Engagement Dashboard**: Session counts, active users, retention cohorts
2. **Performance Dashboard**: Load times, API latency, error rates
3. **Matching Dashboard**: Queue metrics, match success rate, wait times
4. **Revenue Dashboard** (future): Subscription conversions, churn rate

### Alerts

- WebRTC connection failure rate > 10%
- API error rate > 5%
- Average queue wait time > 5 minutes
- LLM API failures
- Database query timeouts

## Future Enhancements

### Phase 2 Features (Post-MVP)

1. **Multi-Language Support**: Expand beyond English to Spanish, French, Mandarin
2. **In-Session Features**: Screen sharing, chat, collaborative whiteboard
3. **Gamification**: Badges, streaks, leaderboards (without exposing ELO)
4. **Advanced Matching**: Timezone preferences, specific topic requests
5. **Session Recording**: Optional recording with consent for review
6. **Mobile Apps**: Native iOS and Android apps
7. **Premium Features**: Priority matching, longer sessions, advanced analytics
8. **Group Sessions**: Support for 5-8 participants with SFU architecture
9. **AI Conversation Coach**: Real-time feedback on pronunciation and grammar
10. **Community Features**: Forums, study groups, events

### Technical Improvements

1. **TURN Server**: Add TURN server for users behind restrictive firewalls
2. **SFU Migration**: Migrate to SFU for larger group sessions
3. **Edge Caching**: Cache topic data at edge for faster global access
4. **Offline Support**: PWA with offline queue and sync
5. **Advanced Analytics**: ML-based matching optimization
6. **A/B Testing**: Built-in experimentation framework
7. **Internationalization**: i18n support for UI translations
8. **Accessibility**: Enhanced screen reader support, keyboard navigation

## Conclusion

The Topic-Pulse Language Exchange Platform combines real-time technology, AI-enhanced content generation, and intelligent matching to create engaging language learning experiences. The architecture leverages modern tools (Next.js 15, Convex, Clerk, WebRTC) to deliver a scalable, performant, and secure platform.

Key design decisions:
- **Mesh WebRTC** for cost-effective peer-to-peer video
- **Convex** for real-time data synchronization and backend logic
- **Hidden ELO** for quality matching without user anxiety
- **Generation cache** for cost-effective LLM usage
- **Progressive relaxation** for balanced matching quality and wait times
- **Surprise-driven engagement** through secret modifiers

The platform is designed for rapid iteration, with comprehensive testing, monitoring, and security built in from the start. The modular architecture allows for easy addition of new features and scaling to support thousands of concurrent users.

