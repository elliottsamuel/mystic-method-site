import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { noteDelivery, replayNoteSchema, replayIdSchema } from "./replay-notes";

export const saveReplayNote = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => replayNoteSchema.parse(input))
  .handler(async ({ data }) => {
    const url = process.env["SUPABASE_URL"];
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!url || !key) return { saved: false, copySent: false, ownerSent: false };
    const client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      } },
    });
    const delivery = noteDelivery(data);
    const { error } = await client.from("replay_notes").insert({ id: data.id, replay_id: data.replayId, session_id: data.sessionId, note: data.note, email: data.email || null, share_with_mystic: delivery.owner, video_seconds: data.videoSeconds, share_with_students: data.shareWithStudents });
    if (error) {
      console.error("Replay note save failed", error.code);
      return { saved: false, copySent: false, ownerSent: false };
    }
    const { sendTemplateEmail } = await import("./email-templates/send-email");
    const send = async (template: string) => {
      try { return (await sendTemplateEmail(template, data.email || "", { templateData: { note: data.note, email: data.email, shared: delivery.owner, sharedWithStudents: data.shareWithStudents, videoSeconds: data.videoSeconds, replayId: data.replayId }, idempotencyKey: `${template}-${data.id}`, ...(template === "replay-note-owner" && data.email ? { replyTo: data.email } : {}) })).sent; }
      catch (error) { console.error("Replay note email failed", error instanceof Error ? error.name : "Email error"); return false; }
    };
    const [copySent, ownerSent] = await Promise.all([delivery.copy ? send("replay-note-copy") : false, delivery.owner ? send("replay-note-owner") : false]);
    return { saved: true, copySent, ownerSent };
  });

export const getStudentReplayNotes = createServerFn({ method: "GET" }).inputValidator((input: unknown) => replayIdSchema.parse(input)).handler(async ({ data: replayId }) => {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Student notes unavailable");
  const client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
      headers.set("apikey", key);
      return fetch(input, { ...init, headers });
    } },
  });
  const { data, error } = await client.rpc("replay_student_notes", { p_replay_id: replayId });
  if (error) throw new Error("Student notes unavailable");
  return (data || []) as { id: string; note: string; video_seconds: number; created_at: string }[];
});