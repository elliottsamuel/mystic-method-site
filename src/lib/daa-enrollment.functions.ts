import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";

const schema = z.object({
  email: z.string().trim().email().max(255).transform(v => v.toLowerCase()),
});

const KIT = "https://api.convertkit.com/v3";
const TAG = "DAA Enrollment Details";

async function subscribeToKit(email: string) {
  const secret = process.env["KIT_API_SECRET"];
  if (!secret) return;
  try {
    const res = await fetch(`${KIT}/tags?api_secret=${encodeURIComponent(secret)}`);
    if (!res.ok) throw new Error(`Kit tags failed [${res.status}]: ${await res.text()}`);
    const { tags } = (await res.json()) as { tags: { id: number; name: string }[] };
    let id = tags.find(t => t.name === TAG)?.id;
    if (!id) {
      const created = await fetch(`${KIT}/tags`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ api_secret: secret, tag: { name: TAG } }) });
      if (!created.ok) throw new Error(`Kit tag create failed [${created.status}]: ${await created.text()}`);
      id = ((await created.json()) as { id: number }).id;
    }
    const sub = await fetch(`${KIT}/tags/${id}/subscribe`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ api_secret: secret, email }) });
    if (!sub.ok) console.error(`Kit subscribe failed [${sub.status}]: ${await sub.text()}`);
  } catch (error) {
    console.error("Kit subscribe error", error);
  }
}

export const submitDaaEnrollmentRequest = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => schema.parse(input))
  .handler(async ({ data }) => {
    const url = process.env["SUPABASE_URL"];
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!url || !key) return { saved: false, sent: false };
    const client = createClient<Database>(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      } },
    });
    // Existing waitlist category; DAA attribution stays in the owner alert and Kit tag.
    const { error } = await client.from("waitlist_signups").insert({ email: data.email, interest: "general" });
    if (error && error.code !== "23505") { console.error("enrollment request insert failed", error); return { saved: false, sent: false }; }
    const { sendTemplateEmail } = await import("./email-templates/send-email");
    const { notifyOwner } = await import("./owner-alert.server");
    const [emailResult] = await Promise.all([
      sendTemplateEmail("daa-enrollment-details", data.email, { idempotencyKey: `daa-enrollment-${data.email}` }).catch(error => { console.error("enrollment email failed", error); return { sent: false as const }; }),
      notifyOwner({ kind: "signup", email: data.email, source: "Design an App in 5 Weeks: enrollment details" }),
      subscribeToKit(data.email),
    ]);
    return { saved: true, sent: emailResult.sent };
  });
