import { z } from 'zod';
import { liveEmailSchema } from './live';

export const pmfSessionRequestSchema = z.object({
  email: liveEmailSchema.transform(email => email.toLowerCase()),
  preferred_time: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/, 'Choose a valid time.'),
  time_zone: z.string().trim().min(1, 'Enter your time zone.').max(100),
});