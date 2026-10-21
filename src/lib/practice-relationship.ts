export const relationshipChoices = ["Myself", "My Partner", "My Son", "My Daughter", "My Mother", "My Father", "A Colleague", "A Friend", "Other"] as const;
export function relationshipSubject(choice: string, other: string) {
  if (!relationshipChoices.some(item => item === choice)) return "";
  if (choice === "Other") return other.trim().replace(/[′']/g, "’").replace(/^my /i, "your ").slice(0, 80);
  if (choice === "Myself") return "yourself";
  return choice.toLowerCase().replace(/^my /, "your ");
}
export function relationshipReady(choice: string, other: string, confirmed: boolean) {
  return !!relationshipSubject(choice, other) && (choice !== "Other" || confirmed);
}