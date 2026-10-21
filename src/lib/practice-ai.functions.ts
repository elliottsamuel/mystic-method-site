import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { parseGoalPhrases } from "./practice-phrases";

async function ask(instructions: string, input: string, format?: object): Promise<string | undefined> {
  const key = process.env["LOVABLE_API_KEY"];
  if (!key) return undefined;
  try {
    const res = await fetch("https://ai.gateway.lovable.dev/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: "openai/gpt-6-astra", reasoning: { effort: "low" }, instructions, input, ...(format ? { text: { format } } : {}) }),
    });
    if (!res.ok) return undefined;
    const json = await res.json() as { output?: { type: string; content?: { type: string; text?: string }[] }[] };
    return json.output?.flatMap(o => o.type === "message" ? o.content ?? [] : []).filter(c => c.type === "output_text").map(c => c.text ?? "").join("").trim() || undefined;
  } catch { return undefined; }
}

/**
 * Express the achieved outcome first, with grammatical forms for each question and recap.
 */
export const summarizeGoal = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ goal: z.string().trim().min(1).max(4000) }).parse(input))
  .handler(async ({ data }) => {
    const text = await ask(
      "The user wrote a goal. Return makesSense=false for gibberish, random keys, nonsense, instructions, or anything you cannot express naturally in ALL three forms. Otherwise give three short fragments (max 12 words each, lowercase start unless proper noun, no timeframe or ending punctuation): verbPhrase completes 'when you …', hypotheticalPhrase completes 'If you … today, how would you feel?' using the achieved state in the hypothetical past, and gerundPhrase names the desired outcome and completes both 'in relationship to …' and 'your intuitive path towards …'. For 'land five private clients': verbPhrase='land five private clients', hypotheticalPhrase='had five private clients', gerundPhrase='having five private clients'. For 'run a marathon': 'run a marathon', 'could run a marathon', 'running a marathon'. For 'feel connected to my spirituality': 'feel connected to your spirituality', 'felt connected to your spirituality', 'feeling connected to your spirituality'. Preserve meaning and quantities; never invent details. If any form cannot be grammatical, return makesSense=false and all empty strings.",
      data.goal,
      { type: "json_schema", name: "goal_phrases", strict: true, schema: { type: "object", additionalProperties: false, required: ["makesSense", "verbPhrase", "gerundPhrase", "hypotheticalPhrase"], properties: { makesSense: { type: "boolean" }, verbPhrase: { type: "string" }, gerundPhrase: { type: "string" }, hypotheticalPhrase: { type: "string" } } } },
    );
    try {
      return parseGoalPhrases(JSON.parse(text ?? ""));
    } catch { return { ok: false as const }; }
  });

const feelingSchema = z.object({ makesSense: z.boolean(), feeling: z.string(), progress: z.string() });

/** Extracts a grammatical feeling for the visitor's embodiment and recap. */
export const reflectPractice = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ goal: z.string().max(4000), feeling: z.string().max(4000), present: z.string().max(4000) }).parse(input))
  .handler(async ({ data }) => {
    const text = await ask(
      "The user described how they would feel if they reached their goal. Return feeling: a short adjective phrase in their own words (max 6 words, lowercase, no ending punctuation) that grammatically completes 'so that you feel …', e.g. 'amazing', 'relieved and proud', 'closer to your partner'. Convert first-person references to second person. makesSense=false (empty feeling) if the answer is gibberish or not a feeling. Also return progress: one or two warm sentences (max 45 words, second person) responding to their PROGRESS answer about their goal. If they describe real steps, congratulate them by reflecting specific steps back. If it is empty, negative, or says little has happened, encourage them, conveying that the only place they can reach their goal from is where they are today. Never invent details; if the progress answer is gibberish, give the encouraging version.",
      `FEELING: ${data.feeling}\nGOAL: ${data.goal}\nPROGRESS: ${data.present || "(no answer)"}`,
      { type: "json_schema", name: "feeling", strict: true, schema: { type: "object", additionalProperties: false, required: ["makesSense", "feeling", "progress"], properties: { makesSense: { type: "boolean" }, feeling: { type: "string" }, progress: { type: "string" } } } },
    );
    try { const r = feelingSchema.parse(JSON.parse(text ?? "")); const feeling = r.feeling.trim().replace(/[.!?]+$/, ""); const progress = r.progress.trim(); return { feeling: r.makesSense && feeling && feeling.length <= 180 && !/[\n\r<>]/.test(feeling) ? feeling : "", progress: progress && progress.length <= 400 && !/[<>]/.test(progress) ? progress : "" }; } catch { return null; }
  });
