import { useEffect, useRef, useState } from "react";
import { Mic, Square, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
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
  const [blocked, setBlocked] = useState(false);
  const rec = useRef<Recognition | null>(null);
  const listening = useRef(false);
  const committed = useRef("");
  const session = useRef("");
  const emit = useRef(onChange); emit.current = onChange;
  const modalHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => { setSupported(!!getCtor()); return () => { listening.current = false; rec.current?.abort(); }; }, []);
  useEffect(() => {
    if (!blocked) return;
    modalHeading.current?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setBlocked(false); };
    addEventListener("keydown", key); return () => removeEventListener("keydown", key);
  }, [blocked]);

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
      if (e.error === "not-allowed" || e.error === "service-not-allowed") { listening.current = false; rec.current = null; setState("idle"); setBlocked(true); }
    };
    r.onend = () => {
      committed.current = join(committed.current, session.current); session.current = "";
      if (listening.current && rec.current === r) { try { open(); } catch { listening.current = false; setState("idle"); } }
    };
    rec.current = r;
    r.start();
  };

  const start = async () => {
    setState("asking");
    if (!(await requestMic())) { setState("idle"); setBlocked(true); return; }
    setBlocked(false);
    committed.current = value; listening.current = true;
    try { open(); setState("listening"); } catch { listening.current = false; setState("idle"); setBlocked(true); }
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
    {blocked && <div className="practice-mic-modal" role="dialog" aria-modal="true" aria-labelledby="mic-title" aria-describedby="mic-desc">
      <div>
        <h2 id="mic-title" tabIndex={-1} ref={modalHeading}>Let’s turn on your microphone.</h2>
        <p id="mic-desc">To speak your answer, this page needs permission to use your microphone. It looks like access is currently blocked.</p>
        <ol>{micHelp().map(step => <li key={step}>{step}</li>)}</ol>
        <Button className="practice-next" type="button" onClick={() => void start()}>Try again</Button>
        <Button variant="quiet" className="practice-back" type="button" onClick={() => setBlocked(false)} style={{ width: "100%", marginTop: 8 }}>I’ll type instead</Button>
      </div>
    </div>}
  </>;
}
