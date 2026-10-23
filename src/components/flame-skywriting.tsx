import { useEffect, useRef } from "react";

const sheets = Object.entries(import.meta.glob<{ default: { url: string } }>("../assets/skywriting/*.asset.json", { eager: true }))
  .sort(([a], [b]) => a.localeCompare(b)).map(([, asset]) => asset.default.url);
const WIDTH = 600, HEIGHT = 225, FRAMES = 296;

/** Generated fire, with black removed offline into straight-alpha PNG sheets. */
export function FlameSkywriting() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext("2d");
    if (!context || !element) return;
    let alive = true, raf = 0, started = 0, lastTime = 0, elapsed = 0;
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
      if (!started) { started = now; lastTime = now; }
      const visible = element.getBoundingClientRect().bottom > 0 && Number(getComputedStyle(element.closest(".opening-paths") || element).opacity) > .01;
      if (visible && document.visibilityState === "visible") {
        const next = Math.min(FRAMES - 1, elapsed * 60 / 1000);
        const frame = reduced ? 210 : Math.floor(next);
        if (images[Math.floor(frame / 20)]?.complete) {
          context.clearRect(0, 0, WIDTH, HEIGHT);
          draw(frame, 1);
          if (!reduced && frame < FRAMES - 1) draw(frame + 1, next - frame);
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