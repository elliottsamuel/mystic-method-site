import { useEffect, useRef, useState } from "react";
import { Mic, Square, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { tidyDictation } from "@/lib/tidy-dictation.functions";

type Recognition = { continuous: boolean; interimResults: boolean; lang: string; start(): void; stop(): void; onresult: ((e: { resultIndex: number; results: ArrayLike<{ 0: { transcript: string }; isFinal: boolean }> }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null };

/** Live speech-to-text into a field via the browser's speech recognition, then an AI tidy pass when speaking stops. */
export function DictationButton({ value, onChange }: { value: string; onChange: (text: string) => void }) {
  const [supported, setSupported] = useState(false);
  const [state, setState] = useState<"idle" | "listening" | "tidying">("idle");
  const rec = useRef<Recognition | null>(null);
  const base = useRef("");
  const finalText = useRef("");
  const latest = useRef("");

  useEffect(() => {
    const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
    setSupported(!!(w.SpeechRecognition || w.webkitSpeechRecognition));
    return () => rec.current?.stop();
  }, []);

  const start = () => {
    const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) return;
    const r = new Ctor();
    r.continuous = true; r.interimResults = true; r.lang = navigator.language || "en-US";
    base.current = value.trim() ? value.trim() + " " : "";
    finalText.current = ""; latest.current = value;
    r.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i]!;
        if (res.isFinal) finalText.current += res[0].transcript + " ";
        else interim += res[0].transcript;
      }
      latest.current = (base.current + finalText.current + interim).slice(0, 4000);
      onChange(latest.current);
    };
    r.onerror = () => {};
    r.onend = async () => {
      rec.current = null;
      const spoken = latest.current.trim();
      if (!finalText.current.trim() || !spoken) { setState("idle"); return; }
      setState("tidying");
      try { const { text } = await tidyDictation({ data: { text: spoken } }); onChange(text); } catch { onChange(spoken); }
      setState("idle");
    };
    rec.current = r;
    r.start();
    setState("listening");
  };

  if (!supported) return null;
  return <Button variant="quiet" type="button" className={`practice-mic${state === "listening" ? " is-listening" : ""}`} disabled={state === "tidying"} aria-pressed={state === "listening"} onClick={() => state === "listening" ? rec.current?.stop() : start()}>
    {state === "listening" ? <><Square size={14} /> Done speaking</> : state === "tidying" ? <><Loader2 size={15} className="animate-spin" /> Tidying up…</> : <><Mic size={16} /> Speak your answer</>}
  </Button>;
}
