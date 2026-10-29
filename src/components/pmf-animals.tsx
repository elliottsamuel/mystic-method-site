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
    const schedule = (delay: number) => {
      timer = window.setTimeout(() => {
        if (cancelled) return;
        if ((progress.current ?? 0) < .3 && !document.hidden) {
          const id = ++idRef.current;
          const jump: Jump = {
            id,
            animal: Math.floor(Math.random() * ANIMALS.length),
            x: 10 + Math.random() * 80,
            depth: Math.random(),
            flip: Math.random() < .5,
            duration: 1250 + Math.random() * 350,
          };
          setJumps(current => [...current.slice(-2), jump]);
          window.setTimeout(() => { if (!cancelled) setJumps(current => current.filter(item => item.id !== id)); }, jump.duration + 900);
        }
        schedule(3800 + Math.random() * 5500);
      }, delay);
    };
    schedule(1800);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [progress, reduced]);
  if (reduced) return null;
  return <div className="pmf-animals" aria-hidden="true">
    {jumps.map(jump => {
      const scale = .45 + jump.depth * .8;
      const size = Math.round(110 * scale + 40);
      const top = 58 + jump.depth * 26;
      return <div key={jump.id} className="pmf-jump" style={{ left: `${jump.x}%`, top: `${top}%`, zIndex: jump.depth > .55 ? 3 : 1, filter: jump.depth < .35 ? 'blur(1.2px)' : undefined, ['--pmf-jump-duration' as string]: `${jump.duration}ms` }}>
        <img className="pmf-splash pmf-splash-in" src={splash} width={1024} height={1024} loading="lazy" alt="" style={{ width: size * 1.1 }} />
        <img className={`pmf-animal${jump.flip ? ' pmf-flip' : ''}`} src={ANIMALS[jump.animal]} width={1024} height={1024} loading="lazy" alt="" style={{ width: size }} />
        <img className="pmf-splash pmf-splash-out" src={splash} width={1024} height={1024} loading="lazy" alt="" style={{ width: size * 1.2 }} />
      </div>;
    })}
  </div>;
}
