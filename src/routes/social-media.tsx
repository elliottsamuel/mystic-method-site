import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Sparkles } from "lucide-react";

export const Route = createFileRoute("/social-media")({
  head: () => ({ meta: [
    { title: "Social Media Content — The Mystic Method" },
    { name: "description", content: "Create better social media content with The Mystic Method." },
    { property: "og:title", content: "Social Media Content — The Mystic Method" },
    { property: "og:description", content: "Create better social media content with The Mystic Method." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: SocialMediaPlaceholder,
});

function SocialMediaPlaceholder() {
  return <main className="flex min-h-screen items-center justify-center px-5 text-center">
    <div className="paper-panel max-w-xl px-8 py-14">
      <Sparkles className="mx-auto text-coral" size={42} />
      <p className="mt-5 text-sm font-extrabold uppercase text-primary">The path is opening</p>
      <h1 className="mt-3 text-4xl font-extrabold sm:text-5xl">Social media content</h1>
      <p className="mt-5 text-lg text-muted-foreground">Your five-step creative journey will begin here.</p>
      <Link to="/" className="mt-8 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground"><ArrowLeft size={18}/> Back to the workshop</Link>
    </div>
  </main>;
}