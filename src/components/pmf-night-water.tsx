import { useEffect, useRef } from 'react';
import night from '@/assets/pmf/v2-night.jpg';

type Star = { radius: number; angle: number; speed: number; size: number; twinkle: number; cool: boolean };

export default function PmfNightWater({ reduced }: { reduced: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    let frame = 0;
    let alive = true;
    const source = new Image();
    // Deterministic stars orbiting a fixed celestial pole high in the sky,
    // like a long-exposure rotation around the North Star. Each star completes
    // a full 360° orbit, so the motion is perfectly seamless by construction.
    const stars: Star[] = Array.from({ length: 170 }, (_, i) => {
      const seed = ((i * 2654435761) % 1000) / 1000;
      const seed2 = ((i * 40503 + 137) % 1000) / 1000;
      const seed3 = ((i * 7919 + 31) % 1000) / 1000;
      return {
        radius: .05 + seed * .52,
        angle: seed2 * Math.PI * 2,
        speed: (Math.PI * 2) / (40000 + seed3 * 35000),
        size: .5 + seed3 * 1.3,
        twinkle: 1.5 + seed2 * 3,
        cool: seed > .78,
      };
    });
    const stage = canvas.closest('.pmf-stage');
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
        const nightAmount = parseFloat((stage as HTMLElement | null)?.style.getPropertyValue('--pmf-night') || '0');
        if (nightAmount < .01) {
          frame = requestAnimationFrame(draw);
          return;
        }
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
          const poleX = w * .62, poleY = h * .1;
          stars.forEach((star) => {
            const a = star.angle + time * star.speed;
            const x = poleX + Math.cos(a) * star.radius * w;
            const y = poleY + Math.sin(a) * star.radius * w * .82;
            if (y > horizon - 4 || x < -4 || x > w + 4 || y < -4) return;
            const tw = .55 + .45 * Math.sin(time * .001 * star.twinkle + star.angle * 7);
            ctx.globalAlpha = (.3 + .5 * tw) * nightAmount;
            ctx.fillStyle = star.cool ? '#cfe0ff' : '#ffffff';
            ctx.beginPath();
            ctx.arc(x, y, star.size, 0, Math.PI * 2);
            ctx.fill();
          });
          ctx.globalAlpha = 1;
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
