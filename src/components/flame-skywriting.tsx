import { useEffect, useRef } from "react";
import { skywritingFrame } from "@/lib/skywriting-motion";

const sheets = Object.entries(import.meta.glob<{ default: { url: string } }>("../assets/skywriting/*.asset.json", { eager: true }))
  .sort(([a], [b]) => a.localeCompare(b)).map(([, asset]) => asset.default.url);
const WIDTH = 600, HEIGHT = 225;

/** Generated fire, with black removed offline into straight-alpha PNG sheets. */
export function FlameSkywriting() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext("2d");
    if (!context || !element) return;
    let alive = true, raf = 0, lastTime = 0, elapsed = 0;
    const images: HTMLImageElement[] = [];
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const draw = (frame: number, alpha: number) => {
      const image = images[Math.floor(frame / 20)];
      if (!image?.complete || !image.naturalWidth) return false;
      context.globalAlpha = alpha;
      const cell = frame % 20;
      context.drawImage(image, cell % 5 * WIDTH, Math.floor(cell / 5) * HEIGHT, WIDTH, HEIGHT, 0, 0, WIDTH, HEIGHT);
      return true;
    };
    const tick = (now: number) => {
      if (!alive) return;
      if (!lastTime) lastTime = now;
      const visible = element.getBoundingClientRect().bottom > 0 && Number(getComputedStyle(element.closest(".opening-paths") || element).opacity) > .01;
      if (visible && document.visibilityState === "visible") {
        const next = skywritingFrame(elapsed, reduced);
        const frame = Math.floor(next);
        // Wide gaussian temporal blend calms the footage's flame flicker.
        const samples = reduced ? [{ frame, weight: 1 }] : [-4, -3, -2, -1, 0, 1, 2, 3, 4].map(offset => {
          const distance = offset - (next - frame);
          return { frame: Math.min(295, Math.max(0, frame + offset)), weight: Math.exp(-(distance * distance) / 8) };
        }).map((sample, _, all) => ({ ...sample, weight: sample.weight / all.reduce((sum, item) => sum + item.weight, 0) }));
        if (samples.every(sample => images[Math.floor(sample.frame / 20)]?.naturalWidth)) {
          context.clearRect(0, 0, WIDTH, HEIGHT);
          // Sum premultiplied samples instead of stacking translucent frames:
          // source-over interpolation caused brightness/opacity flicker.
          context.globalCompositeOperation = "lighter";
          samples.forEach(sample => { if (sample.weight > 0) draw(sample.frame, sample.weight); });
          context.globalCompositeOperation = "source-over";
          context.globalAlpha = 1;
          element.dataset["frame"] = String(frame);
          elapsed += Math.min(now - lastTime, 40);
        }
      }
      lastTime = now;
      raf = requestAnimationFrame(tick);
    };
    sheets.forEach((url, i) => { const image = new Image(); image.src = url; images[i] = image; });
    raf = requestAnimationFrame(tick);
    return () => { alive = false; cancelAnimationFrame(raf); images.forEach(image => { image.src = ""; }); };
  }, []);
  return <canvas ref={canvas} width={WIDTH} height={HEIGHT} className="opening-flame-sequence" aria-hidden="true" />;
}