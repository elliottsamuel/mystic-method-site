import { Link } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";
import campfire from "@/assets/campfire-closeup.mp4.asset.json";
import firePoster from "@/assets/mystic-fire-poster.jpg";
import { track } from "@/lib/track";

/** Full-width campfire card that points the practice flow toward membership. Swap the video asset when the real clip arrives. */
export function MembershipCard({ from }: { from: string }) {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const media = video.current;
    if (!media) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => { if (reduced.matches || document.hidden) media.pause(); else void media.play().catch(() => {}); };
    update();
    document.addEventListener("visibilitychange", update);
    return () => { media.pause(); document.removeEventListener("visibilitychange", update); };
  }, []);
  return <aside className="membership-card" aria-labelledby={`membership-card-${from}`}>
    <img className="membership-card-media" src={firePoster} alt="" aria-hidden="true" />
    <video ref={video} className="membership-card-media" muted loop playsInline autoPlay preload="metadata" poster={firePoster} aria-hidden="true">
      <source src={campfire.url} type="video/mp4" />
    </video>
    <div className="membership-card-body">
      <h2 id={`membership-card-${from}`}>Learn about Mystic Method Membership</h2>
      <p>Founding members get a free 25-minute private coaching call with Mystic.*</p>
      <Link to="/membership" className="membership-card-button" onClick={() => track("membership_card_tap", { from })}>Learn more<ArrowRight size={16} /></Link>
      <small>*For a limited time</small>
    </div>
  </aside>;
}
