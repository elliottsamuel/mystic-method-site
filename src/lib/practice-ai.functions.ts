import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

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

const phraseSchema = z.object({ makesSense: z.boolean(), verbPhrase: z.string(), gerundPhrase: z.string() });

/**
 * Turns a goal into two grammatical fragments: a verb phrase for "How would it feel to … right now?"
 * and a gerund phrase for "Where are you right now with …?". Returns null fields for gibberish.
 */
export const summarizeGoal = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ goal: z.string().trim().min(1).max(4000) }).parse(input))
  .handler(async ({ data }) => {
    const text = await ask(
      "The user wrote a goal. Decide whether it is a meaningful goal (makesSense=false for gibberish, random keys or nonsense). If meaningful, write: verbPhrase — a short second-person verb phrase (max 10 words, lowercase start unless proper noun, no time frame, no ending punctuation) that grammatically completes 'How would it feel to … right now?', e.g. 'get five private clients'; gerundPhrase — the same idea as a gerund phrase completing 'Where are you right now with …?', e.g. 'getting five private clients'. Keep the user's own wording where possible. If not meaningful, return empty strings.",
      data.goal,
      { type: "json_schema", name: "goal_phrases", strict: true, schema: { type: "object", additionalProperties: false, required: ["makesSense", "verbPhrase", "gerundPhrase"], properties: { makesSense: { type: "boolean" }, verbPhrase: { type: "string" }, gerundPhrase: { type: "string" } } } },
    );
    try {
      const r = phraseSchema.parse(JSON.parse(text ?? ""));
      const clean = (v: string) => v.trim().replace(/[?.!]+$/, "").replace(/^to\s+/i, "");
      return r.makesSense && r.verbPhrase && r.gerundPhrase ? { ok: true as const, verb: clean(r.verbPhrase), gerund: clean(r.gerundPhrase) } : { ok: false as const };
    } catch { return { ok: false as const }; }
  });

const feelingSchema = z.object({ makesSense: z.boolean(), feeling: z.string() });

/** Extracts the feeling as a short phrase that completes "We'll also feel … when you …". */
export const reflectPractice = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ goal: z.string().max(4000), feeling: z.string().max(4000), present: z.string().max(4000) }).parse(input))
  .handler(async ({ data }) => {
    const text = await ask(
      "The user described how they would feel if they reached their goal. Return feeling: a short adjective phrase in their own words (max 6 words, lowercase, no ending punctuation) that grammatically completes 'We’ll also feel … when you reach it', e.g. 'amazing', 'relieved and proud'. makesSense=false (empty feeling) if the answer is gibberish or not a feeling.",
      data.feeling,
      { type: "json_schema", name: "feeling", strict: true, schema: { type: "object", additionalProperties: false, required: ["makesSense", "feeling"], properties: { makesSense: { type: "boolean" }, feeling: { type: "string" } } } },
    );
    try { const r = feelingSchema.parse(JSON.parse(text ?? "")); return r.makesSense && r.feeling.trim() ? { feeling: r.feeling.trim().replace(/[.!?]+$/, "") } : null; } catch { return null; }
  });
