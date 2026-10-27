import { useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { readLoopEmail, saveLoopEmail } from "@/lib/membership";
import { NEXT_FREE_CALL, practiceEmailSchema } from "@/lib/practice";
import { optOutIfOwner, track } from "@/lib/track";
import fireVideo from "@/assets/videos/daytime-fire.mp4.asset.json";
import firePoster from "@/assets/videos/daytime-fire-poster.jpg.asset.json";
import inviteRocket from "@/assets/invite-rocket.jpg";
import inviteCrystal from "@/assets/invite-crystal.jpg";
import inviteBook from "@/assets/invite-book.jpg";

const screens = [
  { art: inviteRocket, alt: "A robed mystic riding a fountain-pen rocket through a starry night sky", text: "Five programs. One community. A year of becoming." },
  { art: inviteCrystal, alt: "Magician hands holding a crystal ball that contains a tiny disco universe", text: "Weekly live calls, written guides, and a private circle walking beside you." },
  { art: inviteBook, alt: "A glowing mailbox on a mountain peak with an illuminated book flying out of it", text: "Complete all five, and a hand-signed book arrives in your mailbox." },
];

/** Practice-flow membership teaser. The invitation stays in-flow; full details are an explicit choice. */
export function MembershipCard({ from, detailsLink = false }: { from: string; detailsLink?: boolean }) {
  const [open, setOpen] = useState(false);
  const [gate, setGate] = useState(false);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "saving">("idle");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const goToMembership = () => {
    track("membership_details_tap", { from });
    if (readLoopEmail()) { setOpen(false); void navigate({ to: "/membership" }); }
    else setGate(true);
  };
  const saveAndGo = async (event: FormEvent) => {
    event.preventDefault();
    const parsed = practiceEmailSchema.safeParse(email);
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Please check your email."); return; }
    setStatus("saving"); setError("");
    const { error: dbError } = await supabase.from("waitlist_signups").insert({ email: parsed.data.toLowerCase(), interest: "membership" });
    setStatus("idle");
    if (dbError && dbError.code !== "23505") { setError("We couldn’t save that. Please try again."); return; }
    optOutIfOwner(parsed.data);
    saveLoopEmail(parsed.data);
    track("membership_loop_saved", { from });
    setOpen(false);
    void navigate({ to: "/membership" });
  };
  const skipGate = () => {
    track("membership_loop_skipped", { from });
    setOpen(false);
    void navigate({ to: "/membership" });
  };

  return <>
    <aside className="membership-card" aria-labelledby={`membership-card-${from}`}>
      <video className="membership-card-media" autoPlay muted loop playsInline preload="metadata" poster={firePoster.url} aria-hidden="true">
        <source src={fireVideo.url} type="video/mp4" />
      </video>
      <div className="membership-card-body">
        <h2 id={`membership-card-${from}`}>Learn about Mystic Method Membership</h2>
        <Button variant="secondary" className="membership-card-button" onClick={() => { setOpen(true); track("membership_card_tap", { from }); }}>Learn more<ArrowRight size={16} /></Button>
      </div>
    </aside>
    <Dialog open={open} onOpenChange={o => { setOpen(o); if (!o) { setGate(false); setError(""); } }}>
      <DialogContent className="membership-invite" onOpenAutoFocus={e => e.preventDefault()}>
        <DialogTitle className="sr-only">Mystic Method Membership</DialogTitle>
        <DialogDescription className="sr-only">An invitation to Mystic Method Membership.</DialogDescription>
        {!gate ? <>
          <div className="membership-invite-scroll">
            {screens.map(screen => <section className="membership-invite-screen" key={screen.text}>
              <img src={screen.art} alt={screen.alt} loading="lazy" width={1024} height={1024} />
              <p>{screen.text}</p>
            </section>)}
          </div>
          {detailsLink && <div className="membership-invite-footer">
            <Button className="membership-invite-more" onClick={goToMembership}>Learn more<ArrowRight size={16} /></Button>
          </div>}
        </> : <form className="membership-invite-gate" onSubmit={saveAndGo}>
          <p>Enter your email below to stay in the loop about {NEXT_FREE_CALL}.</p>
          <label className="sr-only" htmlFor={`membership-gate-email-${from}`}>Email address</label>
          <input id={`membership-gate-email-${from}`} type="email" autoComplete="email" placeholder="Your email address" maxLength={255} required value={email} onChange={e => setEmail(e.target.value)} />
          {error && <p className="membership-invite-error" role="alert">{error}</p>}
          <Button type="submit" className="membership-invite-more" disabled={status === "saving"}>{status === "saving" ? "Saving…" : "Keep me in the loop"}<ArrowRight size={16} /></Button>
          <button type="button" className="membership-invite-skip" onClick={skipGate}>Skip</button>
        </form>}
      </DialogContent>
    </Dialog>
  </>;
}
