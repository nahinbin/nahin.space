"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { TRACK_POINTS, TRACK_WIDTH } from "@/lib/track";

/* ------------------------------------------------------------------
   Tunables
------------------------------------------------------------------- */
const COLOR_LINE = "#C8213B"; // accent
const COLOR_GLOW = "#6B1528"; // burgundy, additive, very low strength
const COLOR_PARTICLE = "#EAE6DF"; // text off-white

const DRAW_DELAY = 0.2; // s, lets the canvas fade start first
const DRAW_DURATION = 2.5; // s
const TUBE_SEGMENTS = 900;
const LINE_RADIAL = 6;
const GLOW_RADIAL = 8;
const SAMPLES = 2048; // pre-sampled curve points for particle motion
const TILT_X = -0.72; // tip the circuit back like a map on a table
const IDLE_SPIN = 0.035; // rad/s around the track's own normal
const PARALLAX = { x: 0.12, y: 0.2 }; // max cursor tilt (rad)
const PARALLAX_DAMP = 2.2; // higher = follows faster

type Props = {
  active: boolean; // false when the hero is offscreen → no frames rendered
  reduced: boolean; // prefers-reduced-motion
  mobile: boolean; // lighter scene
  onReady: () => void;
};

// Cursor position in [-1, 1], shared outside React to avoid re-renders.
const pointer = { x: 0, y: 0 };

export default function HeroScene({ active, reduced, mobile, onReady }: Props) {
  useEffect(() => {
    if (reduced || mobile) return;
    const onMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduced, mobile]);

  return (
    <Canvas
      flat // no tone mapping: colors stay exactly on-token
      dpr={mobile ? 1 : [1, 1.5]}
      frameloop={reduced ? "demand" : active ? "always" : "never"}
      camera={{ fov: 30, position: [0, 0, 10], near: 0.1, far: 50 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={onReady}
      style={{ pointerEvents: "none" }}
    >
      <Track reduced={reduced} mobile={mobile} />
    </Canvas>
  );
}

/* ------------------------------------------------------------------
   Scene
------------------------------------------------------------------- */
function Track({ reduced, mobile }: { reduced: boolean; mobile: boolean }) {
  const viewport = useThree((s) => s.viewport);
  const outer = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const head = useRef<THREE.Mesh>(null);
  // All per-frame mutation goes through refs to the rendered objects.
  const lineMesh = useRef<THREE.Mesh>(null);
  const glowMesh = useRef<THREE.Mesh>(null);
  const pointsRef = useRef<THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>>(null);
  const clock = useRef({ elapsed: 0, done: reduced });

  const particleCount = reduced ? 0 : mobile ? 48 : 140;

  const { curve, line, glow, samples } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      TRACK_POINTS.map((p) => new THREE.Vector3(...p)),
      true,
      "centripetal",
    );
    const line = new THREE.TubeGeometry(curve, TUBE_SEGMENTS, 0.008, LINE_RADIAL, true);
    const glow = new THREE.TubeGeometry(curve, TUBE_SEGMENTS, 0.075, GLOW_RADIAL, true);
    if (!reduced) {
      line.setDrawRange(0, 0);
      glow.setDrawRange(0, 0);
    }
    const samples = new Float32Array(SAMPLES * 3);
    curve.getSpacedPoints(SAMPLES).slice(0, SAMPLES).forEach((p, i) => p.toArray(samples, i * 3));
    return { curve, line, glow, samples };
  }, [reduced]);

  const glowMaterial = useMemo(() => createGlowMaterial(), []);
  const particles = useMemo(() => createParticles(particleCount), [particleCount]);

  useEffect(
    () => () => {
      line.dispose();
      glow.dispose();
      glowMaterial.dispose();
      particles.geometry.dispose();
      particles.material.dispose();
    },
    [line, glow, glowMaterial, particles],
  );

  useFrame((state, rawDelta) => {
    if (reduced) return;
    const dt = Math.min(rawDelta, 1 / 20); // don't jump after a tab switch
    const c = clock.current;
    c.elapsed += dt;

    // 1. Draw-in: ease-out cubic over DRAW_DURATION.
    const x = THREE.MathUtils.clamp((c.elapsed - DRAW_DELAY) / DRAW_DURATION, 0, 1);
    const progress = 1 - Math.pow(1 - x, 3);
    if (!c.done) {
      const seg = Math.floor(progress * TUBE_SEGMENTS);
      lineMesh.current?.geometry.setDrawRange(0, seg * LINE_RADIAL * 6);
      glowMesh.current?.geometry.setDrawRange(0, seg * GLOW_RADIAL * 6);
      if (head.current) {
        curve.getPointAt(Math.min(progress, 0.9999), head.current.position);
        (head.current.material as THREE.MeshBasicMaterial).opacity = 1 - Math.pow(x, 6);
        head.current.visible = x < 1;
      }
      if (x >= 1) c.done = true;
    }

    // 2. Idle spin + lerped cursor parallax (or a slow sway on touch).
    if (spin.current) spin.current.rotation.z += dt * IDLE_SPIN;
    if (outer.current) {
      const k = 1 - Math.exp(-dt * PARALLAX_DAMP);
      const t = state.clock.elapsedTime;
      const tx = mobile ? Math.sin(t * 0.3) * 0.05 : pointer.y * PARALLAX.x;
      const ty = mobile ? Math.sin(t * 0.22) * 0.08 : pointer.x * PARALLAX.y;
      outer.current.rotation.x += (tx - outer.current.rotation.x) * k;
      outer.current.rotation.y += (ty - outer.current.rotation.y) * k;
    }

    // 3. Particles travel the loop; fade in as the draw completes.
    const pts = pointsRef.current;
    if (pts) {
      const { geometry, material } = pts;
      const { offsets, speeds } = particles;
      const pos = geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        const u = (((offsets[i] + c.elapsed * speeds[i]) % 1) + 1) % 1;
        const f = u * SAMPLES;
        const i0 = Math.floor(f) % SAMPLES;
        const i1 = (i0 + 1) % SAMPLES;
        const w = f - Math.floor(f);
        for (let a = 0; a < 3; a++) {
          pos[i * 3 + a] = samples[i0 * 3 + a] * (1 - w) + samples[i1 * 3 + a] * w;
        }
      }
      geometry.attributes.position.needsUpdate = true;
      material.uniforms.uOpacity.value = THREE.MathUtils.smoothstep(progress, 0.65, 1);
      material.uniforms.uPixelRatio.value = state.viewport.dpr;
    }
  });

  // Framing: desktop sits upper-right behind the name; mobile fills the top half.
  // Footprint padded ~10% because the idle spin swings the corners outward.
  const footprint = TRACK_WIDTH * 1.1;
  const scale = mobile
    ? (viewport.width * 0.96) / footprint
    : Math.min((viewport.width * 0.56) / footprint, (viewport.height * 0.9) / 4);
  const position: [number, number, number] = mobile
    ? [0, viewport.height * 0.2, 0]
    : [viewport.width * 0.13, viewport.height * 0.12, 0];

  return (
    <group ref={outer} position={position} scale={scale}>
      <group rotation-x={TILT_X}>
        <group ref={spin}>
          <mesh ref={glowMesh} geometry={glow} material={glowMaterial} renderOrder={0} />
          <mesh ref={lineMesh} geometry={line} renderOrder={1}>
            <meshBasicMaterial color={COLOR_LINE} />
          </mesh>
          {!reduced && (
            <mesh ref={head} renderOrder={2}>
              <sphereGeometry args={[0.028, 12, 12]} />
              <meshBasicMaterial color={COLOR_PARTICLE} transparent depthWrite={false} />
            </mesh>
          )}
          {particleCount > 0 && (
            <points ref={pointsRef} geometry={particles.geometry} material={particles.material} renderOrder={3} />
          )}
        </group>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------
   Materials
------------------------------------------------------------------- */

// Soft glow: brightest where the tube faces the camera, fading to nothing at
// its silhouette, so the wide tube reads as a haze rather than a hard band.
function createGlowMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color(COLOR_GLOW) },
      uStrength: { value: 0.55 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uStrength;
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        float facing = abs(dot(normalize(vNormal), normalize(vView)));
        float a = pow(facing, 3.0) * uStrength;
        gl_FragColor = vec4(uColor * a, a);
        #include <colorspace_fragment>
      }
    `,
  });
}

// Deterministic PRNG so particle layout is stable and render stays pure.
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createParticles(count: number) {
  const rand = mulberry32(7);
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(Math.max(count, 1) * 3);
  const sizes = new Float32Array(Math.max(count, 1));
  const alphas = new Float32Array(Math.max(count, 1));
  const offsets = new Float32Array(Math.max(count, 1));
  const speeds = new Float32Array(Math.max(count, 1));

  for (let i = 0; i < count; i++) {
    offsets[i] = rand();
    speeds[i] = 0.012 + rand() * 0.03; // loops per second
    sizes[i] = 0.6 + rand() * 0.8;
    alphas[i] = 0.3 + rand() * 0.7;
  }

  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aAlpha", new THREE.BufferAttribute(alphas, 1));
  geometry.setDrawRange(0, count);

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uColor: { value: new THREE.Color(COLOR_PARTICLE) },
      uOpacity: { value: 0 },
      uSize: { value: 24 },
      uPixelRatio: { value: 1 },
    },
    vertexShader: /* glsl */ `
      uniform float uSize;
      uniform float uPixelRatio;
      attribute float aSize;
      attribute float aAlpha;
      varying float vAlpha;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uSize * aSize * uPixelRatio / -mv.z;
        vAlpha = aAlpha;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.1, d) * vAlpha * uOpacity;
        if (a < 0.01) discard;
        gl_FragColor = vec4(uColor, a);
        #include <colorspace_fragment>
      }
    `,
  });

  return { geometry, material, offsets, speeds };
}
