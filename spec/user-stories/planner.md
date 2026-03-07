This user story focuses on the **"Planner" persona**—a user who treats language learning as a scheduled habit rather than a spontaneous activity. In the context of your **Topic-Pulse** framework, this user relies heavily on the **6-hour Global Blocks** and **Main Topics**.

---

### **User Persona: Philip the Planner**

* **Profile:** A mid-level manager who uses English for work.
* **Goal:** To maintain fluency without it feeling chaotic. He wants to know exactly what he is talking about and with whom before he hits "Join."
* **Constraint:** Only has 45 minutes of "brain power" left after 6:00 PM on Tuesdays and Thursdays.

---

### **User Story**

> **"As a** disciplined learner with a busy professional schedule, **I want to** browse a structured calendar of upcoming 'Main Event' topics and time slots for the week, **so that** I can select 2–3 sessions that match my interests and commit to them in advance."

---

### **Use Cases & Interface Requirements**

#### **Use Case 1: The Sunday Night Review (Weekly Planning)**

* **Scenario:** Philip opens the app on Sunday to decide which nights he will join the "Pulse." He looks for topics like "Sustainable Architecture" or "Digital Nomadism."
* **Interface Requirements:**
* **Weekly Topic Calendar:** A view showing the "Main Topic of the Day" for the next 7 days.
* **Topic Preview Cards:** Clicking a day should reveal a brief description of the topic and the "Context-Aware Vocabulary" (5–10 keywords) so he can mentally prepare.
* **"Add to Calendar" Integration:** A button to export the 6-hour block window to Google/Outlook Calendar.



#### **Use Case 2: Interest-Match Filtering**

* **Scenario:** Philip only wants to participate if the Main Topic aligns with his "Permanent Interests" defined during onboarding.
* **Interface Requirements:**
* **Interest Highlighting:** The UI should visually "highlight" or badge upcoming events that match his profile tags (e.g., a "For You" star on the Tech-topic day).
* **Notification Opt-in:** A toggle to "Notify me when a 'Finance' topic is scheduled as a Main Event."



#### **Use Case 3: Pre-Session Preparation**

* **Scenario:** It’s Tuesday at 5:30 PM. Philip finished work and wants to see the specific "Mission Card" for the current 6-hour block to avoid "blanking out" during the conversation.
* **Interface Requirements:**
* **Mission Card Preview:** A "Read Mission" button available *before* joining the queue.
* **Level Expectation:** An indicator of the current "Strength Bucket" occupancy (e.g., "Many B2 learners currently active") to ensure he’ll find a peer match quickly.



#### **Use Case 4: Managing the "Social Blacklist/Buddy" List**

* **Scenario:** Philip wants to ensure his planned session is high quality. He prefers to be matched with "Buddies" he has liked in previous weeks.
* **Interface Requirements:**
* **Buddy Availability Indicator:** A small widget showing if any of his "Liked" peers are also "Planned" for the same time slot.
* **Prioritized Matching Toggle:** A setting that says "Wait up to 3 minutes to match me with a Buddy before finding new players."



#### **Use Case 5: The "15-Minute Secret" Anticipation**

* **Scenario:** Philip is in his planned session, but he wants to know when the "Secret" topic modifier will drop so he can stay for the "Surprise & Delight" phase.
* **Interface Requirements:**
* **The Pulse Countdown:** A persistent, aesthetic timer on the dashboard showing exactly how many minutes until the next 15-minute cadence trigger.



---

### **Summary for Google Stitch Designs**

To satisfy the Planner, your design needs to move beyond a simple "Join Now" button. You will need:

1. **A Calendar/Schedule View** (The "Pulse Roadmap").
2. **Expanded Topic Detail Modals** (Keywords and Mission previews).
3. **A "Reservation" or "Interested" State** for events (Visual feedback that Philip has committed to a slot).
4. **Local Time Conversion** (Crucial for a "Global Block" system to ensure "After Work" actually means *his* after work).