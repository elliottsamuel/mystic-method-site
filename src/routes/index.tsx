import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { homeTimeline } from "@/lib/home-timeline";
import wordmark from "@/assets/mystic-wordmark-chalk.png";
import clouds from "@/assets/mystic-clouds.png";
import poster from "@/assets/mystic-prismatic-poster.jpg";
import smoke from "@/assets/mystic-calm-smoke.webm.asset.json";
import storm from "@/assets/mystic-storm-loop.webm.asset.json";
import stormPoster from "@/assets/mystic-storm-poster.jpg";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "The Mystic Method — Creativity Is a Process" },
    { name: "description", content: "A journey through smoke, clouds, stained glass, and inspiration. Discover the creative process with the Mystic Method." },
    { property: "og:title", content: "The Mystic Method — Creativity Is a Process" },
    { property: "og:description", content: "Enter a colorful journey into creativity and inspiration." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: MagicalHome,
});

const words = ["Creativity", "is", "a", "process"];
const directions: [number, number][] = [[-135, -105], [90, -140], [150, -25], [-150, 25], [-90, 140], [135, 110]];

function MagicalHome() {
  const journey = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const films = useRef<(HTMLVideoElement | null)[]>([]);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      films.current.forEach((clip, index) => {
        if (!clip) return;
        clip.playbackRate = index === 2 ? .85 : .55;
        if (preference.matches) clip.pause();
        else void clip.play().catch(() => {});
      });
    };
    let frame = 0;
    const update = () => {
      const element = scene.current;
      const wrapper = journey.current;
      if (!element || !wrapper) { frame = 0; return; }
      const position = Math.max(0, -wrapper.getBoundingClientRect().top / element.clientHeight);
      const state = homeTimeline(position);
      const style = element.style;
      style.setProperty("--opening", String(state.opening));
      style.setProperty("--clouds", String(state.clouds));
      style.setProperty("--cloud-shift", `${-Math.min(position, 2) * 44}vh`);
      style.setProperty("--glass", String(state.glass * (1 - state.exit)));
      style.setProperty("--storm", String(state.storm));
      style.setProperty("--quote", String(state.quote));
      style.setProperty("--quote-y", `${(1 - state.quote) * 45}px`);
      style.setProperty("--quote-blur", `${(1 - state.quote) * 12}px`);
      style.setProperty("--invitation", String(state.invitation));
      style.setProperty("--air", String(Math.min(1, position / .8)));
      words.forEach((_, index) => {
        const word = state.words[index];
        if (!word) return;
        style.setProperty(`--word-${index}-opacity`, String(word.opacity));
        style.setProperty(`--word-${index}-x`, `${preference.matches ? 0 : word.x}vw`);
        style.setProperty(`--word-${index}-blur`, `${preference.matches ? 0 : word.blur}px`);
      });
      directions.forEach(([x, y], index) => {
        const entrance = (1 - state.glass) * (112 + index * 9);
        style.setProperty(`--pane-${index}-x`, `${preference.matches ? 0 : entrance - state.drift + state.exit * x}vw`);
        style.setProperty(`--pane-${index}-y`, `${preference.matches ? 0 : state.exit * y}vh`);
        style.setProperty(`--pane-${index}-r`, `${preference.matches ? 0 : state.exit * (index % 2 ? 65 : -65)}deg`);
      });
      element.querySelectorAll<HTMLElement>(".mystic-process-word").forEach((word, index) => {
        word.setAttribute("aria-hidden", String((state.words[index]?.opacity ?? 0) < .5));
      });
      frame = 0;
    };
    const onScroll = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    syncMotion(); update();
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

  return <>
    <main className="mystic-home" ref={journey}>
      <div className="mystic-home-scene" ref={scene}>
        <img className="mystic-home-poster" src={poster} alt="" aria-hidden="true" />
        <video ref={el => { films.current[0] = el; }} className="mystic-home-film" poster={poster} muted loop playsInline preload="auto" aria-hidden="true"><source src={smoke.url} type="video/webm" /></video>
        <div className="mystic-home-softness" aria-hidden="true" />
        <div className="mystic-home-cloud-world" aria-hidden="true" />
        <section className="mystic-home-opening" aria-label="The Mystic Method">
          <h1 className="mystic-home-logo"><span className="sr-only">The Mystic Method</span><img src={wordmark} alt="" width={1536} height={1024} /></h1>
          <div className="mystic-logo-smoke" aria-hidden="true"><video ref={el => { films.current[1] = el; }} muted loop playsInline preload="auto"><source src={smoke.url} type="video/webm" /></video></div>
          <Button variant="quiet" className="mystic-home-scroll" aria-label="Scroll to Creativity" onClick={() => window.scrollTo({ top: scene.current?.clientHeight ?? window.innerHeight, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })}><span>scroll</span><ArrowDown size={36} strokeWidth={1.3} /></Button>
        </section>
        <div className="mystic-home-clouds" aria-hidden="true">
          <img src={clouds} alt="" className="mystic-home-cloud-far" />
          <img src={clouds} alt="" className="mystic-home-cloud-near" />
          <img src={clouds} alt="" className="mystic-home-cloud-top" />
        </div>
        <div className="mystic-storm-scene" aria-hidden="true">
          <video ref={el => { films.current[2] = el; }} poster={stormPoster} muted loop playsInline preload="auto"><source src={storm.url} type="video/webm" /></video>
          <div className="mystic-storm-shade" />
        </div>
        <div className="mystic-process" aria-label="Creativity is a process">
          {words.map((word, index) => <h2 key={word} className={`mystic-process-word mystic-process-word-${index}`} aria-hidden={index !== 0}>{word}</h2>)}
          <div className="mystic-process-invitation"><span>Scroll into the process</span><ArrowRight size={28} strokeWidth={1.2} /></div>
        </div>
        <div className="mystic-process-glass" aria-hidden="true">{directions.map((_, index) => <div key={index} className={`mystic-process-pane mystic-process-pane-${index}`} />)}</div>
        <section className="mystic-storm-quote" aria-label="Inspiration">
          <blockquote><p><span>What is now proved</span><br /><em>was once only</em><br /><span>imagined.</span></p><cite>William Blake</cite></blockquote>
          <ArrowDown className="mystic-storm-next" size={30} strokeWidth={1} aria-hidden="true" />
        </section>
      </div>
    </main>
    <section className="mystic-five-wrap" aria-label="More from the Mystic Method">
      <Link to="/5" className="mystic-five-card" aria-label="Open page 5"><span className="mystic-five-numeral" aria-hidden="true">5</span><span className="mystic-five-cta">Enter <ArrowUpRight size={15} /></span></Link>
      <a href="https://whatiskumara.com" className="mystic-five-card mystic-k-card" aria-label="Explore Kumara"><span className="mystic-five-numeral mystic-k-letter" aria-hidden="true">K</span><span className="mystic-five-cta">Kumara <ArrowUpRight size={15} /></span></a>
    </section>
    <footer className="mystic-prompts-footer"><Link to="/prompts">Prompts</Link></footer>
  </>;
}
