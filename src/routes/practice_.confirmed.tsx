import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type React from "react";
import { ArrowRight } from "lucide-react";
import practiceCss from "@/practice.css?url";
import sky from "@/assets/mystic-prairie-loop-landscape.jpg.asset.json";
import logo from "@/assets/mystic-wordmark.png";
import tornEdge from "@/assets/practice-torn-edge.png";
import { NEXT_FREE_CALL } from "@/lib/practice";
import { confirmationDestination } from "@/lib/practice-journey";
import { PracticeLoading } from "@/components/practice-loading";
import { ExperienceNote } from "@/components/experience-note";
import { MembershipCard, MembershipInviteLink } from "@/components/membership-card";

export const Route = createFileRoute("/practice_/confirmed")({
  head: () => ({ links: [{ rel: "stylesheet", href: practiceCss }], meta: [
    { title: "You’re In — The Mystic Method Workshop" },
    { name: "description", content: "Your spot in the free five-day Mystic Method workshop, October 26–30, is saved." },
    { property: "og:title", content: "You’re In — The Mystic Method Workshop" },
    { property: "og:description", content: "Block out an hour a day, October 26–30, and make more progress than you thought possible." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "robots", content: "noindex" },
  ] }),
  component: ConfirmedPage,
});

function ConfirmedPage() {
  const [goal, setGoal] = useState<{ verb: string; gerund: string; person: string }>({ verb: "", gerund: "", person: "" });
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const p = JSON.parse(sessionStorage.getItem("practice-confirmed") ?? "{}");
      if (typeof p.verb === "string" && typeof p.gerund === "string") setGoal({ verb: p.verb.slice(0, 180), gerund: p.gerund.slice(0, 180), person: typeof p.person === "string" ? p.person.slice(0, 80) : "" });
    } catch { /* generic copy */ }
    setReady(true);
  }, []);
  const toward = confirmationDestination(goal.gerund);
  return <div className="practice-world">
    <div className="practice-landscape" aria-hidden="true"><img src={sky.url} alt="" /></div>
    <header className="practice-top" style={{ "--torn-edge": `url(${tornEdge})` } as React.CSSProperties}><Link className="practice-brand" to="/" aria-label="The Mystic Method home"><img src={logo} alt="The Mystic Method" width={1536} height={1024} /></Link></header>
    <main className="practice-main">
      {!ready ? <PracticeLoading label="Preparing your congratulations" /> : <div className="practice-page practice-final">
        <h1>Congratulations. You’re already on your way toward {goal.person ? `the relationship you want with ${goal.person}` : toward}.</h1>
        <p className="practice-guidance">Naming where you want to go is the first step, and you’ve taken it. During the week of October 26–30, you’re going to make more progress toward {goal.person ? `your goal for your relationship with ${goal.person}` : toward} than you thought possible in a single week.</p>
        <section className="practice-event" aria-labelledby="plan-title">
          <h2 id="plan-title">Block out one hour every day.</h2>
          <ul className="practice-event-facts">
            <li>Set aside an hour each day, October 26–30, to work toward your goal.</li>
            <li>Our next call is {NEXT_FREE_CALL}.</li>
            <li>Can’t make it live? <MembershipInviteLink from="confirmed-replays" className="practice-replays-link">Become a Mystic Method member for all the replays.</MembershipInviteLink></li>
          </ul>
          <Link to="/relax" className="practice-next inline-flex items-center gap-2 px-6 py-3">Get the 5-minute guided meditation <ArrowRight size={17} /></Link>
        </section>
        <ExperienceNote />
        <MembershipCard from="confirmed" detailsLink />
      </div>}
    </main>
  </div>;
}
