import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { AudioLines, ArrowUpRight } from "lucide-react";
import track from "@/assets/taste-of-kumara.mp3.asset.json";
import lake from "@/assets/mystic-lake-loop.webm.asset.json";
import water from "@/assets/relax-overhead-pond-loop.mp4.asset.json";
import waterPoster from "@/assets/relax-overhead-pond-poster.jpg.asset.json";
import waterWebm from "@/assets/relax-overhead-pond-loop.webm.asset.json";
import wideWater from "@/assets/relax-overhead-pond-wide-loop.mp4.asset.json";
import wideWebm from "@/assets/relax-overhead-pond-wide-loop.webm.asset.json";
import widePoster from "@/assets/relax-overhead-pond-wide-poster.jpg.asset.json";
import { PrepMeditationMessage } from "@/components/prep-meditation-message";
import callprepCss from "@/callprep.css?url";

export const Route = createFileRoute("/relax")({
  head: () => ({ links: [{ rel: "stylesheet", href: callprepCss }], meta: [
    { title: "Guided Meditation—Embody Your Desired Feelings | The Mystic Method" },
    { name: "description", content: "What you want to feel is available right now. Use this five-minute guided meditation daily to embody it, and explore Take a Dip in The Lake." },
    { property: "og:title", content: "Guided Meditation—The Mystic Method" },
    { property: "og:description", content: "What you want to feel is available right now. Use this meditation daily to embody it." },
    { property: "og:image", content: widePoster.url },
    { name: "twitter:image", content: widePoster.url },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: RelaxPage,
});

const clamp = (v: number) => Math.max(0, Math.min(1, v));

function RelaxPage() {
  const page = useRef<HTMLElement>(null);
  useEffect(() => {
    page.current?.querySelectorAll("video").forEach((v) => { void v.play().catch(() => {}); });
    let frame = 0;
    const update = () => {
      frame = 0;
      const s = page.current?.style, y = scrollY;
      if (!s) return;
      const height = page.current?.querySelector(".relax-player-wrap")?.clientHeight || innerHeight;
      const p = y / height;
      s.setProperty("--relax-bg", String(1 - clamp((p - .18) / .65)));
      s.setProperty("--relax-pink", String(clamp((p - .18) / .65)));
      s.setProperty("--relax-head", String(clamp((p - .12) / .42)));
      s.setProperty("--relax-solid", String(1 - clamp((p - .12) / .85)));
      s.setProperty("--relax-lake", String(.35 + .65 * clamp((p - .12) / .85)));
      s.setProperty("--player-fade", String(1 - clamp((p - .08) / .57)));
      s.setProperty("--player-drift", `${-Math.min(y, height) * .25}px`);
    };
    const on = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    return () => { removeEventListener("scroll", on); removeEventListener("resize", on); cancelAnimationFrame(frame); };
  }, []);
  return (
    <main className="relax-page" ref={page}>
      <PrepMeditationMessage />
      <Link className="relax-prep-toast" to="/callprep">Tap here for information about preparing for a Mystic Method call.</Link>
      <div className="relax-bg" aria-hidden="true">
        <video className="relax-pond-portrait" muted loop playsInline autoPlay preload="auto" poster={waterPoster.url}><source src={waterWebm.url} type="video/webm" /><source src={water.url} type="video/mp4" /></video>
        <video className="relax-pond-landscape" muted loop playsInline autoPlay preload="auto" poster={widePoster.url}><source src={wideWebm.url} type="video/webm" /><source src={wideWater.url} type="video/mp4" /></video>
      </div>
      <section className="relax-player-wrap" aria-label="Listen to a taste of Kumara">
        <div className="relax-player-card">
          <AudioLines className="relax-player-icon" size={26} strokeWidth={1.4} aria-hidden="true" />
          <h1>A Taste of Kumara</h1>
          <p>What you want to feel is available to you right now. Use this meditation daily to embody it—and it will become yours.</p>
          <audio className="relax-audio" controls preload="metadata" src={track.url}>Your browser does not support audio playback.</audio>
          <a className="relax-kumara-link" href="https://whatiskumara.com" target="_blank" rel="noopener noreferrer">What is Kumara? <ArrowUpRight size={14} /></a>
        </div>
      </section>
      <section className="mystic-agency relax-projects" aria-label="More from the Mystic Method">
        <div className="relax-project-stage">
        <h2 className="mystic-agency-headline relax-projects-headline"><em><span>Also from</span><span>The Mystic Method</span></em></h2>
        <a href="https://www.takeadipinthelake.com" target="_blank" rel="noopener noreferrer" className="mystic-currents-card relax-lake-card" aria-label="Take a Dip in The Lake">
          <video className="mystic-currents-river" muted loop playsInline autoPlay preload="auto" aria-hidden="true"><source src={lake.url} type="video/webm" /></video>
          <span className="mystic-currents-copy relax-lake-title"><span>Take a</span><span>Dip in The Lake</span></span>
          <span className="relax-lake-sub">A guided 1-hour experience to help you relax deeply and find a new perspective.</span>
          <span className="mystic-currents-cta">takeadipinthelake.com <ArrowUpRight size={15} /></span>
        </a>
        <footer className="mystic-prompts-footer relax-stage-footer"><Link to="/">mysticmethod.com</Link></footer>
        </div>
      </section>
    </main>
  );
}
