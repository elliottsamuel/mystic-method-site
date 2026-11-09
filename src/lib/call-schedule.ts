/** 1 p.m. PST on November 5, 2026. Explicit UTC avoids visitor time-zone differences. */
export const CALL_CHANGE_AT = Date.parse("2026-11-05T21:00:00Z");

const thursdayCall = {
  label: "Thursday, November 5, 2026 at noon PST",
  shortLabel: "Thursday, Nov 5, noon PST",
  dayLabel: "Thursday, November 5",
  timeLabel: "noon PST",
  link: "https://us06web.zoom.us/j/84736201462?pwd=ds4KwM6KaA4rCfClz7m312MjBHyxDp.1",
};
const mondayCall = {
  label: "Monday, November 9, 2026 at 10:00 a.m. PST",
  shortLabel: "Monday, Nov 9, 10:00 a.m. PST",
  dayLabel: "Monday, November 9",
  timeLabel: "10:00 a.m. PST",
  link: "https://us06web.zoom.us/j/88664781881?pwd=Kx4q2nW2Ta5eJr1aBI1owdsQqbLMfK.1",
};
export type ScheduledCall = { label: string; shortLabel: string; dayLabel: string; timeLabel: string; link: string | null };

/** Evaluate at use time, never at module load: long-lived pages and email workers stay current. */
export function getNextCall(now = Date.now()): ScheduledCall {
  return now < CALL_CHANGE_AT ? thursdayCall : mondayCall;
}