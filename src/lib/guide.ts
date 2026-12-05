import { liveEmailSchema, liveSignupRecord } from "./live";

export const HOLIDAY_GUIDE_URL = "https://midlifemystic.substack.com/p/how-to-market-like-a-mystic-transmission";
export const GUIDE_DEFAULT_SOURCE = "ig-comment-guide";

export function guideSignupRecord(email: string) {
  return liveSignupRecord(liveEmailSchema.parse(email));
}
