import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { sessionId, track } from "@/lib/track";

export function ExperienceNote() {
  const [note, setNote] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = note.trim().slice(0, 4000);
    if (!text || state === "sending") return;
    setState("sending");
    const { error } = await supabase.from("experience_notes").insert({ note: text, session_id: sessionId() });
    if (error) { setState("error"); return; }
    track("experience_note_sent");
    setState("sent");
  };
  return <section className="practice-event practice-note" aria-labelledby="note-title">
    <h2 id="note-title">Send Mystic a note about your experience.</h2>
    {state === "sent" ? <p role="status">Thank you. Mystic will read every word.</p> : <form onSubmit={send}>
      <label htmlFor="experience-note" className="sr-only">Your note</label>
      <textarea id="experience-note" value={note} maxLength={4000} rows={4} onChange={(e) => setNote(e.target.value)} placeholder="What did you feel, notice, or love?" />
      {state === "error" && <p role="alert">That didn’t send. Please try again.</p>}
      <button type="submit" className="practice-next px-6" disabled={!note.trim() || state === "sending"}>{state === "sending" ? "Sending…" : "Send"}</button>
    </form>}
  </section>;
}
