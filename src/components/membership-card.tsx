import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import firePoster from "@/assets/mystic-fire-poster.jpg";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { track } from "@/lib/track";

/** Stay in practice by default; full membership details are an explicit new-window choice. */
export function MembershipCard({ from }: { from: string }) {
  const [open, setOpen] = useState(false);
  return <>
    <aside className="membership-card" aria-labelledby={`membership-card-${from}`}>
      <img className="membership-card-media" src={firePoster} alt="" aria-hidden="true" />
      <div className="membership-card-body">
        <h2 id={`membership-card-${from}`}>Learn about Mystic Method Membership</h2>
        <Button variant="secondary" className="membership-card-button" onClick={() => { setOpen(true); track("membership_card_tap", { from }); }}>Learn more<ArrowRight size={16} /></Button>
      </div>
    </aside>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="membership-summary">
        <DialogTitle>Mystic Method Membership</DialogTitle>
        <DialogDescription>Five programs, run one after another, to explore your life, work, healing, energy, and bliss—with Mystic and a community learning alongside you.</DialogDescription>
        <p>Each five-week program includes weekly live calls, Q&amp;A and recordings, a written guide, private chat, and group coaching.</p>
        <p>You’ll be able to learn more at the end of this flow.</p>
        <Button className="membership-summary-continue" onClick={() => setOpen(false)}>Continue my practice</Button>
        <Button asChild variant="link" className="membership-summary-link"><Link to="/membership" target="_blank" rel="noopener noreferrer" onClick={() => track("membership_details_tap", { from })}>I want to learn more now<ArrowRight size={16} /></Link></Button>
      </DialogContent>
    </Dialog>
  </>;
}
