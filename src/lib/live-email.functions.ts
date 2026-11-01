import { createServerFn } from "@tanstack/react-start";
import { liveEmailSchema } from "./live";
import { NEXT_CALL_LABEL } from "./callprep";

export const sendLiveWelcome = createServerFn({ method: "POST" })
  .inputValidator((data: { email: string }) => ({ email: liveEmailSchema.parse(data.email).toLowerCase() }))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: signup, error } = await supabaseAdmin.from("waitlist_signups").select("id").eq("email", data.email).limit(1).maybeSingle();
    if (error || !signup) return { sent: false };
    const { notifyOwner } = await import("./owner-alert.server");
    await notifyOwner({ kind: "signup", email: data.email, source: "Free live call" }, `owner-signup-${signup.id}-${NEXT_CALL_LABEL}`);
    // Registered addresses only; one welcome per signup per scheduled call, including retries.
    const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
    try {
      const result = await sendTemplateEmail("live-welcome", data.email, {
        senderName: "The Mystic",
        idempotencyKey: `live-welcome-${signup.id}-${NEXT_CALL_LABEL}`,
      });
      return { sent: result.sent };
    } catch {
      console.error("Live invitation welcome could not be sent");
      return { sent: false };
    }
  });