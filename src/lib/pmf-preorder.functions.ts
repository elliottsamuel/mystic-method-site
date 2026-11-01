import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { pmfCartTotals } from "./pmf-program";
import type { Database } from "@/integrations/supabase/types";

const input = z.object({
  email: z.string().trim().email().max(255).transform(value => value.toLowerCase()),
  courses: z.array(z.number().int().min(1).max(5)).min(1).max(5),
});

/** Saves a course pre-order privately (insert-only) and alerts the owner; payment follows by email. */
export const submitPmfPreorder = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => input.parse(data))
  .handler(async ({ data }) => {
    const url = process.env["SUPABASE_URL"];
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!url || !key) return { saved: false };
    const client = createClient<Database>(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (req, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(req, { ...init, headers });
      } },
    });
    const courses = [...new Set(data.courses)].sort();
    const totals = pmfCartTotals(courses);
    const { error } = await client.from("pmf_course_preorders").insert({ email: data.email, courses, total: totals.preorder });
    if (!error) {
      const { notifyOwner } = await import("./owner-alert.server");
      const { PMF_PROGRAM } = await import("./pmf-program");
      const names = PMF_PROGRAM.weeks.filter(w => courses.includes(w.step)).map(w => w.title).join(", ");
      await notifyOwner({ kind: "preorder", email: data.email, source: "Purpose, Motion, Fire courses", message: `${names} — $${totals.preorder}` });
    }
    return { saved: !error };
  });
