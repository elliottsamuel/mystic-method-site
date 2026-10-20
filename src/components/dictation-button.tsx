import { useEffect, useRef, useState } from "react";
import { Mic, Square, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { tidyDictation } from "@/lib/tidy-dictation.functions";

type Result = { 0: { transcript: string }; isFinal: boolean };
type Recognition = { continuous: boolean; interimResults: boolean; lang: string; start(): void; stop(): void; abort(): void; onresult: ((e: { results: ArrayLike<Result> }) => void) | null; onend: (() => void) | null; onerror: ((e: { error: string }) => void) | null };
type Ctor = new () => Recognition;
const getCtor = () => { const w = window as unknown as { SpeechRecognition?: Ctor; webkitSpeechRecognition?: Ctor }; return w.SpeechRecognition || w.webkitSpeechRecognition; };

/**
 * Live speech-to-text into a field via browser speech recognition. Each recognition session's text is
 * rebuilt from its full result list (robust to iOS re-sending results); sessions that end on their own
 * restart while listening. "Done" finalizes immediately rather than waiting for the engine's end event.
 */
export function DictationButton({ value, onChange }: { value: string; onChange: (text: string) => void }) {
  const [supported, setSupported] = useState(false);
  const [state, setState] = useState<"idle" | "listening" | "tidying">("idle");
  const [problem, setProblem] = useState("");
  const rec = useRef<Recognition | null>(null);
  const listening = useRef(false);
  const committed = useRef(""); // field text before speaking + text of finished sessions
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
      if (e.error === "not-allowed" || e.error === "service-not-allowed") { listening.current = false; setProblem("Microphone access is blocked. Allow it in your browser settings to speak your answer."); setState("idle"); }
    };
    r.onend = () => {
      committed.current = join(committed.current, session.current); session.current = "";
      if (listening.current && rec.current === r) { try { open(); } catch { listening.current = false; setState("idle"); } }
    };
    rec.current = r;
    r.start();
  };

  const start = () => {
    setProblem("");
    committed.current = value; listening.current = true;
    try { open(); setState("listening"); } catch { listening.current = false; setProblem("Speech input isn’t available right now."); }
  };

  const finish = async () => {
    listening.current = false;
    const r = rec.current; rec.current = null;
    try { r?.stop(); } catch { /* already stopped */ }
    const spoken = join(committed.current, session.current); committed.current = spoken; session.current = "";
    emit.current(spoken);
    if (!spoken || spoken === value.trim() && !spoken) { setState("idle"); return; }
    setState("tidying");
    try { const { text } = await tidyDictation({ data: { text: spoken.slice(0, 4000) } }); emit.current(text); } catch { /* keep raw text */ }
    setState("idle");
  };

  if (!supported) return null;
  return <>
    <Button variant="quiet" type="button" className={`practice-mic${state === "listening" ? " is-listening" : ""}`} disabled={state === "tidying"} aria-pressed={state === "listening"} onClick={() => state === "listening" ? void finish() : start()}>
      {state === "listening" ? <><Square size={13} /> Done speaking</> : state === "tidying" ? <><Loader2 size={14} className="animate-spin" /> Tidying up…</> : <><Mic size={15} /> Speak your answer</>}
    </Button>
    {problem && <p className="practice-error" role="alert">{problem}</p>}
  </>;
}
