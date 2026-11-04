export const NEXT_CALL_LABEL = "Wednesday, November 4, 2026 at 10:00 a.m. PST";

/** The live call URL. Until it is set, the Join button shows a "check back" modal. */
export const CALL_LINK: string | null = "https://us06web.zoom.us/j/86539924170?pwd=BbUtwfRmJqXrPgqVQp5yRVuyHaZ0uU.1";
// Previous call (Nov 3): https://us06web.zoom.us/j/87929559646?pwd=CObY9CPDeElyALH98qgBPSx8hULZUY.1
// Previous call (Nov 2): https://us06web.zoom.us/j/82953695628?pwd=JHbU4bc8lSvt0cylpDcmAyRzWqNH0O.1
// Previous call (Oct 30): https://us06web.zoom.us/j/84178392660?pwd=3hakvnThbGULiqda95w86EQRex4ML4.1
// Previous call (Oct 29): https://us06web.zoom.us/j/82011358960?pwd=zgrGEg22NouX28BoI5nTdRIZiaLNpC.1
// Previous call (Oct 28): https://us06web.zoom.us/j/84910834339?pwd=dY19Wt9keN4Wiox56twWXtwl2eHXLw.1
// Previous call (Oct 27 morning): https://us06web.zoom.us/j/86317428734?pwd=Ke2cbOqLongB6HbHnVv9lqb5lysfV6.1
// Earlier call (Oct 27): https://us05web.zoom.us/j/83842886578?pwd=rPF3GTbRzWGQU1cvnes41wzi2hgQaO.1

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
