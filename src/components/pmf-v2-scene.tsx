import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import fontUrl from '@/assets/pmf/block.typeface.json?url';
import technicalFontUrl from '@/assets/pmf/technical.typeface.json?url';
import { pmfV2Timeline } from '@/lib/pmf-v2-timeline';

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
    catch { onReady(); return; }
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
    const worlds: { group: THREE.Group; letters: { mesh: THREE.Mesh<TextGeometry, THREE.MeshStandardMaterial[]>; x: number; index: number; row: number }[] }[] = [];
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
      const sets = [['PURPOSE', 'MOTION', 'FIRE'], ['PRODUCT', 'MARKET', 'FIT.']];
      const colors = ['--pmf-v2-stone', '--pmf-v2-motion', '--pmf-fire'];
      sets.forEach((words, world) => {
        const font = technicalFont;
        const group = new THREE.Group();
        const letters: typeof worlds[number]['letters'] = [];
        words.forEach((word, row) => {
          const geometries = [...word].map(letter => {
            const geometry = new TextGeometry(letter, { font: world === 0 ? blockFont : font, size: 1.65, depth: world === 0 ? 1.45 : .12, curveSegments: 8, bevelEnabled: true, bevelThickness: world === 0 ? .018 : .015, bevelSize: world === 0 ? .015 : .012, bevelSegments: 3 });
            if (world === 0 && row === 1) geometry.applyMatrix4(new THREE.Matrix4().makeShear(.18, 0, 0, 0, 0, 0));
            geometry.computeBoundingBox();
            return geometry;
          });
          const widths = geometries.map(g => g.boundingBox ? g.boundingBox.max.x - g.boundingBox.min.x + .11 : 1);
          const width = widths.reduce((a, b) => a + b, 0);
          const scale = Math.min(1.15, 13.2 / width);
          let cursor = -width * scale / 2;
          geometries.forEach((geometry, index) => {
            const material = new THREE.MeshStandardMaterial({ color: tokenColor(world === 0 ? (colors[row] ?? '--pmf-coral') : '--pmf-ink', element), roughness: world === 0 ? .74 : .65, metalness: world === 0 ? .18 : .4, transparent: true });
            const side = material.clone();
            side.color = tokenColor(world === 0 ? '--pmf-v2-metal' : '--pmf-ink', element);
            side.roughness = .5; side.metalness = .48;
            const mesh = new THREE.Mesh(geometry, [material, side]);
            mesh.scale.setScalar(scale);
            mesh.position.x = cursor;
            cursor += (widths[index] ?? 1) * scale;
            group.add(mesh);
            letters.push({ mesh, x: mesh.position.x, index, row });
          });
        });
        scene.add(group);
        worlds.push({ group, letters });
      });
      const render = (time: number) => {
        if (disposed) return;
        const timeline = pmfV2Timeline(progress.current);
        const t = timeline.turn;
        const spacing = Math.min(3.05, worldHeight * .16);
        worlds.forEach(({ group, letters }, world) => {
          group.visible = world === 0 ? t < 1 : timeline.technical > .002;
          group.position.y = worldHeight * .07;
          group.rotation.set(0, 0, 0);
          letters.forEach(({ mesh, x, index, row }) => {
            const baseY = (1 - row) * spacing - .65;
            if (world === 1) {
              mesh.material.forEach(m => { m.opacity = timeline.technical; });
              mesh.position.set(x, baseY, 0);
              mesh.rotation.set(0, 0, 0);
              return;
            }
            const entry = row === 0 ? 1 : row === 1 ? timeline.motion : timeline.fire;
            const initialY = row === 0 ? -spacing : baseY;
            const liftedY = row === 0 ? -spacing + timeline.purposeRise * spacing * 2 : baseY;
            mesh.material.forEach(m => { m.opacity = entry * (1 - timeline.technical); });
            mesh.position.set(
              x + (1 - entry) * (row === 1 ? -17 : 17),
              (row === 0 ? liftedY : initialY),
              1.2 - t * 1.2
            );
            mesh.rotation.set(.2 * (1 - t), (row === 1 ? -.28 : .23) * (1 - t), row === 1 ? -.055 * (1 - t) : 0);
          });
        });
        renderer.render(scene, camera);
        frame = requestAnimationFrame(render);
      };
      render(0);
      element.setAttribute('data-scene-ready', 'true');
      onReady();
    }).catch(() => { onReady(); });
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      worlds.forEach(({ letters }) => letters.forEach(({ mesh }) => { mesh.geometry.dispose(); mesh.material.forEach(m => m.dispose()); }));
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [progress, reduced, onReady]);
  return <div ref={host} className="pmf-three" aria-hidden="true" />;
}