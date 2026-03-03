# **MVP Strategic Framework: Topic-Pulse Language Exchange**

The global landscape of English language acquisition has undergone a fundamental transformation, shifting from passive consumption to interactive, high-velocity social learning environments. To deploy a Minimum Viable Product (MVP) that is both cost-effective and pedagogically sound, this plan focuses on a "Topic-Pulse" architecture. Unlike the 1-on-1 model of Episoden.com, this framework prioritizes small group rooms (up to 4 participants) utilizing a serverless Mesh WebRTC topology to facilitate organic conversation around dynamic, AI-synthesized interest categories and predictable event cycles.

## **1\. Project Description: The "Topic-Pulse" Ecosystem**

The proposed platform is a group-based language exchange where matching is driven by topical affinity and predictive availability. It functions not only as a speaking club but as an interest-driven community builder.

* **Primary Motivation**: Using shared interests as a "social lubricant" to reduce the anxiety of talking to strangers.  
* **Interaction Model**: Small rooms of 2–4 players. Rooms start immediately once a 4-person queue is satisfied.  
* **Engagement Strategy**: A hybrid of fixed "Big Events" and "Secret" topic slots triggered on a predictable 15-minute cadence to create a balance of planning and "Surprise & Delight".

## **2\. Event Scheduling & Topic Rotation Architecture**

The MVP operates on a highly structured temporal cycle to ensure both predictability for planners and immediacy for spontaneous users.

### **A. The 6-Hour Global Cycle**

The platform hosts 4 major "Speaking Club" blocks per day (2 for Europe/Asia time zones, 2 for Americas), occurring every 6 hours.

* **Event Duration**: Each block lasts 1–1.5 hours.  
* **Session Structure**: Within a block, users participate in multiple 15–30 minute sessions (duration depends on the number of participants in the room to ensure equal speaking time).  
* **Main Topic of the Day**: One high-level theme (e.g., "Technology") is revealed well in advance to allow users to plan and commit to specific time slots.

### **B. The "Secret" Modifier System**

On top of the Main Topic, "Secret" modifiers are introduced to add variability:

* **2-Hour Reveal Cycle**: New secret topics/modifiers (e.g., "Culture," "Anime," "Medicine") are revealed every 2 hours (12 total per 24-hour period).  
* **Thematic Mixing**: When a major event starts at Hour 6, every session within that block uses an AI-generated combination of the **Main Topic \+ all Secret Modifiers revealed so far that day**.  
* **User Voting**: If a group finds a specific AI-mixed combination unsuitable, participants can vote to select from other available combinations or trigger a new randomized topic based on their group interest profile.

## **3\. Topic Selection & Interest Logic**

The system balances automated suggestions with manual user control.

* **Topic Inventory**: Over a 24-hour window, users choose from 4 main events and 12 secret topic slots.  
* **Interest Integration**: Pre-selected options appear based on the user's permanent interests. Users can also add temporary interests to their profile to influence the "Mission Cards" generated for their sessions.  
* **AI Merging**: Large Language Models (LLMs) synthesize the selected interests into cohesive prompts. For example, merging "Technology" (Main) and "Anime" (Secret) might result in a session on *"The ethics of AI-generated character voices in modern Japanese media."*

## **4\. Real-Time Matching & Queue Management**

The platform maintains a high-velocity environment by tracking active users and optimizing for immediate starts.

* **Occupancy Tracking**: The system monitors users currently on-site and waiting for a topic to start.  
* **Immediate Starts**: Unlike scheduled-only platforms, a room launches the moment 2-4 users enter the queue for a specific topic/modifier combination. Room size is calculated based on the number of live users in the system.  
* **Tiered Priority Engine**:  
  1. **Topic Affinity (Primary)**: Matching users based on shared interest in specific AI-enhanced or promoted topics.  
  2. **Blacklist/Friend Filters**: Strictly preventing matching with "Blacklisted" users and prioritizing "Buddies" (users who previously rated each other "Liked").  
  3. **Relative English Level**: Categorizing users into "Strength Buckets" based on peer feedback. The system matches users with peers who are "about the same" or "slightly better" to optimize learning.

## **5\. Post-Session Social & Feedback Loop**

* **Tri-State Experience Rating**: Users provide anonymous feedback: "Liked" (adds to Friends/Buddies), "Neutral" (Regular), or "Not Liked" (adds to Blacklist).  
* **Relative Level Assessment**: A simplified comparative prompt: *"Was this person's English better, worse, or about the same as mine?"*  
* **Privacy**: Ratings are aggregated and hidden from the target user, influencing only the background matching logic.

## **6\. Technical Infrastructure: Mesh WebRTC & DaaS**

For an MVP limited to 4 participants per room, a **Mesh Topology** is used to avoid media server costs.

* **Real-Time Data Backend**: Utilizes **Supabase** or **Convex** for occupancy tracking, interest pool state management, and real-time signaling.  
* **Backend Orchestration**: Edge functions handle the 15-minute "Secret Topic" triggers, the 2-hour modifier reveals, and the batched notification delivery.  
* **WebRTC Signaling**: The DaaS layer facilitates the initial handshake, while media streams remain strictly peer-to-peer.

## **7\. AI Feature Integration (Phase 1\)**

While the full AI stack (STT/TTS) is deferred, the MVP includes "Topic Intelligence" to enhance the interest-club experience:

* **Dynamic Prompt Generation**: Hits an LLM API to generate the unique "Mission Card" for the group based on the Main \+ Secret \+ User Interest combination.  
* **Context-Aware Vocabulary**: Provides 5–10 relevant keywords to the room overlay to assist with the specific mixed topic.

## **8\. Summary of MVP Roadmap**

1. **DaaS & Scheduling Setup**: Configure Supabase/Convex to manage the 6-hour cycle and 15-minute secret topic triggers.  
2. **Queue & Occupancy UI**: Build the real-time "Waiting Room" and interest selector.  
3. **AI Integration**: Set up the topic library and implement the prompt logic for mixing Main and Secret topics.  
4. **WebRTC Mesh**: Establish 4-player P2P video stability with data overlays.
