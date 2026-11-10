import { z } from "zod";

export const REPLAY_ID = "clarify-2026-11-09";
export const REPLAY_TITLE = "Step 1: Clarify—November 9, 2026";
export const replayNoteSchema = z.object({
  id: z.string().uuid(),
  sessionId: z.string().uuid(),
  replayId: z.literal(REPLAY_ID),
  note: z.string().trim().min(1).max(4000),
  email: z.union([z.string().trim().email().max(255).transform(v => v.toLowerCase()), z.literal("")]).optional(),
  shareWithMystic: z.boolean(),
});

export function noteDelivery(input: { email?: string | undefined; shareWithMystic: boolean }) {
  return { copy: Boolean(input.email), owner: Boolean(input.email) && input.shareWithMystic };
}