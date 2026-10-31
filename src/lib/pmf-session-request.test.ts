import { describe, expect, it } from 'vitest';
import { pmfSessionRequestSchema, pmfLocalHour, pmfRequestPhase } from './pmf-session-request';

describe('preferred PMF session time', () => {
  it('offers follow-up email capture only after an email-free request', () => {
    expect(pmfRequestPhase(null)).toBe('email');
    expect(pmfRequestPhase('')).toBe('email');
    expect(pmfRequestPhase('participant@example.com')).toBe('complete');
  });
  const request = { email: 'participant@example.com', preferred_time: '10:00', time_zone: 'America/Los_Angeles' };
  it('saves time requests without an email', () => {
    expect(pmfSessionRequestSchema.parse({ ...request, email: '' }).email).toBeNull();
    expect(pmfSessionRequestSchema.parse({ preferred_time: '10:00', time_zone: 'Europe/London' }).email).toBeNull();
  });
  it('converts twelve-hour requests correctly', () => {
    expect(pmfLocalHour('12', 'AM')).toBe('00:00');
    expect(pmfLocalHour('12', 'PM')).toBe('12:00');
    expect(pmfLocalHour('1', 'PM')).toBe('13:00');
  });
  it('only accepts times on the hour', () => { expect(pmfSessionRequestSchema.safeParse({ ...request, preferred_time: '18:30' }).success).toBe(false); });
  it('rejects invalid optional email', () => { expect(pmfSessionRequestSchema.safeParse({ ...request, email: 'invalid' }).success).toBe(false); });
  it('requires a specific time', () => {
    expect(pmfSessionRequestSchema.safeParse({ ...request, preferred_time: '' }).success).toBe(false);
    expect(pmfSessionRequestSchema.safeParse({ ...request, preferred_time: '25:00' }).success).toBe(false);
  });
  it('requires a time zone so the requested time is unambiguous', () => {
    expect(pmfSessionRequestSchema.safeParse({ ...request, time_zone: ' ' }).success).toBe(false);
  });
  it('keeps the requested local time and time zone together', () => {
    expect(pmfSessionRequestSchema.parse({ ...request, preferred_time: '18:00', time_zone: 'Europe/London' })).toEqual({ ...request, preferred_time: '18:00', time_zone: 'Europe/London' });
  });
});