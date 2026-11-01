import { z } from "zod";

export const SHOWCASE_DATE = "2026-11-02";
export const SHOWCASE_DURATION_MINUTES = 60;
export const SHOWCASE_PRESENTER_COUNT = 5;
export const SHOWCASE_VARIANT = "showcase";

export const presenterApplicationSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name.").max(100),
  email: z.string().trim().email("Please enter a valid email address.").max(255).transform(value => value.toLowerCase()),
  message: z.string().trim().min(1, "Tell us about your work and why you’d like to present.").max(5000),
});

export function presenterApplicationRecord(input: unknown) {
  return { ...presenterApplicationSchema.parse(input), call_date: SHOWCASE_DATE };
}