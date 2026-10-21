/** Adapt adjective fragments for a direct “feel …” construction. */
export function feelingFragment(value?: string) {
  const clean = value?.trim().replace(/[.!?]+$/, "").replace(/^(?:I(?:’|'| a)m|I would feel|I feel|feeling|feel|being)\s+/i, "").replace(/^(?:so|very|really)\s+/i, "");
  return clean && clean.length <= 180 && !/[<>\n\r]/.test(clean) ? clean : "the way you want to feel";
}