# Implementation Plan: Topic-Pulse Language Exchange Platform

## Overview

This implementation plan breaks down the Topic-Pulse platform into discrete coding tasks following the 15-week roadmap. The platform uses Next.js 15, Convex backend, Clerk authentication, mesh WebRTC for video sessions, and AI-generated content with aggressive caching. Each task builds incrementally toward a fully functional language exchange platform with silent mutual buddy system, ELO-based matching, and 6-hour Pulse blocks with surprise topic reveals.

## Phase 1: Foundation (Weeks 1-2)

- [x] 1. Initialize Next.js 15 project with TypeScript and configure base dependencies
  - Create Next.js 15 project with App Router and TypeScript
  - Install core dependencies: Convex, Clerk, Arcjet, PostHog, UploadThing
  - Configure TypeScript with strict mode
  - Set up ESLint and Prettier
  - Create basic folder structure (app/, components/, lib/, hooks/)
  - _Requirements: 18.1, 18.2, 18.3_

- [x] 2. Configure Convex backend and define database schema
  - [x] 2.1 Set up Convex project and connect to Next.js
    - Initialize Convex in project
    - Configure convex.json
    - Set up environment variables for Convex URL
    - _Requirements: 13.1_
  
  - [x] 2.2 Define Convex schema for all tables
    - Create users table with CEFR level, ELO rating, interests, buddies, blacklist
    - Create interests table for predefined categories
    - Create topics table supporting both main topics and modifiers
    - Create keywords table for vocabulary
    - Create events table for 6-hour Pulse blocks with modifiers array
    - Create sessions table with participants and speaking time tracking
    - Create queue table for matching
    - Create feedback table for post-session ratings
    - Create generationCache table for LLM content
    - Create webrtcSignals table for peer signaling
    - Create adminSettings table for configuration
    - Add all required indexes (by_clerk_id, by_status, by_event, etc.)
    - _Requirements: 13.1-13.15_


- [x] 3. Integrate Clerk authentication
  - [x] 3.1 Set up Clerk application and configure providers
    - Create Clerk application in dashboard
    - Configure email/password and OAuth providers (Google, Facebook, Apple)
    - Set up Clerk environment variables
    - _Requirements: 10.1, 10.2, 10.3_
  
  - [x] 3.2 Implement Clerk middleware and route protection
    - Create proxy.ts with clerkMiddleware
    - Configure protected and public routes using matcher
    - Implement auth checks in Server Components using auth()
    - _Requirements: 10.9, 10.10, 10.11_
  
  - [x] 3.3 Create Clerk webhook for user synchronization
    - Create /convex/http.ts with clerk webhook handler
    - Handle user.created, user.updated, user.deleted events
    - Create/update Convex user records on Clerk events
    - _Requirements: 10.5, 10.6_

- [x] 4. Set up PostHog analytics and error tracking
  - [x] 4.1 Initialize PostHog client-side tracking
    - Create lib/posthog.ts with initialization
    - Configure session recording with input masking
    - Set up autocapture for key routes
    - _Requirements: 16.6, 16.7_
  
  - [x] 4.2 Create PostHog tracking utilities
    - Implement trackEvent function for custom events
    - Implement trackError function for error tracking
    - Implement identifyUser function for user identification
    - _Requirements: 16.6, 16.7, 16.9_

- [x] 5. Configure Arcjet security
  - [x] 5.1 Create Arcjet configuration with multiple rule sets
    - Create lib/arcjet.ts with base configuration
    - Configure aj for authenticated users (60 req/min)
    - Configure ajPublic for unauthenticated users (10 req/min)
    - Configure ajLLM for expensive LLM operations (5 req/min)
    - Configure ajSignup with email validation and bot detection
    - _Requirements: 19.1, 19.2, 19.3, 19.4, 19.5, 19.6_

- [x] 6. Create basic routing structure and navigation
  - Create app/page.tsx (landing page)
  - Create app/dashboard/page.tsx (protected)
  - Create app/timetable/page.tsx (protected)
  - Create app/session/[id]/page.tsx (protected)
  - Create app/profile/page.tsx (protected)
  - Create app/onboarding/page.tsx (protected)
  - Create app/admin/page.tsx (protected, admin only)
  - Create shared navigation component
  - _Requirements: 2.1, 3.1, 6.1, 9.1_

- [ ] 7. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Phase 2: Core Features (Weeks 3-5)

- [ ] 8. Build user onboarding flow
  - [ ] 8.1 Create language and proficiency selection step
    - Create onboarding step 1: language selection (English for MVP)
    - Create CEFR level selector (A1-C2)
    - Store selections in Convex user profile
    - _Requirements: 1.1, 1.2, 1.3_
  
  - [ ] 8.2 Create goals and interests selection steps
    - Create goals selector (Business, Social, Travel, Academic)
    - Create interests selector with minimum 3 required
    - Validate minimum interest selection before progression
    - _Requirements: 1.4, 1.5, 1.6, 1.7_
  
  - [ ] 8.3 Implement avatar upload with UploadThing
    - Configure UploadThing in /api/uploadthing/route.ts
    - Create avatar upload component with 4MB limit
    - Validate file type (JPEG, PNG, WebP) and size
    - Resize to 256x256 pixels
    - Store URL in user profile
    - _Requirements: 1.8, 1.9, 11.1-11.10_
  
  - [ ] 8.4 Complete onboarding and redirect to dashboard
    - Set onboardingComplete flag to true
    - Redirect to dashboard on completion
    - Allow skipping steps with incomplete profile prompts
    - _Requirements: 1.10, 1.11, 1.12, 1.13_


- [ ] 9. Implement dashboard with real-time subscriptions
  - [ ] 9.1 Create dashboard hero section with current Pulse
    - Query current active Pulse event from Convex
    - Display main topic prominently
    - Show Pulse status (active/upcoming) and time remaining
    - Use Convex useQuery for real-time updates
    - _Requirements: 2.1, 2.2, 2.10_
  
  - [ ] 9.2 Build occupancy indicators component
    - Create OccupancyIndicator component
    - Query active sessions count by topic
    - Display real-time participant counts
    - Update automatically via Convex subscriptions
    - _Requirements: 2.3, 2.10, 12.2_
  
  - [ ] 9.3 Create Active Buddies section
    - Create BuddyList component
    - Query mutual buddies with online status (last active < 5 min)
    - Display only mutual buddies (both users added each other)
    - Update online status in real-time
    - _Requirements: 2.4, 2.10, 12.3_
  
  - [ ] 9.4 Build Current Modifiers grid
    - Display interest-aligned, global, and new Secret Modifiers
    - Show countdown timer for unrevealed modifiers
    - Hide modifier content until reveal time
    - Update automatically when modifiers are revealed
    - _Requirements: 2.5, 2.6, 2.10, 12.4_
  
  - [ ] 9.5 Add History section and quick join button
    - Display today's previous Pulses
    - Create quick join button that adds user to queue
    - _Requirements: 2.7, 2.8, 2.9_

- [ ] 10. Create timetable view with calendar integration
  - [ ] 10.1 Build single-day calendar view
    - Display 6-hour Pulse blocks for selected day
    - Show main topics for each block
    - Display countdown timers for Secret Modifier reveals
    - Highlight current active Pulse
    - _Requirements: 3.1, 3.2, 3.3, 3.9_
  
  - [ ] 10.2 Implement interest-based filtering
    - Add filter controls for user interests
    - Visually emphasize matching Pulse blocks
    - _Requirements: 3.4, 3.5_
  
  - [ ] 10.3 Add buddy availability indicators
    - Display which buddies are available for each time block
    - _Requirements: 3.6_
  
  - [ ] 10.4 Implement day navigation
    - Add previous/next day controls
    - Allow viewing up to 2 weeks ahead
    - _Requirements: 3.7, 3.8_
  
  - [ ] 10.5 Integrate Google Calendar OAuth and sync
    - Create /api/calendar/google/route.ts for OAuth flow
    - Store refresh token in user profile
    - Implement automatic sync of subscribed Pulses
    - Hide manual export when calendar connected
    - _Requirements: 3.10, 3.11, 3.12_
  
  - [ ] 10.6 Integrate Outlook Calendar OAuth and sync
    - Create /api/calendar/outlook/route.ts for OAuth flow
    - Store refresh token in user profile
    - Implement automatic sync of subscribed Pulses
    - _Requirements: 3.10, 3.11, 3.12_
  
  - [ ] 10.7 Add manual calendar export (.ics)
    - Create "Add to Calendar" export function
    - Generate .ics file with correct time and topic info
    - Only show when calendar not connected
    - _Requirements: 3.13, 3.14_


- [ ] 11. Build topic generation system with LLM integration
  - [ ] 11.1 Create generation cache system
    - Implement generationCache Convex queries and mutations
    - Create cache key structure (main:X:modifier:Y:level:Z)
    - Implement cache-first lookup before LLM calls
    - _Requirements: 4.12, 4.13, 4.14_
  
  - [ ] 11.2 Set up Vercel AI SDK integration
    - Configure AI SDK with provider selection (OpenAI/Anthropic)
    - Create /api/generate-topics/route.ts protected by Arcjet
    - Implement LLM prompt templates for topics and mission cards
    - _Requirements: 4.3, 4.4_
  
  - [ ] 11.3 Implement topic generation logic
    - Generate main topics for 6-hour Pulses
    - Generate Secret Modifiers for 2-hour cycles
    - Generate Mission Cards combining topic + modifier + vocabulary
    - Include 3-5 vocabulary keywords appropriate for CEFR level
    - Store all generated content in Convex
    - _Requirements: 4.1, 4.2, 4.5, 4.6, 4.7, 4.8_
  
  - [ ] 11.4 Ensure topic diversity and caching
    - Prevent topic repetition within 7-day period
    - Check cache before generating new content
    - Reuse cached content when available
    - _Requirements: 4.11, 4.13, 4.14_

- [ ] 12. Set up Convex cron jobs for automated tasks
  - [ ] 12.1 Create topic generation cron job
    - Schedule daily at midnight UTC
    - Check for missing topics in next 2 weeks
    - Call Next.js API endpoint for LLM generation
    - _Requirements: 4.20, 4.21, 4.22_
  
  - [ ] 12.2 Create Secret Modifier reveal cron job
    - Run every minute
    - Check for modifiers scheduled to reveal
    - Update revealed flag 15 minutes before 2-hour cycle
    - Push updates to all subscribed clients
    - _Requirements: 4.9, 4.10_
  
  - [ ] 12.3 Create occupancy cache update cron job
    - Run every 30 seconds
    - Calculate active session counts by topic
    - Update cached occupancy indicators
    - _Requirements: 2.3_
  
  - [ ] 12.4 Create session cleanup cron job
    - Run hourly
    - Soft delete sessions older than 24 hours
    - Preserve historical data with deletedAt timestamp
    - _Requirements: 13.15_

- [ ] 13. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Phase 3: Matching and Queue (Weeks 6-7)

- [ ] 14. Implement queue management system
  - [ ] 14.1 Create queue join mutation
    - Record user entry with timestamp
    - Store preferences (CEFR level, ELO, interests, buddies, blacklist)
    - Set status to 'waiting'
    - _Requirements: 14.1, 5.1_
  
  - [ ] 14.2 Create queue status display component
    - Show user's position in queue
    - Display estimated wait time based on historical data
    - _Requirements: 14.2, 14.3_
  
  - [ ] 14.3 Implement queue leave functionality
    - Allow users to leave queue at any time
    - Remove entry immediately from queue
    - _Requirements: 14.4, 14.5_
  
  - [ ] 14.4 Add queue expiry logic
    - Mark entries older than 10 minutes as expired
    - Suggest alternative topics after timeout
    - _Requirements: 14.10, 16.4_


- [ ] 15. Build matching algorithm with ELO system
  - [ ] 15.1 Initialize ELO rating system
    - Set initial ELO rating to 1200 on user creation
    - Hide ELO from users (only show self-selected CEFR level)
    - _Requirements: 5.2, 5.3, 5.4_
  
  - [ ] 15.2 Implement core matching algorithm
    - Create matchUsers cron job running every 10 seconds
    - Group queue entries by event
    - Sort by wait time (FIFO within compatibility groups)
    - _Requirements: 14.7, 14.6_
  
  - [ ] 15.3 Implement compatibility filtering
    - Check blacklist (hard constraint - never match)
    - Filter by ELO range (±100 initially)
    - Filter by interest overlap (minimum 2 shared interests)
    - _Requirements: 5.5, 5.6, 5.7, 5.9_
  
  - [ ] 15.4 Add buddy prioritization
    - Prioritize matching users with mutual buddies in queue
    - Match buddies before non-buddies when compatible
    - _Requirements: 5.8_
  
  - [ ] 15.5 Implement progressive criteria relaxation
    - Calculate relaxation factor based on wait time (0-1 over 2 minutes)
    - Relax ELO range from ±100 to ±300 over 2 minutes
    - Relax interest overlap from 2 to 0 over 2 minutes
    - _Requirements: 5.12_
  
  - [ ] 15.6 Create session from matched users
    - Form groups of 2-4 participants
    - Create session with matched users
    - Remove matched users from queue
    - Notify all matched users with session join link
    - _Requirements: 5.10, 5.11, 5.13_

- [ ] 16. Create buddy and blacklist functionality
  - [ ] 16.1 Implement silent buddy system
    - Create addBuddy mutation (silent - no notification)
    - Store in buddyRequests array (outgoing, non-mutual)
    - Check for mutual buddy status (both added each other)
    - Update both users' buddies arrays when mutual
    - Never show pending requests or who added you
    - _Requirements: 5.8_
  
  - [ ] 16.2 Implement buddy removal
    - Create removeBuddy mutation (unilateral, silent)
    - Remove from both users' buddy lists
    - No notification to other user
    - _Requirements: 9.4_
  
  - [ ] 16.3 Create getBuddies query
    - Return only mutual buddies
    - Include online status (last active < 5 min)
    - Never expose non-mutual buddy requests
    - _Requirements: 9.3_
  
  - [ ] 16.4 Implement blacklist functionality
    - Create addToBlacklist mutation
    - Create removeFromBlacklist mutation
    - Display blacklist in profile settings
    - _Requirements: 5.9, 9.5, 9.6_

- [ ] 17. Add occupancy indicators
  - Create real-time occupancy count queries
  - Display participant counts by topic
  - Update via Convex subscriptions within 2 seconds
  - _Requirements: 2.3, 12.2_

- [ ] 18. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Phase 4: Video Sessions (Weeks 8-10)

- [ ] 19. Integrate WebRTC with simple-peer
  - [ ] 19.1 Install and configure simple-peer library
    - Install simple-peer package
    - Configure STUN servers (Google STUN)
    - _Requirements: 7.1_
  
  - [ ] 19.2 Create useWebRTC hook for connection management
    - Create hooks/useWebRTC.ts
    - Establish peer connections for all participants
    - Use deterministic initiator logic (userId comparison)
    - Handle peer signals (offer, answer, ICE candidates)
    - _Requirements: 7.2, 7.3, 7.4_
  
  - [ ] 19.3 Implement WebRTC signaling via Convex
    - Create sendSignal mutation for offer/answer/ICE
    - Create getSignalsForUser query
    - Process incoming signals and apply to peer connections
    - _Requirements: 7.2, 7.4_
  
  - [ ] 19.4 Handle connection establishment and streams
    - Add local media stream to peer connections
    - Listen for remote streams from peers
    - Update UI when streams are received
    - _Requirements: 6.1, 6.2_


- [ ] 20. Build session room UI
  - [ ] 20.1 Create video grid layout component
    - Create VideoGrid component for 2-4 participants
    - Implement responsive grid layout
    - Create VideoTile component for individual feeds
    - _Requirements: 6.2, 17.1, 17.2, 17.3, 17.4_
  
  - [ ] 20.2 Display Mission Card in session
    - Show combined main topic + Secret Modifier
    - Display context-aware vocabulary keywords
    - _Requirements: 6.3, 6.5_
  
  - [ ] 20.3 Create session timer component
    - Display countdown from scheduled duration
    - Set duration based on participant count (12/20/30 min)
    - Show warning at 2 minutes remaining
    - Auto-end session when timer reaches zero
    - _Requirements: 6.4, 6.9, 15.1, 15.2, 15.3, 15.4, 15.5_
  
  - [ ] 20.4 Add media controls
    - Create audio mute toggle
    - Create video disable toggle
    - Create "Leave Session" button
    - _Requirements: 6.6, 6.10_

- [ ] 21. Implement audio level detection for speaking time
  - [ ] 21.1 Create useAudioLevel hook
    - Create hooks/useAudioLevel.ts
    - Use Web Audio API to analyze audio stream
    - Detect speaking based on dB threshold (-50 dB)
    - Track speaking time duration
    - _Requirements: 15.11, 15.15_
  
  - [ ] 21.2 Display speaking time indicators
    - Create SpeakingTimeIndicator component
    - Show duration next to each participant
    - Display gentle UI hints for turn-taking balance
    - Update in real-time during session
    - _Requirements: 15.12, 15.13, 15.14_
  
  - [ ] 21.3 Store speaking time in session data
    - Update Convex session with speaking time per participant
    - Calculate and store on session end
    - _Requirements: 15.11_

- [ ] 22. Handle connection failures and reconnection
  - [ ] 22.1 Implement connection monitoring
    - Monitor connection quality
    - Display indicators for poor connections
    - _Requirements: 7.7, 16.2_
  
  - [ ] 22.2 Add automatic reconnection logic
    - Attempt reconnection on connection drop
    - Retry up to 3 times
    - Remove participant if reconnection fails within 30 seconds
    - _Requirements: 6.7, 6.8, 7.5, 7.8_
  
  - [ ] 22.3 Handle connection failures gracefully
    - Display user-friendly error messages
    - Provide troubleshooting suggestions
    - Log failures to PostHog
    - _Requirements: 7.6, 16.1, 16.2, 16.3_

- [ ] 23. Implement media permissions handling
  - Create useMediaStream hook
  - Request camera and microphone permissions
  - Handle permission denial with clear error messages
  - Prevent session entry if permissions denied
  - _Requirements: 7.9, 7.10, 16.3_

- [ ] 24. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Phase 5: Feedback and Social (Week 11)

- [ ] 25. Build post-session feedback interface
  - [ ] 25.1 Create feedback form component
    - Display feedback interface when session ends
    - Create tri-state rating (Liked, Neutral, Not Liked) for each participant
    - Create relative level assessment (Higher, Same, Lower) for each participant
    - _Requirements: 8.1, 8.2, 8.3_
  
  - [ ] 25.2 Add buddy and blacklist actions
    - Provide "Add to Buddies" button for each participant (silent)
    - Offer blacklist option when "Not Liked" selected
    - _Requirements: 8.4, 8.5_
  
  - [ ] 25.3 Implement "Play Again" functionality
    - Add "Play Again" button to rejoin queue
    - Use same preferences for new match
    - _Requirements: 8.6, 8.7_
  
  - [ ] 25.4 Store feedback and return to dashboard
    - Save all feedback to Convex
    - Track feedback for matching improvements
    - Return user to dashboard after submission
    - _Requirements: 8.8, 8.9, 8.10_


- [ ] 26. Implement ELO rating updates
  - [ ] 26.1 Create ELO calculation function
    - Implement ELO formula: New = Old + K * (Actual - Expected)
    - K = 32 (sensitivity factor)
    - Actual Score: 1 (higher), 0.5 (same), 0 (lower)
    - Expected Score: 1 / (1 + 10^((Partner - Your) / 400))
    - _Requirements: 5.2, 5.14_
  
  - [ ] 26.2 Update ELO ratings after feedback
    - Process all feedback from session
    - Calculate bidirectional ELO updates
    - Update user ELO ratings in Convex
    - Ensure ratings remain hidden from users
    - _Requirements: 5.14, 8.9_

- [ ] 27. Create profile and settings pages
  - [ ] 27.1 Build profile display page
    - Display user information, CEFR level, goals, interests
    - Show avatar with edit option
    - _Requirements: 9.1_
  
  - [ ] 27.2 Implement profile editing
    - Allow editing interests at any time
    - Update avatar via UploadThing
    - Save changes immediately to Convex
    - _Requirements: 9.2, 9.9, 9.10_
  
  - [ ] 27.3 Create buddy management section
    - Display mutual buddy list with online status
    - Allow removing buddies
    - Never show pending/non-mutual requests
    - _Requirements: 9.3, 9.4_
  
  - [ ] 27.4 Create blacklist management section
    - Display blacklist
    - Allow removing users from blacklist
    - _Requirements: 9.5, 9.6_
  
  - [ ] 27.5 Add notification and availability preferences
    - Create settings for email, push, in-app notifications
    - Add availability preferences (preferred times, days)
    - _Requirements: 9.7, 9.8_

- [ ] 28. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Phase 6: Calendar and Admin (Week 12)

- [ ] 29. Build admin interface for content preparation
  - [ ] 29.1 Create admin dashboard page
    - Protect route with admin role check
    - Display upcoming 2 weeks of Pulses and modifiers
    - _Requirements: 4.16_
  
  - [ ] 29.2 Implement topic pre-generation interface
    - Allow viewing and editing topics before they go live
    - Pre-generate topics for upcoming weeks
    - Prefill generation cache
    - _Requirements: 4.15, 4.16_
  
  - [ ] 29.3 Add live user interest trends display
    - Show current user interest distribution
    - Display engagement metrics by topic category
    - _Requirements: 4.18_
  
  - [ ] 29.4 Create content adaptation tools
    - Allow adjusting cached content based on trends
    - Edit planned Secret Modifiers
    - _Requirements: 4.19_
  
  - [ ] 29.5 Add LLM provider configuration
    - Create settings interface for LLM provider selection
    - Store configuration in adminSettings table
    - _Requirements: 4.4_
  
  - [ ] 29.6 Display generation cache statistics
    - Show cache hit rate
    - Display most used content
    - Show cache size and expiry info
    - _Requirements: 4.15_
  
  - [ ] 29.7 Ensure Secret Modifiers remain hidden from regular users
    - Verify admin-only access to unrevealed modifiers
    - Regular users see only revealed modifiers
    - _Requirements: 4.17_

- [ ] 30. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.


## Phase 7: Polish and Testing (Weeks 13-14)

- [ ] 31. Write unit tests for critical paths
  - [ ]* 31.1 Test authentication flows
    - Test Clerk middleware protection
    - Test user creation from webhook
    - Test session validation
    - _Requirements: 10.1-10.12_
  
  - [ ]* 31.2 Test API endpoint responses
    - Test topic generation endpoint with Arcjet protection
    - Test calendar integration endpoints
    - Test webhook handlers
    - _Requirements: 4.3, 19.1_
  
  - [ ]* 31.3 Test component rendering
    - Test dashboard components with mock data
    - Test timetable view
    - Test feedback form
    - Test profile pages
    - _Requirements: 2.1-2.10, 3.1-3.14, 8.1-8.10, 9.1-9.10_
  
  - [ ]* 31.4 Test error handling
    - Test WebRTC connection failures
    - Test network errors
    - Test permission denials
    - Test rate limiting
    - _Requirements: 16.1-16.11_
  
  - [ ]* 31.5 Test edge cases
    - Test empty queue scenarios
    - Test single user in queue
    - Test maximum participants (4)
    - Test minimum participants (2)
    - Test blacklist filtering
    - _Requirements: 5.9, 5.10, 14.1-14.10_

- [ ] 32. Implement property-based tests for algorithms
  - [ ]* 32.1 Property test: Onboarding completion creates valid profile
    - **Property 1: Onboarding Completion Creates Valid User Profile**
    - **Validates: Requirements 1.10**
    - Generate random onboarding data
    - Verify all required fields populated
    - Verify onboardingComplete flag set to true
  
  - [ ]* 32.2 Property test: Blacklist exclusion is bidirectional
    - **Property 2: Blacklist Exclusion is Bidirectional**
    - **Validates: Requirements 5.9**
    - Generate random user pairs
    - Add to blacklist
    - Verify never matched regardless of compatibility
  
  - [ ]* 32.3 Property test: ELO rating update preserves relative ordering
    - **Property 3: ELO Rating Update Preserves Relative Ordering**
    - **Validates: Requirements 5.2, 5.14**
    - Generate random ELO ratings
    - Apply feedback updates
    - Verify ordering preserved under specific conditions
  
  - [ ]* 32.4 Property test: Session duration matches participant count
    - **Property 4: Session Duration Matches Participant Count**
    - **Validates: Requirements 15.1, 15.2, 15.3**
    - Generate sessions with 2-4 participants
    - Verify duration: 12 min (2), 20 min (3), 30 min (4)
  
  - [ ]* 32.5 Property test: Queue FIFO within compatibility groups
    - **Property 5: Queue FIFO Within Compatibility Groups**
    - **Validates: Requirements 14.6**
    - Generate queue entries with timestamps
    - Verify earlier entries matched first when compatible
  
  - [ ]* 32.6 Property test: Buddy prioritization in matching
    - **Property 6: Buddy Prioritization in Matching**
    - **Validates: Requirements 5.8**
    - Generate queue with buddies and non-buddies
    - Verify buddies matched before non-buddies
  
  - [ ]* 32.7 Property test: Secret modifier visibility respects reveal time
    - **Property 7: Secret Modifier Visibility Respects Reveal Time**
    - **Validates: Requirements 4.9, 4.17**
    - Generate modifiers with reveal times
    - Verify visibility only after reveal time for non-admins
  
  - [ ]* 32.8 Property test: Generation cache reduces LLM API calls
    - **Property 8: Generation Cache Reduces LLM API Calls**
    - **Validates: Requirements 4.13, 4.14**
    - Generate topic combinations
    - Verify cached content returned without API call
  
  - [ ]* 32.9 Property test: Real-time updates propagate within time bound
    - **Property 9: Real-Time Updates Propagate Within Time Bound**
    - **Validates: Requirements 12.2, 12.3, 12.4**
    - Simulate data changes
    - Verify updates received within 2 seconds
  
  - [ ]* 32.10 Property test: WebRTC mesh connections are complete
    - **Property 10: WebRTC Mesh Connections are Complete**
    - **Validates: Requirements 7.3**
    - Generate sessions with N participants
    - Verify N*(N-1)/2 connections established
  
  - [ ]* 32.11 Property test: Rate limiting blocks excessive requests
    - **Property 11: Rate Limiting Blocks Excessive Requests**
    - **Validates: Requirements 19.1, 19.6**
    - Generate request sequences exceeding limits
    - Verify 429 status returned
  
  - [ ]* 32.12 Property test: Matching criteria relaxation over time
    - **Property 12: Matching Criteria Relaxation Over Time**
    - **Validates: Requirements 5.12**
    - Generate queue entries with varying wait times
    - Verify ELO range and interest overlap relax correctly
  
  - [ ]* 32.13 Property test: Soft delete preserves historical data
    - **Property 13: Soft Delete Preserves Historical Data**
    - **Validates: Requirements 13.15**
    - Delete users and sessions
    - Verify deletedAt timestamp set
    - Verify records not in normal queries but accessible
  
  - [ ]* 32.14 Property test: Avatar upload size validation
    - **Property 14: Avatar Upload Size Validation**
    - **Validates: Requirements 11.3, 11.4**
    - Generate files exceeding 4MB
    - Verify rejection and error message
  
  - [ ]* 32.15 Property test: Session participant count bounds
    - **Property 15: Session Participant Count Bounds**
    - **Validates: Requirements 5.10**
    - Generate matching scenarios
    - Verify sessions have 2-4 participants
  
  - [ ]* 32.16 Property test: Calendar sync prevents manual export
    - **Property 16: Calendar Sync Prevents Manual Export**
    - **Validates: Requirements 3.12**
    - Generate users with calendar connections
    - Verify manual export buttons hidden
  
  - [ ]* 32.17 Property test: Topic diversity within time window
    - **Property 17: Topic Diversity Within Time Window**
    - **Validates: Requirements 4.11**
    - Generate 7-day periods
    - Verify no topic repetition
  
  - [ ]* 32.18 Property test: Feedback updates ELO bidirectionally
    - **Property 18: Feedback Updates ELO Bidirectionally**
    - **Validates: Requirements 5.14, 8.3**
    - Generate feedback pairs (higher/lower)
    - Verify ELO changes in opposite directions
  
  - [ ]* 32.19 Property test: Speaking time calculation is non-negative
    - **Property 19: Speaking Time Calculation is Non-Negative**
    - **Validates: Requirements 15.11, 15.15**
    - Generate audio level data
    - Verify speaking time >= 0 and <= session duration
  
  - [ ]* 32.20 Property test: Queue expiry after timeout
    - **Property 20: Queue Expiry After Timeout**
    - **Validates: Requirements 14.10**
    - Generate queue entries older than 10 minutes
    - Verify marked as expired
  
  - [ ]* 32.21 Property test: Pulse event non-overlap
    - **Property 21: Pulse Event Non-Overlap**
    - **Validates: Requirements 4.1, 13.6**
    - Generate event pairs
    - Verify time ranges don't overlap
  
  - [ ]* 32.22 Property test: Interest selection minimum requirement
    - **Property 22: Interest Selection Minimum Requirement**
    - **Validates: Requirements 1.7**
    - Generate onboarding attempts with < 3 interests
    - Verify progression blocked
  
  - [ ]* 32.23 Property test: WebRTC reconnection timeout
    - **Property 23: WebRTC Reconnection Timeout**
    - **Validates: Requirements 6.8**
    - Simulate connection drops
    - Verify removal after 30 seconds without reconnection
  
  - [ ]* 32.24 Property test: Admin-only secret modifier access
    - **Property 24: Admin-Only Secret Modifier Access**
    - **Validates: Requirements 4.16, 4.17**
    - Generate unrevealed modifiers
    - Verify only admins can view
  
  - [ ]* 32.25 Property test: Occupancy count accuracy
    - **Property 25: Occupancy Count Accuracy**
    - **Validates: Requirements 2.3**
    - Generate active sessions
    - Verify displayed count equals actual participants


- [ ] 33. Conduct E2E testing with Playwright
  - [ ]* 33.1 Test complete user journey
    - Test signup and onboarding flow
    - Test dashboard navigation
    - Test joining queue and matching
    - Test video session (with mock WebRTC)
    - Test feedback submission
    - _Requirements: 1.1-1.13, 2.1-2.10, 5.1-5.14, 6.1-6.10, 8.1-8.10_
  
  - [ ]* 33.2 Test calendar integration flow
    - Test Google Calendar OAuth
    - Test Outlook Calendar OAuth
    - Test automatic sync
    - Test manual export
    - _Requirements: 3.10-3.14_
  
  - [ ]* 33.3 Test admin workflows
    - Test admin dashboard access
    - Test topic pre-generation
    - Test content editing
    - Test settings configuration
    - _Requirements: 4.15-4.19_

- [ ] 34. Optimize performance and bundle size
  - [ ] 34.1 Implement code splitting
    - Lazy load video session components
    - Lazy load admin interface
    - Lazy load calendar integration
    - Use dynamic imports for heavy libraries
    - _Requirements: 18.5, 18.6_
  
  - [ ] 34.2 Optimize images and assets
    - Use Next.js Image component
    - Serve avatars in WebP format
    - Implement responsive images
    - _Requirements: 18.4_
  
  - [ ] 34.3 Optimize database queries
    - Verify all indexes are used
    - Batch related queries
    - Implement pagination for large lists
    - _Requirements: 18.8, 18.9_
  
  - [ ] 34.4 Reduce bundle size
    - Tree-shake unused code
    - Minimize third-party dependencies
    - Use production builds
    - _Requirements: 18.5_

- [ ] 35. Fix bugs and improve error handling
  - [ ] 35.1 Create error boundary components
    - Wrap app in ErrorBoundary
    - Create fallback UI for errors
    - Track errors to PostHog
    - _Requirements: 16.1, 16.6, 16.7_
  
  - [ ] 35.2 Improve error messages
    - User-friendly messages for all error types
    - Provide troubleshooting guidance
    - Display loading states
    - Display success confirmations
    - _Requirements: 16.1-16.11_
  
  - [ ] 35.3 Add comprehensive logging
    - Log all errors to PostHog with context
    - Track user behavior events
    - Capture session replays for debugging
    - _Requirements: 16.6, 16.7, 16.9_

- [ ] 36. Conduct accessibility audit
  - [ ] 36.1 Verify keyboard navigation
    - Test all interactive elements with keyboard
    - Ensure logical tab order
    - _Requirements: 17.6_
  
  - [ ] 36.2 Check semantic HTML and ARIA
    - Use semantic HTML elements
    - Add alt text for images
    - Test with screen readers
    - _Requirements: 17.7, 17.8_
  
  - [ ] 36.3 Verify color contrast and zoom
    - Check WCAG 2.1 AA contrast ratios
    - Test browser zoom up to 200%
    - _Requirements: 17.9, 17.10_
  
  - [ ] 36.4 Ensure touch target sizes
    - Verify 44x44 pixel minimum on mobile
    - _Requirements: 17.5_

- [ ] 37. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Phase 8: Deployment and Monitoring (Week 15)

- [ ] 38. Deploy to Vercel production
  - [ ] 38.1 Configure production environment variables
    - Set up Clerk production keys
    - Set up Convex production URL
    - Set up LLM API keys
    - Set up UploadThing production keys
    - Set up PostHog production keys
    - Set up Arcjet production keys
    - Set up calendar OAuth credentials
    - _Requirements: 10.1, 4.3, 11.1, 16.6, 19.1_
  
  - [ ] 38.2 Deploy Convex functions to production
    - Run npx convex deploy --prod
    - Verify cron jobs are scheduled
    - _Requirements: 4.20_
  
  - [ ] 38.3 Deploy Next.js to Vercel
    - Configure vercel.json
    - Set production regions
    - Deploy and verify build
    - _Requirements: 18.1_

- [ ] 39. Set up PostHog dashboards for monitoring
  - [ ] 39.1 Create User Engagement Dashboard
    - Track daily active users
    - Track session completion rate
    - Track average session duration
    - Track feedback submission rate
    - Track buddy additions per user
    - _Requirements: 16.6_
  
  - [ ] 39.2 Create Performance Dashboard
    - Monitor dashboard load time
    - Monitor WebRTC connection success rate
    - Monitor average queue wait time
    - Monitor matching success rate
    - Monitor API response times
    - _Requirements: 18.1, 18.2, 18.10_
  
  - [ ] 39.3 Create Business Metrics Dashboard
    - Track user retention (7-day, 30-day)
    - Track onboarding completion rate
    - Track sessions per user per week
    - Track topic engagement by category
    - Track calendar integration adoption
    - _Requirements: 16.6_
  
  - [ ] 39.4 Set up error tracking alerts
    - Alert on WebRTC connection failure rate > 10%
    - Alert on API error rate > 5%
    - Alert on average queue wait time > 5 minutes
    - Alert on LLM API failures
    - Alert on database query timeouts
    - _Requirements: 16.6, 16.7_

- [ ] 40. Configure Arcjet production rules
  - Verify rate limiting rules in production
  - Verify bot protection on auth endpoints
  - Verify email validation on signup
  - Monitor rate limit violations
  - _Requirements: 19.1-19.10_

- [ ] 41. Load testing and performance optimization
  - [ ] 41.1 Conduct load testing
    - Test with 100 concurrent sessions
    - Verify dashboard loads within 2 seconds
    - Verify WebRTC connections within 5 seconds
    - _Requirements: 18.1, 18.2, 18.3_
  
  - [ ] 41.2 Optimize based on results
    - Address performance bottlenecks
    - Optimize slow queries
    - Improve caching strategies
    - _Requirements: 18.8, 18.9, 18.10_

- [ ] 42. Documentation and handoff
  - Create deployment documentation
  - Document environment variables
  - Document cron job schedules
  - Document admin workflows
  - Document monitoring and alerts
  - Create troubleshooting guide

- [ ] 43. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional testing tasks and can be skipped for faster MVP delivery
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation throughout development
- Property tests validate universal correctness properties with minimum 100 iterations
- Unit tests validate specific examples and edge cases
- The implementation follows TypeScript throughout (Next.js, React, Convex)
- Buddy system is completely silent - no notifications when someone adds you
- Only mutual buddies (both added each other) see online status and get matching priority
- ELO rating is hidden from users, only self-selected CEFR level is visible
- Convex handles WebSocket connections automatically (no manual WebSocket code needed)
- Topics table stores both main topics and modifiers (same entity, different roles)
- Secret modifiers remain hidden from regular users until scheduled reveal time
- Admin interface allows preparing content 2 weeks in advance
- Generation cache minimizes LLM API costs by reusing content
- WebRTC uses mesh topology for 2-4 participants (no media server)
- Speaking time tracking uses audio level detection (no AI/speech recognition)
- All real-time updates propagate via Convex subscriptions within 2 seconds
