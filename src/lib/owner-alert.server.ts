// Signup reporting is daily; explicit presenter/pre-order alerts remain immediate.
const OWNER_EMAIL = "elliottlemberger@gmail.com";

export async function notifyOwner(data: { kind: "signup" | "presenter" | "preorder"; email: string; name?: string; source?: string; message?: string }, idempotencyKey?: string) {
  if (data.kind === "signup" || data.email.toLowerCase() === OWNER_EMAIL) return;
  try {
    const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
    await sendTemplateEmail("owner-alert", "guide@midlife-mystic.com", { senderName: "The Mystic Method", templateData: data, ...(idempotencyKey ? { idempotencyKey } : {}) });
  } catch (error) {
    console.error("owner alert failed", error);
  }
}
