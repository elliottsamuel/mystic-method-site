import { describe, expect, it } from 'vitest';
import { mlamSignupSchema, MLAM_WEEKS, mlamOpening } from './mlam';
describe('Market like a Mystic', () => {
  it('has five weeks with the full DAA step names', () => { expect(MLAM_WEEKS.map(w => w.title)).toEqual(['Clarify Your Destination', 'Visualize the Path', 'Feel the Transformation', 'Follow Your Strategy', 'Be Yourself']); });
  it('accepts only the two private signup form identifiers', () => { expect(mlamSignupSchema.safeParse({ email: 'student@example.com', formId: 'mlam-enroll' }).success).toBe(true); expect(mlamSignupSchema.safeParse({ email: 'student@example.com', formId: 'other' }).success).toBe(false); });
  it('holds the heart for multiple swipes and reverses deterministically', () => { expect(mlamOpening(2200, 1000)).toEqual({ documentExit: 1, heart: 1, heartExit: 0, glam: 0 }); expect(mlamOpening(0, 1000).documentExit).toBe(0); });
});