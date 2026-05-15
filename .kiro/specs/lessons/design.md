# Lessons — Conceptual Design

**This document sketches the design direction. Details will solidify once prerequisite features (Big Room, Teacher Broadcast) are built.**

## Relationship to Existing Architecture

```
Current:  User → Queue → Match → Session (2-4 peers, AI-driven, free)
Future:   User → Enrollment → Big Room (up to 50, teacher-led, free broadcast)
Lesson:   User → Payment → Enrollment → Big Room (up to 50, teacher-led, paid curriculum)
```

The Lesson framework wraps the Big Room with:
- A paywall layer
- A curriculum content model
- An enrollment / attendance model

## Schema Sketch

### lessons table (new)
```
id: Id<"lessons">
teacherId: Id<"users">
title: string
description: string
level: "A1" | "A2" | "B1" | "B2" | "C1" | "C2"
price: number (cents)
currency: string
capacity: number (max 50)
curriculum: { activity: string, duration: number }[]  // ordered plan
materials: { name: string, url: string }[]
seriesId?: Id<"lessonSeries">
status: "draft" | "published" | "scheduled" | "completed" | "cancelled"
```

### lessonEnrollments table (new)
```
id: Id<"lessonEnrollments">
lessonId: Id<"lessons">
userId: Id<"users">
paymentId: string (stripe or internal)
status: "confirmed" | "attended" | "cancelled" | "refunded"
feedback?: { rating: 1-5, comment: string }
```

### lessonSeries table (new, optional)
```
id: Id<"lessonSeries">
teacherId: Id<"users">
title: string
lessons: Id<"lessons">[]
price: number (package discount)
```

## Teacher Privilege Model

A Teacher role sits between "moderator" and "admin":
- Can create/manage lessons
- Can host big rooms (50p)
- Can screen-share and control audio
- Has a public teacher profile (bio, specialization, ratings)
- Cannot access admin functions (system config, user data)

## Payment Integration (Sketch)

- Per-lesson purchase via Stripe Checkout or similar
- Enrollment is gated on successful payment
- Payouts to teachers handled separately (or via platform credits initially)
- Refund logic: full refund if cancelled >= 24h before, no refund otherwise

## Notes on Prerequisite Dependency

The following components are **shared** with the Big Room / Teacher Broadcast feature and must exist before Lessons:

| Component | Used By |
|-----------|---------|
| WebRTC mesh/SFU supporting 50+ viewers | Big Room, Lessons |
| Teacher audio control (grant/revoke talk) | Big Room, Lessons |
| Screen sharing | Big Room, Lessons |
| Breakout room creation | Big Room, Lessons |
| Hand-raise queue | Big Room, Lessons |
| Teacher profile & discoverability | Big Room, Lessons, Teacher Portal |

**When the Big Room feature ships, ~60% of the Lesson infrastructure is already in place.** Lessons add the paywall + curriculum + enrollment on top.

## Open Design Decisions

1. **Payment provider**: Stripe Connect (marketplace model) or simple platform billing?
2. **Lesson templates**: Can teachers save and reuse a curriculum?
3. **Series vs. standalone**: Launch with one-offs only, or plan series from day one?
4. **Content retention**: How long do students keep access to materials after the lesson?
5. **Waitlist**: If a lesson is full, should there be a waitlist?
