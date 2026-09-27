import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const contestantSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(320).transform((value) => value.toLowerCase()),
  challenge: z.string().trim().min(1).max(500),
});

const audienceSchema = z.object({
  email: z.string().trim().email().max(320).transform((value) => value.toLowerCase()),
});

async function insertPublicRow(table: string, body: Record<string, string>) {
  const baseUrl = process.env["SUPABASE_URL"]!;
  const apiKey = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  const response = await fetch(`${baseUrl}/rest/v1/${table}`, {
    method: "POST",
    headers: {
      apikey: apiKey,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error("Submission could not be saved");
}

export const joinShowAudience = createServerFn({ method: "POST" })
  .inputValidator((data) => audienceSchema.parse(data))
  .handler(async ({ data }) => {
    await insertPublicRow("waitlist_signups", { email: data.email, interest: "show-live-audience" });
    return { ok: true };
  });

export const applyToShow = createServerFn({ method: "POST" })
  .inputValidator((data) => contestantSchema.parse(data))
  .handler(async ({ data }) => {
    await insertPublicRow("show_contestant_applications", data);
    return { ok: true };
  });