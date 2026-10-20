import { useEffect, useRef, useState } from "react";
import { Mic, Square, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { tidyDictation } from "@/lib/tidy-dictation.functions";

type Result = { 0: { transcript: string }; isFinal: boolean };
type Recognition = { continuous: boolean; interimResults: boolean; lang: string; start(): void; stop(): void; abort(): void; onresult: ((e: { results: ArrayLike<Result> }) => void) | null; onend: (() => void) | null; onerror: ((e: { error: string }) => void) | null };
type Ctor = new () => Recognition;
const getCtor = () => { const w = window as unknown as { SpeechRecognition?: Ctor; webkitSpeechRecognition?: Ctor }; return w.SpeechRecognition || w.webkitSpeechRecognition; };

/** Asks the browser for microphone access (shows the native prompt when possible). */
async function requestMic(): Promise<boolean> {
  if (!navigator.mediaDevices?.getUserMedia) return true; // let speech recognition prompt instead
  try { const stream = await navigator.mediaDevices.getUserMedia({ audio: true }); stream.getTracks().forEach(t => t.stop()); return true; }
  catch { return false; }
}

function micHelp() {
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(ua)) return ["Open the Settings app and scroll to Safari (or the browser you’re using).", "Tap Microphone and choose Allow, or tap “aA” in the address bar → Website Settings → Microphone → Allow.", "Come back here and tap Try again."];
  if (/Android/.test(ua)) return ["Tap the icon to the left of the web address.", "Tap Permissions → Microphone → Allow.", "Come back here and tap Try again."];
  return ["Click the icon to the left of the web address in your browser.", "Set Microphone to Allow for this site.", "Come back here and choose Try again."];
}

/**
 * Live speech-to-text into a field via browser speech recognition, then an AI tidy pass.
 * Each session's text is rebuilt from its full result list; sessions that end on their own restart while listening.
 */
export function DictationButton({ value, onChange }: { value: string; onChange: (text: string) => void }) {
  const [supported, setSupported] = useState(false);
  const [state, setState] = useState<"idle" | "asking" | "listening" | "tidying">("idle");
  const [blocked, setBlocked] = useState<false | "denied" | "unavailable">(false);
  const [showHow, setShowHow] = useState(false);
  const rec = useRef<Recognition | null>(null);
  const listening = useRef(false);
  const micGranted = useRef(false);
  const committed = useRef("");
  const session = useRef("");
  const emit = useRef(onChange); emit.current = onChange;

  useEffect(() => { setSupported(!!getCtor()); return () => { listening.current = false; rec.current?.abort(); }; }, []);

  const join = (a: string, b: string) => [a.trim(), b.trim()].filter(Boolean).join(" ");

  const open = () => {
    const C = getCtor(); if (!C) return;
    const r = new C();
    r.continuous = true; r.interimResults = true; r.lang = navigator.language || "en-US";
    session.current = "";
    r.onresult = (e) => {
      let text = "";
      for (let i = 0; i < e.results.length; i++) text += e.results[i]![0].transcript;
      session.current = text;
      emit.current(join(committed.current, text).slice(0, 4000));
    };
    r.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") { listening.current = false; rec.current = null; setState("idle"); setShowHow(false); setBlocked(micGranted.current ? "unavailable" : "denied"); }
    };
    r.onend = () => {
      committed.current = join(committed.current, session.current); session.current = "";
      if (listening.current && rec.current === r) { try { open(); } catch { listening.current = false; setState("idle"); } }
    };
    rec.current = r;
    r.start();
  };

  const start = async () => {
    setState("asking"); setShowHow(false);
    micGranted.current = await requestMic();
    if (!micGranted.current) { setState("idle"); setBlocked("denied"); return; }
    setBlocked(false);
    committed.current = value; listening.current = true;
    try { open(); setState("listening"); } catch { listening.current = false; setState("idle"); setBlocked("unavailable"); }
  };

  const finish = async () => {
    listening.current = false;
    const r = rec.current; rec.current = null;
    try { r?.stop(); } catch { /* already stopped */ }
    const spoken = join(committed.current, session.current); committed.current = spoken; session.current = "";
    emit.current(spoken);
    if (!spoken) { setState("idle"); return; }
    setState("tidying");
    try { const { text } = await tidyDictation({ data: { text: spoken.slice(0, 4000) } }); emit.current(text); } catch { /* keep raw text */ }
    setState("idle");
  };

  if (!supported) return null;
  return <>
    <Button variant="quiet" type="button" className={`practice-mic${state === "listening" ? " is-listening" : ""}`} disabled={state === "tidying" || state === "asking"} aria-pressed={state === "listening"} onClick={() => state === "listening" ? void finish() : void start()}>
      {state === "listening" ? <><Square size={13} /> Done speaking</> : state === "tidying" ? <><Loader2 size={14} className="animate-spin" /> Tidying up…</> : <><Mic size={15} /> Speak your answer</>}
    </Button>
    <span className="sr-only" aria-live="polite">{state === "listening" ? "Listening. Your words will appear in the answer field." : state === "tidying" ? "Tidying up your answer." : ""}</span>
    <Dialog open={!!blocked} onOpenChange={o => { if (!o) setBlocked(false); }}>
      <DialogContent className="practice-mic-dialog">
        <DialogHeader>
          <DialogTitle>{blocked === "unavailable" ? "We couldn’t start voice input." : "We couldn’t turn on your microphone."}</DialogTitle>
          <DialogDescription>{blocked === "unavailable"
            ? "Your microphone is allowed, but this browser window wouldn’t let us start listening. This often happens inside an app’s built-in browser or preview. Opening the page in Safari or Chrome usually fixes it."
            : "Your browser blocked microphone access, so we can’t hear your answer yet. You can allow it in your settings and try again."}</DialogDescription>
        </DialogHeader>
        {showHow ? <ol>{(blocked === "unavailable" ? ["Copy this page’s address or tap the share icon.", "Open it in Safari or Chrome.", "Tap Speak your answer and allow the microphone."] : micHelp()).map(step => <li key={step}>{step}</li>)}</ol>
          : <Button variant="quiet" className="practice-mic-secondary" type="button" onClick={() => setShowHow(true)}>Tap here to learn how to do it manually</Button>}
        <div className="grid gap-2 sm:grid-cols-2">
          <Button className="practice-mic-primary" type="button" onClick={() => void start()}>Try again</Button>
          <Button variant="quiet" className="practice-mic-secondary" type="button" onClick={() => setBlocked(false)}>I’ll type instead</Button>
        </div>
      </DialogContent>
    </Dialog>
  </>;
}
