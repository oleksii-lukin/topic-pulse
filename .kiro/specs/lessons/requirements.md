# Lessons — Requirements

**Status: Pre-requisite-dependent. Do not implement until Big Room / Teacher Broadcast features ship.**

## Glossary

- **Lesson:** A teacher-led, paywalled session with a structured curriculum.
- **Teacher:** A user with elevated privileges who can host big rooms (50p) and create lesson content.
- **Enrollment:** A user's reservation + payment for a specific lesson instance.
- **Curriculum:** The structured plan for a lesson (vocabulary, activities, timing).
- **Material:** Supplementary content attached to a lesson (slides, vocabulary lists, homework).
- **Big Room:** A session room with up to 50 participants, teacher-controlled audio.
- **Breakout Room:** A small sub-room spawned from a big room for pair/group practice.

---

### Requirement L1: Lesson as a Content Type

A Lesson is a first-class content type, distinct from Topics and Events.

**Concept:**
- A Lesson has a title, description, teacher, CEFR level, price, capacity, and schedule.
- A Lesson is built around a curriculum (vocabulary targets, activities, timing).
- A Lesson may have attached Materials (slides, PDFs, vocabulary lists).
- A Lesson may belong to a Series (e.g., "Travel English: 4-Week Course").

---

### Requirement L2: Teacher Prerequisites

A Teacher must have the Big Room tooling before Lessons can exist.

**Concept:**
- Teachers can create and schedule Lessons.
- Teachers set price, capacity, curriculum, and materials.
- Teachers can view enrollment and communicate with enrolled students.

---

### Requirement L3: Enrollment & Paywall

Users pay to attend a Lesson.

**Concept:**
- Enrollment is a binding reservation — the user commits to attending.
- Payment flows through the platform's billing system (TBD: Stripe, credits, subscriptions).
- Refund / cancellation policy is defined (e.g., full refund up to 24h before).
- A user cannot join a Lesson without paying / having an active enrollment.

---

### Requirement L4: Lesson Delivery (Big Room + Breakouts)

A Lesson runs inside the Big Room infrastructure.

**Concept:**
- Teacher opens the room at the scheduled time.
- Students join as audience (listen-only by default).
- Teacher can grant speaking permission via hand-raise.
- Teacher can spawn breakout rooms for pair practice.
- Teacher can screen-share / present slides.

---

### Requirement L5: Post-Lesson

After a Lesson ends:

**Concept:**
- Students can leave feedback (rating + text).
- Materials remain accessible to enrolled students.
- Teacher may assign homework; students may submit responses.
- (Future) Lesson recordings may be available for replay.

---

### Requirement L6: Discovery

Lessons are surfaced to users.

**Concept:**
- A "Lessons" tab / section in the app.
- Lessons can be filtered by level, interest, teacher, price, schedule.
- Recommendations on the dashboard based on user's interests and level.
