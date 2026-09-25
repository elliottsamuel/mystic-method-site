import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import prairieWide from "@/assets/prairie-wide.jpg";
import underwaterOptics from "@/assets/underwater-optics.jpg";

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uProgress;
  uniform vec2 uResolution;
  uniform sampler2D uScene;
  uniform sampler2D uOptics;
  uniform vec2 uImageResolution;
  uniform vec2 uOpticsResolution;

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

  vec2 coverUv(vec2 uv, vec2 screenSize, vec2 imageSize) {
    float screenAspect = screenSize.x / screenSize.y;
    float imageAspect = imageSize.x / imageSize.y;
    vec2 scale = screenAspect > imageAspect
      ? vec2(1.0, imageAspect / screenAspect)
      : vec2(screenAspect / imageAspect, 1.0);
    return (uv - 0.5) * scale + 0.5;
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

    float longWave = sin(uv.x * 5.2 + uTime * 0.8) * 0.012;
    float crossWave = sin(uv.x * 13.7 - uTime * 1.12) * 0.0055;
    float swell = longWave + crossWave
      + (fbm(vec2(uv.x * 3.4 + uTime * 0.09, uTime * 0.15)) - 0.5) * 0.014;
    float waterLevel = mix(-0.14, 1.14, smoothstep(0.0, 1.0, uProgress));
    float surface = waterLevel + swell;
    float submerged = 1.0 - smoothstep(surface - 0.003, surface + 0.003, uv.y);

    float depth = clamp(surface - uv.y, 0.0, 1.2);
    float currentA = fbm(p * 3.2 + vec2(uTime * 0.11, -uTime * 0.07));
    float currentB = fbm(p * 6.4 + vec2(-uTime * 0.08, uTime * 0.13));
    vec2 flow = vec2(currentA - 0.5, currentB - 0.5);
    float nearSurface = 1.0 - smoothstep(0.0, 0.4, depth);
    vec2 refraction = flow * mix(0.012, 0.035, nearSurface);
    refraction.x += sin(uv.y * 42.0 + uTime * 1.4) * 0.004;
    refraction.y += sin(uv.x * 31.0 - uTime) * 0.003;

    vec2 sceneUv = coverUv(uv + refraction, uResolution, uImageResolution);
    vec3 refracted = texture2D(uScene, sceneUv).rgb;
    vec3 displacedR = texture2D(uScene, sceneUv + refraction * 0.22).rgb;
    vec3 displacedB = texture2D(uScene, sceneUv - refraction * 0.18).rgb;
    refracted.r = displacedR.r;
    refracted.b = displacedB.b;

    vec2 opticsUv = coverUv(uv + flow * 0.018, uResolution, uOpticsResolution);
    opticsUv.x += sin(opticsUv.y * 18.0 + uTime * 0.36) * 0.006;
    opticsUv.y += sin(opticsUv.x * 15.0 - uTime * 0.28) * 0.004;
    vec3 photographicWater = texture2D(uOptics, opticsUv).rgb;

    float causticA = sin((p.x + currentA * 0.19) * 27.0 + uTime * 1.18);
    float causticB = sin((p.y + currentB * 0.18) * 34.0 - uTime * 0.92);
    float causticC = sin((p.x + p.y) * 19.0 - uTime * 0.72);
    float caustics = pow(clamp(1.0 - abs(causticA + causticB + causticC) * 0.34, 0.0, 1.0), 9.0);
    caustics *= (0.2 + nearSurface * 0.8);

    vec3 shallow = vec3(0.32, 0.73, 0.73);
    vec3 deep = vec3(0.018, 0.17, 0.21);
    float absorption = smoothstep(0.03, 0.95, depth);
    vec3 opticalVolume = mix(photographicWater, mix(shallow, deep, absorption), absorption * 0.42);
    vec3 color = mix(refracted, opticalVolume, mix(0.48, 0.72, absorption));
    color += vec3(0.62, 0.96, 0.91) * caustics * 0.5;

    float surfaceBand = exp(-pow((uv.y - surface) * 125.0, 2.0));
    float underside = exp(-pow((uv.y - surface + 0.012) * 95.0, 2.0));
    float surfaceGlint = pow(max(0.0, sin(uv.x * 41.0 + currentA * 7.0 + uTime * 1.5)), 10.0);
    vec3 reflectedSky = vec3(0.84, 0.97, 0.95);
    color = mix(color, reflectedSky, surfaceBand * (0.7 + surfaceGlint * 0.3));
    color += vec3(0.1, 0.34, 0.38) * underside * 0.7;

    float shaft = pow(max(0.0, sin((uv.x + flow.x * 0.1) * 16.0 - uTime * 0.22)), 12.0);
    color += vec3(0.22, 0.55, 0.48) * shaft * nearSurface * 0.12;

    float bubbles = 0.0;
    for (int i = 0; i < 22; i++) {
      float fi = float(i);
      float x = hash(vec2(fi, 2.3));
      float speed = mix(0.035, 0.095, hash(vec2(fi, 7.1)));
      float y = fract(hash(vec2(fi, 5.6)) + uTime * speed);
      float radius = mix(0.003, 0.014, hash(vec2(fi, 9.4)));
      bubbles += bubble(uv, vec2(x, y), radius) * step(y, surface - 0.018);
    }
    color += vec3(0.82, 1.0, 0.96) * min(bubbles, 1.0) * 0.8;

    float particulate = smoothstep(0.975, 1.0, noise(p * 54.0 + uTime * 0.035));
    color += vec3(0.72, 0.94, 0.86) * particulate * 0.2;

    float waterAlpha = mix(0.78, 0.97, absorption);
    waterAlpha += surfaceBand * 0.03;
    gl_FragColor = vec4(color, clamp(waterAlpha, 0.0, 0.98) * submerged);
  }
`;

function WaterPlane({ closing }: { closing: boolean }) {
  const progressRef = useRef(0);
  const { size } = useThree();
  const sceneTexture = useLoader(THREE.TextureLoader, prairieWide);
  const opticsTexture = useLoader(THREE.TextureLoader, underwaterOptics);
  sceneTexture.colorSpace = THREE.SRGBColorSpace;
  sceneTexture.wrapS = THREE.ClampToEdgeWrapping;
  sceneTexture.wrapT = THREE.ClampToEdgeWrapping;
  opticsTexture.colorSpace = THREE.SRGBColorSpace;
  opticsTexture.wrapS = THREE.MirroredRepeatWrapping;
  opticsTexture.wrapT = THREE.MirroredRepeatWrapping;
  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uProgress: { value: 0 },
    uResolution: { value: new THREE.Vector2(1, 1) },
    uScene: { value: sceneTexture },
    uOptics: { value: opticsTexture },
    uImageResolution: { value: new THREE.Vector2(1920, 1200) },
    uOpticsResolution: { value: new THREE.Vector2(1024, 1536) },
  }), [opticsTexture, sceneTexture]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const target = closing ? 0 : 1;
    progressRef.current = THREE.MathUtils.damp(progressRef.current, target, closing ? 3.2 : 2.35, delta);
    uniforms.uTime.value += delta;
    uniforms.uProgress.value = progressRef.current;
    uniforms.uResolution.value.set(size.width, size.height);
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2, 1, 1]} />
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
    <Canvas className="water-canvas" dpr={[1, 1.75]} gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }} orthographic camera={{ position: [0, 0, 1], zoom: 1, near: 0.1, far: 10 }}>
      <WaterPlane closing={closing} />
    </Canvas>
  );
}