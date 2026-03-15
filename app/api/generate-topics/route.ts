import { NextResponse } from "next/server";
import { generateMainTopics, generateMissionCard } from "@/lib/ai/topic-generator";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";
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
    const { action, topic, modifier, level, key } = await req.json();

    if (action === "generate-missions") {
      // Check cache first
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

    if (action === "seed-topics") {
      const recent = await convex.query(api.topics.listRecent, { limit: 10 });
      const avoid = recent.map(t => t.name);

      const topics = await generateMainTopics(5, avoid);
      for (const t of topics) {
        await convex.mutation(api.topics.create, t);
      }
      return NextResponse.json({ success: true, count: topics.length });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("[API] Topic generation error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
