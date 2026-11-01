import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { presenterApplicationRecord, presenterApplicationSchema } from "./live-showcase";
import type { Database } from "@/integrations/supabase/types";

export const submitPresenterApplication = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => presenterApplicationSchema.parse(input))
  .handler(async ({ data }) => {
    const url = process.env["SUPABASE_URL"];
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!url || !key) return { saved: false };
    const client = createClient<Database>(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      } },
    });
    const record = presenterApplicationRecord(data);
    const { error } = await client.from("live_presenter_applications").insert(record);
    if (!error) {
      const { notifyOwner } = await import("./owner-alert.server");
      await notifyOwner({ kind: "presenter", email: record.email, name: record.name, message: record.message, source: "/live presenter application" });
    }
    return { saved: !error };
  });