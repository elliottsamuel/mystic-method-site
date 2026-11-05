import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getNextCall } from "./call-schedule";

const input = z.object({
  email: z.string().trim().email().max(255),
  toward: z.string().trim().max(200).optional().default(""),
  goal: z.string().trim().max(2000).optional().default(""),
  feeling: z.string().trim().max(2000).optional().default(""),
  present: z.string().trim().max(2000).optional().default(""),
});

/** Sends the one personalized welcome email for a practice signup that was just saved. */
export const sendPracticeWelcome = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => input.parse(data))
  .handler(async ({ data }) => {
    const email = data.email.toLowerCase();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    // Only send to an address that signed up in the last 15 minutes (prevents using this as an open relay).
    const since = new Date(Date.now() - 15 * 60_000).toISOString();
    const { data: row } = await supabaseAdmin.from("waitlist_signups").select("id, created_at").eq("email", email).order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (!row) return { sent: false as const };
    // A re-signup keeps its original row; refresh its timestamp so the send window covers it.
    if (row.created_at < since) {
      const { error: refreshError } = await supabaseAdmin.from("waitlist_signups").update({ created_at: new Date().toISOString() }).eq("id", row.id);
      if (refreshError) return { sent: false as const };
    }
    const { notifyOwner } = await import("./owner-alert.server");
    await notifyOwner({ kind: "signup", email, source: "Practice journey" }, `owner-signup-${row.id}`);
    const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
    try {
      const result = await sendTemplateEmail("practice-welcome", email, {
        templateData: { toward: data.toward, goal: data.goal, feeling: data.feeling, present: data.present, callLabel: getNextCall().label },
        idempotencyKey: `practice-welcome-${row.id}`,
      });
      // Until today's call starts (10 AM Pacific, Oct 26 2026), follow up with the call prep page.
      if (result.sent && Date.now() < Date.parse("2026-10-26T17:00:00Z")) {
        try {
          await sendTemplateEmail("call-prep-reminder", email, { idempotencyKey: `call-prep-reminder-${row.id}` });
        } catch (error) {
          console.error("call prep reminder failed", error);
        }
      }
      return { sent: result.sent };
    } catch (error) {
      console.error("practice welcome email failed", error);
      return { sent: false as const };
    }
  });
