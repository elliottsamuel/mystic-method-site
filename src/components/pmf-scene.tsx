import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import fontUrl from '@/assets/pmf/block.typeface.json?url';
import technicalFontUrl from '@/assets/pmf/technical.typeface.json?url';
import { pmfTimeline } from '@/lib/pmf-timeline';

type Props = { progress: React.RefObject<number>; reduced: boolean; onReady: () => void };

function tokenColor(name: string, root: HTMLElement) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const context = canvas.getContext('2d');
  if (!context) return new THREE.Color();
  context.fillStyle = getComputedStyle(root).getPropertyValue(name).trim();
  context.fillRect(0, 0, 1, 1);
  const pixel = context.getImageData(0, 0, 1, 1).data;
  return new THREE.Color().setRGB((pixel[0] ?? 0) / 255, (pixel[1] ?? 0) / 255, (pixel[2] ?? 0) / 255, THREE.SRGBColorSpace);
}

export default function PmfScene({ progress, reduced, onReady }: Props) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let disposed = false;
    let frame = 0;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true }); }
    catch { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setClearColor(0, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    element.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-8, 8, 6, -6, .1, 100);
    camera.position.set(0, 0, 28);
    scene.add(new THREE.AmbientLight(tokenColor('--pmf-light', element), 1.5));
    const key = new THREE.DirectionalLight(tokenColor('--pmf-light', element), 3);
    key.position.set(-6, 8, 12);
    scene.add(key);
    const fill = new THREE.DirectionalLight(tokenColor('--pmf-cyan', element), 2);
    fill.position.set(8, -4, 6);
    scene.add(fill);
    const worlds: { group: THREE.Group; letters: { mesh: THREE.Mesh<TextGeometry, THREE.MeshStandardMaterial>; x: number; index: number; row: number; scale: number; base: THREE.Color; width: number; height: number; rest: Float32Array }[] }[] = [];
    let worldHeight = 12;
    const resize = () => {
      const { width, height } = element.getBoundingClientRect();
      if (!width || !height) return;
      worldHeight = 16 * height / width;
      camera.top = worldHeight / 2;
      camera.bottom = -worldHeight / 2;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    resize();
    const loader = new FontLoader();
    void Promise.all([loader.loadAsync(fontUrl), loader.loadAsync(technicalFontUrl)]).then(([blockFont, technicalFont]) => {
      if (disposed) return;
      const sets = [['PASSION,', 'MAGNETISM,', 'FIRE.'], ['PRODUCT', 'MARKET', 'FIT.']];
      const colors = ['--pmf-coral', '--pmf-yellow', '--pmf-cyan'];
      sets.forEach((words, world) => {
        const font = world === 0 ? blockFont : technicalFont;
        const group = new THREE.Group();
        const letters: typeof worlds[number]['letters'] = [];
        words.forEach((word, row) => {
          const geometries = [...word].map(letter => {
            const geometry = new TextGeometry(letter, { font, size: 1.65, depth: world === 0 ? .8 : .12, curveSegments: 8, bevelEnabled: true, bevelThickness: world === 0 ? .09 : .015, bevelSize: world === 0 ? .065 : .012, bevelSegments: 3 });
            geometry.computeBoundingBox();
            return geometry;
          });
          const widths = geometries.map(g => g.boundingBox ? g.boundingBox.max.x - g.boundingBox.min.x + .11 : 1);
          const width = widths.reduce((a, b) => a + b, 0);
          const scale = Math.min(1.15, 13.2 / width);
          let cursor = -width * scale / 2;
          geometries.forEach((geometry, index) => {
            const material = new THREE.MeshStandardMaterial({ color: tokenColor(world === 0 ? (colors[row] ?? '--pmf-coral') : '--pmf-ink', element), roughness: world === 0 ? .3 : .65, metalness: world === 0 ? .12 : .4, transparent: true });
            const mesh = new THREE.Mesh(geometry, material);
            mesh.scale.setScalar(scale);
            mesh.position.x = cursor;
            cursor += (widths[index] ?? 1) * scale;
            group.add(mesh);
            const box = geometry.boundingBox;
            letters.push({ mesh, x: mesh.position.x, index, row, scale, base: material.color.clone(), width: box ? box.max.x - box.min.x : 1, height: box ? box.max.y - box.min.y : 1, rest: Float32Array.from(geometry.attributes['position']!.array as Float32Array) });
          });
        });
        scene.add(group);
        worlds.push({ group, letters });
      });
      // One letter at a time performs an antic: melt, dangle from a nail, or fall into a whale.
      type Antic = { kind: 'melt' | 'swing' | 'fall'; letter: number; start: number; duration: number; caught?: boolean };
      let antic: Antic | null = null;
      let nextAntic = 4000;
      let lastKind = '';
      const lake = () => worlds[0]?.letters ?? [];
      const restore = (index: number) => {
        const item = lake()[index];
        if (!item) return;
        const position = item.mesh.geometry.attributes['position'] as THREE.BufferAttribute;
        (position.array as Float32Array).set(item.rest);
        position.needsUpdate = true;
        item.mesh.geometry.computeVertexNormals();
      };
      const ease = (v: number) => v * v * (3 - 2 * v);
      const render = (time: number) => {
        if (disposed) return;
        const timeline = pmfTimeline(progress.current);
        const t = timeline.turn;
        const scatter = reduced ? 0 : Math.sin(t * Math.PI);
        const spacing = Math.min(3.05, worldHeight * .205);
        const groupY = worldHeight * .095;
        if (antic && (t > .03 || time - antic.start > antic.duration)) {
          if (antic.kind === 'melt') restore(antic.letter);
          antic = null;
          nextAntic = time + 5000 + Math.random() * 5000;
        }
        if (!antic && !reduced && t < .02 && time > nextAntic && !document.hidden) {
          const options = (['melt', 'swing', 'fall'] as const).filter(kind => kind !== lastKind);
          const kind = options[Math.floor(Math.random() * options.length)] ?? 'melt';
          lastKind = kind;
          antic = { kind, letter: Math.floor(Math.random() * lake().length), start: time, duration: kind === 'melt' ? 5200 : kind === 'swing' ? 6500 : 7600 };
          const item = lake()[antic.letter];
          if (kind === 'fall' && item) {
            // Tell the whale where the letter will be at the moment of capture.
            const width = element.clientWidth || 1;
            const cx = (item.x + item.width * item.scale / 2 + 8) / 16 * 100;
            const catchY = -worldHeight * .02;
            const yPct = (worldHeight / 2 - catchY) / worldHeight * 100;
            window.dispatchEvent(new CustomEvent('pmf-catch', { detail: { x: Math.max(8, Math.min(92, cx)), y: yPct, apexMs: 1500, width } }));
          }
        }
        worlds.forEach(({ group, letters }, world) => {
          const opacity = world === 0 ? 1 - timeline.technical : timeline.technical;
          group.visible = opacity > .002;
          group.position.y = groupY;
          group.rotation.z = reduced ? 0 : (world === 0 ? -.035 : 0) * (1 - t) + scatter * .18;
          letters.forEach(({ mesh, x, index, row, scale, base, width, height, rest }, letterIndex) => {
            mesh.material.opacity = opacity;
            mesh.visible = true;
            let dx = 0, dy = 0, spin = 0;
            const active = world === 0 && antic?.letter === letterIndex ? antic : null;
            if (active) {
              const elapsed = time - active.start;
              if (active.kind === 'melt' && elapsed > 3700) {
                if (elapsed < 3800) restore(letterIndex);
              } else if (active.kind === 'melt') {
                // Sag from the top, spread at the base, drip unevenly, then snap back.
                const amount = elapsed < 3400 ? ease(Math.min(1, elapsed / 3000)) : Math.max(0, 1 - (elapsed - 3400) / 260) * (1 + Math.sin((elapsed - 3400) * .05) * .1);
                const position = mesh.geometry.attributes['position'] as THREE.BufferAttribute;
                const array = position.array as Float32Array;
                const mid = width / 2;
                for (let i = 0; i < array.length; i += 3) {
                  const px = rest[i] ?? 0, py = rest[i + 1] ?? 0;
                  const k = Math.max(0, py / height);
                  const drip = Math.max(0, Math.sin(px * 3.1 + index) ) ** 3;
                  array[i] = px + (px - mid) * amount * (.35 * (1 - k)) + Math.sin(py * 2 + elapsed * .002) * amount * .06;
                  array[i + 1] = py - amount * height * (.5 * k * k + .12 * drip * (1 - k));
                }
                position.needsUpdate = true;
                mesh.geometry.computeVertexNormals();
              } else if (active.kind === 'swing') {
                // Nail through the bottom-left corner: tip over, dangle, pop back up.
                if (elapsed < 5400) {
                  const s = elapsed / 1000;
                  spin = -Math.PI * (1 - Math.exp(-2.2 * s) * Math.cos(3.4 * s)) * Math.min(1, s * 4);
                  spin += Math.sin(s * 2.1) * .12 * Math.min(1, s);
                } else {
                  const p = Math.min(1, (elapsed - 5400) / 420);
                  const back = 1 - p;
                  spin = -Math.PI * back * back + Math.sin(p * Math.PI) * .25;
                  dy = Math.sin(p * Math.PI) * .5;
                }
              } else {
                // Drop toward the lake; the whale swallows it at 1.5s; it returns from above later.
                const restY = (1 - row) * spacing - .65;
                const catchY = -worldHeight * .02 - groupY - height * scale / 2;
                if (elapsed < 1500) {
                  const p = elapsed / 1500;
                  dy = (catchY - restY) * p * p;
                  spin = -p * p * .9;
                } else if (elapsed < 6200) {
                  mesh.visible = false;
                } else {
                  const p = Math.min(1, (elapsed - 6200) / 1200);
                  const bounce = p < .7 ? 1 - (p / .7) ** 2 : -Math.sin((p - .7) / .3 * Math.PI) * .08;
                  dy = bounce * worldHeight * .6;
                }
              }
            }
            mesh.position.x = x + scatter * Math.sin(index * 2.3 + row) * 2 + dx;
            mesh.position.y = (1 - row) * spacing - .65 + scatter * Math.cos(index * 1.9) * 1.7 + dy;
            mesh.position.z = scatter * Math.sin(index + row) * 3 + scatter * Math.sin(time * .004 + index * 1.7) * 1.6 + (active ? .5 : 0);
            const warp = 1 + scatter * .3 * Math.sin(time * .009 + index * 2.1);
            mesh.scale.set(scale * warp, scale * warp, scale);
            const float = reduced ? 0 : Math.sin(time * .0007 + row * 2) * .045 * (1 - t);
            mesh.rotation.set(
              (world === 0 ? .12 * (1 - t) : 0) + float + scatter * Math.sin(index) * 1.2,
              (reduced ? 0 : (world === 0 ? -.12 * (1 - t) : 0) + t * Math.PI * 2) + scatter * Math.sin(index * 3) * .7 + scatter * Math.sin(time * .006 + index) * .8,
              scatter * Math.cos(index) * .5 + spin);
            // Psychedelic hue cycle peaks mid-turn.
            const cycle = Math.min(1, scatter * .85);
            if (cycle > .01) mesh.material.color.setHSL((time * .00012 + index * .09 + row * .21) % 1, .85, .62).lerp(base, 1 - cycle);
            else mesh.material.color.copy(base);
          });
        });
        renderer.render(scene, camera);
        frame = requestAnimationFrame(render);
      };
      render(0);
      onReady();
    }).catch(() => { /* The semantic heading stays visible if font loading fails. */ });
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      worlds.forEach(({ letters }) => letters.forEach(({ mesh }) => { mesh.geometry.dispose(); mesh.material.dispose(); }));
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [progress, reduced, onReady]);
  return <div ref={host} className="pmf-three" aria-hidden="true" />;
}