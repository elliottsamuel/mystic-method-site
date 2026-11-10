import { describe, expect, it } from "vitest";
import { noteDelivery, replayNoteSchema, REPLAY_ID } from "./replay-notes";

describe("private replay notes", () => {
  it("emails a copy when an email is included", () => {
    expect(noteDelivery({ email: "visitor@example.com", shareWithMystic: false })).toEqual({ copy: true, owner: false });
  });
  it("shares with Mystic only with email and permission", () => {
    expect(noteDelivery({ email: "visitor@example.com", shareWithMystic: true }).owner).toBe(true);
    expect(noteDelivery({ shareWithMystic: true }).owner).toBe(false);
  });
  it("supports notes without an email", () => {
    expect(replayNoteSchema.parse({ id: "c44ed75e-cad9-4277-a877-9f5a77c561cc", sessionId: "d44ed75e-cad9-4277-a877-9f5a77c561cc", replayId: REPLAY_ID, note: "My takeaway", shareWithMystic: false }).note).toBe("My takeaway");
  });
});