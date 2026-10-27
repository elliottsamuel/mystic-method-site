import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ArrowRight, Check, X } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { avatars, canSeeCounts, emptyDraft, programs, shuffled, tallyWithPending, type NoteDraft, type ProgramId } from "@/lib/membership";
import { practiceEmailSchema } from "@/lib/practice";
import { optOutIfOwner, sessionId, track } from "@/lib/track";
import campfire from "@/assets/campfire-closeup.mp4.asset.json";
import firePoster from "@/assets/mystic-fire-poster.jpg";
import logo from "@/assets/mystic-wordmark.png";
import "@/membership.css";

export const Route = createFileRoute("/membership")({
  head: () => ({ meta: [
    { title: "Mystic Method Membership — Five Programs | The Mystic Method" },
    { name: "description", content: "Five live five-week programs with Mystic: midlife, internet business, healing, energy and bliss. Vote on which runs first." },
    { property: "og:title", content: "Mystic Method Membership" },
    { property: "og:description", content: "Five programs, run one after another. Vote on which one starts first." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: MembershipPage,
});

type Note = { id: string; program_id: ProgramId; note: string; name: string | null; avatar: string | null };
type Board = { counts: Partial<Record<ProgramId, number>>; notes: Note[] };
type Pending = { program: ProgramId; draft: NoteDraft };
const VOTED = "mm-voted", PENDING = "mm-pending-vote", EMAIL = "mm-email";

function read<T>(key: string, fallback: T): T {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) as T : fallback; } catch { return fallback; }
}
function write(key: string, value: unknown) {
  try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(value)); } catch { /* optional */ }
}

function MembershipPage() {
  const [order, setOrder] = useState<typeof programs | null>(null);
  const [board, setBoard] = useState<Board>({ counts: {}, notes: [] });
  const [voted, setVoted] = useState<ProgramId[]>([]);
  const [pending, setPending] = useState<Pending | null>(null);
  const [modal, setModal] = useState<{ program: ProgramId; kind: "vote" | "comment"; step: "note" | "email" } | null>(null);
  const [draft, setDraft] = useState<NoteDraft>(emptyDraft);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "saving">("idle");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const { data } = await supabase.rpc("membership_board");
    if (data) setBoard(data as unknown as Board);
  }, []);
  useEffect(() => {
    setOrder(shuffled(programs));
    setVoted(read<ProgramId[]>(VOTED, []));
    setPending(read<Pending | null>(PENDING, null));
    setEmail(read<string>(EMAIL, ""));
    void load();
    track("membership_view", {}, true);
  }, [load]);

  const showCounts = canSeeCounts(voted, pending?.program ?? null);
  const counts = tallyWithPending(board.counts, pending?.program ?? null);
  const total = Object.values(counts).reduce((a, b) => a + (b ?? 0), 0);
  const program = modal ? programs.find(p => p.id === modal.program) : undefined;

  const open = (id: ProgramId, kind: "vote" | "comment") => {
    setDraft(pending?.program === id ? pending.draft : emptyDraft); setError("");
    setModal({ program: id, kind, step: "note" });
    track(kind === "vote" ? "membership_vote_open" : "membership_comment_open", { program: id });
  };
  const cast = () => {
    if (!modal) return;
    if (!draft.anonymous && draft.note.trim() && !draft.name.trim()) { setError("Add a display name, or choose to post anonymously."); return; }
    if (modal.kind === "vote") { const p = { program: modal.program, draft }; setPending(p); write(PENDING, p); track("membership_vote_cast", { program: modal.program }); }
    setError(""); setModal({ ...modal, step: "email" });
  };
  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!modal) return;
    const parsed = practiceEmailSchema.safeParse(email);
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Please check your email."); return; }
    setStatus("saving"); setError("");
    const note = draft.note.trim();
    const { error: dbError } = await supabase.from("membership_votes").insert({
      kind: modal.kind, program_id: modal.program, email: parsed.data.toLowerCase(), note: note || null, note_public: draft.isPublic,
      anonymous: draft.anonymous, display_name: draft.anonymous ? null : draft.name.trim() || null, avatar: draft.avatar, session_id: sessionId(),
    });
    setStatus("idle");
    if (dbError) { setError("We couldn’t save that. Please try again."); return; }
    optOutIfOwner(parsed.data); write(EMAIL, parsed.data);
    if (modal.kind === "vote") {
      const next = [...new Set([...voted, modal.program])]; setVoted(next); write(VOTED, next);
      setPending(null); write(PENDING, null);
    }
    track("membership_vote_saved", { program: modal.program, kind: modal.kind });
    setModal(null); void load();
  };
  const skipEmail = () => { setModal(null); track("membership_email_skipped"); };

  return <div className="mm-world">
    <div className="mm-fire" aria-hidden="true">
      <img src={firePoster} alt="" />
      <video muted loop playsInline autoPlay preload="metadata" poster={firePoster}><source src={campfire.url} type="video/mp4" /></video>
    </div>
    <header className="mm-top"><Link to="/" aria-label="The Mystic Method home"><img src={logo} alt="The Mystic Method" width={1536} height={1024} /></Link></header>

    <main className="mm-main">
      <section className="mm-hero">
        <p className="mm-eyebrow">Mystic Method Membership</p>
        <h1>Five programs. One for each part of you that’s been waiting.</h1>
        <p className="mm-lede">Membership includes five programs, run one after another. You help decide which one comes first.</p>
        <p className="mm-founding">Founding members get a free 25-minute private coaching call with Mystic.<span>For a limited time</span></p>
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
        <p className="mm-book">Complete all five and you’ll receive a printed book of all five essays in the mail, hand-signed by Mystic.</p>
      </section>

      <p className="mm-whisper">Some people read this far and realize they want more than a program. If that’s you, keep reading.</p>

      <section aria-labelledby="mm-programs-title">
        <h2 id="mm-programs-title" className="mm-section-title">Vote for the program that runs first</h2>
        <p className="mm-section-sub">{showCounts ? `${total} ${total === 1 ? "vote" : "votes"} so far.` : "Results appear after you vote."}</p>
        {pending && <div className="mm-pending" role="status">Your vote for “{programs.find(p => p.id === pending.program)?.title}” isn’t saved yet. <button type="button" onClick={() => { setDraft(pending.draft); setModal({ program: pending.program, kind: "vote", step: "email" }); }}>Add your email to save it</button></div>}
        <ol className={`mm-programs${order ? " is-ready" : ""}`}>
          {(order ?? programs).map(p => {
            const n = counts[p.id] ?? 0;
            const mine = voted.includes(p.id) || pending?.program === p.id;
            const notes = board.notes.filter(note => note.program_id === p.id);
            return <li key={p.id} className="mm-program">
              <h3>{p.title}</h3>
              {p.body.map((para, i) => <p key={i}>{para}</p>)}
              {p.quote && <blockquote>“{p.quote.text}”<cite>—{p.quote.by}</cite></blockquote>}
              <div className="mm-vote-row">
                <button type="button" className={`mm-vote${mine ? " is-mine" : ""}`} onClick={() => open(p.id, "vote")} disabled={voted.includes(p.id)}>{mine ? <><Check size={16} />{voted.includes(p.id) ? "Voted" : "Vote held"}</> : "Vote"}</button>
                {showCounts && <div className="mm-tally" aria-label={`${n} votes`}><span style={{ width: `${total ? (n / total) * 100 : 0}%` }} /><b>{n}</b></div>}
              </div>
              {notes.length > 0 && <ul className="mm-notes">{notes.map(note => <li key={note.id}><span className="mm-avatar" aria-hidden="true">{note.avatar ?? "✦"}</span><div><p>{note.note}</p><small>—{note.name || "Anonymous"}</small></div></li>)}</ul>}
              <button type="button" className="mm-comment" onClick={() => open(p.id, "comment")}>Add a comment</button>
            </li>;
          })}
        </ol>
      </section>

      <EliteInvitation />
    </main>

    <Dialog open={modal !== null} onOpenChange={o => { if (!o) setModal(null); }}>
      <DialogContent className="mm-dialog">
        {modal?.step === "note" ? <>
          <DialogTitle>{modal.kind === "vote" ? "Cast your vote" : "Add a comment"}</DialogTitle>
          <DialogDescription>{program?.title}. {modal.kind === "vote" ? "Everything below is optional." : "Share what’s on your mind."}</DialogDescription>
          <label className="mm-label" htmlFor="mm-note">What about this topic interests you? <span>Optional</span></label>
          <textarea id="mm-note" rows={4} maxLength={2000} value={draft.note} onChange={e => setDraft({ ...draft, note: e.target.value })} />
          <label className="mm-check"><input type="checkbox" checked={draft.isPublic} onChange={e => setDraft({ ...draft, isPublic: e.target.checked })} />Display my note publicly</label>
          <label className="mm-check"><input type="checkbox" checked={draft.anonymous} onChange={e => setDraft({ ...draft, anonymous: e.target.checked })} />Post anonymously</label>
          {!draft.anonymous && <><label className="mm-label" htmlFor="mm-name">Display name</label><input id="mm-name" maxLength={60} value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} /></>}
          <p className="mm-label">Pick a symbol <span>Optional</span></p>
          <div className="mm-avatars" role="group" aria-label="Avatar">{avatars.map(a => <button key={a} type="button" aria-pressed={draft.avatar === a} onClick={() => setDraft({ ...draft, avatar: draft.avatar === a ? null : a })}>{a}</button>)}</div>
          {error && <p className="mm-error" role="alert">{error}</p>}
          <button type="button" className="mm-primary" onClick={cast}>{modal.kind === "vote" ? "Cast my vote" : "Continue"}</button>
        </> : modal ? <form onSubmit={save}>
          <DialogTitle>{modal.kind === "vote" ? "Save your vote" : "Post your comment"}</DialogTitle>
          <DialogDescription>Add your email to {modal.kind === "vote" ? "save your vote" : "post this"} and hear when the first program is chosen. No account needed.</DialogDescription>
          <label className="mm-label" htmlFor="mm-email">Email</label>
          <input id="mm-email" type="email" autoComplete="email" maxLength={255} required value={email} onChange={e => setEmail(e.target.value)} />
          {error && <p className="mm-error" role="alert">{error}</p>}
          <button type="submit" className="mm-primary" disabled={status === "saving"}>{status === "saving" ? "Saving…" : modal.kind === "vote" ? "Save my vote" : "Post comment"}</button>
          <button type="button" className="mm-skip" onClick={skipEmail}>{modal.kind === "vote" ? "Not now (your vote won’t be saved yet)" : "Cancel"}</button>
        </form> : null}
      </DialogContent>
    </Dialog>
  </div>;
}

function EliteInvitation() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ email: "", name: "", intention: "" });
  const [state, setState] = useState<"idle" | "saving" | "done">("idle");
  const [error, setError] = useState("");
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const parsed = practiceEmailSchema.safeParse(form.email);
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Please check your email."); return; }
    setState("saving"); setError("");
    const { error: dbError } = await supabase.from("elite_applications").insert({ email: parsed.data.toLowerCase(), name: form.name.trim() || null, intention: form.intention.trim() || null, session_id: sessionId() });
    if (dbError) { setState("idle"); setError("We couldn’t send that. Please try again."); return; }
    optOutIfOwner(parsed.data); track("elite_application"); setState("done");
  };
  return <section className="mm-elite" aria-labelledby="mm-elite-title">
    <p className="mm-eyebrow">Elite · by invitation</p>
    <h2 id="mm-elite-title">For the few who want to work with me directly.</h2>
    <p>Elite includes everything in General, with lifetime access, plus one private call with me during each program. It isn’t for everyone, and I keep the circle small so I can give each person real attention.</p>
    {state === "done" ? <p className="mm-elite-done">Thank you. I read every request personally and will be in touch.<span className="mm-signature">—Mystic</span></p>
      : !open ? <button type="button" className="mm-elite-open" onClick={() => { setOpen(true); track("elite_open"); }}>Request an invitation<ArrowRight size={16} /></button>
      : <form onSubmit={submit} className="mm-elite-form">
        <button type="button" className="mm-elite-close" aria-label="Close" onClick={() => setOpen(false)}><X size={18} /></button>
        <label className="mm-label" htmlFor="elite-name">Your name <span>Optional</span></label>
        <input id="elite-name" maxLength={100} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
        <label className="mm-label" htmlFor="elite-intention">What would you want to work on together? <span>Optional</span></label>
        <textarea id="elite-intention" rows={4} maxLength={4000} value={form.intention} onChange={e => setForm({ ...form, intention: e.target.value })} />
        <label className="mm-label" htmlFor="elite-email">Email</label>
        <input id="elite-email" type="email" autoComplete="email" required maxLength={255} value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
        {error && <p className="mm-error" role="alert">{error}</p>}
        <button type="submit" className="mm-primary" disabled={state === "saving"}>{state === "saving" ? "Sending…" : "Send my request"}</button>
      </form>}
  </section>;
}
