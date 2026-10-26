import { useEffect, useRef, useState } from "react";
import { Mic, Square, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { tidyDictation } from "@/lib/tidy-dictation.functions";
import { createDictationSession, type SpeechRecognitionHandle } from "@/lib/dictation-session";

type Ctor = new () => SpeechRecognitionHandle;
const getCtor = () => { const w = window as unknown as { SpeechRecognition?: Ctor; webkitSpeechRecognition?: Ctor }; return w.SpeechRecognition || w.webkitSpeechRecognition; };

function micHelp() {
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(ua)) return ["Open the Settings app and scroll to Safari (or the browser you’re using).", "Tap Microphone and choose Allow, or tap “aA” in the address bar → Website Settings → Microphone → Allow.", "Come back here and tap Try again."];
  if (/Android/.test(ua)) return ["Tap the icon to the left of the web address.", "Tap Permissions → Microphone → Allow.", "Come back here and tap Try again."];
  return ["Click the icon to the left of the web address in your browser.", "Set Microphone to Allow for this site.", "Come back here and choose Try again."];
}

/**
 * Live speech-to-text into a field via browser speech recognition, then an AI tidy pass.
 * Keep listening across browser pauses, and drain final recognition results before tidying.
 */
export function DictationButton({ value, onChange }: { value: string; onChange: (text: string) => void }) {
  const [supported, setSupported] = useState(false);
  const [state, setState] = useState<"idle" | "asking" | "listening" | "finishing" | "tidying">("idle");
  const [blocked, setBlocked] = useState<false | "denied" | "unavailable" | "silent">(false);
  const [showHow, setShowHow] = useState(false);
  const rec = useRef<ReturnType<typeof createDictationSession> | null>(null);
  const generation = useRef(0);
  const latest = useRef(value); latest.current = value;
  const emit = useRef(onChange); emit.current = onChange;

  useEffect(() => { setSupported(!!getCtor()); return () => { generation.current++; rec.current?.abort(); }; }, []);

  const start = () => {
    const id = ++generation.current;
    setShowHow(false);
    setBlocked(false);
    const C = getCtor();
    if (!C) { setState("idle"); setBlocked("unavailable"); return; }
    rec.current = createDictationSession({
      create: () => new C(), language: navigator.language || "en-US", initial: latest.current,
      onText: text => { if (generation.current === id) { latest.current = text; emit.current(text); } },
      onError: error => {
        if (generation.current !== id) return;
        generation.current++;
        setState("idle"); setShowHow(false);
        rec.current = null;
        setBlocked(error === "not-allowed" || error === "service-not-allowed" ? "denied" : error === "no-results" ? "silent" : "unavailable");
      },
    });
    // Safari needs start() within the tap, with no awaited getUserMedia call or competing audio stream.
    try { rec.current.start(); setState("listening"); } catch { rec.current?.abort(); setState("idle"); setBlocked("unavailable"); }
  };

  const finish = async () => {
    const r = rec.current;
    if (!r) return;
    const id = generation.current;
    setState("finishing");
    const spoken = await r.stop();
    if (generation.current !== id) return;
    rec.current = null;
    latest.current = spoken;
    emit.current(spoken);
    if (!spoken) { setState("idle"); return; }
    setState("tidying");
    try {
      const { text } = await tidyDictation({ data: { text: spoken.slice(0, 4000) } });
      if (generation.current === id && latest.current === spoken) emit.current(text);
    } catch { /* keep raw text */ }
    if (generation.current === id) setState("idle");
  };

  if (!supported) return null;
  return <>
    <Button variant="quiet" type="button" className={`practice-mic${state === "listening" ? " is-listening" : ""}`} disabled={state === "tidying" || state === "asking" || state === "finishing"} aria-pressed={state === "listening"} onClick={() => state === "listening" ? void finish() : void start()}>
      {state === "listening" ? <><Square size={13} /> Done speaking</> : state === "finishing" ? <><Loader2 size={14} className="animate-spin" /> Finishing…</> : state === "tidying" ? <><Loader2 size={14} className="animate-spin" /> Tidying up…</> : <><Mic size={15} /> Speak your answer</>}
    </Button>
    <span className="sr-only" aria-live="polite">{state === "listening" ? "Listening. Your words will appear in the answer field." : state === "finishing" ? "Finishing your last words." : state === "tidying" ? "Tidying up your answer." : ""}</span>
    <Dialog open={!!blocked} onOpenChange={o => { if (!o) setBlocked(false); }}>
      <DialogContent className="practice-mic-dialog">
        <DialogHeader>
          <p className="practice-mic-badge" role="note"><strong>On Instagram?</strong> Instagram’s built-in browser can block the microphone. Tap ••• and choose “Open in external browser,” then speak your answers there.</p>
          <DialogTitle>{blocked === "silent" ? "No words came through." : blocked === "unavailable" ? "We couldn’t start voice input." : "We couldn’t turn on your microphone."}</DialogTitle>
          <DialogDescription>{blocked === "silent"
            ? "Your browser started voice input but didn’t send any words. Microphone permission alone doesn’t guarantee Safari’s speech recognition is available. Check that Siri and Dictation are enabled on your iPhone, and that you have an internet connection."
            : blocked === "unavailable"
            ? "Your microphone is allowed, but this browser window wouldn’t let us start listening. This often happens inside an app’s built-in browser or preview. Opening the page in Safari or Chrome usually fixes it."
            : "Your browser blocked microphone access, so we can’t hear your answer yet. You can allow it in your settings and try again."}</DialogDescription>
        </DialogHeader>
        {showHow ? <ol>{(blocked === "silent" ? ["On iPhone, open Settings → General → Keyboard and turn on Enable Dictation. Check Siri is enabled in Settings too.", "Open this page directly in Safari with an internet connection, rather than inside another app.", "Tap Try again and speak a short sentence. You can also use the microphone on your keyboard to dictate into the answer field."] : blocked === "unavailable" ? ["Copy this page’s address or tap the share icon.", "Open it in Safari or Chrome.", "Tap Speak your answer and allow the microphone."] : micHelp()).map(step => <li key={step}>{step}</li>)}</ol>
          : <Button variant="quiet" className="practice-mic-secondary" type="button" onClick={() => setShowHow(true)}>Tap here to learn how to do it manually</Button>}
        <div className="grid gap-2 sm:grid-cols-2">
          <Button className="practice-mic-primary" type="button" onClick={() => void start()}>Try again</Button>
          <Button variant="quiet" className="practice-mic-secondary" type="button" onClick={() => setBlocked(false)}>I’ll type instead</Button>
        </div>
      </DialogContent>
    </Dialog>
  </>;
}
