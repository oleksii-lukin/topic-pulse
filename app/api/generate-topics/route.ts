import { NextResponse } from "next/server";
import { generateMainTopics, generateModifiers, generateMissionCard } from "@/lib/ai/topic-generator";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import arcjet, { detectBot, fixedWindow } from "@arcjet/next";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

const aj = arcjet({
  key: process.env.ARCJET_KEY!,
  rules: [
    detectBot({
      mode: "LIVE",
      allow: ["CATEGORY:SEARCH_ENGINE", "CATEGORY:MONITOR"]
    }),
    fixedWindow({
      mode: "LIVE",
      window: "1m",
      max: 10
    }),
  ],
});

export async function POST(req: Request) {
  const decision = await aj.protect(req);

  if (decision.isDenied()) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { action, topic, modifier, level, key } = body;

    // ── Generate mission card (with cache) ──────────────────────────────────
    if (action === "generate-missions") {
      const cached = await convex.query(api.generationCache.getByKey, { key });
      if (cached) {
        return NextResponse.json(cached.content);
      }
      const card = await generateMissionCard(topic, modifier, level);
      if (card) {
        await convex.mutation(api.generationCache.insert, { key, content: card });
      }
      return NextResponse.json(card);
    }

    // ── Seed main topics ────────────────────────────────────────────────────
    if (action === "seed-topics") {
      const count = body.count ?? 5;
      const recent = await convex.query(api.topics.listRecent, { limit: 10 });
      const avoid = recent.map((t: { name: string }) => t.name);

      const topics = await generateMainTopics(count, avoid);
      for (const t of topics) {
        await convex.mutation(api.topics.create, t);
      }
      return NextResponse.json({ success: true, count: topics.length });
    }

    // ── Seed modifier topics ────────────────────────────────────────────────
    if (action === "seed-modifiers") {
      const count = body.count ?? 3;
      const recent = await convex.query(api.topics.listRecent, { limit: 20 });
      const avoid = recent.map((t: { name: string }) => t.name);

      const modifiers = await generateModifiers(count, avoid);
      const ids: string[] = [];
      for (const m of modifiers) {
        const id = await convex.mutation(api.topics.create, m);
        ids.push(String(id));
      }
      return NextResponse.json({ success: true, count: modifiers.length, ids });
    }

    // ── Auto-create Pulse events for empty days ─────────────────────────────
    if (action === "seed-events") {
      const daysAhead = body.days ?? 30;
      const now = Date.now();
      const DAY = 24 * 60 * 60 * 1000;
      const PULSE = 6 * 60 * 60 * 1000; // 6h

      // Fetch all topics for selection
      const allTopics = await convex.query(api.topics.listRecent, { limit: 200 });
      if (allTopics.length < 4) {
        return NextResponse.json(
          { error: "Not enough topics in the library. Generate topics first." },
          { status: 400 }
        );
      }

      // Fetch existing events so we don't duplicate
      const existing = await convex.query(api.events.listUpcoming, { days: daysAhead });
      const existingStarts = new Set(existing.map((e: { start: number }) => e.start));

      let created = 0;
      for (let d = 0; d < daysAhead; d++) {
        const dayStart = new Date(now + d * DAY);
        dayStart.setHours(0, 0, 0, 0);

        // 4 pulses per day: 00:00, 06:00, 12:00, 18:00
        for (let p = 0; p < 4; p++) {
          const pulseStart = dayStart.getTime() + p * PULSE;
          if (existingStarts.has(pulseStart)) continue;

          const shuffle = [...allTopics].sort(() => Math.random() - 0.5);
          const mainTopic = shuffle[0];
          const modifiers = shuffle.slice(1, 4);

          await convex.mutation(api.events.createEvent, {
            start: pulseStart,
            durationHours: 6,
            mainTopicId: mainTopic._id as Id<"topics">,
            modifierIds: modifiers.map((m: { _id: string }) => m._id as Id<"topics">),
          });
          created++;
        }
      }

      return NextResponse.json({ success: true, created });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("[API] Topic generation error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
