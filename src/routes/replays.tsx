import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { LockKeyhole, Plus, Clock, Users, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNextCall } from "@/hooks/use-next-call";
import { saveReplayNote, getStudentReplayNotes } from "@/lib/replay-notes.functions";
import { REPLAYS, REPLAY_DURATION, replayTimestamp, type Replay } from "@/lib/replay-notes";
import recording from "@/assets/replays/clarify-november-9-2026.mp4.asset.json";
import cover from "@/assets/replays/clarify-replay.jpg.asset.json";
import visualizeRecording from "@/assets/replays/visualize-november-10-2026.mp4.asset.json";
import visualizeCover from "@/assets/replays/visualize-replay.jpg.asset.json";
import "../replays.css";

const studentNotesOptions = (id: Replay["id"]) => queryOptions({ queryKey: ["replay-student-notes", id], queryFn: () => getStudentReplayNotes({ data: id }), staleTime: 30_000 });

export const Route = createFileRoute("/replays")({
  validateSearch: (search: Record<string, unknown>) => ({ t: Math.min(REPLAY_DURATION, Math.max(0, Number(search["t"]) || 0)), r: search["r"] === "visualize-2026-11-10" ? "visualize-2026-11-10" : search["r"] === "clarify-2026-11-09" || search["t"] !== undefined ? "clarify-2026-11-09" : "visualize-2026-11-10" }),
  loader: ({ context }) => Promise.all(REPLAYS.map(replay => context.queryClient.ensureQueryData(studentNotesOptions(replay.id)))),
  head: () => ({ meta: [
    { title: "Replays & Student Notes | The Mystic Method" },
    { name: "description", content: "Watch the Visualize and Clarify replays, capture timestamped takeaways, and optionally share notes with other students or receive an emailed copy." },
    { property: "og:title", content: "Replays & Student Notes | The Mystic Method" },
    { property: "og:description", content: "Revisit Step 2: Visualize and Step 1: Clarify, capture timestamped notes, and explore takeaways shared by other students." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ReplaysPage,
});

type SavedNote = { id: string; note: string; status: string; videoSeconds?: number };


function ReplaysPage() {
  const call = useNextCall();
  return <main className="replays-page"><div className="replays-inner">
    <header className="replays-header"><Link to="/">The Mystic Method</Link><Button asChild variant="link"><Link to="/live" search={{ v: "quiet" }}>Next live call</Link></Button></header>
    <h1 className="replays-title">Replays</h1>
    {REPLAYS.map(replay => <ReplaySection key={replay.id} replay={replay} />)}
    <aside className="replays-next-call" aria-labelledby="replay-next-call-heading"><div><h3 id="replay-next-call-heading">Next free live call</h3><p>{call.shortLabel.replace(/^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)/, day => day.slice(0, 3))}</p></div><Button asChild variant="link"><Link to="/live" search={{ v: "quiet" }}>{call.pending ? "Subscribe" : "Join the free call"}<ArrowRight size={16} /></Link></Button></aside>
  </div></main>;
}

function ReplaySection({ replay }: { replay: Replay }) {
  const STORAGE_KEY = replay.storageKey;
  const duration = replay.duration;
  const media = replay.id === "visualize-2026-11-10" ? visualizeRecording : recording;
  const poster = replay.id === "visualize-2026-11-10" ? visualizeCover : cover;
  const save = useServerFn(saveReplayNote);
  const { data: studentNotes, refetch, isFetching, isRefetchError } = useSuspenseQuery(studentNotesOptions(replay.id));
  const { t, r } = Route.useSearch();
  const [note, setNote] = useState("");
  const [email, setEmail] = useState("");
  const [share, setShare] = useState(true);
  const [shareStudents, setShareStudents] = useState(false);
  const [showStudents, setShowStudents] = useState(false);
  const [draftSeconds, setDraftSeconds] = useState<number | null>(null);
  const [saved, setSaved] = useState<SavedNote[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const sessionId = useRef("");
  const textarea = useRef<HTMLTextAreaElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  function seek(seconds: number) {
    const player = video.current;
    if (!player) return;
    player.currentTime = Math.min(Number.isFinite(player.duration) ? player.duration : duration, Math.max(0, seconds));
    player.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "center" });
  }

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
      const videoSeconds = Math.min(duration, Math.max(0, Math.floor(draftSeconds ?? video.current?.currentTime ?? 0)));
      const result = await save({ data: { id, sessionId: sessionId.current, replayId: replay.id, note: note.trim(), email: email.trim(), shareWithMystic: Boolean(email.trim()) && share, videoSeconds, shareWithStudents: shareStudents } });
      if (!result.saved) { setMessage("Your note wasn’t saved. Please wait a moment and try again."); return; }
      const status = `${!email.trim() ? "Saved. No email sent." : `${result.copySent ? "A copy has been emailed to you." : "Saved, but your email copy couldn’t be sent."} ${share ? result.ownerSent ? "Shared with Mystic." : "It couldn’t be emailed to Mystic." : "Not shared with Mystic."}`} ${shareStudents ? "Shared with other students." : "Not shared with other students."}`;
      const next = [...saved, { id, note: note.trim(), status, videoSeconds }];
      setSaved(next);
      try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* Saving still succeeds when browser storage is unavailable. */ }
      setNote(""); setDraftSeconds(null); setMessage(`${status} You can capture another takeaway below.`);
      if (shareStudents) void refetch();
      textarea.current?.focus({ preventScroll: true });
    } catch { setMessage("Your note couldn’t be saved. Please try again; your writing is still here."); }
    finally { setBusy(false); }
  }

  return <section className="replays-recording" aria-labelledby={`${replay.id}-heading`}>
      <div className="replays-heading"><h2 id={`${replay.id}-heading`}>{replay.title}</h2><time dateTime={replay.date}>{replay.dateLabel} · {Math.round(duration / 60)} minutes</time></div>
      <video ref={video} onLoadedMetadata={() => { if (t && r === replay.id && video.current) video.current.currentTime = Math.min(t, duration); }} className="replays-video" controls playsInline preload="metadata" poster={poster.url} aria-label={`${replay.title} replay`}><source src={media.url} type="video/mp4" />Your browser doesn’t support this video.</video>
      <section className="replays-notebook" aria-labelledby={`${replay.id}-notes-heading`}>
        <div className="replays-notes-heading"><h3 id={`${replay.id}-notes-heading`}>{showStudents ? "Student notes" : "Your notes"}</h3><Button variant="link" size="sm" className="replays-view-toggle" role="switch" aria-checked={showStudents} aria-label="Notes from other students" onClick={() => { setShowStudents(!showStudents); if (!showStudents) void refetch(); }}><Users size={14} />{showStudents ? "Your notes" : "Other students"}</Button></div>
        <p className="replays-privacy"><LockKeyhole size={16} className="inline-block mr-2" aria-hidden="true" />Capture what stands out to you. These are your personal notes.</p>
        {showStudents ? <div aria-live="polite">
          {isRefetchError && <p className="replays-status">Student notes couldn’t be refreshed. <Button variant="link" onClick={() => void refetch()}>Try again</Button></p>}
          {studentNotes.length > 0 ? <ol className="replays-saved" aria-label="Notes shared by students">{studentNotes.map(entry => <li className="replays-note" key={entry.id}><div className="replays-note-heading"><small>Student note</small><Button variant="link" className="replays-timestamp" onClick={() => seek(entry.video_seconds)} aria-label={`Go to ${replayTimestamp(entry.video_seconds)} in the video`}><Clock size={14} />{replayTimestamp(entry.video_seconds)}</Button></div><p>{entry.note}</p></li>)}</ol> : <p className="replays-empty">{isFetching ? "Loading student notes…" : "No student notes have been shared yet."}</p>}
        </div> : <>
        {saved.length > 0 && <ol className="replays-saved" aria-label="Your captured notes">{saved.map((entry, index) => <li className="replays-note" key={entry.id}><div className="replays-note-heading"><small>Note {index + 1}</small>{typeof entry.videoSeconds === "number" && <Button variant="link" className="replays-timestamp" onClick={() => seek(entry.videoSeconds ?? 0)} aria-label={`Go to ${replayTimestamp(entry.videoSeconds)} in the video`}><Clock size={14} />{replayTimestamp(entry.videoSeconds)}</Button>}</div><p>{entry.note}</p><small>{entry.status}</small></li>)}</ol>}
        <form className="replays-form" onSubmit={submit}>
          <label htmlFor={`${replay.id}-replay-note`}>What’s your takeaway?</label>
          <textarea ref={textarea} id={`${replay.id}-replay-note`} required maxLength={4000} value={note} onChange={e => { if (draftSeconds === null && e.target.value) setDraftSeconds(Math.floor(video.current?.currentTime ?? 0)); setNote(e.target.value); if (!e.target.value) setDraftSeconds(null); }} placeholder="Something I want to remember…" />
          {draftSeconds !== null && <div className="replays-draft-time"><Clock size={14} />{replayTimestamp(draftSeconds)}<Button variant="link" size="sm" onClick={() => setDraftSeconds(Math.floor(video.current?.currentTime ?? 0))}>Use current time</Button></div>}
          <label htmlFor={`${replay.id}-replay-email`}>Email <span className="replays-email-help">(optional)</span></label>
          <input id={`${replay.id}-replay-email`} type="email" maxLength={255} value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" aria-describedby={`${replay.id}-replay-email-help`} placeholder="Your email address" />
          <p id={`${replay.id}-replay-email-help`} className="replays-email-help">Include your email to receive a copy of each note you save.</p>
          <label className="replays-share"><input type="checkbox" checked={share} disabled={!email.trim()} onChange={e => setShare(e.target.checked)} />Share this note with Mystic by email</label>
          <label className="replays-share"><input type="checkbox" checked={shareStudents} onChange={e => setShareStudents(e.target.checked)} />Share this note with other students</label>
          <Button className="replays-save" size="lg" type="submit" disabled={busy || !note.trim()}><Plus size={18} />{busy ? "Saving…" : "Save note"}</Button>
          <p className="replays-status" role="status">{message || "You’re welcome to capture as many takeaways as you like."}</p>
        </form>
        </>}
      </section>
    </section>;
}
