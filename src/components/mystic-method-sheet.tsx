import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { MYSTIC_METHOD_STEPS } from "@/components/pmf-method-sheet";

/** Centered modal listing the five Mystic Method steps (number, title, illustration). */
export function MysticMethodSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return <Dialog open={open} onOpenChange={value => { if (!value) onClose(); }}>
    <DialogContent className="ls-method-sheet" onOpenAutoFocus={event => event.preventDefault()}>
      <DialogTitle className="ls-method-title">The Mystic Method</DialogTitle>
      <DialogDescription className="sr-only">The five steps of The Mystic Method.</DialogDescription>
      <ol className="ls-method-steps">
        {MYSTIC_METHOD_STEPS.map((step, i) => <li key={step.title}>
          <img src={step.image} alt="" width={1024} height={1024} loading="lazy" decoding="async" />
          <div><h3><span>{String(i + 1).padStart(2, "0")}</span> {step.title.split(" ")[0]}</h3><p>{step.title}</p></div>
        </li>)}
      </ol>
    </DialogContent>
  </Dialog>;
}
