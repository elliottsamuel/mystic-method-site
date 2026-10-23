import { track } from "@/lib/track";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, Plane, Route } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FlameSkywriting } from "@/components/flame-skywriting";
import waterPortrait from "@/assets/fullfire-final-water-portrait-compatible.mp4.asset.json";
import waterLandscape from "@/assets/fullfire-water-landscape-compatible.mp4.asset.json";
import waterPortraitWebm from "@/assets/fullfire-final-water-portrait.webm.asset.json";
import waterLandscapeWebm from "@/assets/fullfire-water-landscape.webm.asset.json";

export function OpeningPaths({ onLand }: { onLand: () => void }) {
  const [path, setPath] = useState<"choose" | "scenic" | "direct" | "landed">("choose");
  const [waterReady, setWaterReady] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const water = useRef<HTMLVideoElement>(null);
  const chosen = useRef(false);
  const [away, setAway] = useState(false);
  const [resets, setResets] = useState(0);
  useEffect(() => {
    // Leaving the top hides the water (flames return); once the scene is
    // offscreen the choice resets, so it is already restored on the way back.
    let left = false;
    let resetTimer = 0;
    const reset = () => {
      chosen.current = false; setWaterReady(false); setPath("choose"); setResets(count => count + 1);
      const video = water.current; if (video) { video.pause(); video.currentTime = 0; }
    };
    const onScroll = () => {
      const y = scrollY;
      if (y > 40 && !left) {
        left = true; setAway(true);
        resetTimer = window.setTimeout(() => { if (left) reset(); }, 700);
      } else if (y <= 2 && left) {
        left = false; setAway(false);
        window.clearTimeout(resetTimer);
        reset();
      }
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => { removeEventListener("scroll", onScroll); window.clearTimeout(resetTimer); };
  }, []);
  useEffect(() => {
    let source = "", localUrl = "";
    let download: AbortController | undefined;
    const resize = () => {
      const video = water.current;
      if (!video) return;
      const portrait = innerWidth <= (root.current?.parentElement?.clientHeight || innerHeight);
      const webm = video.canPlayType("video/webm") !== "";
      const url = (portrait ? (webm ? waterPortraitWebm : waterPortrait) : (webm ? waterLandscapeWebm : waterLandscape)).url;
      if (source === url) return;
      source = url;
      download?.abort();
      if (localUrl) { URL.revokeObjectURL(localUrl); localUrl = ""; }
      video.preload = "auto";
      video.src = url;
      video.load();
      // Fetch the entire selected clip before the tap, not just the browser's
      // optional initial preload range. A local blob needs no network at play.
      const controller = new AbortController();
      download = controller;
      void fetch(url, { signal: controller.signal, cache: "force-cache" })
        .then(response => { if (!response.ok) throw new Error("Water preload failed"); return response.blob(); })
        .then(blob => {
          if (controller.signal.aborted || chosen.current) return;
          localUrl = URL.createObjectURL(blob);
          video.src = localUrl;
          video.load();
        }).catch(() => { /* Native video preload remains available. */ });
    };
    resize();
    addEventListener("resize", resize);
    return () => { removeEventListener("resize", resize); download?.abort(); if (localUrl) URL.revokeObjectURL(localUrl); };
  }, []);
  const select = (next: "scenic" | "direct") => {
    if (chosen.current) return;
    chosen.current = true;
    setPath(next);
    track("path_selected", { path: next });
    if (next === "direct" && water.current) {
      // The hidden clip is already parked at its opening frame; avoid a
      // redundant seek on tap, which can delay playback on mobile browsers.
      water.current.playbackRate = 1.25;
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
    <div className="opening-water ember-opening-media" data-visible={!away && waterReady && (path === "direct" || path === "landed")} aria-hidden="true">
      <video ref={water} muted playsInline preload="auto" onPlaying={() => setWaterReady(true)} onTimeUpdate={event => {
        const video = event.currentTarget;
        if (path === "direct" && video.currentTime >= 3.2) setPath("landed");
      }} onEnded={() => { if (chosen.current) setPath("landed"); }} onError={() => { if (path === "direct") setPath("landed"); }} />
    </div>
    <div className="opening-path-copy">
      <div key={resets} className="opening-path-choice" data-returning={resets > 0 || undefined} inert={path !== "choose"}>
        <h2>Which path do you<br />want to take?</h2>
        <div className="opening-path-buttons">
          <Button variant="quiet" onClick={() => select("scenic")}><Route size={16} />The scenic route</Button>
          <Button variant="quiet" onClick={() => select("direct")}><Plane size={16} />The direct flight</Button>
        </div>
      </div>
      {path === "scenic" && <div className="opening-skywriting">
        <FlameSkywriting />
        <ArrowDown size={25} strokeWidth={1.5} aria-hidden="true" />
      </div>}
      <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">{path === "scenic" ? "The scenic route it is. A little ribbon of flame writes ‘just scroll’ in the air. The mountain trail awaits whenever you’re ready to scroll." : path === "direct" ? "Direct flight, coming right up. Water cascades over the burning letters; the flames surrender to a soft cloud of steam." : path === "landed" ? "A gentle landing. The flames are settling into steam. Choose ‘The plane has landed’ to head straight to your invitation to dream bigger." : ""}</span>
      {path === "landed" && <Button variant="quiet" className="opening-landed" onClick={() => { track("plane_landed_tap"); onLand(); }}><Plane size={17} />The plane has landed<ArrowDown size={17} /></Button>}
    </div>
  </div>;
}