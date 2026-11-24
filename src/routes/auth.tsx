import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useSession } from "@/hooks/use-session";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import "@/todo.css";

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>): { mode: "signup" | "signin"; next: "app" | "call" } => ({ mode: search['mode'] === "signin" ? "signin" : "signup", next: search['next'] === "call" ? "call" : "app" }),
  head: () => ({
    meta: [
      { title: "Sign in · The Mystic Method" },
      { name: "description", content: "Create your free Mystic Method account or sign in to your daily list." },
      { property: "og:title", content: "Sign in · The Mystic Method" },
      { property: "og:description", content: "Create your free Mystic Method account or sign in." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

const G = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>';

function AuthPage() {
  const session = useSession();
  const navigate = useNavigate();
  const search = Route.useSearch();
  const reduced = useReducedMotion();
  const [mode, setMode] = useState<"signup" | "signin" | "forgot">(search.mode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => { if (session) void navigate({ to: "/tasks", search: { call: search.next === "call" }, replace: true }); }, [session, navigate, search.next]);
  useEffect(() => { setMode(search.mode); }, [search.mode]);
  function changeMode(next: "signup" | "signin" | "forgot") { setMsg(null); setMode(next); }

  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setMsg(null);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/tasks${search.next === "call" ? "?call=true" : ""}` } });
        setMsg(error ? error.message : "Check your email to confirm your account, then come back here.");
      } else if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) setMsg(error.message);
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
        setMsg(error ? error.message : "If that email has an account, a reset link is on its way.");
      }
    } finally { setBusy(false); }
  }

  async function google() {
    const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: `${window.location.origin}/auth?next=${search.next}` });
    if (r.error) setMsg("Google sign-in didn't work. Please try again.");
  }

  const heading = mode === "signup" ? "Create your free account" : mode === "signin" ? "Welcome back" : "Reset your password";
  return (
    <main className="td"><div className="td-wrap">
      <header className="td-head"><Link to="/" className="td-brand">The Mystic Method</Link></header>
      <AnimatePresence mode="wait" initial={false}><motion.div key={mode} initial={{ opacity: 0, y: reduced ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduced ? 0 : -5 }} transition={{ duration: reduced ? 0 : .18 }}>
      <h1 className="td-title td-auth-title">{heading}</h1>
      <motion.div layout={!reduced} className="td-auth" transition={{ duration: .22 }}>
        {mode !== "forgot" && <>
          <Button type="button" variant="outline" className="td-google" onClick={google}>
            <span aria-hidden="true" style={{ width: 18, height: 18, display: "inline-flex" }} dangerouslySetInnerHTML={{ __html: G }} />
            Continue with Google
          </Button>
          <div className="td-or">or with email</div>
        </>}
        <form className="td-auth" onSubmit={submit}>
          <input className="td-field" type="email" required autoComplete="email" placeholder="Email" aria-label="Email" value={email} onChange={e => setEmail(e.target.value)} />
          {mode !== "forgot" && <input className="td-field" type="password" required minLength={6} autoComplete={mode === "signup" ? "new-password" : "current-password"} placeholder="Password" aria-label="Password" value={password} onChange={e => setPassword(e.target.value)} />}
          <Button type="submit" className="td-btn" disabled={busy}>{mode === "signup" ? "Create Account" : mode === "signin" ? "Sign In" : "Send reset link"}</Button>
        </form>
        {msg && <p className="td-msg" role="status">{msg}</p>}
        <p className="td-foot">
          {mode === "signup" && <>Have an account? <Button variant="link" className="td-link" onClick={() => changeMode("signin")}>Sign In</Button></>}
          {mode === "signin" && <><Button variant="link" className="td-link" onClick={() => changeMode("forgot")}>Forgot password?</Button> · <Button variant="link" className="td-link" onClick={() => changeMode("signup")}>Create Account</Button></>}
          {mode === "forgot" && <Button variant="link" className="td-link" onClick={() => changeMode("signin")}>Back to sign in</Button>}
        </p>
      </motion.div></motion.div></AnimatePresence>
    </div></main>
  );
}
