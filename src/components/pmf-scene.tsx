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
    const worlds: { group: THREE.Group; letters: { mesh: THREE.Mesh<TextGeometry, THREE.MeshStandardMaterial>; x: number; index: number; row: number; scale: number; base: THREE.Color }[] }[] = [];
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
            letters.push({ mesh, x: mesh.position.x, index, row, scale, base: material.color.clone() });
          });
        });
        scene.add(group);
        worlds.push({ group, letters });
      });
      const render = (time: number) => {
        if (disposed) return;
        const timeline = pmfTimeline(progress.current);
        const t = timeline.turn;
        const scatter = reduced ? 0 : Math.sin(t * Math.PI);
        const spacing = Math.min(3.05, worldHeight * .205);
        worlds.forEach(({ group, letters }, world) => {
          const opacity = world === 0 ? 1 - timeline.technical : timeline.technical;
          group.visible = opacity > .002;
          group.position.y = worldHeight * .095;
          group.rotation.z = reduced ? 0 : (world === 0 ? -.035 : 0) * (1 - t) + scatter * .18;
          letters.forEach(({ mesh, x, index, row }) => {
            mesh.material.opacity = opacity;
            mesh.position.x = x + scatter * Math.sin(index * 2.3 + row) * 2;
            mesh.position.y = (1 - row) * spacing - .65 + scatter * Math.cos(index * 1.9) * 1.7;
            mesh.position.z = scatter * Math.sin(index + row) * 3;
            const float = reduced ? 0 : Math.sin(time * .0007 + row * 2) * .045 * (1 - t);
            mesh.rotation.set((world === 0 ? .12 * (1 - t) : 0) + float + scatter * Math.sin(index) * 1.2, reduced ? 0 : (world === 0 ? -.12 * (1 - t) : 0) + t * Math.PI * 2 + scatter * Math.sin(index * 3) * .7, scatter * Math.cos(index) * .5);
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