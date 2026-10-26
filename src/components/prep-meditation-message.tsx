import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { consumePrepArrival } from "@/lib/callprep";

export function PrepMeditationMessage() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    try { if (consumePrepArrival(sessionStorage)) setOpen(true); } catch { /* Storage may be unavailable. */ }
  }, []);
  return <Dialog open={open} onOpenChange={setOpen}>
    <DialogContent className="prep-meditation-message">
      <DialogTitle className="prep-message-title">Thank you for committing to something meaningful for yourself.</DialogTitle>
      <DialogDescription className="prep-message-copy">I can't wait to teach you the Mystic Method.</DialogDescription>
      <p className="prep-signature">Mystic</p>
      <p className="prep-message-meditation">Take a few minutes to listen to this short guided meditation before the call, to get into a good positive headspace.</p>
      <Button className="prep-message-listen" onClick={() => setOpen(false)}>Listen to the meditation</Button>
    </DialogContent>
  </Dialog>;
}