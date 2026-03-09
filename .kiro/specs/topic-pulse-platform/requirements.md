# Requirements Document: Topic-Pulse Language Exchange Platform

## Introduction

Topic-Pulse is an AI-enhanced language exchange platform that connects language learners through small group video sessions (2-4 participants) organized around dynamic topics and interests. The platform uses a unique "Topic-Pulse" architecture with 6-hour global event blocks, 15-minute "Secret" topic reveals, and 2-hour modifier cycles to create engaging, surprise-driven learning experiences. The MVP focuses on English language exchange using mesh WebRTC for peer-to-peer video communication and Convex as the real-time backend.

## Glossary

- **System**: The Topic-Pulse platform
- **User**: A language learner using the platform
- **Main_Topic**: A primary conversation theme assigned to a 6-hour event block
- **Secret_Modifier**: A surprise topic element revealed 15 minutes before each 2-hour cycle
- **Pulse**: A 6-hour event block with an assigned Main Topic
- **Session**: A live video conversation between 2-4 participants
- **Mission_Card**: An AI-generated conversation prompt combining Main Topic and Secret Modifier
- **CEFR_Level**: Common European Framework of Reference language proficiency level (A1-C2)
- **ELO_Rating**: A hidden skill rating calculated from user feedback and self-assessment used for matching
- **Buddy**: A user marked as a preferred conversation partner
- **Blacklist**: A list of users to avoid matching with
- **Queue**: A waiting area for users seeking to join a session
- **Mesh_WebRTC**: Peer-to-peer video connection topology without a central media server
- **Convex**: The real-time database-as-a-service backend
- **Occupancy_Indicator**: Real-time display of active users in a topic/session
- **UploadThing**: File upload and storage service for user avatars and media
- **Clerk**: Authentication and user management service
- **AI_SDK**: Vercel's AI SDK used for LLM access and generation
- **Generation_Cache**: Persistent storage for pre-generated LLM content (topics, vocabulary, questions)
- **Cron_Job**: Scheduled Convex function for automated event generation and updates
- **PostHog**: Analytics and error tracking platform for monitoring user behavior and system errors
- **Arcjet**: Security service for rate limiting, bot protection, and API security

## Requirements

### Requirement 1: User Onboarding

**User Story:** As a new user, I want to complete an onboarding flow, so that the system can match me with appropriate conversation partners.

#### Acceptance Criteria

1. WHEN a new user accesses the platform, THE System SHALL display a language selection interface
2. WHEN a user selects English as their target language, THE System SHALL proceed to proficiency level selection
3. WHEN a user selects their CEFR_Level (A1-C2), THE System SHALL store this level in their profile
4. THE System SHALL present a goals selection interface with options: Business, Social, Travel, Academic
5. WHEN a user selects one or more goals, THE System SHALL store these goals in their profile
6. THE System SHALL present an interest selection interface with multiple interest categories
7. WHEN a user selects at least 3 interests, THE System SHALL enable progression to profile setup
8. THE System SHALL provide an avatar upload interface using UploadThing
9. WHEN a user uploads an avatar, THE System SHALL store the file URL in their profile
10. WHEN a user completes all onboarding steps, THE System SHALL create their user profile and redirect to the dashboard
11. THE System SHALL allow users to skip onboarding steps and complete them later in their profile settings
12. WHEN a user skips onboarding, THE System SHALL create a basic user profile and redirect to the dashboard
13. THE System SHALL display profile completion prompts on the dashboard for users with incomplete profiles

### Requirement 2: Dashboard Display

**User Story:** As a user, I want to view a dashboard showing current topics and session opportunities, so that I can quickly join or plan conversations.

#### Acceptance Criteria

1. WHEN a user accesses the dashboard, THE System SHALL display the current Main_Topic as a hero section
2. THE System SHALL display the live status of the current Pulse (active/upcoming/time remaining)
3. WHEN the current Pulse is active, THE System SHALL display real-time Occupancy_Indicators showing participant counts
4. THE System SHALL display an Active Buddies section showing online Buddy users
5. THE System SHALL display a Current Modifiers grid showing interest-aligned, global, and new Secret_Modifiers
6. WHEN a Secret_Modifier is unrevealed, THE System SHALL display a countdown timer to reveal time
7. THE System SHALL display a History section showing today's previous Pulses
8. THE System SHALL provide a quick join button for immediate session entry
9. WHEN a user clicks quick join, THE System SHALL add them to the matching Queue
10. THE System SHALL update all dashboard elements in real-time without requiring page refresh

### Requirement 3: Timetable and Schedule View

**User Story:** As a planner user, I want to view upcoming topics in a calendar format, so that I can schedule my participation in advance.

#### Acceptance Criteria

1. WHEN a user accesses the timetable view, THE System SHALL display a single-day calendar view
2. THE System SHALL display Main_Topics for each 6-hour Pulse block for the selected day
3. THE System SHALL display countdown timers for upcoming Secret_Modifier reveals
4. THE System SHALL provide interest-based filtering to highlight relevant topics
5. WHEN a user selects a filter, THE System SHALL visually emphasize matching Pulse blocks
6. THE System SHALL display Buddy availability indicators for each time block
7. THE System SHALL allow users to navigate between days using previous/next day controls
8. THE System SHALL allow users to view up to 2 weeks ahead from the current date
9. THE System SHALL indicate the current active Pulse with distinct visual styling
10. THE System SHALL allow users to connect their external calendar accounts (Google Calendar, Outlook)
11. WHEN a user connects their calendar account, THE System SHALL automatically sync Pulse events user subsribed to to their external calendar
12. WHEN a user has connected their calendar, THE System SHALL NOT display manual export buttons
13. WHEN a user has NOT connected their calendar, THE System SHALL provide an "Add to Calendar" export function for selected Pulses
14. WHEN a user exports a calendar event manually, THE System SHALL generate an .ics file with correct time and topic information

### Requirement 4: Topic Generation System

**User Story:** As a system administrator, I want the platform to generate engaging conversation topics, so that users have structured, interesting discussions.

#### Acceptance Criteria

1. THE System SHALL generate Main_Topics for each 6-hour Pulse block
2. THE System SHALL generate Secret_Modifiers for each 2-hour cycle within a Pulse
3. THE System SHALL use Vercel's AI_SDK to access LLM providers for content generation
4. THE System SHALL allow configuration of the specific LLM provider (OpenAI, Anthropic, etc.) through admin dashboard settings
5. THE System SHALL generate Mission_Cards combining Main_Topic and Secret_Modifier
6. WHEN generating a Mission_Card, THE System SHALL include 3-5 context-aware vocabulary keywords
7. THE System SHALL generate Mission_Cards appropriate for the participants' CEFR_Level range
8. THE System SHALL store generated topics in the Convex database
9. THE System SHALL schedule Secret_Modifier reveals 15 minutes before each 2-hour cycle
10. WHEN a Secret_Modifier is revealed, THE System SHALL update all relevant dashboard displays
11. THE System SHALL ensure Main_Topics are diverse and not repeated within a 7-day period
12. THE System SHALL maintain a Generation_Cache for all LLM-generated content (topics, vocabulary, questions)
13. WHEN generating content, THE System SHALL first check the Generation_Cache for existing content
14. THE System SHALL reuse cached content when available to minimize LLM API calls
15. THE System SHALL allow administrators to prefill the Generation_Cache through an admin interface
16. THE System SHALL allow administrators to view and prepare Secret_Modifiers for upcoming weeks
17. THE System SHALL keep Secret_Modifiers hidden from regular users until their scheduled reveal time
18. THE System SHALL display live user interest trends in the admin interface
19. THE System SHALL allow administrators to adapt cached and planned content based on changing user interests
20. THE System SHALL use Convex Cron_Jobs to schedule automated topic generation and updates
21. WHEN a Cron_Job requires extensive processing, THE System SHALL call Next.js API endpoints or third-party LLM queueing services
22. WHEN a Cron_Job requires minimal processing, THE System SHALL execute directly within Convex functions

### Requirement 5: Matching System

**User Story:** As a user, I want to be matched with compatible conversation partners, so that I have productive and enjoyable language practice.

#### Acceptance Criteria

1. WHEN a user joins the Queue, THE System SHALL record their CEFR_Level, ELO_Rating, interests, and topic preferences
2. THE System SHALL calculate each user's ELO_Rating based on post-session feedback and initial self-assessment
3. THE System SHALL use ELO_Rating as a hidden parameter for matching users with similar skill levels
4. THE System SHALL NOT display ELO_Rating to users, only their self-selected CEFR_Level
5. THE System SHALL match users with ELO_Ratings within a similar range (±100 points initially)
6. THE System SHALL prioritize matching users with overlapping interests
7. THE System SHALL calculate topic affinity based on Main_Topic, Secret_Modifier, and user interests
8. WHEN a user has Buddies in the Queue, THE System SHALL prioritize matching them together
9. THE System SHALL exclude Blacklist users from matching with each other
10. WHEN the Queue contains 2-4 compatible users, THE System SHALL create a Session immediately
11. THE System SHALL remove matched users from the Queue when a Session is created
12. IF a user waits in the Queue for more than 30-120 seconds, THEN THE System SHALL relax matching criteria progressively
13. THE System SHALL notify users when a match is found and provide a Session join link
14. THE System SHALL update user ELO_Ratings after each session based on relative level assessments from feedback

### Requirement 6: Video Session Room

**User Story:** As a user, I want to participate in video conversations with matched partners, so that I can practice language skills in real-time.

#### Acceptance Criteria

1. WHEN a user joins a Session, THE System SHALL establish Mesh_WebRTC connections with all participants
2. THE System SHALL display video feeds for all participants (2-4) in a responsive grid layout
3. THE System SHALL display the Mission_Card prominently in the session interface
4. THE System SHALL display a session timer counting down from the allocated time (15 minutes for 2 participants, 20 minutes for 3, 30 minutes for 4)
5. THE System SHALL display context-aware vocabulary keywords from the Mission_Card
6. THE System SHALL provide audio mute and video disable controls for each user
7. WHEN a participant's connection drops, THE System SHALL attempt to reconnect automatically
8. IF a participant cannot reconnect within 30 seconds, THEN THE System SHALL remove them from the Session
9. WHEN the session timer reaches zero, THE System SHALL notify all participants and transition to feedback
10. THE System SHALL provide a "Leave Session" button that disconnects the user and returns them to the dashboard

### Requirement 7: WebRTC Connection Management

**User Story:** As a user, I want reliable peer-to-peer video connections, so that I can communicate clearly without interruptions.

#### Acceptance Criteria

1. THE System SHALL use Simple-peer or PeerJS library for WebRTC implementation
2. WHEN establishing connections, THE System SHALL use Convex for signaling coordination
3. THE System SHALL establish direct peer-to-peer connections between all Session participants
4. THE System SHALL handle ICE candidate exchange through Convex real-time functions
5. WHEN a connection fails to establish, THE System SHALL retry up to 3 times
6. IF all connection attempts fail, THEN THE System SHALL notify the user and suggest troubleshooting
7. THE System SHALL monitor connection quality and display indicators for poor connections
8. THE System SHALL handle network changes by renegotiating connections
9. WHEN a user grants media permissions, THE System SHALL access camera and microphone streams
10. IF a user denies media permissions, THEN THE System SHALL display an error message and prevent Session entry

### Requirement 8: Post-Session Feedback

**User Story:** As a user, I want to provide feedback after sessions, so that the system can improve future matching and I can manage my social connections.

#### Acceptance Criteria

1. WHEN a Session ends, THE System SHALL display a feedback interface to all participants
2. THE System SHALL provide a tri-state rating option: Liked, Neutral, Not Liked for each participant
3. THE System SHALL provide a relative level assessment: Higher, Same, Lower for each participant
4. THE System SHALL provide an "Add to Buddies" button for each participant
5. WHEN a user selects "Not Liked", THE System SHALL offer to add that participant to their Blacklist
6. THE System SHALL provide a "Play Again" option to join a new Session with a different topic
7. WHEN a user selects "Play Again", THE System SHALL add them to the Queue with the same preferences
8. THE System SHALL store all feedback in the Convex database
9. THE System SHALL use feedback data to improve future matching algorithms
10. WHEN feedback is submitted, THE System SHALL return the user to the dashboard

### Requirement 9: Profile and Settings Management

**User Story:** As a user, I want to manage my profile and preferences, so that I can control my experience and social connections.

#### Acceptance Criteria

1. THE System SHALL provide a profile page displaying user information, CEFR_Level, goals, and interests
2. THE System SHALL allow users to edit their interests at any time
3. THE System SHALL display the user's Buddy list with online status indicators
4. THE System SHALL allow users to remove Buddies from their list
5. THE System SHALL display the user's Blacklist
6. THE System SHALL allow users to remove users from their Blacklist
7. THE System SHALL provide notification preference settings (email, push, in-app, calendar integrations)
8. THE System SHALL allow users to set availability preferences (preferred times, days)
9. WHEN a user updates their profile, THE System SHALL save changes immediately to Convex
10. WHEN a user updates their avatar, THE System SHALL upload the new file using UploadThing and update the profile URL

### Requirement 10: Authentication and Authorization

**User Story:** As a user, I want secure access to my account, so that my profile and activity remain private.

#### Acceptance Criteria

1. THE System SHALL use Clerk for authentication and user management
2. THE System SHALL provide email and password authentication through Clerk
3. THE System SHALL provide OAuth authentication (Google, Facebook, Apple) through Clerk
4. WHEN a user creates an account, THE System SHALL validate email format through Clerk
5. WHEN a user signs up, THE System SHALL create a corresponding user record in Convex
6. THE System SHALL synchronize Clerk user data with Convex user profiles
7. THE System SHALL provide password reset functionality via Clerk
8. WHEN a user logs in, THE System SHALL validate their session through Clerk
9. THE System SHALL protect authenticated routes using Clerk's auth() helper in Server Components and Route Handlers
10. THE System SHALL use Clerk's middleware proxy configuration for authentication checks
11. THE System SHALL define protected and public routes using matcher configuration in proxy.ts
12. IF a session is invalid or expired, THEN THE System SHALL redirect to Clerk login

### Requirement 11: File Upload and Storage

**User Story:** As a user, I want to upload and manage my avatar image, so that I can personalize my profile.

#### Acceptance Criteria

1. THE System SHALL use UploadThing for file upload and storage
2. THE System SHALL accept image files in JPEG, PNG, and WebP formats
3. THE System SHALL limit avatar file size to 4MB maximum
4. WHEN a user uploads an avatar, THE System SHALL validate file type and size
5. THE System SHALL resize uploaded avatars to 256x256 pixels
6. WHEN an upload completes, THE System SHALL return a permanent file URL
7. THE System SHALL store the file URL in the user's Convex profile
8. IF an upload fails, THEN THE System SHALL display an error message and allow retry
9. THE System SHALL display upload progress during file transfer
10. WHEN a user uploads a new avatar, THE System SHALL replace the previous avatar URL

### Requirement 12: Real-Time Data Synchronization

**User Story:** As a user, I want to see live updates of topics, occupancy, and buddy status, so that I can make informed decisions about when to join sessions.

#### Acceptance Criteria

1. THE System SHALL use Convex subscriptions for real-time data updates
2. WHEN Occupancy_Indicators change, THE System SHALL update the display within 2 seconds
3. WHEN a Buddy comes online or goes offline, THE System SHALL update their status immediately
4. WHEN a Secret_Modifier is revealed, THE System SHALL update all client displays within 2 seconds
5. WHEN a new Pulse begins, THE System SHALL update the dashboard hero section immediately
6. THE System SHALL leverage Convex's automatic WebSocket connection management for real-time sync
7. THE System SHALL leverage Convex's automatic reconnection handling without manual intervention
8. THE System SHALL batch multiple rapid updates to prevent UI thrashing
9. THE System SHALL display connection status indicators when real-time sync is interrupted

### Requirement 13: Convex Schema and Data Management

**User Story:** As a developer, I want a well-structured database schema, so that the system can efficiently store and query user data, topics, sessions, and feedback.

#### Acceptance Criteria

1. THE System SHALL define a Users table storing profile, CEFR_Level, ELO_Rating, interests, goals, buddies, and blacklist
2. THE System SHALL define a Topics table storing topic names, keywords, and metadata
3. THE System SHALL define an Interests table storing predefined interest categories for user selection and filtering
4. THE System SHALL define a Keywords table storing vocabulary terms associated with topics
5. THE System SHALL define an Events table storing 6-hour Pulse blocks with references to assigned topics (main and modifiers)
6. THE System SHALL allow the same topic to be used as either a Main_Topic or Secret_Modifier in different Events
7. THE System SHALL define a Sessions table storing active rooms, participants, topic combinations, and timestamps
8. THE System SHALL define a Feedback table storing ratings and level assessments
9. THE System SHALL define a Queue table storing waiting users, preferences, and join timestamps
10. THE System SHALL define a Generation_Cache table storing pre-generated LLM content with topic combinations as keys
11. THE System SHALL use relational references between tables (Users-Interests, Topics-Keywords, Events-Topics)
12. THE System SHALL create indexes on frequently queried fields (user_id, session_id, timestamp, topic_id)
13. THE System SHALL enforce referential integrity between related tables
14. THE System SHALL use Convex validators to ensure data type correctness
15. THE System SHALL implement soft deletes for user accounts and sessions to preserve historical data

### Requirement 14: Queue Management

**User Story:** As a user, I want to wait in a queue for matching, so that I can be paired with compatible partners when they become available.

#### Acceptance Criteria

1. WHEN a user joins the Queue, THE System SHALL record their entry timestamp
2. THE System SHALL display the user's position in the Queue
3. THE System SHALL display estimated wait time based on historical matching data
4. THE System SHALL allow users to leave the Queue at any time
5. WHEN a user leaves the Queue, THE System SHALL remove their entry immediately
6. THE System SHALL process Queue entries in timestamp order (FIFO) within compatibility groups
7. THE System SHALL run matching logic every 10 seconds to check for compatible groups
8. WHEN a match is found, THE System SHALL notify all matched users simultaneously
9. IF a notified user does not respond within 30 seconds, THEN THE System SHALL return them to the Queue
10. THE System SHALL limit Queue wait time to 5 minutes before suggesting alternative topics

### Requirement 15: Session Timing and Lifecycle

**User Story:** As a user, I want sessions to have appropriate durations, so that conversations are neither rushed nor overly long.

#### Acceptance Criteria

1. WHEN a Session has 2 participants, THE System SHALL set the duration to 12 minutes
2. WHEN a Session has 3 participants, THE System SHALL set the duration to 20 minutes
3. WHEN a Session has 4 participants, THE System SHALL set the duration to 30 minutes
4. THE System SHALL display a countdown timer visible to all participants
5. WHEN 2 minutes remain, THE System SHALL display a warning notification
6. WHEN the timer reaches zero, THE System SHALL automatically end the Session
7. THE System SHALL allow participants to extend the Session by 5 minutes with unanimous consent
8. WHEN a Session ends, THE System SHALL close all WebRTC connections
9. THE System SHALL record the Session end time and actual duration in the database
10. THE System SHALL transition all participants to the feedback interface
11. THE System SHALL track each participant's speaking time using audio level detection
12. THE System SHALL display speaking time duration next to each participant in the UI
13. WHEN a participant's speaking time significantly exceeds the average, THE System SHALL display a gentle UI indicator encouraging turn-taking
14. WHEN a participant's speaking time is significantly below the average, THE System SHALL display a gentle UI indicator encouraging participation
15. THE System SHALL calculate speaking time based on audio input levels without using AI or speech recognition

### Requirement 16: Error Handling and User Feedback

**User Story:** As a user, I want clear error messages and guidance, so that I can resolve issues and continue using the platform.

#### Acceptance Criteria

1. WHEN a network error occurs, THE System SHALL display a user-friendly error message
2. WHEN a WebRTC connection fails, THE System SHALL provide troubleshooting suggestions
3. IF media permissions are denied, THEN THE System SHALL explain how to grant permissions
4. WHEN the Queue wait time exceeds 10 minutes, THE System SHALL suggest trying different topics
5. IF a Session cannot be created due to technical issues, THEN THE System SHALL notify users and return them to the dashboard
6. THE System SHALL use PostHog for error tracking, capturing stack traces, user context, and session replays
7. THE System SHALL track user behavior and product analytics using PostHog
8. THE System SHALL provide a "Report Issue" button on error screens
9. WHEN a user reports an issue, THE System SHALL capture relevant context (session ID, timestamp, error details) and send to PostHog
10. THE System SHALL display loading states during asynchronous operations
11. THE System SHALL provide success confirmations for user actions (profile updates, feedback submission)

### Requirement 17: Responsive Design and Accessibility

**User Story:** As a user on various devices, I want the platform to work well on desktop, tablet, and mobile, so that I can access it from anywhere.

#### Acceptance Criteria

1. THE System SHALL render correctly on desktop screens (1920x1080 and above)
2. THE System SHALL render correctly on tablet screens (768x1024)
3. THE System SHALL render correctly on mobile screens (375x667 and above)
4. THE System SHALL use responsive layouts that adapt to screen size
5. THE System SHALL ensure touch targets are at least 44x44 pixels on mobile
6. THE System SHALL provide keyboard navigation for all interactive elements
7. THE System SHALL use semantic HTML elements for screen reader compatibility
8. THE System SHALL provide alt text for all images and icons
9. THE System SHALL maintain WCAG 2.1 AA color contrast ratios
10. THE System SHALL support browser zoom up to 200% without breaking layouts

### Requirement 18: Performance and Scalability

**User Story:** As a user, I want the platform to load quickly and respond smoothly, so that I have a seamless experience.

#### Acceptance Criteria

1. THE System SHALL load the dashboard within 2 seconds on a standard broadband connection
2. THE System SHALL establish WebRTC connections within 5 seconds
3. THE System SHALL handle at least 100 concurrent Sessions without performance degradation
4. THE System SHALL optimize images and assets for fast loading
5. THE System SHALL use code splitting to reduce initial bundle size
6. THE System SHALL implement lazy loading for non-critical components
7. THE System SHALL cache static assets with appropriate cache headers
8. THE System SHALL use Convex indexes to optimize database queries
9. THE System SHALL limit API calls by batching related operations
10. THE System SHALL monitor performance metrics and log slow operations

### Requirement 19: API Security and Protection

**User Story:** As a system administrator, I want to protect API endpoints from abuse, so that the platform remains secure and available for legitimate users.

#### Acceptance Criteria

1. THE System SHALL use Arcjet for rate limiting on all API endpoints
2. THE System SHALL implement bot protection using Arcjet on authentication and signup endpoints
3. THE System SHALL apply rate limiting to LLM API endpoints to prevent abuse and control costs
4. THE System SHALL use Arcjet to validate email addresses during user registration
5. THE System SHALL implement different rate limit tiers based on user authentication status
6. THE System SHALL apply stricter rate limits to unauthenticated requests
7. THE System SHALL use Arcjet to detect and block suspicious patterns in API usage
8. THE System SHALL protect WebRTC signaling endpoints with rate limiting
9. THE System SHALL log rate limit violations and bot detection events to PostHog
10. THE System SHALL provide clear error messages when rate limits are exceeded
