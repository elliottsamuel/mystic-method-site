import { describe, expect, it } from 'vitest';
import { DAA_PROGRAM, daaOpeningProgress } from './daa-program';

describe('DAA program commitments', () => {
  it('limits the program to 50 attendees', () => { expect(DAA_PROGRAM.groupPlaces).toBe(50); });
  it('starts November 16, 2026', () => { expect(DAA_PROGRAM.startDate).toBe('2026-11-16'); });
  it('limits Elite to five members', () => { expect(DAA_PROGRAM.elitePlaces).toBe(5); });
  it('runs for five weeks', () => { expect(DAA_PROGRAM.weeks).toBe(5); expect(DAA_PROGRAM.weeksOfLearning).toHaveLength(5); });
  it('offers workshops five days each week', () => { expect(DAA_PROGRAM.workshopDaysPerWeek).toBe(5); });
  it('schedules five consecutive weeks from the November 16 start', () => {
    expect(DAA_PROGRAM.weeksOfLearning.map(week => [week.startDate, week.endDate])).toEqual([
      ['2026-11-16', '2026-11-22'], ['2026-11-23', '2026-11-29'],
      ['2026-11-30', '2026-12-06'], ['2026-12-07', '2026-12-13'],
      ['2026-12-14', '2026-12-20'],
    ]);
  });
  it('keeps the letter reveal deterministic in both scroll directions', () => {
    expect(daaOpeningProgress(0, 800)).toBe(0);
    expect(daaOpeningProgress(400, 800)).toBe(.5);
    expect(daaOpeningProgress(800, 800)).toBe(1);
    expect(daaOpeningProgress(400, 800)).toBe(.5);
    expect(daaOpeningProgress(-200, 800)).toBe(0);
    expect(daaOpeningProgress(1000, 800)).toBe(1);
  });
});