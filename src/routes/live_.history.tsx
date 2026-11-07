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
        <p className="text-sm"><Link to="/live" search={{ v: "quiet" }} className="underline underline-offset-4">Back</Link></p>
        <h1 className="text-4xl">Version history</h1>
        <p>Design is an iterative process. I’m using this page to preserve the different iterations of my sign-up page, so you can see the evolution.</p>
      </header>
      <section className="space-y-2 border-t border-border pt-6">
        <h2 className="text-2xl"><Link to="/live/v1" search={{ v: "quiet" }} className="underline underline-offset-4">Version 1</Link></h2>
        <p>This was the first version I put together quickly to get something out there. It didn’t get that many sign-ups, and I figured it was pretty lame—especially for a page talking about how to be a better designer. So I moved on to a more dynamic visual direction.</p>
      </section>
      <section className="space-y-2 border-t border-border pt-6">
        <h2 className="text-2xl"><Link to="/live/v2" search={{ v: "quiet" }} className="underline underline-offset-4">Version 2</Link></h2>
        <p>“Do you like good design?” A layered, story-led page about the thinking behind great design.</p>
      </section>
      <section className="space-y-2 border-t border-border pt-6">
        <h2 className="text-2xl"><Link to="/live" search={{ v: "quiet" }} className="underline underline-offset-4">Version 3</Link></h2>
        <p>This is the current version you see right now: two facts you’ve never heard together, and marketing for starseeds.</p>
      </section>
    </article>
  </main>;
}
