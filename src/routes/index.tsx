import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import glassLogo from "@/assets/mystic-wordmark-glass.png";
import fire from "@/assets/mystic-fire-loop.webm.asset.json";
import firePoster from "@/assets/mystic-fire-poster.jpg";
import smoke from "@/assets/mystic-calm-smoke.webm.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "The Mystic Method — Glass and Fire" },
    { name: "description", content: "A glass Mystic Method logo floats in firelight before William Blake's words on imagination." },
    { property: "og:title", content: "The Mystic Method — Glass and Fire" },
    { property: "og:description", content: "What is now proved was once only imagined." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: FireHome,
});

const clamp = (v: number) => Math.max(0, Math.min(1, v));

function FireHome() {
  const wrap = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    scene.current?.querySelectorAll("video").forEach((v) => { v.playbackRate = .8; if (reduce.matches) v.pause(); else void v.play().catch(() => {}); });
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = scene.current, w = wrap.current;
      if (!el || !w) return;
      const p = clamp(-w.getBoundingClientRect().top / (w.offsetHeight - el.clientHeight));
      const s = el.style;
      s.setProperty("--fire-scale", String(1 + clamp(p / .7) * 1.6));
      s.setProperty("--fire-dark", String(clamp((p - .1) / .55)));
      s.setProperty("--logo", String(1 - clamp(p / .35)));
      s.setProperty("--quote", String(clamp((p - .5) / .35)));
    };
    const on = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", on, { passive: true }); addEventListener("resize", on);
    return () => { removeEventListener("scroll", on); removeEventListener("resize", on); cancelAnimationFrame(frame); };
  }, []);

  return <>
    <main className="ember-home" ref={wrap}>
      <div className="ember-scene" ref={scene}>
        <div className="ember-fire" aria-hidden="true"><video muted loop playsInline autoPlay preload="auto" poster={firePoster}><source src={fire.url} type="video/webm" /></video></div>
        <div className="ember-black" aria-hidden="true" />
        <div className="ember-smoke" aria-hidden="true"><video muted loop playsInline autoPlay preload="auto"><source src={smoke.url} type="video/webm" /></video></div>
        <section className="ember-opening" aria-label="The Mystic Method">
          <h1><span className="sr-only">The Mystic Method</span><img src={glassLogo} alt="" width={1280} height={853} /></h1>
          <Button variant="quiet" className="ember-scroll" aria-label="Scroll to the quote" onClick={() => window.scrollTo({ top: window.innerHeight * 2.2, behavior: "smooth" })}><span>scroll</span><ArrowDown size={36} strokeWidth={1.3} /></Button>
        </section>
        <section className="ember-quote" aria-label="Inspiration">
          <blockquote><p><span>What is now proved</span><em>was once only</em><span>imagined.</span></p><cite>William Blake</cite></blockquote>
        </section>
      </div>
    </main>
    <section className="mystic-five-wrap" aria-label="More from the Mystic Method">
      <Link to="/5" className="mystic-five-card" aria-label="Open page 5"><span className="mystic-five-numeral" aria-hidden="true">5</span><span className="mystic-five-cta">Enter <ArrowUpRight size={15} /></span></Link>
      <a href="https://whatiskumara.com" className="mystic-five-card mystic-k-card" aria-label="Explore Kumara"><span className="mystic-five-numeral mystic-k-letter" aria-hidden="true">K</span><span className="mystic-five-cta">Kumara <ArrowUpRight size={15} /></span></a>
    </section>
    <footer className="mystic-prompts-footer"><Link to="/prompts">Version history</Link></footer>
  </>;
}
