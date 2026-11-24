import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import "@/todo.css";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Set a new password · The Mystic Method" },
      { name: "description", content: "Choose a new password for your Mystic Method account." },
      { property: "og:title", content: "Set a new password · The Mystic Method" },
      { property: "og:description", content: "Choose a new password for your account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPage,
});

function ResetPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  async function submit(e: FormEvent) {
    e.preventDefault();
    const { error } = await supabase.auth.updateUser({ password });
    if (error) setMsg(error.message); else void navigate({ to: "/tasks", replace: true });
  }
  return (
    <main className="td"><div className="td-wrap">
      <h1 className="td-title">Set a new password</h1>
      <form className="td-auth" onSubmit={submit}>
        <input className="td-field" type="password" required minLength={6} autoComplete="new-password" placeholder="New password" aria-label="New password" value={password} onChange={e => setPassword(e.target.value)} />
        <button className="td-btn">Save password</button>
        {msg && <p className="td-msg" role="status">{msg}</p>}
      </form>
    </div></main>
  );
}
