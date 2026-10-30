import { useEffect, useRef, useState } from 'react';
import swordfish from '@/assets/pmf/swordfish.png';
import whale from '@/assets/pmf/whale.png';

// Antique engraved animals that arc through the distant lake. A "pmf-catch" event
// from the 3D scene sends a whale up to swallow a falling letter at its apex.
type Leap = { id: number; kind: 'swordfish' | 'whale'; x: number; water: number; width: number; radius: number; duration: number; flip: boolean; front: boolean };

const WATER = 59; // horizon line in % of the stage height

export default function PmfAnimals({ progress, reduced }: { progress: React.RefObject<number>; reduced: boolean }) {
  const [leaps, setLeaps] = useState<Leap[]>([]);
  const idRef = useRef(0);
  useEffect(() => {
    if (reduced) return;
    let cancelled = false;
    const timers: number[] = [];
    const add = (leap: Omit<Leap, 'id'>) => {
      const item = { ...leap, id: ++idRef.current };
      setLeaps(current => [...current.slice(-4), item]);
      timers.push(window.setTimeout(() => { if (!cancelled) setLeaps(current => current.filter(entry => entry.id !== item.id)); }, leap.duration + 200));
    };
    const visible = () => (progress.current ?? 0) < .25 && !document.hidden;
    const h = () => window.innerHeight;
    const w = () => window.innerWidth;
    const fish = () => {
      if (visible()) {
        const depth = Math.random();
        const width = Math.min(w() * .22, 70 + depth * 90);
        add({ kind: 'swordfish', x: 10 + Math.random() * 80, water: WATER + depth * 4, width, radius: h() * (.07 + depth * .05), duration: 2600 + Math.random() * 600, flip: Math.random() < .5, front: false });
      }
      timers.push(window.setTimeout(fish, 5000 + Math.random() * 6000));
    };
    const whaleBreach = () => {
      if (visible()) {
        const width = Math.min(w() * .32, 150 + Math.random() * 60);
        add({ kind: 'whale', x: 15 + Math.random() * 70, water: WATER + 1, width, radius: h() * .09, duration: 4200, flip: Math.random() < .5, front: false });
      }
      timers.push(window.setTimeout(whaleBreach, 22000 + Math.random() * 14000));
    };
    const onCatch = (event: Event) => {
      const { x, y, apexMs } = (event as CustomEvent<{ x: number; y: number; apexMs: number }>).detail;
      const flip = x > 50;
      const width = Math.min(w() * .5, 260);
      // Arc pivot sits radius/2 below the water, so the apex rises radius/2 above it.
      const apexPx = Math.max(40, (WATER + 1 - y) / 100 * h());
      add({ kind: 'whale', x: x + (flip ? 1 : -1) * (width * .32 / w() * 100), water: WATER + 1, width, radius: apexPx * 2, duration: apexMs * 2, flip, front: true });
    };
    window.addEventListener('pmf-catch', onCatch);
    timers.push(window.setTimeout(fish, 1800));
    timers.push(window.setTimeout(whaleBreach, 9000));
    return () => { cancelled = true; timers.forEach(clearTimeout); window.removeEventListener('pmf-catch', onCatch); };
  }, [progress, reduced]);
  if (reduced) return null;
  return <div className="pmf-animals" aria-hidden="true">
    {leaps.map(leap => {
      const height = leap.radius * .5 + leap.width;
      const span = leap.radius * 2 + leap.width * 2;
      return <div key={leap.id} className={`pmf-leap${leap.flip ? ' pmf-flip' : ''}${leap.front ? ' pmf-front' : ''}`} style={{
        left: `${leap.x}%`, top: `calc(${leap.water}% - ${height}px)`, width: span, height,
        ['--pmf-radius' as string]: `${leap.radius}px`, ['--pmf-duration' as string]: `${leap.duration}ms`,
      }}>
        <div className="pmf-pivot" style={{ top: height + leap.radius * .5 }}>
          <img src={leap.kind === 'whale' ? whale : swordfish} width={1536} height={768} loading="lazy" alt="" style={{ width: leap.width }} />
        </div>
        <span className="pmf-ripple pmf-ripple-in" />
        <span className="pmf-ripple pmf-ripple-out" />
      </div>;
    })}
  </div>;
}
