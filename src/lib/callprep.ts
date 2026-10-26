export const NEXT_CALL_LABEL = "Monday, October 26, 2026 at 10:00 a.m. Pacific";

/** Set to the live call URL about 10 minutes before the call. Until then the Join button shows a "check back" modal. */
export const CALL_LINK: string | null = null;

export const callPrepExtraQuestions = [
  { id: "accomplishment", label: "What's the accomplishment you're most proud of in your life?" },
  { id: "challenge", label: "What's the biggest challenge you've ever had to overcome?" },
  { id: "feelings", label: "Are you in touch with your feelings?" },
] as const;

const arrivalKey = "mystic-callprep-meditation-arrival";
export function markPrepArrival(storage: Pick<Storage, "setItem">) {
  storage.setItem(arrivalKey, "1");
}
export function consumePrepArrival(storage: Pick<Storage, "getItem" | "removeItem">) {
  const arrived = storage.getItem(arrivalKey) === "1";
  storage.removeItem(arrivalKey);
  return arrived;
}
