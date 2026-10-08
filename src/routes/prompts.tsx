import { createFileRoute, Link } from "@tanstack/react-router";
import { PromptRecord } from "@/components/prompt-record";

export const Route = createFileRoute("/prompts")({
  head: () => ({ meta: [
    { title: "Prompts — The Mystic Method Design Record" },
    { name: "description", content: "The exact prompts used to shape every version of the Mystic Method homepage." },
    { property: "og:title", content: "Prompts — The Mystic Method Design Record" },
    { property: "og:description", content: "The exact prompts behind each homepage version." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: () => <main className="prompts-page"><Link to="/" className="prompts-back">← The Mystic Method</Link><PromptRecord version="all" /></main>,
});
