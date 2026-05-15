# Lessons — Premium Teacher-Led Sessions

## Status: IDEA PRESERVATION — NOT FOR IMPLEMENTATION

This spec captures the concept of **"Lessons"** for future reference. Implementation will only be considered after prerequisite features (see below) are in place and the product direction is validated.

## Prerequisites (Must Ship Before Lessons)

Lessons build on top of a **teacher-led broadcast layer** that does not yet exist:

1. **Big Rooms (up to 50 participants)** — A teacher can host a session where up to 50 users watch/listen.
2. **Audience speaking** — Teacher can grant individual users the ability to speak ("raise hand" → teacher unmutes).
3. **Preview / breakout mechanics** — Teacher can invite users to separate small-group rooms for practice, then pull them back to the main room.
4. **Teacher tooling** — Screen sharing, slide deck presenter, moderation controls (mute/kick), session recording.

Once these exist, **Lessons** adds: paywall, curriculum structure, enrollment flow, and the "lesson" as a distinct content type.

## What Is a Lesson?

A **Lesson** is a teacher-curated, paywalled session that follows a structured plan — distinct from free-form peer conversations.

| Dimension | Free Session | Lesson |
|-----------|-------------|--------|
| Leader | AI + peers | Teacher (human authority) |
| Cost | Free | Paid (one-off / subscription / credits) |
| Content | AI-generated Mission Cards | Teacher-designed curriculum |
| Capacity | 2-4 matched | Up to 50 (big room) |
| Flow | Ad-hoc matching | Scheduled, structured |
| Materials | None | Vocabulary lists, slides, homework |

## Example: Sightseeing Lexicon Lesson

> **Lesson Title:** *"Eyes Up Here — Talking About Sightseeing Like a Local"*
>
> **Teacher:** Tatiana
>
> **Level:** B1-B2
>
> **Duration:** 45 min (big room) + optional 15 min breakout practice
>
> **Target Vocabulary:** *gawking at, take a peek, to take a gander, to soak it in, to wander, to stumble upon, a tourist trap, off the beaten path, breathtaking, crowded, overrated*
>
> **Structure:**
> 1. **Warm-up (5 min):** Teacher shows photos of famous landmarks, asks "Have you ever been ___?"
> 2. **Vocabulary intro (10 min):** Teacher presents each phrase with context, students repeat
> 3. **Dialogue demo (10 min):** Teacher role-plays a conversation between a local and a tourist
> 4. **Audience practice (15 min):** Teacher calls on 3-5 students to describe a place using target vocab
> 5. **Breakout rooms (15 min, optional):** Students practice in pairs, teacher rotates
> 6. **Wrap-up (5 min):** Teacher highlights good examples, assigns "homework" — use 3 phrases in a real conversation this week

## Open Questions

- **Billing model:** Per-lesson, lesson packs, subscription tier?
- **Teacher onboarding:** Platform staff only, or open "apply to teach" with approval?
- **Curriculum vs. one-off:** Will lessons be standalone or organized into courses/series?
- **Content persistence:** Recordings? Materials library? Homework submission & teacher feedback?
- **Discovery:** How do users find lessons? A separate tab, recommended on dashboard, both?
- **Quality:** Ratings, reviews, completion rates — how to surface great teachers?
