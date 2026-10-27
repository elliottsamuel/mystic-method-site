import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, Check, ChevronDown, Pencil } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { supabase } from "@/integrations/supabase/client";
import { addPending, addVoted, avatars, emptyDraft, programs, readLoopEmail, readPending, readVoted, removePending, saveLoopEmail, shuffled, type NoteDraft, type ProgramId } from "@/lib/membership";
import { NEXT_FREE_CALL, practiceEmailSchema } from "@/lib/practice";
import { optOutIfOwner, sessionId, track } from "@/lib/track";
import book from "@/assets/membership-book.png";
import { Button } from "@/components/ui/button";
import logo from "@/assets/mystic-wordmark.png";
import "@/membership.css";

export const Route = createFileRoute("/membership")({
  head: () => ({ meta: [
    { title: "Mystic Method Membership — Five Programs | The Mystic Method" },
    { name: "description", content: "Five live five-week programs with Mystic: midlife, business, healing, energy and bliss. Explore the programs and express your interest." },
    { property: "og:title", content: "Mystic Method Membership" },
    { property: "og:description", content: "Five programs with Mystic. Explore the programs and express your interest." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: MembershipPage,
});

const ELITE_LINK = "https://form.jotform.com/252987984518075";
const SUBSTACK_LINK = "https://midlifemystic.substack.com/subscribe";
type Modal = { program: ProgramId; step: "main" | "confirm" | "email" };

function MembershipPage() {
  const [order, setOrder] = useState<typeof programs | null>(null);
  const [voted, setVoted] = useState<ProgramId[]>([]);
  const [pending, setPending] = useState<ProgramId[]>([]);
  const [modal, setModal] = useState<Modal | null>(null);
  const [draft, setDraft] = useState<NoteDraft>(emptyDraft);
  const [email, setEmail] = useState("");
  const [storedEmail, setStoredEmail] = useState("");
  const [editingEmail, setEditingEmail] = useState(false);
  const [status, setStatus] = useState<"idle" | "saving">("idle");
  const [error, setError] = useState("");
  const [joinOpen, setJoinOpen] = useState(false);
  const [noteActive, setNoteActive] = useState(false);

  useEffect(() => {
    setOrder(shuffled(programs));
    setVoted(readVoted());
    setPending(readPending());
    setStoredEmail(readLoopEmail());
    track("membership_view", {}, true);
  }, []);

  const program = modal ? programs.find(p => p.id === modal.program) : undefined;

  const open = (id: ProgramId, step: Modal["step"] = "main") => {
    const saved = readLoopEmail();
    setDraft(emptyDraft); setNoteActive(false); setError(""); setStoredEmail(saved); setEmail(saved); setEditingEmail(false);
    setModal({ program: id, step });
    track("membership_vote_open", { program: id, step });
  };
  const hold = () => {
    if (!modal) return;
    addPending(modal.program);
    setPending(readPending());
    track("membership_vote_held", { program: modal.program });
    setModal(null);
  };
  const saveWithEmail = async () => {
    if (!modal) return;
    const parsed = practiceEmailSchema.safeParse(email);
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Please check your email."); return; }
    setStatus("saving"); setError("");
    const { error: dbError } = await supabase.from("membership_votes").insert({
      kind: "vote", program_id: modal.program, email: parsed.data.toLowerCase(), note: draft.note.trim() || null,
      note_public: draft.isPublic, anonymous: draft.anonymous, display_name: draft.anonymous ? null : draft.name.trim() || null,
      avatar: draft.avatar, session_id: sessionId(),
    });
    setStatus("idle");
    if (dbError) { setError("We couldn’t save that. Please try again."); return; }
    optOutIfOwner(parsed.data);
    saveLoopEmail(parsed.data);
    setStoredEmail(parsed.data);
    addVoted(modal.program); removePending(modal.program);
    setVoted(readVoted()); setPending(readPending());
    track("membership_vote_saved", { program: modal.program });
    setModal(null);
  };
  const express = () => {
    if (!modal) return;
    if (!draft.anonymous && draft.note.trim() && !draft.name.trim()) { setError("Add a display name, or choose to post anonymously."); return; }
    setError("");
    if (email.trim() || (storedEmail && !editingEmail)) void saveWithEmail();
    else setModal({ ...modal, step: "confirm" });
  };

  const emailField = (id: string) => storedEmail && !editingEmail
    ? <div className="mm-email-row"><span>{storedEmail}</span><button type="button" onClick={() => { setEditingEmail(true); setEmail(storedEmail); }}><Pencil size={14} />Edit</button></div>
    : <input id={id} type="email" autoComplete="email" maxLength={255} value={email} onChange={e => setEmail(e.target.value)} placeholder="Your email address" />;

  return <div className="mm-world">
    <header className="mm-top"><Link to="/" aria-label="The Mystic Method home"><img src={logo} alt="The Mystic Method" width={1536} height={1024} /></Link></header>

    <main className="mm-main">
      <section className="mm-hero">
        <p className="mm-eyebrow">Mystic Method Membership</p>
        <h1>Membership includes 5 programs.</h1>
        <p className="mm-founding">Founding members get a free 25-minute private coaching call with Mystic.*<span>*For a limited time.</span></p>
      </section>

      <section className="mm-includes" aria-labelledby="mm-includes-title">
        <h2 id="mm-includes-title">Every program includes</h2>
        <ul>
          <li><strong>Five weeks</strong>, one live call per week</li>
          <li><strong>Live Q&amp;A</strong> on every call, with recordings if you can’t join live</li>
          <li><strong>A written guide</strong>: an in-depth essay by Mystic, researched and developed with experts</li>
          <li><strong>A private chat</strong> with Mystic for questions on the topic</li>
          <li><strong>Group coaching calls</strong></li>
        </ul>
        <div className="mm-book"><img src={book} alt="A printed book with The Mystic Method on its cover" loading="lazy" width={768} height={1024} /><p>Complete all five and you’ll receive a signed copy of Mystic’s first book in the mail.*<span>*For a limited time.</span></p></div>
      </section>

      <section aria-labelledby="mm-programs-title">
        <h2 id="mm-programs-title" className="mm-section-title">Program details</h2>
        <ol className={`mm-programs${order ? " is-ready" : ""}`}>
          {(order ?? programs).map(p => {
            const mine = voted.includes(p.id);
            const held = pending.includes(p.id) && !mine;
            return <li key={p.id} className="mm-program">
              <h3>{p.title}</h3>
              <details className="mm-details">
                <summary>More detail<ChevronDown size={18} /></summary>
                <div>{p.body.map((para, i) => <p key={i}>{para}</p>)}
                {p.quote && <blockquote>“{p.quote.text}”<cite>—{p.quote.by}</cite></blockquote>}</div>
              </details>
              {!mine && !held && <div className="mm-vote-row">
                <Button type="button" className="mm-vote" onClick={() => open(p.id)}>Express interest</Button>
              </div>}
              {held && <p className="mm-status mm-status-stack">Your interest in “{p.title}” has been expressed. <button type="button" onClick={() => open(p.id, "email")}>Provide your email for updates.</button></p>}
              {mine && <p className="mm-status"><Check size={15} /> We’ll keep you posted as soon as the start date of this program is announced.</p>}
            </li>;
          })}
        </ol>
      </section>

      <section className="mm-join">
        <Button type="button" className="mm-join-button" onClick={() => { setJoinOpen(true); track("membership_join_open"); }}>Become a member</Button>
      </section>

      <section className="mm-elite" aria-labelledby="mm-elite-title">
        <p className="mm-eyebrow">Elite</p>
        <h2 id="mm-elite-title">I take on five private coaching clients at a time.</h2>
        <p className="mm-elite-lede">I’ll custom tailor a program that will help you find your own way to whatever it is you most need right now.</p>
        <p className="mm-elite-includes">Includes lifetime access to all material mentioned above.</p>
        <a className="mm-elite-open" href={ELITE_LINK} target="_blank" rel="noopener noreferrer" onClick={() => track("elite_conversation")}>Explore<ArrowRight size={16} /></a>
      </section>

      <section className="mm-next-event" aria-labelledby="mm-next-event-title">
        <p className="mm-eyebrow">Next live event</p>
        <h2 id="mm-next-event-title">Free live call with Mystic</h2>
        <p className="mm-next-event-time">{NEXT_FREE_CALL}</p>
        <Link to="/callprep" className="mm-next-event-link" onClick={() => track("membership_next_event_tap")}>Learn more<ArrowRight size={16} /></Link>
      </section>
    </main>

    <Dialog open={modal !== null} onOpenChange={o => { if (!o) setModal(null); }}>
      <DialogContent className="mm-dialog" onOpenAutoFocus={e => e.preventDefault()}>
        {modal?.step === "main" && program && <>
          <DialogTitle>{program.title}</DialogTitle>
          <DialogDescription>The first program will start in November, and it will be the topic that the most people express interest in.</DialogDescription>
          <label className="mm-label" htmlFor="mm-note">What about this topic interests you? <span>Optional</span></label>
          <textarea id="mm-note" rows={4} maxLength={2000} value={draft.note} onFocus={() => setNoteActive(true)} onChange={e => { setDraft({ ...draft, note: e.target.value }); setNoteActive(true); }} />
          <div className={`mm-reveal${noteActive ? " is-open" : ""}`} aria-hidden={!noteActive} inert={!noteActive}><div>
          <label className="mm-check"><input type="checkbox" checked={draft.isPublic} onChange={e => setDraft({ ...draft, isPublic: e.target.checked })} />Display my note publicly</label>
          <label className="mm-check"><input type="checkbox" checked={draft.anonymous} onChange={e => setDraft({ ...draft, anonymous: e.target.checked })} />Post anonymously</label>
          {!draft.anonymous && <><label className="mm-label" htmlFor="mm-name">Display name</label><input id="mm-name" maxLength={60} value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} /></>}
          <p className="mm-label">Pick a symbol <span>Optional</span></p>
          <div className="mm-avatars" role="group" aria-label="Avatar">{avatars.map(a => <button key={a} type="button" aria-pressed={draft.avatar === a} onClick={() => setDraft({ ...draft, avatar: draft.avatar === a ? null : a })}>{a}</button>)}</div>
          </div></div>
          <div className="mm-field"><label className="mm-label" htmlFor="mm-main-email">Email <span>Optional</span></label>
          {emailField("mm-main-email")}
          {error && <p className="mm-error" role="alert">{error}</p>}</div>
          <button type="button" className="mm-primary" disabled={status === "saving"} onClick={express}>{status === "saving" ? "Saving…" : "Express interest"}</button>
        </>}
        {modal?.step === "confirm" && <>
          <DialogTitle>Stay in the loop?</DialogTitle>
          <DialogDescription className="sr-only">Enter your email to stay in the loop.</DialogDescription>
          <div className="mm-field"><label className="sr-only" htmlFor="mm-confirm-email">Email</label>
          <input id="mm-confirm-email" type="email" autoComplete="email" maxLength={255} value={email} onChange={e => setEmail(e.target.value)} placeholder="Your email address" />
          {error && <p className="mm-error" role="alert">{error}</p>}</div>
          <button type="button" className="mm-primary" disabled={status === "saving"} onClick={() => void saveWithEmail()}>{status === "saving" ? "Saving…" : "Continue"}</button>
          <button type="button" className="mm-skip" onClick={hold}>Express interest without sharing email</button>
        </>}
        {modal?.step === "email" && program && <>
          <DialogTitle>Keep me in the loop</DialogTitle>
          <DialogDescription>Enter your email to stay in the loop about “{program.title}.”</DialogDescription>
          <label className="sr-only" htmlFor="mm-email-only">Email</label>
          {emailField("mm-email-only")}
          {error && <p className="mm-error" role="alert">{error}</p>}
          <button type="button" className="mm-primary" disabled={status === "saving"} onClick={() => void saveWithEmail()}>{status === "saving" ? "Saving…" : "Keep me in the loop"}</button>
        </>}
      </DialogContent>
    </Dialog>

    <Sheet open={joinOpen} onOpenChange={setJoinOpen}>
      <SheetContent side="bottom" className="mm-join-sheet">
        <SheetTitle>Become a Mystic Method member</SheetTitle>
        <SheetDescription className="sr-only">How to become a Mystic Method member.</SheetDescription>
        <p>To become a member and enroll in the programs listed on this page, please subscribe on the Substack platform and upgrade your subscription to premium. You will then receive an email about how to access all of your membership perks.</p>
        <p className="mm-join-bonus">For a limited time, you’ll also get a free 25-minute private coaching session with Mystic.</p>
        <a className="mm-join-link" href={SUBSTACK_LINK} target="_blank" rel="noopener noreferrer" onClick={() => track("membership_subscribe_tap")}>Continue<ArrowRight size={16} /></a>
      </SheetContent>
    </Sheet>
  </div>;
}
