import { practiceEmailSchema } from "./practice";

export const liveEmailSchema = practiceEmailSchema;
export const LIVE_SIGNUP_INTEREST = "live";
export const MEDITATION_MINUTES = 5;

export function liveSignupRecord(email: string) {
  return { email: liveEmailSchema.parse(email).toLowerCase(), interest: LIVE_SIGNUP_INTEREST };
}