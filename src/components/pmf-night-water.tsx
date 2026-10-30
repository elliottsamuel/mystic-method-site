import { useEffect, useRef } from 'react';
import night from '@/assets/pmf/v2-night.jpg';

export default function PmfNightWater({ reduced, videoSrc }: { reduced: boolean; videoSrc?: string | undefined }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    let frame = 0;
    let alive = true;
    const still = new Image();
    const clip = !reduced && videoSrc ? document.createElement('video') : null;
    if (clip) {
      clip.src = videoSrc as string;
      clip.muted = true;
      clip.loop = true;
      clip.playsInline = true;
      clip.preload = 'auto';
    }
    const resize = () => {
      canvas.width = Math.round(canvas.clientWidth);
      canvas.height = Math.round(canvas.clientHeight);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    const stage = canvas.closest('.pmf-stage');
    const start = () => {
      const draw = (time: number) => {
        if (!alive) return;
        const nightAmount = parseFloat((stage as HTMLElement | null)?.style.getPropertyValue('--pmf-night') || '0');
        if (nightAmount < .01) {
          if (clip && !clip.paused) clip.pause();
          frame = requestAnimationFrame(draw);
          return;
        }
        if (clip && clip.paused) void clip.play().catch(() => {});
        const source: CanvasImageSource = clip && clip.readyState >= 2 ? clip : still;
        const sourceWidth = clip && clip.readyState >= 2 ? clip.videoWidth : still.width;
        const sourceHeight = clip && clip.readyState >= 2 ? clip.videoHeight : still.height;
        if (sourceWidth && sourceHeight) {
          const w = canvas.width, h = canvas.height;
          const scale = Math.max(w / sourceWidth, h / sourceHeight);
          const sw = w / scale, sh = h / scale;
          const sx = (sourceWidth - sw) / 2, sy = (sourceHeight - sh) / 2;
          ctx.drawImage(source, sx, sy, sw, sh, 0, 0, w, h);
          const horizon = Math.max(0, (sourceHeight * .58 - sy) * scale);
          if (!reduced && !document.hidden) {
            for (let y = Math.ceil(horizon); y < h; y += 3) {
              const depth = (y - horizon) / Math.max(1, h - horizon);
              const shift = (Math.sin(y * .055 + time * .0013) * 5 + Math.sin(y * .021 - time * .0008) * 2) * depth;
              ctx.drawImage(source, sx, sy + y / scale, sw, 3 / scale, shift - 3, y, w + 6, 3);
            }
          }
        }
        frame = requestAnimationFrame(draw);
      };
      draw(0);
    };
    still.onload = () => {
      start();
    };
    still.src = night;
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      if (clip) { clip.pause(); clip.removeAttribute('src'); clip.load(); }
    };
  }, [reduced, videoSrc]);
  return <canvas ref={ref} className="pmf-world pmf-night" aria-hidden="true" />;
}
