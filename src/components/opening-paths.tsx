import { useEffect, useRef, useState } from "react";
import { ArrowDown, Plane, Route } from "lucide-react";
import { Button } from "@/components/ui/button";
import waterPortrait from "@/assets/burning-extinguished-compatible-portrait.mp4.asset.json";
import waterLandscape from "@/assets/burning-extinguished-compatible-landscape.mp4.asset.json";
import waterPortraitWebm from "@/assets/burning-extinguished-portrait.webm.asset.json";
import waterLandscapeWebm from "@/assets/burning-extinguished-landscape.webm.asset.json";

export function OpeningPaths({ onLand }: { onLand: () => void }) {
  const [path, setPath] = useState<"choose" | "scenic" | "direct" | "landed">("choose");
  const [waterReady, setWaterReady] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const water = useRef<HTMLVideoElement>(null);
  const chosen = useRef(false);
  useEffect(() => {
    const resize = () => {
      const video = water.current;
      if (!video) return;
      const portrait = innerWidth <= (root.current?.parentElement?.clientHeight || innerHeight);
      const webm = video.canPlayType("video/webm") !== "";
      const url = (portrait ? (webm ? waterPortraitWebm : waterPortrait) : (webm ? waterLandscapeWebm : waterLandscape)).url;
      if (video.getAttribute("src") !== url) { video.src = url; video.load(); }
    };
    resize();
    addEventListener("resize", resize);
    return () => removeEventListener("resize", resize);
  }, []);
  const select = (next: "scenic" | "direct") => {
    if (chosen.current) return;
    chosen.current = true;
    setPath(next);
    if (next === "direct" && water.current) {
      water.current.currentTime = 0;
      void water.current.play().catch(() => setPath("landed"));
    }
  };
  useEffect(() => {
    if (path !== "direct") return;
    // Preserve a usable arrival even on browsers that cannot decode the clip.
    const fallback = setTimeout(() => setPath("landed"), 8000);
    return () => clearTimeout(fallback);
  }, [path]);
  return <div ref={root} className="opening-paths" data-path={path}>
    <div className="opening-water ember-opening-media" data-visible={waterReady && (path === "direct" || path === "landed")} aria-hidden="true">
      <video ref={water} muted playsInline preload="auto" onPlaying={() => setWaterReady(true)} onEnded={() => setPath("landed")} onError={() => { if (path === "direct") setPath("landed"); }} />
    </div>
    <div className="opening-path-copy">
      <div className="opening-path-choice" inert={path !== "choose"}>
        <h2>Which path do you want to take?</h2>
        <div className="opening-path-buttons">
          <Button variant="quiet" onClick={() => select("scenic")}><Route size={16} />The scenic route</Button>
          <Button variant="quiet" onClick={() => select("direct")}><Plane size={16} />The direct flight</Button>
        </div>
      </div>
      {path === "scenic" && <div className="opening-skywriting" role="status" aria-label="Just scroll">
        <svg viewBox="0 0 360 100" aria-hidden="true" className="opening-flame-script">
          <defs><filter id="skywriting-fire" x="-30%" y="-80%" width="160%" height="260%"><feTurbulence type="fractalNoise" baseFrequency=".025 .09" numOctaves="2" seed="8"><animate attributeName="seed" values="8;9;10;11;8" dur=".8s" repeatCount="indefinite" /></feTurbulence><feDisplacementMap in="SourceGraphic" scale="2.5" /><feGaussianBlur stdDeviation=".3" /></filter></defs>
          <g fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" filter="url(#skywriting-fire)">
            <path pathLength="1" d="M57 24 Q45 39 41 66 Q35 92 23 82 Q15 72 28 69 M60 51 Q51 68 56 71 Q62 77 72 55 Q65 76 72 72 L83 63 Q80 78 92 68 Q105 58 99 54 Q96 50 89 57 Q84 62 101 65 Q108 71 96 78 M118 36 L105 73 Q102 82 119 69 M102 53 L128 50" />
            <path pathLength="1" d="M164 53 Q149 47 143 59 Q141 65 154 65 Q171 68 155 78 Q143 83 138 75 M191 55 Q179 49 172 62 Q163 80 180 75 L198 66 M198 76 Q203 55 209 57 Q216 62 209 69 Q216 60 227 57 M239 55 Q223 55 223 71 Q224 84 238 70 Q251 54 239 55 Q234 57 238 67 Q245 74 254 63 M260 65 Q289 22 276 21 Q264 21 254 59 Q244 90 267 67 M279 64 Q309 22 295 21 Q283 25 275 60 Q265 89 290 68 M139 88 Q214 83 298 85" />
          </g>
        </svg>
        <ArrowDown size={25} strokeWidth={1.5} />
      </div>}
      {path === "direct" && <span className="sr-only" role="status">The fire is being extinguished.</span>}
      {path === "landed" && <Button variant="quiet" className="opening-landed" onClick={onLand}><Plane size={17} />The plane has landed<ArrowDown size={17} /></Button>}
    </div>
  </div>;
}