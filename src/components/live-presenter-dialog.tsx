import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, Check, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { presenterApplicationSchema, SHOWCASE_PRESENTER_COUNT, SHOWCASE_VARIANT } from "@/lib/live-showcase";
import { submitPresenterApplication } from "@/lib/live-showcase.functions";
import { optOutIfOwner, track } from "@/lib/track";

export function LivePresenterDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState("");
  const submit = useServerFn(submitPresenterApplication);
  const apply = async (event: FormEvent) => {
    event.preventDefault();
    if (status !== "idle") return;
    const parsed = presenterApplicationSchema.safeParse({ name, email, message });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Please complete each field."); return; }
    optOutIfOwner(parsed.data.email);
    setStatus("saving"); setError("");
    try {
      const result = await submit({ data: parsed.data });
      if (!result.saved) throw new Error("Not saved");
      setStatus("saved");
      track("live_presenter_application_completed", { variant: SHOWCASE_VARIANT });
    } catch { setStatus("idle"); setError("We couldn’t send your application. Please try again."); }
  };
  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="live-presenter-sheet" overlayClassName="live-presenter-overlay" onOpenAutoFocus={event => event.preventDefault()}>
      {status === "saved" ? <>
        <Check size={28} aria-hidden="true" />
        <DialogTitle>Application received.</DialogTitle>
        <DialogDescription>Mystic will review your application and contact you by email if you’re selected. Thank you for sharing your work.</DialogDescription>
        <p className="live-application-note">Your application doesn’t register you for the call. Save your place on the page so you receive the call details.</p>
        <Button className="live-submit" onClick={() => onOpenChange(false)}>Back to the invitation <ArrowRight size={16} /></Button>
      </> : <>
        <DialogTitle>Presenter application</DialogTitle>
        <DialogDescription>I’m inviting {SHOWCASE_PRESENTER_COUNT} people to share what they do with everyone on the call. You’ll pitch your work to the group, and I’ll coach you live on communicating your value with greater clarity and confidence. Any field, any kind of work.</DialogDescription>
        <form className="live-form live-application-form" onSubmit={apply} noValidate>
          <div className="live-application-row">
            <div><label htmlFor="presenter-name">Name</label><input id="presenter-name" autoComplete="name" maxLength={100} value={name} onChange={event => setName(event.target.value)} required disabled={status === "saving"} /></div>
            <div><label htmlFor="presenter-email">Email</label><input id="presenter-email" type="email" autoComplete="email" maxLength={255} value={email} onChange={event => setEmail(event.target.value)} required disabled={status === "saving"} /></div>
          </div>
          <label htmlFor="presenter-message">How do you describe your work, and why do you want to be a presenter?</label>
          <textarea id="presenter-message" rows={4} maxLength={5000} value={message} onChange={event => setMessage(event.target.value)} required disabled={status === "saving"} />
          {error && <p className="live-error" role="alert">{error}</p>}
          <Button className="live-submit" type="submit" disabled={status === "saving"}>{status === "saving" ? <><LoaderCircle size={16} className="animate-spin" /> Sending…</> : <>Submit application <ArrowRight size={16} /></>}</Button>
          <p className="live-application-note">Your answers are private. Applying doesn’t guarantee a presenter spot or sign you up for updates.</p>
        </form>
      </>}
    </DialogContent>
  </Dialog>;
}