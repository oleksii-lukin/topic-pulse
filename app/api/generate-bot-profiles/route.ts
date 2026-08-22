import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { fetchQuery, fetchMutation } from "convex/nextjs";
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
    const { prompt, promptId: existingPromptId } = body;

    if (!prompt || typeof prompt !== "string" || prompt.trim().length === 0) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    const [rules, interests, existingPrompt] = await Promise.all([
      fetchQuery(api.botProfiles.listRules, {}, authOptions),
      fetchQuery(api.interests.list, {}, authOptions),
      existingPromptId
        ? fetchQuery(api.botProfiles.listGenerationPrompts, {}, authOptions).then(
            (all: any[]) => all.find((p: any) => p._id === existingPromptId)
          )
        : Promise.resolve(null),
    ]);

    const rulesContext = rules
      .map(
        (r: any) =>
          `- ${r.name}: ${r.description} (type: ${r.parameters.type})`
      )
      .join("\n");

    const interestSlugs = interests.map((i: any) => i.slug).join(", ");

    const existingNames = existingPrompt?.approvedBotIds?.length
      ? await fetchQuery(api.botProfiles.getBotNamesByIds, { ids: existingPrompt.approvedBotIds }, authOptions)
          .then((names) => names.filter(Boolean).join(", "))
      : "";

    const existingContext = existingNames
      ? `\n\nIMPORTANT: The following names have already been used in previous generations. DO NOT generate profiles with any of these names:\n${existingNames}\n\nGenerate completely new and different names that are not in the above list.`
      : "";

      console.log(existingContext)

    const systemPrompt = `You are a bot profile generator for a language learning platform called Topic Pulse. Generate realistic synthetic user profiles.

Available behavior rules that govern bot activity:
${rulesContext}

Available interest slugs that profiles can have:
${interestSlugs}

For each profile, return a JSON object with these exact fields:
- "name": realistic full name
- "bio": short 1-2 sentence bio about the person
- "cefrLevel": one of A1, A2, B1, B2, C1, C2
- "eloRating": number (default 1200)
- "interests": array of interest slugs from the available list above
- "suggestedBehaviorRule": name of the most appropriate behavior rule from the available list above
- "avatarSeed": a unique short string for deterministic avatar generation

Return ONLY a JSON array of profile objects. No markdown, no explanation, no code blocks. Valid JSON only.${existingContext}

Generate profiles matching this description: ${prompt}`;

    const result = await generateAIResponse(systemPrompt);
    if (!result.success) {
      return NextResponse.json(
        { error: result.error || "AI generation failed" },
        { status: 500 }
      );
    }

    let candidates: Record<string, unknown>[];
    try {
      const cleaned = result.text.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim();
      const parsed = JSON.parse(cleaned);
      candidates = Array.isArray(parsed) ? parsed : [parsed];
    } catch {
      const match = result.text.match(/\[[\s\S]*?\]/);
      if (match) {
        try {
          candidates = JSON.parse(match[0]);
        } catch {
          return NextResponse.json(
            { error: "Failed to parse AI response as JSON array" },
            { status: 500 }
          );
        }
      } else {
        return NextResponse.json(
          { error: "Failed to parse AI response as JSON array" },
          { status: 500 }
        );
      }
    }

    const promptId = existingPrompt
      ? await fetchMutation(
          api.botProfiles.regenerateGenerationPrompt,
          { promptId: existingPrompt._id },
          authOptions
        ).then(() => existingPrompt._id)
      : await fetchMutation(
          api.botProfiles.createGenerationPrompt,
          { prompt },
          authOptions
        );

    return NextResponse.json({ promptId, candidates });
  } catch (error) {
    console.error("[API] Bot profile generation error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
