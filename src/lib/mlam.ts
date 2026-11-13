import { z } from 'zod';
import { liveEmailSchema } from './live';
import { DAA_PROGRAM } from './daa-program';

export const mlamSignupSchema = z.object({ email: liveEmailSchema, formId: z.enum(['mlam-enroll', 'mlam-after-testimonials']), source: z.string().max(40).regex(/^[a-z0-9_-]+$/).default('mlam') }).strict();
export const MLAM_WEEKS = [
  { body: 'The key to a fulfilling business is working with who you most want to work with. In Week 1, you’ll use tools from decades of marketing innovation to clarify and better understand the audience you really want to talk to with your marketing.', hypnosis: 'Removing the blocks to dreaming bigger.' },
  { body: 'Most of us default to habitual ways of doing things. This can be helpful when brushing your teeth or putting on socks, but when creating marketing, it’s the death of authenticity. And your audience will feel it. People are more savvy than ever, and can sniff out inauthentic marketing a light year away. Week 2 will help you learn how to keep your marketing fresh—whether it’s on social media, billboards, or the roof of a stadium.', hypnosis: 'Unlocking your creativity.' },
  { body: 'People are tired of being sold to, and especially tired of the broken promises that advertising has gotten into the habit of making. In Week 3, you’ll learn how to make your marketing provide a taste of the deeper transformation your work offers.', hypnosis: 'Feeling the essence of your brand.' },
  { body: 'You know you’re on the right track when your work feels inspiring. In Week 4, you’ll produce examples of marketing for your brand that inspire you. This will look different for every attendee, so we’ll workshop what you’re working on live together on video calls. You’ll also learn about the necessary ingredients for inspired action.', hypnosis: 'Finding effortless action.' },
  { body: 'In the final week, you’ll share marketing you’ve produced in the program with your target audience in order to capture feedback and learn how to iterate on your approach. You’ll learn how to treat marketing like the relationship that it should be so that everything you, or your brand, puts out into the world helps evolve your relationship with your ideal audience.', hypnosis: null },
].map((week, index) => ({ ...week, number: index + 1, title: DAA_PROGRAM.weeksOfLearning[index]?.title ?? '' }));
export const clamp = (value: number) => Math.max(0, Math.min(1, value));
export function mlamOpening(scroll: number, height: number) {
  const t = Math.max(0, scroll / Math.max(1, height));
  return { documentExit: clamp((t - .45) / .85), heart: clamp((t - .6) / .8), heartExit: clamp((t - 2.8) / .9), glam: clamp((t - 3.25) / .8) };
}