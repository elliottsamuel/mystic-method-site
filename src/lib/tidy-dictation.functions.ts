import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

/** Cleans up spoken dictation (punctuation, capitalization, filler words) without changing meaning. */
export const tidyDictation = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ text: z.string().trim().min(1).max(4000) }).parse(input))
  .handler(async ({ data }) => {
    const key = process.env["LOVABLE_API_KEY"];
    if (!key) return { text: data.text };
    try {
      const res = await fetch("https://ai.gateway.lovable.dev/v1/responses", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "openai/gpt-6-astra",
          reasoning: { effort: "low" },
          instructions: "You tidy voice-to-text dictation. Fix punctuation, capitalization, obvious mis-transcriptions and remove filler words (um, uh, like). Keep the speaker's words, voice and meaning; do not add ideas or summarize. Return only the cleaned text.",
          input: data.text,
        }),
      });
      if (!res.ok) return { text: data.text };
      const json = await res.json() as { output?: { type: string; content?: { type: string; text?: string }[] }[] };
      const text = json.output?.flatMap(o => o.type === "message" ? o.content ?? [] : []).filter(c => c.type === "output_text").map(c => c.text ?? "").join("").trim();
      return { text: text || data.text };
    } catch {
      return { text: data.text };
    }
  });
