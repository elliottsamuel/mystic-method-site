import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uProgress;
  uniform vec2 uResolution;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0)), f.x), f.y);
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    for (int i = 0; i < 4; i++) {
      value += amplitude * noise(p);
      p = p * 2.03 + 13.7;
      amplitude *= 0.5;
    }
    return value;
  }

  float bubble(vec2 uv, vec2 center, float radius) {
    vec2 delta = uv - center;
    delta.x *= uResolution.x / max(uResolution.y, 1.0);
    float distanceFromCenter = length(delta);
    float shell = smoothstep(radius, radius * 0.72, distanceFromCenter)
      * smoothstep(radius * 0.46, radius * 0.7, distanceFromCenter);
    float glint = smoothstep(radius * 0.25, 0.0, length(delta - vec2(-radius * 0.25, radius * 0.28)));
    return shell * 0.48 + glint * 0.7;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = vec2(uv.x * aspect, uv.y);

    float swell = sin(uv.x * 7.0 + uTime * 1.15) * 0.012
      + sin(uv.x * 15.0 - uTime * 0.72) * 0.006
      + (fbm(vec2(uv.x * 3.2, uTime * 0.2)) - 0.5) * 0.018;
    float waterLevel = mix(-0.12, 1.12, smoothstep(0.0, 1.0, uProgress));
    float surface = waterLevel + swell;
    float submerged = 1.0 - smoothstep(surface - 0.006, surface + 0.006, uv.y);

    float depth = clamp(surface - uv.y, 0.0, 1.2);
    float currentA = fbm(p * 3.2 + vec2(uTime * 0.11, -uTime * 0.07));
    float currentB = fbm(p * 6.4 + vec2(-uTime * 0.08, uTime * 0.13));
    float causticA = abs(sin((p.x + currentA * 0.25) * 24.0 + uTime * 1.35));
    float causticB = abs(sin((p.y + currentB * 0.2) * 31.0 - uTime * 1.08));
    float caustics = pow(max(0.0, 1.0 - abs(causticA - causticB)), 8.0);
    caustics *= smoothstep(1.0, 0.08, depth) * 0.52;

    vec3 shallow = vec3(0.45, 0.76, 0.76);
    vec3 deep = vec3(0.035, 0.22, 0.26);
    vec3 color = mix(shallow, deep, smoothstep(0.02, 1.0, depth));
    color += vec3(0.74, 1.0, 0.94) * caustics;
    color += (currentA - 0.5) * 0.075;

    float surfaceBand = exp(-pow((uv.y - surface) * 90.0, 2.0));
    float surfaceGlint = pow(max(0.0, sin(uv.x * 38.0 + currentA * 8.0 + uTime * 1.8)), 7.0);
    color += vec3(0.82, 1.0, 0.96) * surfaceBand * (0.72 + surfaceGlint * 0.5);

    float bubbles = 0.0;
    for (int i = 0; i < 22; i++) {
      float fi = float(i);
      float x = hash(vec2(fi, 2.3));
      float speed = mix(0.035, 0.095, hash(vec2(fi, 7.1)));
      float y = fract(hash(vec2(fi, 5.6)) + uTime * speed);
      float radius = mix(0.003, 0.014, hash(vec2(fi, 9.4)));
      bubbles += bubble(uv, vec2(x, y), radius) * step(y, surface - 0.018);
    }
    color += vec3(0.82, 1.0, 0.96) * min(bubbles, 1.0);

    float particulate = smoothstep(0.975, 1.0, noise(p * 54.0 + uTime * 0.035));
    color += vec3(0.72, 0.94, 0.86) * particulate * 0.2;

    float waterAlpha = mix(0.48, 0.84, smoothstep(0.0, 1.0, depth));
    waterAlpha += caustics * 0.2 + surfaceBand * 0.2;
    gl_FragColor = vec4(color, clamp(waterAlpha, 0.0, 0.92) * submerged);
  }
`;

function WaterPlane({ closing }: { closing: boolean }) {
  const progressRef = useRef(0);
  const { size } = useThree();
  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uProgress: { value: 0 },
    uResolution: { value: new THREE.Vector2(1, 1) },
  }), []);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const target = closing ? 0 : 1;
    progressRef.current = THREE.MathUtils.damp(progressRef.current, target, closing ? 3.2 : 2.35, delta);
    uniforms.uTime.value += delta;
    uniforms.uProgress.value = progressRef.current;
    uniforms.uResolution.value.set(size.width, size.height);
  });

  return (
    <mesh>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        transparent
        depthTest={false}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
      />
    </mesh>
  );
}

export default function WaterFillCanvas({ closing }: { closing: boolean }) {
  return (
    <Canvas className="water-canvas" dpr={[1, 1.5]} gl={{ alpha: true, antialias: true }} orthographic camera={{ position: [0, 0, 1], zoom: 1 }}>
      <WaterPlane closing={closing} />
    </Canvas>
  );
}