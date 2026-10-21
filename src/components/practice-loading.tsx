import { useEffect, useRef } from "react";

/**
 * A slowly self-drawing harmonograph: three decaying pendulum traces printed in
 * translucent inks with slight misregistration, like a risograph of Chladni-style
 * resonance. Each figure draws, rests, dissolves, and returns with new ratios.
 */
export function PracticeLoading({ label }: { label: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const styles = getComputedStyle(el);
    const inks = ["--practice-pink", "--practice-cyan", "--brand-yellow"].map(v => styles.getPropertyValue(v).trim() || "#fff");
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const size = 240;
    el.width = size * dpr; el.height = size * dpr;
    ctx.scale(dpr, dpr);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ratios = [[2, 3], [3, 4], [3, 5], [4, 5], [2, 5], [5, 6]];
    let figure = 0, t = 0, frame = 0, params = make(0);
    function make(n: number) {
      const [a = 2, b = 3] = ratios[n % ratios.length] ?? [];
      return inks.map((_, i) => ({ a: a + i * 0.004, b: b - i * 0.003, p1: n + i * 0.5, p2: n * 1.3 + i, dx: (i - 1) * 1.6, dy: (1 - i) * 1.2 }));
    }
    const point = (q: (typeof params)[number], s: number) => {
      const d = Math.exp(-s * 0.012);
      return [size / 2 + q.dx + 92 * d * Math.sin(q.a * s + q.p1) * Math.cos(s * 0.007), size / 2 + q.dy + 92 * d * Math.sin(q.b * s + q.p2)];
    };
    const draw = (from: number, to: number) => {
      ctx.globalCompositeOperation = "screen";
      ctx.lineWidth = 0.9;
      params.forEach((q, i) => {
        ctx.strokeStyle = inks[i]!; ctx.globalAlpha = 0.5;
        ctx.beginPath();
        for (let s = from; s <= to; s += 0.02) { const [x, y] = point(q, s); s === from ? ctx.moveTo(x!, y!) : ctx.lineTo(x!, y!); }
        ctx.stroke();
      });
    };
    if (reduced) { draw(0, 90); return; }
    const tick = () => {
      if (t < 140) { const next = t + 0.9; draw(t, next); t = next; }
      else if (t < 190) { ctx.globalCompositeOperation = "destination-out"; ctx.globalAlpha = 0.06; ctx.fillRect(0, 0, size, size); t += 1; }
      else { ctx.clearRect(0, 0, size, size); figure += 1; params = make(figure); t = 0; }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);
  return <div className="practice-loading" role="status">
    <div className="practice-art" aria-hidden="true"><canvas ref={canvas} className="practice-harmonograph" /></div>
    <span className="sr-only">{label}</span>
  </div>;
}
