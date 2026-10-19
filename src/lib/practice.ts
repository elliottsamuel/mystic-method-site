import { z } from "zod";

export const PROGRAM_START = "2026-10-26";
export const PROGRAM_DAYS = 5;
export const practiceEmailSchema = z.string().trim().email("Please enter a valid email address.").max(255);
export const practiceAnswerSchema = z.string().trim().min(1, "Give yourself a few words before continuing.").max(4000);
export const practiceSteps = [
  { key: "goal", label: "Your intention", title: "What would you like to move toward?", guidance: "A goal you have. A challenge you’re navigating. Something you’re ready to change.", prompt: "What is a goal you have or a challenge you’re currently navigating?", placeholder: "Something I’d like to explore is…", landscape: "trail", marker: "Begin here" },
  { key: "outcome", label: "Point B", title: "Imagine it working out.", guidance: "This is your Point B: the destination you’re moving toward. Picture the situation unfolding just as you’d like it to.", prompt: "Describe your ideal outcome in as much detail as possible.", placeholder: "If this worked out beautifully…", landscape: "sky", marker: "Your destination" },
  { key: "feeling", label: "The lake", title: "How does it feel to be there?", guidance: "The lake represents the inner quality of your destination. Beyond what happens on the outside, there’s something you want to experience within.", prompt: "What do you imagine yourself feeling when you have this outcome?", placeholder: "I imagine feeling…", landscape: "lake", marker: "Your inner destination" },
  { key: "present", label: "Point A", title: "Meet yourself where you are.", guidance: "The first step toward your outcome is getting crystal clear about where you are right now. This is your Point A. No judgment. Just an honest starting place.", prompt: "Where are you right now in relation to the outcome you desire?", placeholder: "Right now…", landscape: "trail", marker: "Your starting point" },
  { key: "barriers", label: "The river", title: "What’s between here and there?", guidance: "Imagine a river connecting Point A and Point B. For now, simply notice what interrupts its flow. You don’t need to solve anything yet.", prompt: "What stands in your way? Include practical barriers, doubts, and emotions. Be as detailed as you can.", placeholder: "Some things standing in my way are…", landscape: "river", marker: "Notice the obstacles" },
] as const;
export type PracticeAnswers = Record<(typeof practiceSteps)[number]["key"], string>;
export const emptyPracticeAnswers: PracticeAnswers = { goal: "", outcome: "", feeling: "", present: "", barriers: "" };
export function practiceReport(answers: PracticeAnswers) {
  return ["THE MYSTIC METHOD", "Step One — Clarify your destination", "", ...practiceSteps.flatMap(step => [step.label, answers[step.key], ""]), "Free live five-day program begins Monday, October 26, 2026.", "Explore all five steps and move from your Point A to your Point B."].join("\n");
}