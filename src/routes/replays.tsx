import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { LockKeyhole, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { saveReplayNote } from "@/lib/replay-notes.functions";
import { REPLAY_ID } from "@/lib/replay-notes";
import recording from "@/assets/replays/clarify-november-9-2026.mp4.asset.json";
import cover from "@/assets/replays/clarify-replay.jpg.asset.json";
import "../replays.css";

export const Route = createFileRoute("/replays")({
  head: () => ({ meta: [
    { title: "Replays & Private Notes | The Mystic Method" },
    { name: "description", content: "Watch The Mystic Method's Clarify replay and capture your personal takeaways, with an optional emailed copy." },
    { property: "og:title", content: "Replays & Private Notes | The Mystic Method" },
    { property: "og:description", content: "Revisit Step 1: Clarify and capture your own private notes." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ReplaysPage,
});

type SavedNote = { id: string; note: string; status: string };
const STORAGE_KEY = "mm-replay-clarify-notes";

function ReplaysPage() {
  const save = useServerFn(saveReplayNote);
  const [note, setNote] = useState("");
  const [email, setEmail] = useState("");
  const [share, setShare] = useState(true);
  const [saved, setSaved] = useState<SavedNote[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const sessionId = useRef("");
  const textarea = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    try {
      const storedSession = sessionStorage.getItem("mm-replay-session");
      sessionId.current = storedSession || crypto.randomUUID();
      sessionStorage.setItem("mm-replay-session", sessionId.current);
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const entries: unknown = JSON.parse(raw);
        if (Array.isArray(entries)) setSaved(entries.filter((entry): entry is SavedNote => Boolean(entry && typeof entry.id === "string" && typeof entry.note === "string" && typeof entry.status === "string")));
      }
    } catch { sessionId.current = crypto.randomUUID(); }
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!note.trim() || busy) return;
    setBusy(true); setMessage("");
    try {
      if (!sessionId.current) sessionId.current = crypto.randomUUID();
      const id = crypto.randomUUID();
      const result = await save({ data: { id, sessionId: sessionId.current, replayId: REPLAY_ID, note: note.trim(), email: email.trim(), shareWithMystic: Boolean(email.trim()) && share } });
      if (!result.saved) { setMessage("Your note wasn’t saved. Please wait a moment and try again."); return; }
      const status = !email.trim() ? "Saved privately. No email sent." : `${result.copySent ? "A copy has been emailed to you." : "Saved, but your email copy couldn’t be sent."} ${share ? result.ownerSent ? "Shared with Mystic." : "It couldn’t be emailed to Mystic." : "Not shared with Mystic."}`;
      const next = [...saved, { id, note: note.trim(), status }];
      setSaved(next);
      try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* Saving still succeeds when browser storage is unavailable. */ }
      setNote(""); setMessage(`${status} You can capture another takeaway below.`);
      textarea.current?.focus({ preventScroll: true });
    } catch { setMessage("Your note couldn’t be saved. Please try again; your writing is still here."); }
    finally { setBusy(false); }
  }

  return <main className="replays-page"><div className="replays-inner">
    <header className="replays-header"><Link to="/">The Mystic Method</Link><Button asChild variant="link"><Link to="/live" search={{ v: "quiet" }}>Next live call</Link></Button></header>
    <h1 className="replays-title">Replays</h1>
    <section aria-labelledby="clarify-heading">
      <div className="replays-heading"><h2 id="clarify-heading">Step 1: Clarify</h2><time dateTime="2026-11-09">November 9, 2026 · 64 minutes</time></div>
      <video className="replays-video" controls playsInline preload="metadata" poster={cover.url} aria-label="Step 1: Clarify replay"><source src={recording.url} type="video/mp4" />Your browser doesn’t support this video.</video>
      <section className="replays-notebook" aria-labelledby="notes-heading">
        <h3 id="notes-heading">Your notes</h3>
        <p className="replays-privacy"><LockKeyhole size={16} className="inline-block mr-2" aria-hidden="true" />Capture what stands out to you. These are personal notes, not public comments on the video. Share them with Mystic only if you choose.</p>
        {saved.length > 0 && <ol className="replays-saved" aria-label="Your captured notes">{saved.map((entry, index) => <li className="replays-note" key={entry.id}><small>Note {index + 1}</small><p>{entry.note}</p><small>{entry.status}</small></li>)}</ol>}
        <form className="replays-form" onSubmit={submit}>
          <label htmlFor="replay-note">What’s your takeaway?</label>
          <textarea ref={textarea} id="replay-note" required maxLength={4000} value={note} onChange={e => setNote(e.target.value)} placeholder="Something I want to remember…" />
          <label htmlFor="replay-email">Email <span className="replays-email-help">(optional)</span></label>
          <input id="replay-email" type="email" maxLength={255} value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" aria-describedby="replay-email-help" placeholder="Your email address" />
          <p id="replay-email-help" className="replays-email-help">Include your email to receive a copy of each note you save.</p>
          <label className="replays-share"><input type="checkbox" checked={share} disabled={!email.trim()} onChange={e => setShare(e.target.checked)} />Share this note with Mystic by email</label>
          <Button className="replays-save" size="lg" type="submit" disabled={busy || !note.trim()}><Plus size={18} />{busy ? "Saving…" : "Save note"}</Button>
          <p className="replays-status" role="status">{message || "You’re welcome to capture as many takeaways as you like."}</p>
        </form>
      </section>
    </section>
  </div></main>;
}