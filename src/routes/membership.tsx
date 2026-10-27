import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, Check, ChevronDown, Pencil } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { addPending, addVoted, programs, readLoopEmail, readPending, readVoted, removePending, saveLoopEmail, shuffled, type ProgramId } from "@/lib/membership";
import { practiceEmailSchema } from "@/lib/practice";
import { optOutIfOwner, sessionId, track } from "@/lib/track";
import book from "@/assets/membership-book.png";
import { Button } from "@/components/ui/button";
import logo from "@/assets/mystic-wordmark.png";
import "@/membership.css";

export const Route = createFileRoute("/membership")({
  head: () => ({ meta: [
    { title: "Mystic Method Membership — Five Programs | The Mystic Method" },
    { name: "description", content: "Five live five-week programs with Mystic: midlife, internet business, healing, energy and bliss. Explore the programs and request a start date." },
    { property: "og:title", content: "Mystic Method Membership" },
    { property: "og:description", content: "Five programs with Mystic. Explore the programs and request a start date." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: MembershipPage,
});

const ELITE_LINK = "https://form.jotform.com/252987984518075";

function MembershipPage() {
  const [order, setOrder] = useState<typeof programs | null>(null);
  const [voted, setVoted] = useState<ProgramId[]>([]);
  const [pending, setPending] = useState<ProgramId[]>([]);
  const [modal, setModal] = useState<ProgramId | null>(null);
  const [note, setNote] = useState("");
  const [email, setEmail] = useState("");
  const [storedEmail, setStoredEmail] = useState("");
  const [editingEmail, setEditingEmail] = useState(false);
  const [status, setStatus] = useState<"idle" | "saving">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    setOrder(shuffled(programs));
    setVoted(readVoted());
    setPending(readPending());
    setStoredEmail(readLoopEmail());
    track("membership_view", {}, true);
  }, []);

  const program = modal ? programs.find(p => p.id === modal) : undefined;

  const open = (id: ProgramId) => {
    const saved = readLoopEmail();
    setNote(""); setError(""); setStoredEmail(saved); setEmail(saved); setEditingEmail(!saved);
    setModal(id);
    track("membership_request_open", { program: id });
  };
  const hold = () => {
    if (!modal) return;
    addPending(modal);
    setPending(readPending());
    track("membership_request_held", { program: modal });
    setModal(null);
  };
  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!modal) return;
    const parsed = practiceEmailSchema.safeParse(email);
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Please check your email."); return; }
    setStatus("saving"); setError("");
    const { error: dbError } = await supabase.from("membership_votes").insert({
      kind: "vote", program_id: modal, email: parsed.data.toLowerCase(), note: note.trim() || null,
      note_public: false, anonymous: true, display_name: null, avatar: null, session_id: sessionId(),
    });
    setStatus("idle");
    if (dbError) { setError("We couldn’t save that. Please try again."); return; }
    optOutIfOwner(parsed.data);
    saveLoopEmail(parsed.data);
    setStoredEmail(parsed.data);
    addVoted(modal); removePending(modal);
    setVoted(readVoted()); setPending(readPending());
    track("membership_request_saved", { program: modal });
    setModal(null);
  };

  return <div className="mm-world">
    <header className="mm-top"><Link to="/" aria-label="The Mystic Method home"><img src={logo} alt="The Mystic Method" width={1536} height={1024} /></Link></header>

    <main className="mm-main">
      <section className="mm-hero">
        <p className="mm-eyebrow">Mystic Method Membership</p>
        <h1>Membership includes 5 programs.</h1>
        <p className="mm-founding">Founding members get a free 25-minute private coaching call with Mystic.*<span>*It’s for a limited time.</span></p>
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
        <div className="mm-book"><img src={book} alt="A printed book with The Mystic Method on its cover" loading="lazy" width={768} height={1024} /><p>Complete all five and you’ll receive a printed book of all five essays in the mail, hand-signed by Mystic.</p></div>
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
              <div className="mm-vote-row">
                <Button type="button" className={`mm-vote${mine || held ? " is-mine" : ""}`} onClick={() => open(p.id)} disabled={mine}>{mine ? <><Check size={16} />Start date requested</> : "Request start date"}</Button>
              </div>
              {held && <p className="mm-status">Your interest in “{p.title}” has been expressed. <button type="button" onClick={() => open(p.id)}>Provide your email for updates.</button></p>}
              {mine && <p className="mm-status">We’ll keep you posted as soon as the start date of this program is announced.</p>}
            </li>;
          })}
        </ol>
      </section>

      <section className="mm-elite" aria-labelledby="mm-elite-title">
        <p className="mm-eyebrow">Elite · by invitation</p>
        <h2 id="mm-elite-title">I take on five private coaching clients at a time.</h2>
        <p>If you want to work privately with me for five weeks on a topic we custom-tailor to a challenge you’re currently navigating, or a specific area where you want to grow, I’ll custom-tailor a program that will help you find your own way to whatever it is you most need right now.</p>
        <a className="mm-elite-open" href={ELITE_LINK} target="_blank" rel="noopener noreferrer" onClick={() => track("elite_conversation")}>Have a conversation<ArrowRight size={16} /></a>
      </section>
    </main>

    <Dialog open={modal !== null} onOpenChange={o => { if (!o) setModal(null); }}>
      <DialogContent className="mm-dialog" onOpenAutoFocus={e => e.preventDefault()}>
        {modal && <form onSubmit={save}>
          <DialogTitle>Request start date</DialogTitle>
          <DialogDescription>{program?.title}. The first program will start in November, and it will be the topic that the most people request.</DialogDescription>
          <label className="mm-label" htmlFor="mm-note">What about this topic interests you? <span>Optional</span></label>
          <textarea id="mm-note" rows={4} maxLength={2000} value={note} onChange={e => setNote(e.target.value)} />
          <label className="mm-label" htmlFor="mm-email">Email</label>
          {storedEmail && !editingEmail
            ? <div className="mm-email-row"><span>{storedEmail}</span><button type="button" onClick={() => { setEditingEmail(true); setEmail(storedEmail); }}><Pencil size={14} />Edit</button></div>
            : <input id="mm-email" type="email" autoComplete="email" maxLength={255} required value={email} onChange={e => setEmail(e.target.value)} />}
          {error && <p className="mm-error" role="alert">{error}</p>}
          <button type="submit" className="mm-primary" disabled={status === "saving"}>{status === "saving" ? "Saving…" : "Keep me in the loop"}</button>
          <button type="button" className="mm-skip" onClick={hold}>Skip</button>
        </form>}
      </DialogContent>
    </Dialog>
  </div>;
}
