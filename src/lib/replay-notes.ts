import { z } from "zod";

export const REPLAY_ID = "clarify-2026-11-09";
export const REPLAY_TITLE = "Step 1: Clarify—November 9, 2026";
export const REPLAY_DURATION = 3821;
export function replayTimestamp(seconds: number) {
  const time = Math.min(REPLAY_DURATION, Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0)));
  return `${Math.floor(time / 60)}:${String(time % 60).padStart(2, "0")}`;
}
export const replayNoteSchema = z.object({
  id: z.string().uuid(),
  sessionId: z.string().uuid(),
  replayId: z.literal(REPLAY_ID),
  note: z.string().trim().min(1).max(4000),
  email: z.union([z.string().trim().email().max(255).transform(v => v.toLowerCase()), z.literal("")]).optional(),
  shareWithMystic: z.boolean(),
  videoSeconds: z.number().int().min(0).max(REPLAY_DURATION).default(0),
  shareWithStudents: z.boolean().default(false),
});

export function noteDelivery(input: { email?: string | undefined; shareWithMystic: boolean }) {
  return { copy: Boolean(input.email), owner: Boolean(input.email) && input.shareWithMystic };
}