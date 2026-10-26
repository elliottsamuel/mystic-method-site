import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/email-test")({
  server: {
    handlers: {
      POST: async () => {
        const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
        const result = await sendTemplateEmail("call-prep-reminder", "elliottlemberger@gmail.com");
        return Response.json(result);
      },
    },
  },
});
