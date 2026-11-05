import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, RotateCcw, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { normalizedTilt, openingBallProgress, pageTextPlatform, type PageTextLine } from '@/lib/daa-ball';
import silver from '@/assets/daa-silver-sphere.png';

type Phase = 'intro' | 'bounce' | 'invite' | 'permission' | 'playing' | 'won' | 'lost' | 'dismissed';
type OrientationPermission = { requestPermission?: () => Promise<string> };

function measureText(page: HTMLElement): PageTextLine[] {
  const rows: PageTextLine[] = [];
  for (const element of page.querySelectorAll<HTMLElement>('.daa-ball-text, .daa-conversation h2, .daa-conversation > p, .daa-punchline h2, .daa-punchline p, .daa-value h3, .daa-program-heading h2, .daa-week h3, .daa-week p, .daa-workshops h2, .daa-workshop-grid p, .daa-teacher h2, .daa-teacher p, .daa-enrollment h2, .daa-enrollment h3, .daa-enrollment p, .daa-call-intro h2, .daa-call-intro p')) {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();
    while (node) {
      if (node.textContent?.trim()) {
        const range = document.createRange(); range.selectNodeContents(node);
        for (const rect of range.getClientRects()) {
          if (rect.width > 2 && rect.height > 2) rows.push({ left: rect.left + window.scrollX, top: rect.top + window.scrollY, width: rect.width, height: rect.height });
        }
      }
      node = walker.nextNode();
    }
  }
  rows.sort((a, b) => a.top - b.top || a.left - b.left);
  const merged: PageTextLine[] = [];
  for (const row of rows) {
    const last = merged.at(-1);
    if (last && Math.abs(last.top - row.top) < 8) {
      const right = Math.max(last.left + last.width, row.left + row.width);
      last.left = Math.min(last.left, row.left); last.width = right - last.left; last.height = Math.max(last.height, row.height);
    } else merged.push({ ...row });
  }
  return merged;
}

export default function DaaBallGame({ ready }: { ready: boolean }) {
  const [phase, setPhase] = useState<Phase>('intro');
  const [line, setLine] = useState(0);
  const [round, setRound] = useState(0);
  const [motion, setMotion] = useState('');
  const preview = useRef<HTMLDivElement>(null);
  const sphere = useRef<HTMLImageElement>(null);
  const input = useRef(0);
  const held = useRef(0);
  const sensorCleanup = useRef<(() => void) | null>(null);
  const permissionAttempt = useRef(0);
  const position = (x: number, y: number, rotation = 0) => {
    if (sphere.current) sphere.current.style.transform = `translate3d(${x - 21}px, ${y - window.scrollY - 21}px, 0) rotate(${rotation}rad)`;
  };

  useEffect(() => {
    if (!ready || !['intro', 'bounce', 'invite', 'permission'].includes(phase)) return;
    let frame = 0; let timer = 0; let start = 0;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const paint = (now: number) => {
      const page = preview.current?.closest<HTMLElement>('.daa-page');
      const text = preview.current?.querySelector<HTMLElement>('.daa-ball-text');
      const opening = page?.querySelector<HTMLElement>('.daa-opening');
      const stage = page?.querySelector<HTMLElement>('.daa-stage');
      const source = page?.querySelector<HTMLElement>('.daa-opening-bottom p');
      if (!text || !opening || !stage || !source) return;
      const target = text.getBoundingClientRect();
      const origin = source.getBoundingClientRect();
      const targetY = target.top + window.scrollY - 14;
      const sourceTop = opening.offsetTop + opening.offsetHeight - stage.offsetHeight + source.offsetTop;
      const p = openingBallProgress(window.scrollY, sourceTop, targetY, window.innerHeight);
      const x0 = origin.left + Math.min(origin.width * .4, 65);
      const x1 = target.left + Math.min(target.width * .45, 70);
      if (phase === 'intro') {
        const roll = Math.min(1, p / .35);
        const fall = Math.max(0, (p - .35) / .65);
        const fromY = origin.top + window.scrollY - 14;
        position(x0 + roll * 55 + fall * (x1 - x0 - 55), fromY + (targetY - fromY) * fall * fall, p * 5);
        if (p >= 1) setPhase(reduced ? 'invite' : 'bounce');
      } else {
        if (!start) start = now;
        const elapsed = now - start;
        const bounce = phase === 'bounce' ? Math.abs(Math.sin(elapsed / 150)) * 48 * Math.max(0, 1 - elapsed / 1000) : 0;
        position(x1, targetY - bounce);
        if (phase === 'bounce' && elapsed >= 1250 && !timer) timer = window.setTimeout(() => setPhase('invite'), 0);
      }
      frame = requestAnimationFrame(paint);
    };
    frame = requestAnimationFrame(paint);
    return () => { cancelAnimationFrame(frame); clearTimeout(timer); };
  }, [ready, phase]);

  useEffect(() => () => sensorCleanup.current?.(), []);
  const dismiss = () => { permissionAttempt.current += 1; sensorCleanup.current?.(); sensorCleanup.current = null; input.current = 0; held.current = 0; setPhase('dismissed'); };
  const play = async () => {
    const attempt = ++permissionAttempt.current;
    const api = window.DeviceOrientationEvent as unknown as OrientationPermission | undefined;
    let permission: Promise<string>;
    try { permission = api?.requestPermission ? api.requestPermission() : Promise.resolve('granted'); }
    catch { permission = Promise.resolve('denied'); }
    setPhase('permission');
    const allowed = await permission.catch(() => 'denied');
    if (attempt !== permissionAttempt.current) return;
    sensorCleanup.current?.();
    if (allowed === 'granted') {
      let neutral: number | null = null; let received = false;
      const orientation = (event: DeviceOrientationEvent) => {
        if (event.gamma === null && event.beta === null) return;
        const rotation = window.screen.orientation?.angle ?? 0;
        const raw = Math.abs(rotation) === 90 ? (event.beta ?? 0) * (rotation === 90 ? 1 : -1) : (event.gamma ?? 0) * (Math.abs(rotation) === 180 ? -1 : 1);
        if (neutral === null) neutral = raw;
        input.current = normalizedTilt(event.beta, event.gamma, rotation, neutral);
        if (!received) { received = true; setMotion(''); }
      };
      window.addEventListener('deviceorientation', orientation);
      const timeout = window.setTimeout(() => { if (!received) setMotion('Use the arrows if tilt is unavailable.'); }, 2500);
      sensorCleanup.current = () => { window.removeEventListener('deviceorientation', orientation); clearTimeout(timeout); };
    } else setMotion('Use the arrows to play.');
    setLine(0); setPhase('playing');
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    let cancelled = false; let frame = 0; let dispose: (() => void) | undefined;
    const start = async () => {
      const Matter = (await import('matter-js')).default;
      const page = preview.current?.closest<HTMLElement>('.daa-page');
      if (cancelled || !page) return;
      const rows = measureText(page);
      const first = rows[0]; if (!first) return;
      const engine = Matter.Engine.create(); engine.gravity.y = 1.1;
      const initial = pageTextPlatform(first, 0);
      const ball = Matter.Bodies.circle(initial.start, initial.top - 45, 17, { restitution: .48, friction: .002, frictionAir: .012 });
      const platforms = rows.map((row, index) => { const p = pageTextPlatform(row, index); return Matter.Bodies.rectangle(p.left + p.width / 2, p.top + 4, p.width, 8, { isStatic: true, friction: .005 }); });
      Matter.Composite.add(engine.world, [ball, ...platforms]);
      let current = 0; let falling = false; let last = 0; let smoothed = 0;
      const draw = (now: number) => {
        if (cancelled) return;
        const row = rows[current]; if (!row) return;
        const p = pageTextPlatform(row, current);
        if (!document.hidden) {
          smoothed += ((held.current || input.current) - smoothed) * .12;
          engine.gravity.x = smoothed * .65;
          if (falling) {
            const distance = p.start - ball.position.x;
            Matter.Body.setVelocity(ball, { x: Math.max(-5, Math.min(5, distance * .08)), y: ball.velocity.y });
            if (ball.position.y >= p.top - 23) falling = false;
          }
          Matter.Engine.update(engine, Math.min(1000 / 30, last ? now - last : 1000 / 60));
          if (!falling && Math.abs(ball.velocity.x) > 2.8) Matter.Body.setVelocity(ball, { x: Math.sign(ball.velocity.x) * 2.8, y: ball.velocity.y });
          position(ball.position.x, ball.position.y, ball.angle);
          const passed = p.right ? ball.position.x >= p.end + 5 : ball.position.x <= p.end - 5;
          if (!falling && passed && ball.position.y >= p.top - 26) {
            const previous = platforms[current]; if (previous) Matter.Composite.remove(engine.world, previous);
            current += 1; setLine(current); falling = true;
            if (current >= rows.length) { setPhase('won'); return; }
          }
          if (ball.position.x < -45 || ball.position.x > window.innerWidth + 45 || ball.position.y > p.top + 160 && !falling) { setPhase('lost'); return; }
          const desired = Math.max(0, ball.position.y - window.innerHeight * .38);
          if (Math.abs(desired - window.scrollY) > 2) window.scrollTo(0, window.scrollY + (desired - window.scrollY) * .08);
        }
        last = now; frame = requestAnimationFrame(draw);
      };
      const key = (event: KeyboardEvent) => { if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); held.current = event.key === 'ArrowLeft' ? -1 : 1; } };
      const release = () => { held.current = 0; };
      const resize = () => { setRound(value => value + 1); };
      window.addEventListener('keydown', key); window.addEventListener('keyup', release); window.addEventListener('blur', release); window.addEventListener('resize', resize);
      dispose = () => { Matter.Engine.clear(engine); window.removeEventListener('keydown', key); window.removeEventListener('keyup', release); window.removeEventListener('blur', release); window.removeEventListener('resize', resize); };
      frame = requestAnimationFrame(draw);
    };
    void start();
    return () => { cancelled = true; cancelAnimationFrame(frame); dispose?.(); };
  }, [phase, round]);

  const game = ['playing', 'won', 'lost'].includes(phase);
  return <>
    <div ref={preview} className="daa-ball-intro" data-dismissed={phase === 'dismissed'}>
      <p className="daa-kicker daa-ball-text">An app? Me?</p>
      {['invite', 'permission'].includes(phase) && <div className="daa-ball-invitation"><strong>Want to play?</strong><div><Button className="daa-game-button" onClick={() => void play()} disabled={phase === 'permission'}>{phase === 'permission' ? 'Connecting…' : 'Yes'}</Button><Button variant="ghost" className="daa-game-no" onClick={dismiss}>No</Button></div></div>}
    </div>
    <img ref={sphere} src={silver} width={512} height={512} className="daa-silver-ball" data-phase={phase} aria-hidden="true" alt="" />
    {game && <div className="daa-page-game-controls" aria-label="Silver ball controls">
      <div className="daa-game-guidance" aria-live="polite">{phase === 'won' ? 'On a roll. You made it.' : phase === 'lost' ? 'One more go?' : <>{line % 2 === 0 ? <ArrowRight size={20} /> : <ArrowLeft size={20} />} {line % 2 === 0 ? 'Roll right' : 'Roll left'}</>}{motion && <small>{motion}</small>}</div>
      <div className="daa-game-controls">{phase === 'playing' ? <><Button className="daa-game-steer" aria-label="Roll left" onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); held.current = -1; }} onPointerUp={() => { held.current = 0; }} onPointerCancel={() => { held.current = 0; }}><ArrowLeft /></Button><Button variant="ghost" className="daa-game-no" onClick={dismiss}>Keep reading <X size={14} /></Button><Button className="daa-game-steer" aria-label="Roll right" onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); held.current = 1; }} onPointerUp={() => { held.current = 0; }} onPointerCancel={() => { held.current = 0; }}><ArrowRight /></Button></> : <><Button className="daa-game-button" onClick={() => { held.current = 0; setLine(0); setRound(value => value + 1); setPhase('playing'); }}><RotateCcw size={16} />Try again</Button><Button variant="ghost" className="daa-game-no" onClick={dismiss}>Keep reading <ArrowRight size={16} /></Button></>}</div>
    </div>}
  </>;
}
