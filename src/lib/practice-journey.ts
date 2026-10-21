/** Reflection is a separate frame, not an additional journal answer. */
export const practiceFrames = ["goal", "feeling", "embody", "present"] as const;
export function completedAnswerKeys(frame: number) {
  return practiceFrames.slice(0, frame).filter(key => key !== "embody" && key !== "present");
}
export function confirmationDestination(gerund: string) {
  return gerund.trim() || "your goal";
}
export function needsSkipConfirmation(answer: string) {
  return answer.trim().length === 0;
}