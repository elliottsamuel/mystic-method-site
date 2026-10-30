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
    // Deterministic stars orbiting Polaris like a real circumpolar sky: every
    // star shares one sidereal angular rate, so stars near the pole crawl and
    // distant stars sweep long arcs, all counterclockwise as seen facing north.
    // Full 360° orbits make the motion seamless by construction.
    const SIDEREAL_RATE = (Math.PI * 2) / 110000;
    const stars: Star[] = Array.from({ length: 210 }, (_, i) => {
      const seed = ((i * 2654435761) % 1000) / 1000;
      const seed2 = ((i * 40503 + 137) % 1000) / 1000;
      const seed3 = ((i * 7919 + 31) % 1000) / 1000;
      return {
        radius: .03 + Math.pow(seed, .7) * .78,
        angle: seed2 * Math.PI * 2,
        speed: SIDEREAL_RATE,
        size: .4 + seed3 * 1.2,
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
          // Pole matches the Polaris label in pmf.css (left 16%, top 21%).
          const poleX = w * .16, poleY = h * .21;
          stars.forEach((star) => {
            const a = star.angle - time * star.speed;
            const x = poleX + Math.cos(a) * star.radius * w;
            const y = poleY + Math.sin(a) * star.radius * w;
            if (y > horizon - 4 || x < -4 || x > w + 4 || y < -4) return;
            const tw = .55 + .45 * Math.sin(time * .001 * star.twinkle + star.angle * 7);
            ctx.globalAlpha = (.3 + .5 * tw) * nightAmount;
            ctx.fillStyle = star.cool ? '#cfe0ff' : '#ffffff';
            ctx.beginPath();
            ctx.arc(x, y, star.size, 0, Math.PI * 2);
            ctx.fill();
          });
          ctx.globalAlpha = .95 * nightAmount;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(poleX, poleY, 1.7, 0, Math.PI * 2);
          ctx.fill();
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
