import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const input = z.object({ email: z.string().trim().email().max(255), name: z.string().trim().max(80).optional() });

export const sendDeltaWelcome = createServerFn({ method: "POST" })
  .inputValidator((data: { email: string; name?: string | undefined }) => input.parse(data))
  .handler(async ({ data }) => {
    const email = data.email.toLowerCase();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    // Only send to addresses that actually signed up for Delta Bridging.
    const { data: signup, error } = await supabaseAdmin.from("delta_bridging_signups").select("id").eq("email", email).limit(1).maybeSingle();
    if (error || !signup) return { sent: false };
    const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
    try {
      const result = await sendTemplateEmail("delta-welcome", email, {
        senderName: "Delta Bridging",
        templateData: data.name ? { name: data.name } : {},
        idempotencyKey: `delta-welcome-${signup.id}`,
      });
      return { sent: result.sent };
    } catch {
      console.error("Delta Bridging welcome could not be sent");
      return { sent: false };
    }
  });
