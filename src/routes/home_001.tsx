import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import wordmark from "@/assets/mystic-wordmark.png";
import clouds from "@/assets/mystic-clouds.png";
import poster from "@/assets/mystic-smoke-poster.jpg";
import smoke from "@/assets/mystic-smoke.mp4.asset.json";
import { PromptRecord } from "@/components/prompt-record";
import archiveCss from "@/archive001.css?url";
import smokeWebm from "@/assets/mystic-smoke.webm.asset.json";

export const Route = createFileRoute("/home_001")({
  head: () => ({ links: [{ rel: "stylesheet", href: archiveCss }], meta: [
    { title: "Mystic Method — Home 001 Archive" },
    { name: "description", content: "Enter a world of creative possibility. Explore the question: what is creativity?" },
    { property: "og:title", content: "Mystic Method — Home 001 Archive" },
    { property: "og:description", content: "A magical journey into creativity, through color, smoke, and clouds." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: MagicalHome,
});

function MagicalHome() {
  const scene = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      if (preference.matches) video.current?.pause();
      else void video.current?.play().catch(() => setPlaying(false));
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

  const toggleMotion = () => {
    if (playing) video.current?.pause();
    else void video.current?.play().catch(() => setPlaying(false));
  };

  return (
    <>
    <main className="archive001-home">
      <div className="archive001-home-scene" ref={scene}>
        <img className="archive001-home-poster" src={poster} alt="" width={1920} height={1080} aria-hidden="true" />
        <video ref={video} className="archive001-home-film" poster={poster} muted loop playsInline preload="auto" aria-hidden="true" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}><source src={smokeWebm.url} type="video/webm" /><source src={smoke.url} type="video/mp4" /></video>
        <div className="archive001-home-softness" aria-hidden="true" />
        <div className="archive001-home-cloud-world" aria-hidden="true" />
        <section className="archive001-home-opening" aria-label="Mystic Method">
          <h1 className="archive001-home-logo"><span className="sr-only">Mystic Method</span><img src={wordmark} alt="" width={1536} height={1024} /></h1>
          <Button variant="quiet" className="archive001-home-scroll" aria-label="Scroll to What is creativity?" onClick={() => window.scrollTo({ top: window.innerHeight * 1.15, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })}>
            <span>Scroll into the unknown</span><ArrowDown size={28} strokeWidth={1.3} aria-hidden="true" />
          </Button>
        </section>
        <section className="archive001-home-question" aria-labelledby="creativity-question">
          <h2 id="creativity-question">What is<br /><em>creativity?</em></h2>
        </section>
        <div className="archive001-home-clouds" aria-hidden="true">
          <img src={clouds} alt="" width={1536} height={1024} className="archive001-home-cloud-sweep" />
          <img src={clouds} alt="" width={1536} height={1024} className="archive001-home-cloud-bottom" />
          <img src={clouds} alt="" width={1536} height={1024} className="archive001-home-cloud-top" />
        </div>
        <Button variant="quiet" className="archive001-home-motion" onClick={toggleMotion} aria-label={playing ? "Pause background animation" : "Play background animation"} title={playing ? "Pause background animation" : "Play background animation"}>{playing ? <Pause size={16} /> : <Play size={16} />}</Button>
      </div>
    </main>
    <PromptRecord version="home_001" />
    </>
  );
}