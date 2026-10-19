import { createFileRoute, Link } from "@tanstack/react-router";
import { PromptRecord, VersionIndex } from "@/components/prompt-record";

export const Route = createFileRoute("/prompts")({
  head: () => ({ meta: [
    { title: "Version History — The Mystic Method" },
    { name: "description", content: "The exact prompts used to shape every version of the Mystic Method homepage." },
    { property: "og:title", content: "Version History — The Mystic Method" },
    { property: "og:description", content: "The exact prompts behind each homepage version." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: () => <main className="prompts-page"><Link to="/" className="prompts-back">← The Mystic Method</Link><VersionIndex /><PromptRecord version="all" /></main>,
});
