import { z } from 'zod';
import { liveEmailSchema } from './live';

export const pmfSessionRequestSchema = z.object({
  email: z.union([liveEmailSchema.transform(email => email.toLowerCase()), z.literal(''), z.null()]).optional().transform(email => email || null),
  preferred_time: z.string().regex(/^(?:[01]\d|2[0-3]):00$/, 'Choose a time on the hour.'),
  time_zone: z.string().trim().min(1, 'Choose your time zone.').max(100).refine(zone => { try { new Intl.DateTimeFormat('en-US', { timeZone: zone }); return true; } catch { return false; } }, 'Choose a valid time zone.'),
});

export function pmfLocalHour(hour: string, period: string) {
  const value = Number(hour);
  if (!Number.isInteger(value) || value < 1 || value > 12 || !['AM', 'PM'].includes(period)) return '';
  return `${String(value % 12 + (period === 'PM' ? 12 : 0)).padStart(2, '0')}:00`;
}

export function pmfRequestPhase(email: string | null | undefined): 'email' | 'complete' {
  return email?.trim() ? 'complete' : 'email';
}

export const PMF_TIME_ZONES = [
  ['America/Los_Angeles', 'Pacific Time'], ['America/Denver', 'Mountain Time'],
  ['America/Chicago', 'Central Time'], ['America/New_York', 'Eastern Time'],
  ['America/Halifax', 'Atlantic Time'], ['America/Sao_Paulo', 'São Paulo'],
  ['Europe/London', 'London'], ['Europe/Paris', 'Central Europe'], ['Europe/Athens', 'Eastern Europe'],
  ['Africa/Johannesburg', 'South Africa'], ['Asia/Dubai', 'Dubai'], ['Asia/Kolkata', 'India'],
  ['Asia/Singapore', 'Singapore'], ['Asia/Tokyo', 'Japan'], ['Australia/Perth', 'Perth'],
  ['Australia/Sydney', 'Sydney'], ['Pacific/Auckland', 'New Zealand'], ['Pacific/Honolulu', 'Hawaii'],
] as const;