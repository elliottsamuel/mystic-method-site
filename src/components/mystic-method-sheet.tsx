import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useEffect } from "react";
import { MYSTIC_METHOD_STEPS } from "@/components/pmf-method-sheet";

/** Centered modal listing the five Mystic Method steps (number, title, illustration). */
export function MysticMethodSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  // Warm the illustrations after page load so the modal opens fully drawn.
  useEffect(() => {
    const warm = () => MYSTIC_METHOD_STEPS.forEach(step => { const img = new Image(); img.decoding = "async"; img.src = step.image; void img.decode().catch(() => undefined); });
    const id = setTimeout(warm, 1200); return () => clearTimeout(id);
  }, []);
  return <Dialog open={open} onOpenChange={value => { if (!value) onClose(); }}>
    <DialogContent className="ls-method-sheet" onOpenAutoFocus={event => event.preventDefault()}>
      <DialogTitle className="ls-method-title">The Mystic Method</DialogTitle>
      <DialogDescription className="ls-method-intro">The Mystic Method is a simple 5-step process for doing your best work.</DialogDescription>
      <ol className="ls-method-steps">
        {MYSTIC_METHOD_STEPS.map((step, i) => <li key={step.title}>
          <img src={step.image} alt="" width={1024} height={1024} decoding="async" />
          <div><h3><span>{String(i + 1).padStart(2, "0")}</span> {step.title.split(" ")[0]}</h3><p>{step.title}</p></div>
        </li>)}
      </ol>
      <a className="ls-method-try" href="/app" target="_blank" rel="noopener noreferrer">Try it</a>
    </DialogContent>
  </Dialog>;
}
