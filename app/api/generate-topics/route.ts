import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { fetchQuery, fetchMutation } from "convex/nextjs";
import { generateMainTopics, generateModifiers, generateMissionCard } from "@/lib/ai/topic-generator";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import arcjet, { detectBot, fixedWindow } from "@arcjet/next";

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
  const { userId, getToken } = await auth();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const decision = await aj.protect(req);

  if (decision.isDenied()) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const token = await getToken();
  const authOptions = token ? { token } : undefined;

  try {
    const body = await req.json();
    const { action, topic, modifier, level, key } = body;

    // Fetch AI settings from Convex
    const adminSettings = await fetchQuery(
      api.admin.getAdminSettings,
      {},
      authOptions
    );
    const settings = Object.fromEntries(adminSettings.map(s => [s.key, s.value]));

    // ── Generate mission card (with cache) ──────────────────────────────────
    if (action === "generate-missions") {
      const cached = await fetchQuery(
        api.generationCache.getByKey,
        { key },
        authOptions
      );
      if (cached) {
        return NextResponse.json(cached.content);
      }
      const card = await generateMissionCard(topic, modifier, level, settings);
      if (card) {
        await fetchMutation(
          api.generationCache.insert,
          { key, content: card },
          authOptions
        );
      }
      return NextResponse.json(card);
    }

    // ── Seed main topics ────────────────────────────────────────────────────
    if (action === "seed-topics") {
      const countPerInterest = 2;
      const recent = await fetchQuery(
        api.topics.listRecent,
        { limit: 50 },
        authOptions
      );
      const interests = await fetchQuery(
        api.interests.list,
        {},
        authOptions
      );
      if (interests.length === 0) {
        return NextResponse.json({ error: "No interests found. Seed interests first." }, { status: 400 });
      }

      const avoid = recent.map((t: { name: string }) => t.name);
      let totalCreated = 0;

      for (const interest of interests) {
        const generated = await generateMainTopics(countPerInterest, avoid, settings, interest.name);
        for (const t of generated) {
          await fetchMutation(
            api.topics.create,
            {
              ...t,
              interestIds: [interest._id],
              isActive: true,
            },
            authOptions
          );
          totalCreated++;
          avoid.push(t.name);
        }
      }

      return NextResponse.json({ success: true, count: totalCreated });
    }

    // ── Seed modifier topics ────────────────────────────────────────────────
    if (action === "seed-modifiers") {
      const countPerInterest = 2;
      const recent = await fetchQuery(
        api.topics.listRecent,
        { limit: 50 },
        authOptions
      );
      const interests = await fetchQuery(
        api.interests.list,
        {},
        authOptions
      );
      if (interests.length === 0) {
        return NextResponse.json({ error: "No interests found." }, { status: 400 });
      }

      const avoid = recent.map((t: { name: string }) => t.name);
      let totalCreated = 0;

      for (const interest of interests) {
        const modifiers = await generateModifiers(countPerInterest, avoid, settings, interest.name);
        for (const m of modifiers) {
          await fetchMutation(
            api.topics.create,
            {
              ...m,
              interestIds: [interest._id],
              isActive: true,
            },
            authOptions
          );
          totalCreated++;
          avoid.push(m.name);
        }
      }
      return NextResponse.json({ success: true, count: totalCreated });
    }

    // ── Auto-create Pulse events for a specific day ─────────────────────────
    if (action === "seed-day") {
      const dateStr = body.date; // ISO date string
      const date = new Date(dateStr);
      date.setUTCHours(0, 0, 0, 0);

      const interests = await fetchQuery(
        api.interests.list,
        {},
        authOptions
      );
      const allTopics = await fetchQuery(
        api.topics.list,
        { limit: 500 },
        authOptions
      );

      if (interests.length < 2) {
        return NextResponse.json({ error: "Insufficient interests. Please seed interests first." }, { status: 400 });
      }

      // 4 Main Pulses (0, 6, 12, 18)
      // 12 Modifiers (0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22)
      const hours = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22];
      let created = 0;

      // Shuffle interests for variety
      const shuffledInterests = [...interests].sort(() => 0.5 - Math.random());
      let interestIdx = 0;

      for (const h of hours) {
        const start = new Date(date);
        start.setUTCHours(h, 0, 0, 0);

        const isMainTime = h % 6 === 0;

        // --- Create Modifier Pulse (Every 2h) ---
        const modifierInterest = shuffledInterests[interestIdx % shuffledInterests.length];
        interestIdx++;

        let relevantModTopics = allTopics.filter(t => t.interestIds.includes(modifierInterest._id));

        // If no topics exist, generate them on the fly
        if (relevantModTopics.length === 0) {
          const generated = await generateModifiers(2, [], settings, modifierInterest.name);
          const savedIds: Id<"topics">[] = [];
          for (const m of generated) {
            const id = await fetchMutation(api.topics.create, {
              ...m,
              interestIds: [modifierInterest._id],
              isActive: true,
            }, authOptions);
            savedIds.push(id);
          }
          // Update local allTopics for next iterations
          // Note: simplified here, we just use savedIds directly
          relevantModTopics = savedIds as any; // Hack for mapping below
        }

        const modEnd = start.getTime() + (2 * 60 * 60 * 1000);

        // Helper to get IDs from either full docs or just IDs
        const getIds = (items: any[]) => items.map(item => typeof item === 'object' ? item._id : item);

        await fetchMutation(
          api.events.createEvent,
          {
            start: start.getTime(),
            end: modEnd,
            interestId: modifierInterest._id,
            topicIds: getIds(relevantModTopics).slice(0, 3) as Id<"topics">[],
            role: "modifier",
          },
          authOptions
        );
        created++;

        // --- Create Main Pulse (Every 6h) ---
        if (isMainTime) {
          const mainInterest = shuffledInterests[interestIdx % shuffledInterests.length];
          interestIdx++;

          let relevantMainTopics = allTopics.filter(t => t.interestIds.includes(mainInterest._id));

          if (relevantMainTopics.length === 0) {
            const generated = await generateMainTopics(3, [], settings, mainInterest.name);
            const savedIds: Id<"topics">[] = [];
            for (const t of generated) {
              const id = await fetchMutation(api.topics.create, {
                ...t,
                interestIds: [mainInterest._id],
                isActive: true,
              }, authOptions);
              savedIds.push(id);
            }
            relevantMainTopics = savedIds as any;
          }

          const mainEnd = start.getTime() + (6 * 60 * 60 * 1000);
          await fetchMutation(
            api.events.createEvent,
            {
              start: start.getTime(),
              end: mainEnd,
              interestId: mainInterest._id,
              topicIds: getIds(relevantMainTopics).slice(0, 6) as Id<"topics">[],
              role: "main",
            },
            authOptions
          );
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
