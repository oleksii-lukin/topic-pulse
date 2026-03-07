For the **Spontaneous User**, the app isn't a calendar—it's a "live" environment. While they use the same 6-hour Global Blocks as the Planner, their behavior is driven by **momentum** and the **"Surprise & Delight"** mechanics of your 15-minute "Secret" topic triggers.

---

### **User Persona: Alex the Adventurer**

* **Profile:** An extroverted learner who uses English for social connection.
* **Goal:** To jump into high-energy conversations whenever he has a 20-minute gap (e.g., during a commute, a lunch break, or while waiting for a friend).
* **Constraint:** He finds pre-defined topics boring. He wants the "Pulse" to give him something unexpected to talk about.

---

### **User Story**

> **"As a** spontaneous learner who thrives on variety, **I want to** see what 'Secret' topics and modifiers are currently trending or about to drop, **so that** I can jump into a live room immediately and have an unpredictable, high-energy conversation that feels different every time."

---

### **Use Cases & Interface Requirements**

#### **Use Case 1: The "Jump-In" (Immediate Start)**

* **Scenario:** Alex opens the app and has exactly 25 minutes. He doesn't want to read a long "Mission Card." He wants to see where the people are *right now*.
* **Interface Requirements:**
* **"Live Now" Heatmap/Occupancy:** A visual indicator showing which "Strength Buckets" or interest pools have 3/4 players waiting.
* **One-Tap Join:** A prominent "Quick Start" button that prioritizes the fastest match over the "Main Topic."



#### **Use Case 2: Chasing the "Secret" Trigger**

* **Scenario:** Alex sees the "15-minute Secret Topic" countdown is at **00:45**. He waits on the dashboard specifically to see the reveal before deciding to join.
* **Interface Requirements:**
* **The Reveal Animation:** When the 15-minute cadence hits, the "Secret Topic" should "unlock" with a high-visibility UI transition (e.g., a card flipping or a glow effect).
* **Modifier Badges:** Clear icons indicating the current active "Modifier" (e.g., a 🌶️ icon for "Debate Mode" or a 🎨 icon for "Creative Storytelling").



#### **Use Case 3: The "Interest Shuffle"**

* **Scenario:** Alex isn't interested in the "Main Event" (e.g., Finance). He wants the AI to "Shuffle" his permanent interests (Tech + Travel) to see if anyone else is looking for a niche match.
* **Interface Requirements:**
* **Interest Toggle:** A way to "Mute" the Main Topic for this session and prioritize "Random Interest Match."
* **AI Match Preview:** A "Who's waiting?" micro-UI showing "2 people interested in: [Photography] [Gaming]" to entice him to join that specific queue.



#### **Use Case 4: Post-Session Momentum (The "One More" Loop)**

* **Scenario:** Alex just finished a great session. He’s "warmed up" and wants to stay in the flow. He wants to see if the topic has shifted or if a new "2-hour modifier" has been revealed.
* **Interface Requirements:**
* **"Play Again" with New Twist:** On the feedback screen, a button that says "Go again with [New Secret Topic]" to keep him in the app.
* **Social "Pulse" Feed:** A small ticker showing: *"12 rooms just started 'Cyberpunk' conversations!"* to create FOMO (Fear Of Missing Out).



---

### **Summary for Google Stitch Designs**

To satisfy the Spontaneous user, your design needs to feel **alive and urgent**. You will need:

1. **Dynamic Dashboard States:** The UI should change visually every 15 minutes to reflect the "Secret" topic.
2. **Occupancy Visuals:** Progress bars or "spots remaining" (e.g., "1 spot left in a [Travel] room!").
3. **Low-Friction Entry:** Minimal clicks between opening the app and the WebRTC hardware check.
4. **"New" Indicators:** Bright badges for newly revealed modifiers or topics to draw the eye away from the static "Main Event."

**Would you like me to create a "UI State Table" that shows exactly how the Dashboard should change visually when a 15-minute "Secret" topic is triggered?**