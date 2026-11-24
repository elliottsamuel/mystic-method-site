import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { MYSTIC_METHOD_STEPS } from "@/components/pmf-method-sheet";

/** Bottom sheet explaining all five Mystic Method steps. */
export function MysticMethodSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return <Sheet open={open} onOpenChange={value => { if (!value) onClose(); }}>
    <SheetContent side="bottom" className="ls-method-sheet" onOpenAutoFocus={event => event.preventDefault()}>
      <SheetTitle className="ls-method-title">The Mystic Method</SheetTitle>
      <SheetDescription className="ls-method-intro">A simple 5-step process for finding an intuitive path towards your goals.</SheetDescription>
      <ol className="ls-method-steps">
        {MYSTIC_METHOD_STEPS.map((step, i) => <li key={step.title}>
          <img src={step.image} alt="" width={1024} height={1024} loading="lazy" decoding="async" />
          <div><h3><span>{String(i + 1).padStart(2, "0")}</span> {step.title}</h3><p>{step.body}</p></div>
        </li>)}
      </ol>
    </SheetContent>
  </Sheet>;
}
