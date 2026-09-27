import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

const contestantSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(320).transform((value) => value.toLowerCase()),
  challenge: z.string().trim().min(1).max(500),
});

export const applyToShow = createServerFn({ method: "POST" })
  .inputValidator((data) => contestantSchema.parse(data))
  .handler(async ({ data }) => {
    const client = createClient(
      process.env["SUPABASE_URL"]!,
      process.env["SUPABASE_PUBLISHABLE_KEY"]!,
      { auth: { storage: undefined, persistSession: false, autoRefreshToken: false } },
    );
    const { error } = await client.from("show_contestant_applications").insert(data);
    if (error) throw new Error("Application could not be saved");
    return { ok: true };
  });