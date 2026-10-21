/** Adapt adjective fragments for a direct “feel …” construction. */
export function feelingFragment(value?: string) {
  const clean = value?.trim().replace(/[.!?]+$/, "").replace(/^(?:I(?:’|'| a)m|I would feel|I feel|feeling|feel|being)\s+/i, "").replace(/^(?:so|very|really)\s+/i, "");
  return clean && clean.length <= 180 && !/[<>\n\r]/.test(clean) ? clean : "the way you want to feel";
}

/** Only display a validated reflection of concrete progress, never generic encouragement. */
export function progressReflection(answer: string, skipped: boolean, reflection?: { meaningfulProgress?: boolean; progress?: string } | null) {
  const progress = reflection?.progress?.trim();
  if (skipped || !answer.trim() || reflection?.meaningfulProgress !== true || !progress || progress.length > 400 || /[<>]/.test(progress)) return "";
  return progress;
}