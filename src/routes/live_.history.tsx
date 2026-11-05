import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/live_/history")({
  head: () => ({ meta: [
    { title: "Live Page Version History | The Mystic Method" },
    { name: "description", content: "Design is an iterative process. Every version of The Mystic Method live call sign-up page, preserved so you can see its evolution." },
    { property: "og:title", content: "Live Page Version History | The Mystic Method" },
    { property: "og:description", content: "See how The Mystic Method live call sign-up page has evolved, one iteration at a time." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: LiveHistory,
});

function LiveHistory() {
  return <main className="min-h-screen bg-[var(--live-light)] px-6 py-16 text-[var(--live-ink)]">
    <article className="mx-auto max-w-2xl space-y-10 leading-relaxed">
      <header className="space-y-4">
        <p className="text-sm"><Link to="/live" search={{ v: "quiet" }} className="underline underline-offset-4">The Mystic Method</Link></p>
        <h1 className="text-4xl">Version history</h1>
        <p>Design is an iterative process. I’m using this page to preserve the different iterations of my sign-up page, so you can see the evolution.</p>
      </header>
      <section className="space-y-2 border-t border-border pt-6">
        <h2 className="text-2xl"><Link to="/live/v1" search={{ v: "quiet" }} className="underline underline-offset-4">Version 1</Link></h2>
        <p>This was the first version I put up quickly, before coming up with the next one.</p>
      </section>
      <section className="space-y-2 border-t border-border pt-6">
        <h2 className="text-2xl"><Link to="/live" search={{ v: "quiet" }} className="underline underline-offset-4">Version 2</Link></h2>
        <p>This is the current version you see right now. Maybe I’ll iterate on it further in the future, but for now, I’m liking this new direction.</p>
      </section>
    </article>
  </main>;
}
