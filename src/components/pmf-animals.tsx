import { useEffect, useRef, useState } from 'react';
import fish from '@/assets/pmf/animal-fish.png';
import frog from '@/assets/pmf/animal-frog.png';
import duck from '@/assets/pmf/animal-duck.png';
import splash from '@/assets/pmf/splash.png';

const ANIMALS = [fish, frog, duck];

type Jump = { id: number; animal: number; x: number; depth: number; flip: boolean; duration: number };

export default function PmfAnimals({ progress, reduced }: { progress: React.RefObject<number>; reduced: boolean }) {
  const [jumps, setJumps] = useState<Jump[]>([]);
  const idRef = useRef(0);
  useEffect(() => {
    if (reduced) return;
    let timer = 0;
    let cancelled = false;
    const spawn = () => {
      const count = Math.random() < .35 ? 2 : 1;
      const added: Jump[] = [];
      for (let i = 0; i < count; i++) {
        added.push({
          id: ++idRef.current,
          animal: Math.floor(Math.random() * ANIMALS.length),
          x: 8 + Math.random() * 84,
          depth: Math.random(),
          flip: Math.random() < .5,
          duration: 1500 + Math.random() * 450,
        });
      }
      setJumps(current => [...current.slice(-3), ...added]);
      const ttl = Math.max(...added.map(jump => jump.duration)) + 900;
      window.setTimeout(() => { if (!cancelled) setJumps(current => current.filter(item => !added.some(jump => jump.id === item.id))); }, ttl);
    };
    const schedule = (delay: number) => {
      timer = window.setTimeout(() => {
        if (cancelled) return;
        if ((progress.current ?? 0) < .3 && !document.hidden) spawn();
        schedule(2200 + Math.random() * 2800);
      }, delay);
    };
    schedule(1000);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [progress, reduced]);
  if (reduced) return null;
  return <div className="pmf-animals" aria-hidden="true">
    {jumps.map(jump => {
      const scale = .45 + jump.depth * .8;
      const size = Math.round(130 * scale + 55);
      const top = 58 + jump.depth * 26;
      return <div key={jump.id} className="pmf-jump" style={{ left: `${jump.x}%`, top: `${top}%`, zIndex: jump.depth > .55 ? 3 : 1, filter: jump.depth < .35 ? 'blur(1.2px)' : undefined, ['--pmf-jump-duration' as string]: `${jump.duration}ms` }}>
        <img className="pmf-splash pmf-splash-in" src={splash} width={1024} height={1024} loading="lazy" alt="" style={{ width: size * 1.1 }} />
        <img className={`pmf-animal${jump.flip ? ' pmf-flip' : ''}`} src={ANIMALS[jump.animal]} width={1024} height={1024} loading="lazy" alt="" style={{ width: size }} />
        <img className="pmf-splash pmf-splash-out" src={splash} width={1024} height={1024} loading="lazy" alt="" style={{ width: size * 1.2 }} />
      </div>;
    })}
  </div>;
}
