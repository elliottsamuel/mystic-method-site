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

const reflectionSchema = z.object({ headline: z.string(), sentence: z.string() });

/** A short, inspiring reflection built only from the user's own answers. */
export const reflectPractice = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ goal: z.string().max(4000), feeling: z.string().max(4000), present: z.string().max(4000) }).parse(input))
  .handler(async ({ data }) => {
    const text = await ask(
      "You are a warm, grounded guide for The Mystic Method. Using only the user's answers, write an inspiring reflection: a sentence-case headline (max 9 words, ending with a period) that speaks directly to the specific goal they entered, and one sentence (max 30 words) connecting where they are now to that goal and the feeling they want. Speak to them as 'you'. Never say generic things like 'you have a clear goal'. No clichés, no invented facts. If the answers are gibberish or don't make sense, instead return a warm generic headline like 'Every big change starts with a single step.' and a generic encouraging sentence about the workshop helping them get clear.",
      `Goal: ${data.goal}\nHow it would feel: ${data.feeling}\nWhere they are now: ${data.present}`,
      { type: "json_schema", name: "reflection", strict: true, schema: { type: "object", additionalProperties: false, required: ["headline", "sentence"], properties: { headline: { type: "string" }, sentence: { type: "string" } } } },
    );
    try { return reflectionSchema.parse(JSON.parse(text ?? "")); } catch { return null; }
  });
