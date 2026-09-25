# Billowing cloud reveal

## What will change
- Keep the reveal photographic, but reshape it into several broad cloud banks instead of two large smoke images moving as solid sheets.
- Stagger the cloud banks from the bottom so they billow upward at different speeds, overlap naturally, and continue drifting gently after the screen fills.
- Remove the expensive live blur effects and use a smaller optimized copy of the same realistic texture to make the motion smoother.
- Preserve the written content, visible close control, side-tap dismissal, reverse closing motion, and reduced-motion behavior.

## Technical details
- Reuse one photographic smoke texture across all layers; no vector clouds or particle system.
- Animate only opacity and GPU-friendly transforms, with distinct scale, position, and timing per layer.
- Verify opening, settled motion, and closing on mobile and desktop.
