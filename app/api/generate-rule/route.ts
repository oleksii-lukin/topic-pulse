import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { generateAIResponse } from "@/lib/ai/utils";

export async function POST(req: Request) {
  const { userId, getToken } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const token = await getToken();
  const authOptions = token ? { token } : undefined;

  const user = await fetchQuery(api.users.currentUser, {}, authOptions);
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { prompt } = body;

    if (!prompt || typeof prompt !== "string" || prompt.trim().length === 0) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    const rules = await fetchQuery(api.botProfiles.listRules, {}, authOptions);
    const rulesContext = rules
      .map(
        (r: any) =>
          `- "${r.name}" (type: ${r.parameters.type}): ${r.description}`
      )
      .join("\n");

    const systemPrompt = `You are a behavior rule generator for a bot simulation system called Topic Pulse. Generate a single bot behavior rule as a JSON object matching this exact schema:

{
  "name": "short descriptive name",
  "description": "1-2 sentence explanation of when this rule activates",
  "parameters": {
    "type": "rrule" | "periodic" | "always_available",
    "rrule": "RRule string (only for type rrule, e.g. FREQ=WEEKLY;BYDAY=MO,TU;BYHOUR=18)",
    "maxSessionsPerOccurrence": number (optional, for rrule type, max sessions per trigger),
    "sessionDurationMinutes": number (optional),
    "joinProbability": number (optional, 0.0-1.0, chance to join when eligible),
    "sessionsBeforeBreak": number (only for type periodic, sessions before going offline),
    "offlineMinutes": number (only for type periodic, minutes offline before next cycle),
    "interestMatchMode": "strict" | "loose" | "any" (optional, defaults to strict),
    "offInterestProbability": number (optional, 0.0-1.0, only used when mode is loose),
    "registrationBehavior": {
      "enabled": boolean,
      "lookAheadDays": number,
      "registrationProbability": number (optional, 0.0-1.0)
    } (optional)
  }
}

Existing rules for reference:
${rulesContext}

Return ONLY a single JSON object. No markdown, no explanation, no code blocks. Valid JSON only.

Generate a rule matching this description: ${prompt}`;

    const result = await generateAIResponse(systemPrompt);
    if (!result.success) {
      return NextResponse.json(
        { error: result.error || "AI generation failed" },
        { status: 500 }
      );
    }

    let rule: Record<string, unknown>;
    try {
      const cleaned = result.text.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim();
      rule = JSON.parse(cleaned);
    } catch {
      const match = result.text.match(/\{[\s\S]*\}/);
      if (match) {
        try {
          rule = JSON.parse(match[0]);
        } catch {
          return NextResponse.json(
            { error: "Failed to parse AI response as JSON" },
            { status: 500 }
          );
        }
      } else {
        return NextResponse.json(
          { error: "Failed to parse AI response as JSON" },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ rule });
  } catch (error) {
    console.error("[API] Rule generation error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
