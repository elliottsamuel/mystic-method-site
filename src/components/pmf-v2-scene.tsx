import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import fontUrl from '@/assets/pmf/block.typeface.json?url';
import technicalFontUrl from '@/assets/pmf/technical.typeface.json?url';
import { pmfV2Timeline } from '@/lib/pmf-v2-timeline';

type Props = { progress: React.RefObject<number>; officeSpread: React.RefObject<number>; reduced: boolean; onReady: () => void };

function smoothStep(a: number, b: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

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

export default function PmfScene({ progress, officeSpread, reduced, onReady }: Props) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let disposed = false;
    let frame = 0;
    let renderer: THREE.WebGLRenderer;
    let sparkGeometry: THREE.BufferGeometry | undefined;
    let sparkMaterial: THREE.PointsMaterial | undefined;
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
    const worlds: { group: THREE.Group; letters: { mesh: THREE.Mesh<TextGeometry, THREE.MeshStandardMaterial[]>; x: number; index: number; row: number; wheel: boolean; top: number; scale: number }[] }[] = [];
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
            const wheel = world === 0 && row === 1 && letter === 'O';
            if (world === 0 && row === 1 && !wheel) geometry.applyMatrix4(new THREE.Matrix4().makeShear(.18, 0, 0, 0, 0, 0));
            if (wheel) {
              const positions = geometry.getAttribute('position');
              for (let i = 0; i < positions.count; i++) {
                const x = positions.getX(i), y = positions.getY(i);
                positions.setXY(i, x * (1 + .015 * Math.sin(y * 4)), y * .99);
              }
              geometry.computeVertexNormals();
            }
            geometry.computeBoundingBox();
            return geometry;
          });
          const widths = geometries.map(g => g.boundingBox ? g.boundingBox.max.x - g.boundingBox.min.x + .11 : 1);
          const width = widths.reduce((a, b) => a + b, 0) - .11;
          const scale = Math.min(1.15, 13.2 / width);
          let cursor = -width * scale / 2;
          geometries.forEach((geometry, index) => {
            const material = new THREE.MeshStandardMaterial({ color: tokenColor(world === 0 ? (colors[row] ?? '--pmf-coral') : '--pmf-ink', element), roughness: world === 0 ? .74 : .65, metalness: world === 0 ? .18 : .4, transparent: true });
            const side = material.clone();
            if (world === 0 && row === 2) material.emissive.copy(material.color);
            side.color = tokenColor(world === 0 ? '--pmf-v2-metal' : '--pmf-ink', element);
            side.roughness = .5; side.metalness = .48;
            const mesh = new THREE.Mesh(geometry, [material, side]);
            const bounds = geometry.boundingBox;
            const halfWidth = bounds ? (bounds.max.x - bounds.min.x) / 2 : .5;
            const centerY = bounds ? (bounds.max.y + bounds.min.y) / 2 : .65;
            const wheel = world === 0 && row === 1 && word[index] === 'O';
            const top = (bounds?.max.y ?? 1.3) * scale;
            geometry.translate(-(bounds?.min.x ?? 0) - halfWidth, wheel ? -centerY : 0, 0);
            mesh.scale.setScalar(scale);
            mesh.position.x = cursor + halfWidth * scale;
            cursor += (widths[index] ?? 1) * scale;
            group.add(mesh);
            letters.push({ mesh, x: mesh.position.x, index, row, wheel, top, scale });
          });
        });
        scene.add(group);
        worlds.push({ group, letters });
      });
      const pmfMap = worlds[1]?.letters.map(letter => ({ x: letter.x, row: letter.row })) ?? [];
      const fireGlow = new THREE.PointLight(tokenColor('--pmf-fire', element), 0, 16, 1.5);
      scene.add(fireGlow);
      const fireXs = worlds[0]?.letters.filter(letter => letter.row === 2).map(letter => letter.x) ?? [-2, 2];
      const fireMinX = Math.min(...fireXs);
      const fireMaxX = Math.max(...fireXs);
      const sparkCount = 34;
      const sparkPositions = new Float32Array(sparkCount * 3);
      const sparkAttribute = new THREE.BufferAttribute(sparkPositions, 3);
      sparkGeometry = new THREE.BufferGeometry();
      sparkGeometry.setAttribute('position', sparkAttribute);
      sparkMaterial = new THREE.PointsMaterial({ color: tokenColor('--pmf-fire', element), size: 3.4, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
      const sparkPoints = new THREE.Points(sparkGeometry, sparkMaterial);
      sparkPoints.frustumCulled = false;
      scene.add(sparkPoints);
      const sparks = Array.from({ length: sparkCount }, (_, i) => ({
        speed: .55 + ((i * 37) % 13) / 13 * .85,
        seed: ((i * 53) % 29) / 29,
        drift: (((i * 71) % 17) / 17 - .5) * 1.1,
      }));
      const render = (time: number) => {
        if (disposed) return;
        const timeline = pmfV2Timeline(progress.current);
        const t = timeline.turn;
        const seconds = time / 1000;
        const spacing = Math.min(3.05, worldHeight * .16);
        const fireRestY = -spacing - .65;
        const fireY = THREE.MathUtils.lerp(worldHeight * (.02 + .21 * Math.cos(168 * Math.PI / 180)) - 1.55, fireRestY, timeline.fireRise);
        const fireEnergy = reduced ? 0 : timeline.fire * (1 - timeline.technical);
        fireGlow.intensity = fireEnergy * (7 + 2.4 * Math.sin(seconds * 11.7) + 1.6 * Math.sin(seconds * 19.3));
        fireGlow.position.set(0, fireY + .9, 3.5);
        sparkPoints.visible = fireEnergy > .03;
        if (sparkPoints.visible) {
          sparks.forEach((spark, i) => {
            const phase = (seconds * spark.speed + spark.seed) % 1;
            sparkPositions[i * 3] = fireMinX + (fireMaxX - fireMinX) * spark.seed + spark.drift * phase;
            sparkPositions[i * 3 + 1] = fireY + .5 + phase * 2.8;
            sparkPositions[i * 3 + 2] = 1.5 - t * 1.2;
          });
          sparkAttribute.needsUpdate = true;
          if (sparkMaterial) sparkMaterial.opacity = .8 * fireEnergy;
        }
        worlds.forEach(({ group, letters }, world) => {
          group.visible = world === 0 ? t < 1 : timeline.technical > .002;
          group.position.y = 0;
          group.rotation.set(0, 0, 0);
          letters.forEach(({ mesh, x: baseX, index, row, wheel, top: baseTop, scale: baseScale }, letterIndex) => {
            // Wide screens have a short stage, so shrink letters with row spacing to keep words from stacking.
            const fit = Math.min(1, spacing / 3.05);
            const x = baseX * fit, top = baseTop * fit, scale = baseScale * fit;
            const baseY = ((row === 0 && world === 0 ? .88 : 1 - row) - (world === 0 && row === 1 ? .1 : 0)) * spacing - .65;
            if (world === 1) {
              mesh.material.forEach(m => { m.opacity = timeline.technical; });
              mesh.scale.setScalar(scale);
              const rowLength = row === 2 ? 4 : row === 0 ? 7 : 6;
              const gap = reduced ? 0 : officeSpread.current * .12 * fit;
              mesh.position.set(x + (index - (rowLength - 1) / 2) * gap, baseY, 0);
              mesh.rotation.set(0, 0, 0);
              return;
            }
            const entry = row === 0 ? 1 : row === 1 ? timeline.motion : timeline.fire;
            const strikeY = worldHeight * (.02 + .21 * Math.cos(168 * Math.PI / 180)) - top;
            const initialY = row === 2 ? THREE.MathUtils.lerp(strikeY, baseY, timeline.fireRise) : baseY;
            const liftedY = -.65 + timeline.purposeRise * spacing * .88;
            const ambient = reduced ? 0 : entry * (1 - timeline.technical);
            const lean = row === 1 ? ambient * (.02 * Math.sin(seconds * 2.8) + .009 * Math.sin(seconds * 6.7)) : 0;
            const bounce = row === 1 ? ambient * (.05 * Math.sin(seconds * 8) + .024 * Math.sin(seconds * 13.1) + .011 * Math.sin(seconds * 17.3)) : 0;
            const pulse = row === 0 ? ambient * Math.pow(.5 + .5 * Math.sin(seconds * 1.7 + index * .4), 8) : 0;
            const breathe = row === 0 ? ambient * .012 * Math.sin(seconds * 1.1 + index * .8) : 0;
            const fireVibeX = row === 2 ? ambient * (.006 * Math.sin(seconds * 31 + index) + .003 * Math.sin(seconds * 47)) : 0;
            const fireVibeY = row === 2 ? ambient * .005 * Math.sin(seconds * 39 + index * 1.3) : 0;
            const wander = reduced ? 0 : smoothStep(.45, .8, timeline.progress) * entry;
            const driftX = Math.sin(index * 1.7 + row * 2.3) * wander * .3;
            const driftY = Math.cos(index * 2.1 + row * 1.9) * wander * .22;
            const melt = reduced ? 0 : Math.pow(timeline.technical, 2) * entry;
            const scatterX = Math.sin(index * 2.39 + row * 1.71) * melt * 3.2;
            const scatterY = Math.cos(index * 1.93 + row * 2.13) * melt * 2.2;
            const tumble = Math.sin(index * 3.07 + row * 1.3) * melt * 1.4;
            const mapT = world === 0 ? smoothStep(.86, .905, timeline.progress) : 0;
            const target = world === 0 ? pmfMap[letterIndex] : undefined;
            // Fade glides to exactly 0 as the turn completes (.91), so the
            // letters keep moving until their last visible frame — no pop.
            const exitFade = 1 - smoothStep(.845, .908, timeline.progress);
            mesh.material.forEach(m => { m.opacity = entry * (1 - timeline.technical) * exitFade; });
            const front = mesh.material[0];
            if (front && row === 2) front.emissiveIntensity = reduced ? .045 : .045 + ambient * (.03 + .018 * Math.sin(seconds * 11.7) + .013 * Math.sin(seconds * 19.3 + index * .6));
            mesh.scale.setScalar(scale * (1 + .05 * pulse));
            const driftedX = x * Math.cos(lean) + fireVibeX + driftX + scatterX + (1 - entry) * (row === 1 ? 17 : -17);
            const driftedY = (row === 0 ? liftedY : initialY) + (wheel ? top / 2 : 0) + x * Math.sin(lean) + bounce + breathe + .06 * pulse + fireVibeY + driftY + scatterY;
            mesh.position.set(
              target ? THREE.MathUtils.lerp(driftedX, target.x * fit, mapT) : driftedX,
              target ? THREE.MathUtils.lerp(driftedY, (1 - target.row) * spacing - .65, mapT) : driftedY,
              1.2 - t * 1.2
            );
            mesh.rotation.set((.2 * (1 - t) + melt * Math.cos(index * 2.7 + row) * 1.8) * (1 - mapT), melt * Math.sin(index * 1.3 + row * .7) * 1.2 * (1 - mapT), (lean + tumble) * (1 - mapT) + (wheel && !reduced ? seconds * (index === 1 ? 8.6 : 9.4) + (index === 1 ? 0 : .9) : 0));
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
      sparkGeometry?.dispose();
      sparkMaterial?.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [progress, officeSpread, reduced, onReady]);
  return <div ref={host} className="pmf-three" aria-hidden="true" />;
}