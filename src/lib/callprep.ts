export const NEXT_CALL_LABEL = "Tomorrow — Monday, October 26 at 10:00 a.m. PST";

/** Set to the live call URL about 10 minutes before the call. Until then the Join button shows a "check back" modal. */
export const CALL_LINK: string | null = null;

export const callPrepExtraQuestions = [
  { id: "tried", label: "What have you already tried to make progress on this?" },
  { id: "resolved", label: "If this were resolved, what would be different in your life?" },
  { id: "in_the_way", label: "What do you think has been getting in the way?" },
] as const;
