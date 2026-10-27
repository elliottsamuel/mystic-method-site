import { z } from "zod";

const fragment = z.string().trim().min(1).max(180).refine(value => !/[\n\r<>]/.test(value));
export const goalPhrasesSchema = z.object({
  makesSense: z.boolean(), safe: z.boolean().optional(), verbPhrase: z.string(), gerundPhrase: z.string(), hypotheticalPhrase: z.string(),
});

export function parseGoalPhrases(input: unknown) {
  const result = goalPhrasesSchema.safeParse(input);
  if (!result.success) return { ok: false as const, safe: true };
  if (result.data.safe === false) return { ok: false as const, safe: false };
  if (!result.data.makesSense) return { ok: false as const, safe: true };
  const clean = (value: string) => value.trim().replace(/[?.!]+$/, "");
  const verb = fragment.safeParse(clean(result.data.verbPhrase).replace(/^to\s+/i, ""));
  const gerund = fragment.safeParse(clean(result.data.gerundPhrase));
  const hypothetical = fragment.safeParse(clean(result.data.hypotheticalPhrase));
  if (!verb.success || !gerund.success || !hypothetical.success) return { ok: false as const, safe: true };
  return { ok: true as const, safe: true, verb: verb.data, gerund: gerund.data, hypothetical: hypothetical.data };
}