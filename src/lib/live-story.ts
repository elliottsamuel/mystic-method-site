/** Chapters of the /live story, in scroll order. Ids are used for footer-open tracking. */
export const LIVE_CHAPTERS = ["question", "jobs", "reframe", "table-stakes", "elements", "mystic", "call"] as const;
export type LiveChapter = (typeof LIVE_CHAPTERS)[number];

export const STEVE_JOBS_QUOTE = "Design is the fundamental soul of a man-made creation that ends up expressing itself in successive outer layers of the product or service.";
export const STEVE_JOBS_CITATION = "Steve Jobs, Fortune, 2000";

export const FACT_ONE = "You’re a spiritual being having a human experience.";
export const FACT_ONE_FOOTNOTE = "If you don’t believe this, you’re probably not on my website.";
export const MARKETING_HABITS = ["Funnels", "Algorithms", "OKRs", "Hustle", "Ad spend", "Productivity"] as const;

/** Frozen V2 copy (/live/v2). */
export const DESIGN_ELEMENTS = ["Hierarchy", "Typography", "Color theory", "Layout and grid", "White space", "Contrast"] as const;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** How far the next sheet has slid over this one (0 = not at all, 1 = fully covered). */
export function coverProgress(nextSheetTop: number, viewportHeight: number) {
  if (viewportHeight <= 0) return 0;
  return clamp(1 - nextSheetTop / viewportHeight);
}

/** The rounded-card surround reaches the notch over the final 96px of entry. */
export function liveChromeProgress(nextSheetTop: number) {
  return coverProgress(nextSheetTop, 96);
}

/** Progress through a sheet's pause (0 = pause begins, 1 = next sheet about to enter), from its hold spacer. */
export function holdProgress(spacerTop: number, spacerHeight: number, viewportHeight: number) {
  if (spacerHeight <= 0) return 0;
  return clamp((viewportHeight - spacerTop) / spacerHeight);
}

/** Hold the final call first, then reveal its below-dock invitation without a new sheet. */
export function finalCallProgress(spacerTop: number, viewportHeight: number) {
  if (viewportHeight <= 0) return 0;
  return clamp((viewportHeight - spacerTop - viewportHeight * .65) / (viewportHeight * .7));
}

/** "Thursday, Nov 5, noon PST" → "Thu, Nov 5, noon PST" so the call line doesn't wrap. */
export function shortCallDay(label: string) {
  return label.replace(/^([A-Z][a-z]{2})[a-z]+/, "$1");
}

/** The chapter being read: the last sheet whose top has passed the middle of the screen. */
export function activeChapter(sheetTops: readonly number[], viewportHeight: number): LiveChapter {
  let index = 0;
  sheetTops.forEach((top, i) => { if (top <= viewportHeight * 0.5) index = i; });
  return LIVE_CHAPTERS[Math.min(index, LIVE_CHAPTERS.length - 1)] ?? "question";
}

/** Whole-number percentage of the page scrolled, for analytics. */
export function scrollPercent(scrollY: number, scrollHeight: number, viewportHeight: number) {
  const range = scrollHeight - viewportHeight;
  return range <= 0 ? 0 : Math.round(clamp(scrollY / range) * 100);
}

/** Chapter id of the sheet whose top has passed mid-viewport, read from each sheet's data-chapter. */
export function chapterAt(sheets: readonly HTMLElement[], viewportHeight: number): string {
  let chapter = sheets[0]?.dataset["chapter"] ?? "question";
  sheets.forEach(sheet => { if (sheet.getBoundingClientRect().top <= viewportHeight * 0.5) chapter = sheet.dataset["chapter"] ?? chapter; });
  return chapter;
}
