import { createServerFn } from "@tanstack/react-start";
import { liveEmailSchema } from "./live";
import { getNextCall } from "./call-schedule";

const SOURCE_LABELS: Record<string, string> = {
  "ig-dm-follower": "Instagram DM (new follower)",
  "ig-comment-mystic": "Instagram comment (\"Mystic\")",
  "ig-bio": "Instagram bio / direct link",
  substack: "Substack",
};
const clean = (v: unknown, max: number) => typeof v === "string" ? v.trim().toLowerCase().replace(/[^a-z0-9_.-]/g, "").slice(0, max) : "";

export const sendLiveWelcome = createServerFn({ method: "POST" })
  .inputValidator((data: { email: string; source?: string; device?: string; referrer?: string }) => ({
    email: liveEmailSchema.parse(data.email).toLowerCase(),
    source: clean(data.source, 40) || "ig-bio",
    device: clean(data.device, 12),
    referrer: clean(data.referrer, 80),
  }))
  .handler(async ({ data }) => {
    const call = getNextCall();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin.from("waitlist_signups").select("id, created_at, interest").eq("email", data.email).order("created_at", { ascending: true });
    const signup = rows?.[0];
    if (error || !signup) return { sent: false };
    const time = new Date().toLocaleString("en-US", { timeZone: "America/Los_Angeles", dateStyle: "medium", timeStyle: "short" }) + " PT";
    const details = [
      `Channel: ${SOURCE_LABELS[data.source] ?? data.source} (ref=${data.source})`,
      `Call: ${call.label}`,
      `Status: ${rows.length > 1 ? `Returning — ${rows.length} sign-ups since ${new Date(signup.created_at).toLocaleDateString("en-US", { timeZone: "America/Los_Angeles" })} (${[...new Set(rows.map(r => r.interest))].join(", ")})` : "First-time sign-up"}`,
      `Signed up: ${time}`,
      data.device ? `Device: ${data.device}` : "",
      data.referrer ? `Referrer: ${data.referrer}` : "",
    ].filter(Boolean).join("\n");
    const { notifyOwner } = await import("./owner-alert.server");
    await notifyOwner({ kind: "signup", email: data.email, source: `Free live call — ${SOURCE_LABELS[data.source] ?? data.source}`, message: details }, `owner-signup-${signup.id}-${call.label}`);
    const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
    try {
      const result = await sendTemplateEmail("live-welcome", data.email, {
        senderName: "The Mystic",
        templateData: { callLabel: call.label, pending: Boolean(call.pending) },
        idempotencyKey: `live-welcome-${signup.id}-${call.label}`,
      });
      return { sent: result.sent };
    } catch {
      console.error("Live invitation welcome could not be sent");
      return { sent: false };
    }
  });
