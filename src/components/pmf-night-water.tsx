import { useEffect, useRef } from 'react';
import night from '@/assets/pmf/v2-night.jpg';
import starlessNight from '@/assets/pmf/v2-starless-night.jpg';
import stars from '@/assets/pmf/night-stars.json';
import { PMF_STAR_POLE, pmfStarGeometry, pmfStarPointOpacity, pmfStarTrail } from '@/lib/pmf-stars';

const FRAME_W = 1024, FRAME_H = 683;

export default function PmfNightWater({ reduced }: { reduced: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const starsRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const starsCanvas = starsRef.current;
    const ctx = canvas?.getContext('2d');
    const starsCtx = starsCanvas?.getContext('2d');
    if (!canvas || !ctx) return;
    let frame = 0, alive = true;
    const source = new Image();
    const stage = canvas.closest<HTMLElement>('.pmf-stage');
    const starColor = getComputedStyle(canvas).getPropertyValue('--pmf-light').trim();
    let lastProgress = NaN;
    const drawStars = (progress: number) => {
      if (!starsCanvas || !starsCtx || progress === lastProgress) return;
      lastProgress = progress;
      const w = starsCanvas.width, h = starsCanvas.height;
      const scale = Math.max(w / FRAME_W, h / FRAME_H);
      const dx = (w - FRAME_W * scale) / 2, dy = (h - FRAME_H * scale) / 2;
      const px = dx + PMF_STAR_POLE.x * scale, py = dy + PMF_STAR_POLE.y * scale;
      const trail = pmfStarTrail(progress);
      starsCtx.clearRect(0, 0, w, h);
      starsCtx.save();
      // Feather the lower sky boundary rather than abruptly clipping stars.
      starsCtx.beginPath();
      starsCtx.rect(dx, dy, FRAME_W * scale, 280 * scale);
      starsCtx.clip();
      starsCtx.strokeStyle = starColor;
      starsCtx.fillStyle = starColor;
      starsCtx.lineCap = 'round';
      const projected = stars.map(point => {
        const { radius, angle, tailAngle } = pmfStarGeometry(point.x, point.y, progress);
        const x = px + Math.cos(angle) * radius * scale;
        const y = py + Math.sin(angle) * radius * scale;
        const skyY = (y - dy) / scale;
        const feather = Math.max(0, Math.min(1, (280 - skyY) / 28));
        return { x, y, radius: radius * scale, angle, tailAngle, strength: point.strength, brightness: (.22 + point.strength * .68) * feather };
      });
      // Batch paths by brightness: no hundreds of separate GPU strokes per
      // scroll sample, and no readback/detection work during animation.
      for (let band = 0; band < 4; band++) {
        const points = projected.filter(p => p.brightness > 0 && Math.min(3, Math.floor(p.brightness * 4)) === band);
        const brightness = (band + .5) / 4;
        if (trail > .001) {
          starsCtx.beginPath();
          for (const point of points) {
            starsCtx.moveTo(px + Math.cos(point.tailAngle) * point.radius, py + Math.sin(point.tailAngle) * point.radius);
            starsCtx.arc(px, py, point.radius, point.tailAngle, point.angle, false);
          }
          starsCtx.lineWidth = Math.max(.8, scale * 1.6);
          starsCtx.globalAlpha = brightness * .10;
          starsCtx.stroke();
          starsCtx.lineWidth = Math.max(.45, scale * .55);
          starsCtx.globalAlpha = brightness * .40;
          starsCtx.stroke();
        }
        starsCtx.globalAlpha = brightness * pmfStarPointOpacity(progress);
        starsCtx.beginPath();
        for (const point of points) {
          const size = Math.max(.45, scale * (.35 + point.strength * .6));
          starsCtx.moveTo(point.x + size, point.y);
          starsCtx.arc(point.x, point.y, size, 0, Math.PI * 2);
        }
        starsCtx.fill();
      }
      starsCtx.restore();
      starsCtx.fillStyle = starColor;
      starsCtx.globalAlpha = .28;
      starsCtx.beginPath(); starsCtx.arc(px, py, 3.2, 0, Math.PI * 2); starsCtx.fill();
      starsCtx.globalAlpha = .95;
      starsCtx.beginPath(); starsCtx.arc(px, py, 1.4, 0, Math.PI * 2); starsCtx.fill();
      starsCtx.globalAlpha = 1;
      stage?.style.setProperty('--pmf-pole-x', `${starsCanvas.offsetLeft + px}px`);
      stage?.style.setProperty('--pmf-pole-y', `${starsCanvas.offsetTop + py}px`);
    };
    const resize = () => {
      canvas.width = Math.round(canvas.clientWidth);
      canvas.height = Math.round(canvas.clientHeight);
      if (starsCanvas) { starsCanvas.width = canvas.width; starsCanvas.height = canvas.height; }
      lastProgress = NaN;
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    source.onload = () => {
      const draw = (time: number) => {
        if (!alive) return;
        const style = stage?.style;
        const nightAmount = parseFloat(style?.getPropertyValue('--pmf-night') || '0');
        const riverAmount = parseFloat(style?.getPropertyValue('--pmf-river') || '0');
        if (nightAmount >= .01 && riverAmount < 1 && !document.hidden) {
          const w = canvas.width, h = canvas.height;
          const scale = Math.max(w / source.width, h / source.height);
          const sw = w / scale, sh = h / scale;
          const sx = (source.width - sw) / 2, sy = (source.height - sh) / 2;
          ctx.drawImage(source, sx, sy, sw, sh, 0, 0, w, h);
          const horizon = Math.max(0, (source.height * .58 - sy) * scale);
          if (!reduced) {
            for (let y = Math.ceil(horizon); y < h; y += 3) {
              const depth = (y - horizon) / Math.max(1, h - horizon);
              const shift = (Math.sin(y * .055 + time * .0013) * 5 + Math.sin(y * .021 - time * .0008) * 2) * depth;
              ctx.drawImage(source, sx, sy + y / scale, sw, 3 / scale, shift - 3, y, w + 6, 3);
            }
            drawStars(parseFloat(style?.getPropertyValue('--pmf-progress') || '0'));
          }
        }
        frame = requestAnimationFrame(draw);
      };
      draw(0);
    };
    source.src = reduced ? night : starlessNight;
    return () => { alive = false; cancelAnimationFrame(frame); observer.disconnect(); source.onload = null; };
  }, [reduced]);
  return <>
    <canvas ref={ref} className="pmf-world pmf-night" aria-hidden="true" />
    {!reduced && <canvas ref={starsRef} className="pmf-world pmf-stars" aria-hidden="true" />}
  </>;
}
