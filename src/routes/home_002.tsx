import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { ArrowDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import wordmark from "@/assets/mystic-wordmark-chalk.png";
import clouds from "@/assets/mystic-clouds.png";
import poster from "@/assets/mystic-prismatic-poster.jpg";
import smoke from "@/assets/mystic-prismatic-smoke.mp4.asset.json";
import archiveCss from "@/archive002.css?url";
import smokeWebm from "@/assets/mystic-prismatic-smoke.webm.asset.json";

export const Route = createFileRoute("/home_002")({
  head: () => ({ links: [{ rel: "stylesheet", href: archiveCss }], meta: [
    { title: "Mystic Method — Home 002 Archive" },
    { name: "description", content: "Enter a world of creative possibility. Explore the question: what is creativity?" },
    { property: "og:title", content: "Mystic Method — Home 002 Archive" },
    { property: "og:description", content: "A magical journey into creativity, through color, smoke, and clouds." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: MagicalHome,
});

function MagicalHome() {
  const scene = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const smokeOverlay = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      for (const clip of [video.current, smokeOverlay.current]) {
        if (preference.matches) clip?.pause();
        else void clip?.play().catch(() => {});
      }
    };
    let frame = 0;
    const update = () => {
      const progress = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 1.15)));
      const opening = Math.min(1, progress * 2.8);
      const reveal = Math.min(1, Math.max(0, (progress - 0.35) / 0.45));
      const style = scene.current?.style;
      style?.setProperty("--opening-opacity", String(1 - opening));
      style?.setProperty("--opening-y", `${-opening * 90}px`);
      style?.setProperty("--cloud-y", `${-progress * 205}vh`);
      style?.setProperty("--cloud-far-y", `${-progress * 162}vh`);
      style?.setProperty("--cloud-near-y", `${-progress * 244}vh`);
      style?.setProperty("--cloud-bottom-y", `${(1 - reveal) * 25 - progress * 8}vh`);
      style?.setProperty("--cloud-top-y", `${progress * 12}vh`);
      style?.setProperty("--cloud-scale", String(1 + progress * 0.35));
      style?.setProperty("--question-opacity", String(reveal));
      style?.setProperty("--question-y", `${(1 - reveal) * 55}px`);
      style?.setProperty("--cloud-world", String(Math.min(0.8, progress)));
      frame = 0;
    };
    const onScroll = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    syncMotion();
    update();
    preference.addEventListener("change", syncMotion);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      preference.removeEventListener("change", syncMotion);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
    <main className="archive002-home">
      <div className="archive002-home-scene" ref={scene}>
        <img className="archive002-home-poster" src={poster} alt="" width={1920} height={1080} aria-hidden="true" />
        <video ref={video} className="archive002-home-film" poster={poster} muted loop playsInline preload="auto" aria-hidden="true"><source src={smokeWebm.url} type="video/webm" /><source src={smoke.url} type="video/mp4" /></video>
        <div className="archive002-home-softness" aria-hidden="true" />
        <div className="archive002-home-cloud-world" aria-hidden="true" />
        <section className="archive002-home-opening" aria-label="Mystic Method">
          <h1 className="archive002-home-logo"><span className="sr-only">The Mystic Method</span><img src={wordmark} alt="" width={1536} height={1024} /></h1>
          <Button variant="quiet" className="archive002-home-scroll" aria-label="Scroll to What is creativity?" onClick={() => window.scrollTo({ top: window.innerHeight * 1.15, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })}>
            <span>scroll</span><ArrowDown size={40} strokeWidth={1.3} aria-hidden="true" />
          </Button>
        </section>
        <video ref={smokeOverlay} className="archive002-home-rising-smoke" muted loop playsInline preload="auto" aria-hidden="true"><source src={smokeWebm.url} type="video/webm" /><source src={smoke.url} type="video/mp4" /></video>
        <section className="archive002-home-question" aria-labelledby="creativity-question">
          <h2 id="creativity-question">What is<br /><em>creativity?</em></h2>
        </section>
        <div className="archive002-home-clouds" aria-hidden="true">
          <img src={clouds} alt="" width={1536} height={1024} className="archive002-home-cloud-far" />
          <img src={clouds} alt="" width={1536} height={1024} className="archive002-home-cloud-sweep" />
          <img src={clouds} alt="" width={1536} height={1024} className="archive002-home-cloud-near" />
          <img src={clouds} alt="" width={1536} height={1024} className="archive002-home-cloud-bottom" />
          <img src={clouds} alt="" width={1536} height={1024} className="archive002-home-cloud-top" />
        </div>
      </div>
    </main>
    <section className="archive002-five-wrap" aria-label="More from the Mystic Method">
      <Link to="/5" className="archive002-five-card" aria-label="Open page 5">
        <span className="archive002-five-numeral" aria-hidden="true">5</span>
        <span className="archive002-five-cta">Enter →</span>
      </Link>
    </section>
    <footer className="archive002-prompts-footer"><Link to="/prompts">Version history</Link></footer>
    </>
  );
}