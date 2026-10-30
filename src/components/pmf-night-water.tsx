import { useEffect, useRef } from 'react';
import night from '@/assets/pmf/v2-night.jpg';
import sheet0 from '@/assets/pmf/pmf-stars-0.jpg.asset.json';
import sheet1 from '@/assets/pmf/pmf-stars-1.jpg.asset.json';
import sheet2 from '@/assets/pmf/pmf-stars-2.jpg.asset.json';
import sheet3 from '@/assets/pmf/pmf-stars-3.jpg.asset.json';
import sheet4 from '@/assets/pmf/pmf-stars-4.jpg.asset.json';
import sheet5 from '@/assets/pmf/pmf-stars-5.jpg.asset.json';
import sheet6 from '@/assets/pmf/pmf-stars-6.jpg.asset.json';
import { pmfStarFrame, pmfStarPairReady, pmfStarTrail } from '@/lib/pmf-stars';

// Scroll-driven star rotation: 70 frames rendered from the real night still,
// its actual stars wheeling counterclockwise around Polaris. 7 sheets x 10
// frames (5x2 grid), only the sky rows are drawn so the live water ripple
// below stays visible.
const SHEETS = [sheet0.url, sheet1.url, sheet2.url, sheet3.url, sheet4.url, sheet5.url, sheet6.url];
const FRAME_W = 1024, FRAME_H = 683, SKY_H = 396, PER_SHEET = 10, COLS = 5, FRAMES = 70;
const POLE_X = 423, POLE_Y = 173;

export default function PmfNightWater({ reduced }: { reduced: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const starsRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const starsCanvas = starsRef.current;
    const ctx = canvas?.getContext('2d');
    const starsCtx = starsCanvas?.getContext('2d');
    if (!canvas || !ctx) return;
    let frame = 0;
    let alive = true;
    const source = new Image();
    const stage = canvas.closest('.pmf-stage');

    // --- star sprite state ---
    const images = SHEETS.map(() => new Image());
    let target = 0, current = 0;
    const decoded = SHEETS.map(() => false);
    const loading = SHEETS.map(() => false);
    const catalog = new Map<number, { x: number; y: number; strength: number }[]>();
    const analysis = document.createElement('canvas');
    analysis.width = FRAME_W; analysis.height = SKY_H;
    const analysisCtx = analysis.getContext('2d', { willReadFrequently: true });
    const starColor = getComputedStyle(canvas).getPropertyValue('--pmf-light').trim();
    const isReady = (index: number) => decoded[index] === true;
    const prepare = () => {
      const sheet = Math.floor(target / PER_SHEET);
      const canRelease = pmfStarPairReady(target, isReady);
      images.forEach((image, index) => {
        const nearby = Math.abs(index - sheet) <= 1;
        if (nearby && !decoded[index] && !loading[index]) {
          loading[index] = true;
          image.src = SHEETS[index] ?? '';
          void image.decode().then(() => {
            if (!alive) return;
            decoded[index] = true;
            loading[index] = false;
            updateStars(lastProgress);
          }).catch(() => { loading[index] = false; });
        } else if (!nearby && canRelease && !loading[index] && image.getAttribute('src')) {
          decoded[index] = false;
          image.removeAttribute('src');
        }
      });
    };
    const drawStars = () => {
      if (!starsCanvas || !starsCtx) return;
      const w = starsCanvas.width, h = starsCanvas.height;
      if (!w || !h) return;
      const scale = Math.max(w / FRAME_W, h / FRAME_H);
      const dx = (w - FRAME_W * scale) / 2, dy = (h - FRAME_H * scale) / 2;
      const paint = (image: HTMLImageElement, index: number, alpha: number) => {
        const local = index % PER_SHEET;
        starsCtx.globalAlpha = alpha;
        starsCtx.drawImage(image, (local % COLS) * FRAME_W, Math.floor(local / COLS) * FRAME_H, FRAME_W, SKY_H,
          dx, dy, FRAME_W * scale, SKY_H * scale);
      };
      const base = Math.floor(current);
      let image = images[Math.floor(base / PER_SHEET)];
      let drawBase = base;
      if (!image?.complete || !image.naturalWidth) {
        const sheet = Math.floor(base / PER_SHEET);
        let found = -1;
        for (let d = 1; d < images.length && found < 0; d++) for (const i of [sheet - d, sheet + d]) {
          const candidate = images[i];
          if (found < 0 && candidate?.complete && candidate.naturalWidth) found = i;
        }
        if (found < 0) return;
        const fallback = images[found];
        if (!fallback) return;
        image = fallback;
        drawBase = found < sheet ? (found + 1) * PER_SHEET - 1 : found * PER_SHEET;
      }
      starsCtx.clearRect(0, 0, w, h);
      paint(image, drawBase, 1);
      if (drawBase === base) {
        const next = Math.min(base + 1, FRAMES - 1);
        const following = images[Math.floor(next / PER_SHEET)];
        if (following?.complete && following.naturalWidth && next !== base) paint(following, next, current - base);
      }
      starsCtx.globalAlpha = 1;
      const trail = pmfStarTrail(lastProgress);
      if (trail > .001 && analysisCtx) {
        if (!catalog.has(drawBase)) {
          const local = drawBase % PER_SHEET;
          analysisCtx.drawImage(image, (local % COLS) * FRAME_W, Math.floor(local / COLS) * FRAME_H, FRAME_W, SKY_H, 0, 0, FRAME_W, SKY_H);
          const pixels = analysisCtx.getImageData(0, 0, FRAME_W, SKY_H).data;
          const light = (x: number, y: number) => {
            const i = (y * FRAME_W + x) * 4;
            return ((pixels[i] ?? 0) + (pixels[i + 1] ?? 0) + (pixels[i + 2] ?? 0)) / 3;
          };
          const points: { x: number; y: number; strength: number }[] = [];
          for (let y = 4; y < 260; y += 2) for (let x = 4; x < FRAME_W - 4; x += 2) {
            // Small bright peaks, not the moon, clouds, or mountain edges.
            if (x > 780 && y > 38 && y < 130) continue;
            const peak = light(x, y);
            const background = (light(x - 4, y) + light(x + 4, y) + light(x, y - 4) + light(x, y + 4)) / 4;
            if (peak > 65 && peak - background > 22 && peak >= light(x - 2, y) && peak >= light(x + 2, y)) {
              points.push({ x, y, strength: Math.min(1, (peak - background) / 100) });
            }
          }
          catalog.set(drawBase, points);
        }
        starsCtx.save();
        starsCtx.beginPath();
        starsCtx.rect(dx, dy, FRAME_W * scale, 280 * scale);
        starsCtx.clip();
        starsCtx.strokeStyle = starColor;
        starsCtx.lineWidth = Math.max(.65, scale * .75);
        for (const point of catalog.get(drawBase) ?? []) {
          const radius = Math.hypot(point.x - POLE_X, point.y - POLE_Y) * scale;
          const angle = Math.atan2(point.y - POLE_Y, point.x - POLE_X);
          starsCtx.globalAlpha = trail * point.strength * .65;
          starsCtx.beginPath();
          starsCtx.arc(dx + POLE_X * scale, dy + POLE_Y * scale, radius, angle, angle + trail * .3);
          starsCtx.stroke();
        }
        starsCtx.restore();
      }
      // Polaris itself: a soft bright point that never moves while others wheel.
      const px = dx + POLE_X * scale, py = dy + POLE_Y * scale;
      starsCtx.fillStyle = 'rgba(255,255,255,.28)';
      starsCtx.beginPath();
      starsCtx.arc(px, py, 3.2, 0, Math.PI * 2);
      starsCtx.fill();
      starsCtx.fillStyle = 'rgba(255,255,255,.95)';
      starsCtx.beginPath();
      starsCtx.arc(px, py, 1.4, 0, Math.PI * 2);
      starsCtx.fill();
      // Keep the Polaris ring glued to the actual pole through cover-fit crops
      // and the canvas's bleed offset within the stage.
      if (stage && starsCanvas) {
        (stage as HTMLElement).style.setProperty('--pmf-pole-x', `${starsCanvas.offsetLeft + px}px`);
        (stage as HTMLElement).style.setProperty('--pmf-pole-y', `${starsCanvas.offsetTop + py}px`);
      }
    };
    let lastProgress = 0;
    const updateStars = (progress: number) => {
      lastProgress = progress;
      target = pmfStarFrame(progress);
      prepare();
      // Never substitute a distant sheet: preserve the last painted sky while
      // decoding, then resume at the exact scroll frame (also on reversal).
      if (!pmfStarPairReady(target, isReady)) return;
      current = target;
      drawStars();
    };
    prepare();

    const resize = () => {
      canvas.width = Math.round(canvas.clientWidth);
      canvas.height = Math.round(canvas.clientHeight);
      if (starsCanvas) { starsCanvas.width = canvas.width; starsCanvas.height = canvas.height; }
      drawStars();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    source.onload = () => {
      const draw = (time: number) => {
        if (!alive) return;
        const style = (stage as HTMLElement | null)?.style;
        const nightAmount = parseFloat(style?.getPropertyValue('--pmf-night') || '0');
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
          updateStars(parseFloat(style?.getPropertyValue('--pmf-progress') || '0'));
        }
        frame = requestAnimationFrame(draw);
      };
      draw(0);
    };
    source.src = night;
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      images.forEach((image) => { image.onload = null; image.src = ''; });
    };
  }, [reduced]);
  return <>
    <canvas ref={ref} className="pmf-world pmf-night" aria-hidden="true" />
    {!reduced && <canvas ref={starsRef} className="pmf-world pmf-stars" aria-hidden="true" />}
  </>;
}
