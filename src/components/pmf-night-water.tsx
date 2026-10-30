import { useEffect, useRef } from 'react';
import night from '@/assets/pmf/v2-night.jpg';

export default function PmfNightWater({ reduced }: { reduced: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    let frame = 0;
    let alive = true;
    const source = new Image();
    const resize = () => {
      canvas.width = Math.round(canvas.clientWidth);
      canvas.height = Math.round(canvas.clientHeight);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    source.onload = () => {
      const draw = (time: number) => {
        if (!alive) return;
        const w = canvas.width, h = canvas.height;
        const scale = Math.max(w / source.width, h / source.height);
        const sw = w / scale, sh = h / scale;
        const sx = (source.width - sw) / 2, sy = (source.height - sh) / 2;
        ctx.drawImage(source, sx, sy, sw, sh, 0, 0, w, h);
        const horizon = Math.max(0, (source.height * .58 - sy) * scale);
        if (!reduced && !document.hidden) {
          for (let y = Math.ceil(horizon); y < h; y += 3) {
            const depth = (y - horizon) / Math.max(1, h - horizon);
            const shift = (Math.sin(y * .055 + time * .0013) * 5 + Math.sin(y * .021 - time * .0008) * 2) * depth;
            ctx.drawImage(source, sx, sy + y / scale, sw, 3 / scale, shift - 3, y, w + 6, 3);
          }
        }
        frame = requestAnimationFrame(draw);
      };
      draw(0);
    };
    source.src = night;
    return () => { alive = false; cancelAnimationFrame(frame); observer.disconnect(); };
  }, [reduced]);
  return <canvas ref={ref} className="pmf-world pmf-night" aria-hidden="true" />;
}