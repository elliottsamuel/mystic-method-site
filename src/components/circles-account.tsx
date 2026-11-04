import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { Button } from "@/components/ui/button";
import { track } from "@/lib/track";

function GoogleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" width="18" height="18">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

/** Full-screen account invitation: Google or email and password. */
export function AccountScreen({ onClose }: { onClose: () => void }) {
  const [mode, setMode] = useState<"signup" | "signin">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const google = async () => {
    setError("");
    track("app_account_google");
    const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: `${window.location.origin}/app` });
    if (result.error) setError("Google sign-in didn't go through. Please try again.");
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    if (mode === "signup") {
      const { data, error: err } = await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: `${window.location.origin}/app` } });
      if (err) setError(err.message);
      else if (!data.session) setSent(true);
      track("app_account_signup");
    } else {
      const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (err) setError(err.message);
    }
    setBusy(false);
  };

  return (
    <div className="account-screen" role="dialog" aria-modal="true" aria-label="Your account">
      <div className="account-card">
        <button type="button" className="library-close" aria-label="Close" onClick={onClose}><X aria-hidden="true" /></button>
        <p className="account-brand">The Mystic Method</p>
        {sent ? (
          <>
            <h2 className="account-title">Check your inbox.</h2>
            <p className="account-copy">We sent a confirmation link to <strong>{email}</strong>. Tap it and you'll land right back here, with everything saved.</p>
            <Button variant="ghost" className="guide-next" onClick={onClose}>Back to my circles</Button>
          </>
        ) : (
          <>
            <h2 className="account-title">{mode === "signup" ? "Keep every current flowing." : "Welcome back."}</h2>
            <p className="account-copy">
              {mode === "signup"
                ? "Your circles, currents and drops are precious. Create a free account to save them, pick up on any device, and watch yourself move from Point A to Point B."
                : "Sign in to pick up right where you left off."}
            </p>
            <button type="button" className="google-button" onClick={google}>
              <GoogleMark />
              <span>{mode === "signup" ? "Sign up with Google" : "Sign in with Google"}</span>
            </button>
            <div className="account-or"><span>or</span></div>
            <form className="account-form" onSubmit={submit}>
              <input className="priorities-input" type="email" required autoComplete="email" placeholder="Email" aria-label="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
              <input className="priorities-input" type="password" required minLength={6} autoComplete={mode === "signup" ? "new-password" : "current-password"} placeholder="Password" aria-label="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
              {error && <p className="account-error" role="alert">{error}</p>}
              <Button variant="ghost" className="guide-next account-submit" type="submit" disabled={busy}>
                {busy ? "One moment…" : mode === "signup" ? "Create an account" : "Sign in"}
              </Button>
            </form>
            <button type="button" className="guide-skip" onClick={() => { setMode(mode === "signup" ? "signin" : "signup"); setError(""); }}>
              {mode === "signup" ? "Already have an account? Sign in" : "New here? Create an account"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
