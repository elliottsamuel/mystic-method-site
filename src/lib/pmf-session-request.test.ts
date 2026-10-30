import { describe, expect, it } from 'vitest';
import { pmfSessionRequestSchema } from './pmf-session-request';

describe('preferred PMF session time', () => {
  const request = { email: 'participant@example.com', preferred_time: '10:00', time_zone: 'America/Los_Angeles' };
  it('requires an email to capture a time request', () => {
    expect(pmfSessionRequestSchema.safeParse({ ...request, email: '' }).success).toBe(false);
  });
  it('requires a specific time', () => {
    expect(pmfSessionRequestSchema.safeParse({ ...request, preferred_time: '' }).success).toBe(false);
    expect(pmfSessionRequestSchema.safeParse({ ...request, preferred_time: '25:00' }).success).toBe(false);
  });
  it('requires a time zone so the requested time is unambiguous', () => {
    expect(pmfSessionRequestSchema.safeParse({ ...request, time_zone: ' ' }).success).toBe(false);
  });
  it('keeps the requested local time and time zone together', () => {
    expect(pmfSessionRequestSchema.parse({ ...request, preferred_time: '18:30', time_zone: 'Europe/London' })).toEqual({ ...request, preferred_time: '18:30', time_zone: 'Europe/London' });
  });
});