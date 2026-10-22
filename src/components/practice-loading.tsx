import { useEffect, useRef, useState } from "react";

const GLYPHS = "▚▞▘▝▓░⌁∴◊※";

/** A continuous ink line wanders between softly rounded random destinations. */
export function PracticeLoading({ label }: { label: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [display, setDisplay] = useState("Synthesizing");
  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const size = 240;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    el.width = size * dpr; el.height = size * dpr;
    ctx.scale(dpr, dpr);
    const styles = getComputedStyle(el);
    ctx.strokeStyle = styles.getPropertyValue("--brand-yellow").trim();
    ctx.lineWidth = 1.6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    let x = 120, y = 120, angle = Math.random() * Math.PI * 2;
    let target = { x: 30 + Math.random() * 180, y: 30 + Math.random() * 180 };
    let frame = 0, previous = 0;
    const draw = (distance: number) => {
      const desired = Math.atan2(target.y - y, target.x - x);
      const difference = Math.atan2(Math.sin(desired - angle), Math.cos(desired - angle));
      angle += Math.max(-.055, Math.min(.055, difference));
      const nx = x + Math.cos(angle) * distance, ny = y + Math.sin(angle) * distance;
      ctx.globalCompositeOperation = "destination-out";
      ctx.globalAlpha = .004;
      ctx.fillRect(0, 0, size, size);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = .9;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(nx, ny); ctx.stroke();
      x = nx; y = ny;
      if (Math.hypot(target.x - x, target.y - y) < 24) target = { x: 30 + Math.random() * 180, y: 30 + Math.random() * 180 };
      if (x < 14 || x > 226 || y < 14 || y > 226) { target = { x: 120, y: 120 }; angle = Math.atan2(120 - y, 120 - x); }
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      for (let i = 0; i < 240; i++) draw(1.5);
      return;
    }
    const tick = (now: number) => {
      const elapsed = previous ? Math.min(now - previous, 40) : 16;
      previous = now;
      if (!document.hidden) draw(elapsed * .075);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const word = "Synthesizing";
    let timer: number;
    const scramble = () => {
      const i = Math.floor(Math.random() * word.length);
      setDisplay(word.slice(0, i) + GLYPHS[Math.floor(Math.random() * GLYPHS.length)] + word.slice(i + 1));
      timer = window.setTimeout(() => {
        setDisplay(word);
        timer = window.setTimeout(scramble, 500 + Math.random() * 1600);
      }, 80 + Math.random() * 140);
    };
    timer = window.setTimeout(scramble, 700);
    return () => clearTimeout(timer);
  }, []);
  return <div className="practice-loading" role="status">
    <div className="practice-art" aria-hidden="true">
      <canvas ref={canvas} className="practice-harmonograph" />
      <p className="practice-synthesizing">{display}</p>
    </div>
    <span className="sr-only">{label}</span>
  </div>;
}
