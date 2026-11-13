import { useNextCall } from "@/hooks/use-next-call";
import { useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ArrowDownRight, ArrowRight, ArrowUpLeft, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { readLoopEmail, saveLoopEmail } from "@/lib/membership";
import { practiceEmailSchema } from "@/lib/practice";
import { optOutIfOwner, track } from "@/lib/track";
import fireVideo from "@/assets/videos/daytime-fire.mp4.asset.json";
import firePoster from "@/assets/videos/daytime-fire-poster.jpg.asset.json";
import inviteRocket from "@/assets/invite-rocket.jpg";
import inviteCrystal from "@/assets/invite-crystal.jpg";
import inviteBook from "@/assets/invite-book.jpg";

const screens = [
  { art: inviteRocket, alt: "A robed mystic riding a fountain-pen rocket through a starry night sky", lines: ["5 programs.", "5 weeks each.", "5 steps in a new direction."] },
  { art: inviteCrystal, alt: "Magician hands holding a crystal ball that contains a tiny disco universe", lines: ["Live events.", "Group coaching.", "Mind-expanding essays."] },
  { art: inviteBook, alt: "A glowing mailbox on a mountain peak with an illuminated book flying out of it", lines: ["Join now and get Mystic’s first book.", "Hand-signed in the mail."] },
];

/** The three-screen illustrated invitation, shared by the practice card and inline links. */
function MembershipInvite({ open, onOpenChange, from, detailsLink = false }: { open: boolean; onOpenChange: (open: boolean) => void; from: string; detailsLink?: boolean }) {
  const call = useNextCall();
  const [gate, setGate] = useState(false);
  const [index, setIndex] = useState(0);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "saving">("idle");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // The dialog content mounts only when opened, so warm the illustrations with the page.
  useEffect(() => {
    for (const screen of screens) { const img = new Image(); img.src = screen.art; }
  }, []);

  const goTo = (i: number) => setIndex(Math.min(screens.length - 1, Math.max(0, i)));

  const goToMembership = () => {
    track("membership_details_tap", { from });
    if (readLoopEmail()) { onOpenChange(false); void navigate({ to: "/membership" }); }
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
    onOpenChange(false);
    void navigate({ to: "/membership" });
  };
  const skipGate = () => {
    track("membership_loop_skipped", { from });
    onOpenChange(false);
    void navigate({ to: "/membership" });
  };

  return <Dialog open={open} onOpenChange={o => { onOpenChange(o); if (!o) { setGate(false); setError(""); setIndex(0); } }}>
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="membership-invite-overlay" />
      <DialogPrimitive.Content className="membership-invite" onOpenAutoFocus={e => e.preventDefault()}>
        <DialogTitle className="sr-only">Mystic Method Membership</DialogTitle>
        <DialogDescription className="sr-only">An invitation to Mystic Method Membership.</DialogDescription>
        <DialogPrimitive.Close className="membership-invite-close" aria-label="Close"><X size={24} /></DialogPrimitive.Close>
        {!gate ? <>
          <div className="membership-invite-stage">
            {screens.map((screen, i) => <section key={screen.lines[0]} aria-hidden={i !== index} className={`membership-invite-screen${i === index ? " is-active" : i < index ? " is-before" : " is-after"}`}>
              <img src={screen.art} alt={screen.alt} width={1024} height={1024} />
              <p>{screen.lines.map((line, j) => <span key={j}>{line}</span>)}</p>
            </section>)}
          </div>
          <div className="membership-invite-nav">
            <button type="button" aria-label="Previous screen" disabled={index === 0} onClick={() => goTo(index - 1)}><ArrowUpLeft size={20} /></button>
            <div className="membership-invite-dots" role="tablist" aria-label="Invitation screens">
              {screens.map((screen, i) => <button key={screen.lines[0]} type="button" role="tab" aria-selected={i === index} aria-label={`Screen ${i + 1} of ${screens.length}`} onClick={() => goTo(i)} />)}
            </div>
            <button type="button" aria-label="Next screen" disabled={index === screens.length - 1} onClick={() => goTo(index + 1)}><ArrowDownRight size={20} /></button>
          </div>
          {detailsLink && <div className="membership-invite-footer">
            <Button className="membership-invite-more" onClick={goToMembership}>Learn more<ArrowRight size={16} /></Button>
          </div>}
        </> : <form className="membership-invite-gate" onSubmit={saveAndGo}>
          <p>{call.pending ? call.shortLabel : `Enter your email below to stay in the loop about ${call.shortLabel}.`}</p>
          <label className="sr-only" htmlFor={`membership-gate-email-${from}`}>Email address</label>
          <input id={`membership-gate-email-${from}`} type="email" autoComplete="email" placeholder="Your email address" maxLength={255} required value={email} onChange={e => setEmail(e.target.value)} />
          {error && <p className="membership-invite-error" role="alert">{error}</p>}
          <Button type="submit" className="membership-invite-more" disabled={status === "saving"}>{status === "saving" ? "Saving…" : "Keep me in the loop"}<ArrowRight size={16} /></Button>
          <button type="button" className="membership-invite-skip" onClick={skipGate}>Skip</button>
        </form>}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  </Dialog>;
}

/** Inline link that opens the same invitation as the card's Learn more. */
export function MembershipInviteLink({ from, className, children }: { from: string; className?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return <>
    <button type="button" className={className} onClick={() => { setOpen(true); track("membership_card_tap", { from }); }}>{children}</button>
    <MembershipInvite open={open} onOpenChange={setOpen} from={from} detailsLink />
  </>;
}

/** Practice-flow membership teaser. The invitation stays in-flow; full details are an explicit choice. */
export function MembershipCard({ from, detailsLink = false, detailsTo }: { from: string; detailsLink?: boolean; detailsTo?: string }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  return <>
    <aside className="membership-card" aria-labelledby={`membership-card-${from}`}>
      <video className="membership-card-media" autoPlay muted loop playsInline preload="metadata" poster={firePoster.url} aria-hidden="true">
        <source src={fireVideo.url} type="video/mp4" />
      </video>
      <div className="membership-card-body">
        <h2 id={`membership-card-${from}`}>Learn about Mystic Method Membership</h2>
        <Button variant="secondary" className="membership-card-button" onClick={() => { track("membership_card_tap", { from }); if (detailsTo) void navigate({ to: detailsTo }); else setOpen(true); }}>Learn more<ArrowRight size={16} /></Button>
      </div>
    </aside>
    <MembershipInvite open={open} onOpenChange={setOpen} from={from} detailsLink={detailsLink} />
  </>;
}
