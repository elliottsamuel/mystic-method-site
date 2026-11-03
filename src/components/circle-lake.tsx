import { useEffect, useRef } from "react";
import lakeScene from "@/assets/app/lake-scene.jpg";
import { decodeCircleArt } from "@/lib/circle-art";

/** A persistent photographic lake; only the water refracts, not the shoreline. */
export function CircleLake() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    let image: HTMLImageElement;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let ready = false;
    let last = 0;
    let active = true;
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio, 1.5);
      canvas.width = Math.round(window.innerWidth * ratio);
      canvas.height = Math.round(window.innerHeight * ratio);
    };
    const draw = (time: number) => {
      const width = canvas.width;
      const height = canvas.height;
      const scale = Math.max(width / image.width, height / image.height) * 1.025;
      const sw = width / scale;
      const sh = height / scale;
      const sx = (image.width - sw) / 2;
      const sy = (image.height - sh) / 2;
      context.drawImage(image, sx, sy, sw, sh, 0, 0, width, height);
      if (reducedMotion.matches) return;
      const horizon = Math.max(0, (image.height * .3 - sy) * scale);
      for (let y = horizon; y < height; y += 3) {
        const depth = (y - horizon) / (height - horizon);
        const offset = Math.sin(y * .055 + time * .0007) * depth * 2.5;
        context.drawImage(image, sx + offset / scale, sy + y / scale, sw, Math.min(3, height - y) / scale, 0, y, width, Math.min(3, height - y));
      }
    };
    const tick = (time: number) => {
      if (ready && !document.hidden && time - last >= 32) {
        draw(time);
        last = time;
      }
      frame = requestAnimationFrame(tick);
    };
    void decodeCircleArt(lakeScene).then((decoded) => {
      if (!active) return;
      image = decoded;
      ready = true;
      draw(0);
    }).catch(() => { /* decoded photograph remains as fallback */ });
    resize();
    frame = requestAnimationFrame(tick);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      active = false;
    };
  }, []);

  return (
    <div className="circle-lake" aria-hidden="true">
      <img src={lakeScene} alt="" width={1536} height={1024} />
      <canvas ref={canvasRef} />
    </div>
  );
}