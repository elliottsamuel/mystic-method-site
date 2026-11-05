import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, RotateCcw, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { BALL_LINES, ballIntroProgress, normalizedTilt, textPlatform } from '@/lib/daa-ball';

type Phase = 'intro' | 'invite' | 'permission' | 'playing' | 'won' | 'lost' | 'dismissed';
type OrientationPermission = { requestPermission?: () => Promise<string> };

export default function DaaBallGame({ ready }: { ready: boolean }) {
  const [phase, setPhase] = useState<Phase>('intro');
  const [motion, setMotion] = useState('Tilt your phone left and right.');
  const [line, setLine] = useState(0);
  const [round, setRound] = useState(0);
  const preview = useRef<HTMLDivElement>(null);
  const previewText = useRef<HTMLParagraphElement>(null);
  const previewBall = useRef<HTMLSpanElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const ball = useRef<HTMLSpanElement>(null);
  const input = useRef(0);
  const held = useRef(0);
  const sensorCleanup = useRef<(() => void) | null>(null);
  const permissionAttempt = useRef(0);

  useEffect(() => {
    if (!ready || phase !== 'intro') return;
    let frame = 0;
    let documentTop = 0;
    const measure = () => { documentTop = (preview.current?.getBoundingClientRect().top ?? 0) + window.scrollY; };
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const paint = () => {
      frame = 0;
      const p = ballIntroProgress(documentTop - window.scrollY, window.innerHeight);
      const width = previewText.current?.offsetWidth ?? 280;
      if (previewText.current) previewText.current.style.transform = `rotate(${reduced ? 0 : p * 6}deg)`;
      if (previewBall.current) {
        const travel = Math.min(1, p / .78);
        const x = 16 + travel * (width - 22);
        const drop = p > .78 ? Math.sin((p - .78) / .22 * Math.PI / 2) * 58 : 0;
        const bounce = p > .88 ? Math.sin((p - .88) / .12 * Math.PI) * 22 : 0;
        previewBall.current.style.transform = `translate(${x}px, ${-22 + p * 12 + drop - bounce}px) rotate(${p * 400}deg)`;
      }
      if (p >= 1 && !reduced) setPhase('invite');
    };
    const request = () => { if (!frame) frame = requestAnimationFrame(paint); };
    const resize = () => { measure(); request(); };
    measure(); paint();
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', resize);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', request); window.removeEventListener('resize', resize); };
  }, [ready, phase]);

  useEffect(() => () => sensorCleanup.current?.(), []);
  const dismiss = () => { permissionAttempt.current += 1; sensorCleanup.current?.(); sensorCleanup.current = null; input.current = 0; held.current = 0; setPhase('dismissed'); };
  const play = async () => {
    const attempt = ++permissionAttempt.current;
    // Permission must be requested synchronously from the Yes tap on iOS.
    const api = window.DeviceOrientationEvent as unknown as OrientationPermission | undefined;
    let permission: Promise<string>;
    try { permission = api?.requestPermission ? api.requestPermission() : Promise.resolve('granted'); }
    catch { permission = Promise.resolve('denied'); }
    setPhase('permission');
    const allowed = await permission.catch(() => 'denied');
    if (attempt !== permissionAttempt.current) return;
    if (allowed === 'granted') {
      let neutral: number | null = null;
      let received = false;
      const orientation = (event: DeviceOrientationEvent) => {
        if (event.gamma === null && event.beta === null) return;
        const rotation = window.screen.orientation?.angle ?? 0;
        const raw = Math.abs(rotation) === 90 ? (event.beta ?? 0) * (rotation === 90 ? 1 : -1) : (event.gamma ?? 0) * (Math.abs(rotation) === 180 ? -1 : 1);
        if (neutral === null) neutral = raw;
        input.current = normalizedTilt(event.beta, event.gamma, rotation, neutral);
        if (!received) { received = true; setMotion('Tilt left and right to keep the ball on the words.'); }
      };
      window.addEventListener('deviceorientation', orientation);
      const timeout = window.setTimeout(() => { if (!received) setMotion('Tilt isn’t available here. Use the arrows below, or open this page in your phone’s browser.'); }, 2500);
      sensorCleanup.current = () => { window.removeEventListener('deviceorientation', orientation); clearTimeout(timeout); };
    } else setMotion('No motion access? You can still play with the arrows below.');
    setLine(0); setPhase('playing');
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    let cancelled = false;
    let frame = 0;
    let dispose: (() => void) | undefined;
    const start = async () => {
      const Matter = (await import('matter-js')).default;
      if (cancelled || !board.current) return;
      const width = board.current.clientWidth;
      const engine = Matter.Engine.create();
      const sphere = Matter.Bodies.circle(width * .16, 42, 10, { restitution: .28, friction: .008, frictionAir: .016 });
      const platforms = BALL_LINES.map((_, index) => {
        const platform = textPlatform(width, index, BALL_LINES.length);
        return Matter.Bodies.rectangle(platform.left + platform.width / 2, platform.top + 5, platform.width, 10, { isStatic: true, friction: .01 });
      });
      // Small letter-height obstacles reward a slightly stronger tilt.
      const bumps = BALL_LINES.slice(0, 4).map((_, index) => Matter.Bodies.rectangle(width * (index % 2 ? .62 : .38), 64 + index * 64 - 1, 9, 9, { isStatic: true, chamfer: { radius: 3 } }));
      Matter.Composite.add(engine.world, [sphere, ...platforms, ...bumps]);
      let last = 0;
      let smoothed = 0;
      let current = -1;
      const draw = (now: number) => {
        if (cancelled) return;
        if (!document.hidden) {
          smoothed += ((held.current || input.current) - smoothed) * .12;
          engine.gravity.x = smoothed * .55;
          Matter.Engine.update(engine, Math.min(1000 / 30, last ? now - last : 1000 / 60));
          if (Math.abs(sphere.velocity.x) > 1.8) Matter.Body.setVelocity(sphere, { x: Math.sign(sphere.velocity.x) * 1.8, y: sphere.velocity.y });
          const position = sphere.position;
          if (ball.current) ball.current.style.transform = `translate(${position.x - 10}px, ${position.y - 10}px) rotate(${sphere.angle}rad)`;
          const next = Math.max(0, Math.min(4, Math.floor((position.y - 74) / 64) + 1));
          if (current !== next) { current = next; setLine(next); }
          if (position.x < -12 || position.x > width + 12 || position.y > 390) { setPhase('lost'); return; }
          if (position.y > 335 && position.x > width - Math.min(68, width * .19) - 8) { setPhase('won'); return; }
        }
        last = now; frame = requestAnimationFrame(draw);
      };
      const key = (event: KeyboardEvent) => { if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); held.current = event.key === 'ArrowLeft' ? -1 : 1; } };
      const release = () => { held.current = 0; };
      window.addEventListener('keydown', key); window.addEventListener('keyup', release); window.addEventListener('blur', release);
      dispose = () => { Matter.Engine.clear(engine); window.removeEventListener('keydown', key); window.removeEventListener('keyup', release); window.removeEventListener('blur', release); };
      frame = requestAnimationFrame(draw);
    };
    void start();
    return () => { cancelled = true; cancelAnimationFrame(frame); dispose?.(); };
  }, [phase, round]);

  const open = ['invite', 'permission', 'playing', 'won', 'lost'].includes(phase);
  const game = ['playing', 'won', 'lost'].includes(phase);
  return <>
    <div ref={preview} className="daa-ball-intro" data-dismissed={phase === 'dismissed'}>
      <p ref={previewText} className="daa-kicker daa-ball-text">An app? Me?</p>
      <span ref={previewBall} className="daa-silver-ball daa-preview-ball" aria-hidden="true" />
      {phase === 'dismissed' && <Button variant="link" className="daa-play-again" onClick={() => setPhase('invite')}>Play a little?</Button>}
      {ready && phase === 'intro' && <Button variant="link" className="daa-play-again" onClick={() => setPhase('invite')} aria-label="Play the silver ball game">Play a little?</Button>}
    </div>
    <Dialog open={open} onOpenChange={value => { if (!value) dismiss(); }}>
      <DialogContent className={`daa-game-dialog ${game ? 'daa-game-active' : ''}`} overlayClassName="daa-game-overlay" onOpenAutoFocus={event => event.preventDefault()} onEscapeKeyDown={dismiss}>
        <DialogTitle>{game ? phase === 'won' ? 'Look at you. On a roll.' : phase === 'lost' ? 'One more go?' : 'A little tilt. A little possibility.' : 'Want to play?'}</DialogTitle>
        <DialogDescription>{game ? motion : 'A silver ball. A few words. Let’s see where they take you.'}</DialogDescription>
        {!game ? <div className="daa-game-choice"><Button className="daa-game-button" onClick={() => void play()} disabled={phase === 'permission'}>{phase === 'permission' ? 'Connecting…' : 'Yes'}</Button><Button variant="ghost" className="daa-game-no" onClick={dismiss}>No</Button></div> : <>
          <div className="daa-game-guidance" aria-live="polite">{phase === 'won' ? 'You made it. Your idea is out in the world.' : phase === 'lost' ? 'The ball slipped away. Try a gentler tilt.' : <>{line % 2 === 0 ? <ArrowRight size={22} /> : <ArrowLeft size={22} />} {line % 2 === 0 ? 'Roll right' : 'Roll left'} <span>{line + 1} / {BALL_LINES.length}</span></>}</div>
          <div className="daa-game-board" ref={board} aria-label="Silver ball on five text platforms">
            {BALL_LINES.map((text, index) => <div className="daa-game-line" data-direction={index % 2 === 0 ? 'right' : 'left'} key={text}><span>{text}</span></div>)}
            <span ref={ball} className="daa-silver-ball daa-playing-ball" aria-hidden="true" />
            <span className="daa-game-finish">✦</span>
          </div>
          <div className="daa-game-controls">
            {phase === 'playing' ? <><Button className="daa-game-steer" aria-label="Roll left" onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); held.current = -1; }} onPointerUp={() => { held.current = 0; }} onPointerCancel={() => { held.current = 0; }}><ArrowLeft /></Button><Button variant="ghost" className="daa-game-no" onClick={dismiss}>Keep reading <X size={14} /></Button><Button className="daa-game-steer" aria-label="Roll right" onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); held.current = 1; }} onPointerUp={() => { held.current = 0; }} onPointerCancel={() => { held.current = 0; }}><ArrowRight /></Button></> : <><Button className="daa-game-button" onClick={() => { held.current = 0; setLine(0); setRound(value => value + 1); setPhase('playing'); }}><RotateCcw size={16} />Try again</Button><Button variant="ghost" className="daa-game-no" onClick={dismiss}>Keep reading <ArrowRight size={16} /></Button></>}
          </div>
        </>}
      </DialogContent>
    </Dialog>
  </>;
}