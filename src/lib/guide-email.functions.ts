import { createServerFn } from "@tanstack/react-start";
import { liveEmailSchema, LIVE_SIGNUP_INTEREST } from "./live";
import { HOLIDAY_GUIDE_URL } from "./guide";

export const sendHolidayGuide = createServerFn({ method: "POST" })
  .inputValidator((data: { email: string }) => ({
    email: liveEmailSchema.parse(data.email).toLowerCase(),
  }))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: signup, error } = await supabaseAdmin
      .from("waitlist_signups")
      .select("id")
      .eq("email", data.email)
      .eq("interest", LIVE_SIGNUP_INTEREST)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error || !signup) return { sent: false };

    try {
      const { sendTemplateEmail } = await import("./email-templates/send-email");
      const result = await sendTemplateEmail("holiday-guide", data.email, {
        senderName: "The Mystic",
        templateData: { guideUrl: HOLIDAY_GUIDE_URL },
        idempotencyKey: `holiday-guide-${signup.id}`,
      });
      return { sent: result.sent };
    } catch {
      console.error("Holiday guide email could not be sent");
      return { sent: false };
    }
  });
