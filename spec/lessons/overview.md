# Lessons: Premium Teacher-Led Sessions on Topic-Pulse

## Status: Future Concept — Captured for Reference

**This is not a build plan. This is an idea preserved for the day the platform is ready.**

Lessons will become relevant only after Topic-Pulse ships **teacher-led broadcast sessions** (rooms of up to 50 participants with teacher-controlled audio, screen sharing, hand-raise mechanics, and breakout capabilities). Those broadcast sessions are the foundational infrastructure. Lessons are what you build *on top* of that infrastructure to create a paid, curriculum-driven experience.

---

## The Vision

Topic-Pulse today is a **peer-to-peer** language exchange. Learners meet learners. The magic is serendipity, the structure comes from AI-generated Mission Cards, and the monetization is (currently) absent.

**Lessons** introduces a second track: **teacher-to-many**.

A Lesson is a live, teacher-hosted session where 10-50 students gather around a structured curriculum. The teacher guides the conversation, introduces vocabulary, corrects pronunciation, calls on students to speak, and sends them into breakout rooms for practice — all within a single session container.

Unlike peer sessions, Lessons are:
- **Paid** — the teacher's time and expertise are compensated
- **Structured** — every lesson has a plan (vocabulary targets, timed activities, learning goals)
- **Scaled** — one teacher reaches many students at once
- **Authoritative** — the teacher is in control, not a peer facilitator

---

## Prerequisite: Big Rooms & Teacher Broadcast

Before Lessons can exist, the platform must ship the broadcast layer. Here's what that looks like conceptually:

### Big Room (up to 50 participants)

A single video room where:
- The teacher's video/audio is primary (large tile, pinned)
- Students are in listen-only mode by default (audio disabled, video optional)
- Students can "raise hand" to request speaking permission
- Teacher grants/revokes speaking permission per-user
- Teacher can screen-share slides, documents, images
- Teacher can share a "focus" view (e.g., spotlight a student who is speaking)

### Breakout Rooms

From a big room, the teacher can:
- Spawn 2-5 smaller rooms (2-4 students each)
- Assign students to breakout rooms automatically or manually
- Set a timer (e.g., 10 minutes for pair practice)
- Broadcast a message to all breakout rooms
- Pull students back to the main room when time is up

### Teacher Profile

A teacher needs:
- A public profile (bio, specialization, languages, rating, completed lessons)
- A dashboard showing upcoming lessons, past lessons, earnings, student feedback
- A lesson creation flow (set title, description, level, price, curriculum, materials)

---

## What Lessons Add on Top of Broadcast

| Capability | Broadcast (prerequisite) | Lessons (this spec) |
|------------|-------------------------|---------------------|
| Room hosting | ✓ | ✓ (same infra) |
| Teacher controls | ✓ | ✓ (same infra) |
| Breakout rooms | ✓ | ✓ (same infra) |
| Screen sharing | ✓ | ✓ (same infra) |
| Student discovery | Dashboard | Dedicated "Lessons" tab + recommendations |
| Paywall | Free | Paid enrollment (one-off / credits / subscription) |
| Curriculum | None | Structured plan — vocabulary, activities, timing |
| Materials | None | Slides, PDFs, vocabulary lists, homework |
| Enrollment | First-come-first-served | Payment + confirmation + waitlist |
| Post-session | Feedback | Feedback + homework + materials archive |
| Teacher earnings | Free / volunteer | Payouts per enrollment |

---

## The Sightseeing Lexicon Lesson (Full Example)

One of the first lessons a teacher might create:

> **"Eyes Up Here — Talking About Sightseeing Like a Local"**
>
> **Level:** B1-B2 (intermediate)
> **Duration:** 45 min main room + 15 min optional breakout
> **Price:** $5 (or 50 credits)
> **Capacity:** 30 students

### Why This Lesson?

Sightseeing is a universal experience for language learners. Every traveler needs to describe what they see, recommend places, and complain about tourist traps — but textbook English rarely teaches the colorful, idiomatic phrases that native speakers actually use.

### Vocabulary Targets

| Phrase | Type | Example |
|--------|------|---------|
| *gawking at* | verb phrase (informal) | "Tourists were gawking at the palace like it was a circus." |
| *take a peek* | verb phrase | "Let's take a peek inside the cathedral — it's free." |
| *to take a gander* | idiom (informal) | "Come take a gander at this view!" |
| *to soak it in* | phrasal verb | "Just stand here for a minute and soak it in." |
| *to wander* | verb | "I love wandering through old town without a map." |
| *to stumble upon* | phrasal verb | "We stumbled upon the cutest little café." |
| *a tourist trap* | noun (negative) | "Don't eat there — it's a total tourist trap." |
| *off the beaten path* | idiom | "Let me show you a spot off the beaten path." |
| *breathtaking* | adjective | "The view from the top was absolutely breathtaking." |
| *overrated* | adjective | "Honestly? I think the Eiffel Tower is overrated." |

### Lesson Plan

**1. Warm-up: "Where in the World?" (5 min)**
- Teacher shares screen with 5 photos of famous landmarks (some obvious, some obscure)
- Students type in chat: "I've been there" / "I want to go" / "Never heard of it"
- Teacher cold-calls 2-3 students: "Tell us about your trip to ___"

**2. Vocabulary Presentation (10 min)**
- Teacher introduces each phrase with a slide — phrase, definition, example sentence, emoji cue
- Students repeat chorally (all muted, teacher demo → students unmute and repeat)
- Teacher highlights nuance: *gawk* = slightly negative (staring foolishly) vs *take a gander* = playful, friendly

**3. Controlled Practice: "Fill the Gap" (5 min)**
- Teacher shows 5 sentences with blanks on screen
- Students type answers in chat
- Teacher reviews correct answers, explains why

**4. Production: "Describe Your Trip" (10 min)**
- Teacher calls on 3-4 students (hand-raise)
- Each student describes a real or imaginary sightseeing experience
- Teacher prompts them to use target vocabulary ("Can you rephrase that using 'off the beaten path'?")
- Teacher corrects pronunciation in real time

**5. Breakout Rooms: "Travel Buddies" (15 min, optional)**
- Teacher splits class into pairs
- Prompt: "Tell your partner about the best place you've ever visited. Use at least 3 phrases from today's list."
- Teacher rotates through rooms, listens, takes notes
- Timer ends, teacher pulls everyone back

**6. Wrap-up & Homework (5 min)**
- Teacher highlights 2-3 great sentences heard during breakouts
- Homework: "This week, use 3 of today's phrases in a real conversation. Write down where and how you used them. Send me a short audio recording."
- Students rate the lesson 1-5

---

## From a Business Perspective

### Why Lessons?

1. **Monetization** — Peer sessions are hard to charge for (users expect free). Lessons with a real teacher are a natural paid upgrade.
2. **Freemium funnel** — Free peer sessions build habit and trust. Lessons are the premium tier users graduate to.
3. **Teacher supply** — If the platform has engaged users, some will want to become teachers (community → creator economy).
4. **Retention** — Students who enroll in a lesson series come back weekly. Recurring revenue > one-off active users.
5. **Differentiation** — Pure peer platforms are commodities. A teacher marketplace on top is a moat.

### Open Business Questions

- **Supply-first or demand-first?** Do we recruit teachers first and hope students come, or wait for user demand and then invite teachers?
- **Platform cut:** What % does the platform take? Industry standard is 20-30%.
- **Teacher vetting:** Open marketplace (anyone can teach) or curated (interview + demo)?
- **Geography & pricing:** Teachers in different countries have different cost of living. Standardized pricing or teacher-set?
- **Localization:** Lessons in English only at first, or multiple target languages from day one?

---

## Dependencies Summary

```
[v1] Peer Sessions (current platform)
        └── [v2] Big Room / Teacher Broadcast (up to 50p, teacher controls, screen share, breakouts)
                └── [v3] Lessons (paywall + curriculum + enrollment on top of Big Room)
```

**Between v2 and v3, the platform will learn:**
- Do users attend teacher-led sessions? (engagement validation)
- Do teachers want to host regularly? (supply validation)
- What tools do teachers actually need? (feature validation)

Only with positive signals on all three fronts does v3 (Lessons) become worth building.
