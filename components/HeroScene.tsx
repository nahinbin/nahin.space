"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

/* ------------------------------------------------------------------
   Long-exposure light trails.
   Thin streaks of light flow along gently curving lanes through depth,
   like a night race shot on a slow shutter. Mostly off-white, a few in the
   accent red, plus one faint red hairline as the "racing line".
   Every lane is baked into ONE ribbon mesh; motion is pure shader time,
   so the CPU does almost nothing per frame.
------------------------------------------------------------------- */

const COLOR_LIGHT = new THREE.Color("#EAE6DF");
const COLOR_RED = new THREE.Color("#C8213B");
const COLOR_MUTED = new THREE.Color("#8B8D98");

const REVEAL_DELAY = 0.2; // s, lets the canvas fade start first
const REVEAL_DURATION = 2.5; // s, lanes sweep in left → right
const PARALLAX = { x: 0.07, y: 0.12 }; // max cursor tilt (rad)
const PARALLAX_DAMP = 2; // higher = follows faster
const REDUCED_TIME = 9.5; // frozen moment shown for reduced motion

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
      camera={{ fov: 30, position: [0, 0, 10], near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={onReady}
      style={{ pointerEvents: "none" }}
    >
      <Trails reduced={reduced} mobile={mobile} />
    </Canvas>
  );
}

/* ------------------------------------------------------------------
   Scene
------------------------------------------------------------------- */
function Trails({ reduced, mobile }: { reduced: boolean; mobile: boolean }) {
  const viewport = useThree((s) => s.viewport);
  const outer = useRef<THREE.Group>(null);
  const mesh = useRef<THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>>(null);
  const clock = useRef({ elapsed: 0 });

  const geometry = useMemo(
    () => buildLanes(mobile ? 30 : 64, mobile ? 110 : 160),
    [mobile],
  );
  const material = useMemo(() => createTrailMaterial(reduced), [reduced]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame((state, rawDelta) => {
    if (reduced) return;
    const dt = Math.min(rawDelta, 1 / 20); // don't jump after a tab switch
    const c = clock.current;
    c.elapsed += dt;

    const m = mesh.current?.material;
    if (m) {
      m.uniforms.uTime.value = c.elapsed;
      const x = THREE.MathUtils.clamp((c.elapsed - REVEAL_DELAY) / REVEAL_DURATION, 0, 1);
      m.uniforms.uReveal.value = 1 - Math.pow(1 - x, 3); // ease-out cubic
    }

    // Lerped cursor parallax (desktop) or a slow breathing sway (touch).
    if (outer.current) {
      const k = 1 - Math.exp(-dt * PARALLAX_DAMP);
      const t = state.clock.elapsedTime;
      const tx = mobile ? Math.sin(t * 0.25) * 0.04 : pointer.y * PARALLAX.x;
      const ty = mobile ? Math.sin(t * 0.18) * 0.06 : pointer.x * PARALLAX.y;
      outer.current.rotation.x += (tx - outer.current.rotation.x) * k;
      outer.current.rotation.y += (ty - outer.current.rotation.y) * k;
    }
  });

  // Framing: lanes run edge to edge. Desktop band sits in the upper-middle;
  // on phones it's rotated steeper and lifted into the top half.
  const scale = mobile ? viewport.width / 7.5 : viewport.width / 13;
  const position: [number, number, number] = mobile
    ? [0, viewport.height * 0.21, 0]
    : [0, viewport.height * 0.1, 0];

  return (
    <group ref={outer} position={position} scale={scale} rotation-z={mobile ? 0.32 : 0.1}>
      <mesh ref={mesh} geometry={geometry} material={material} frustumCulled={false} />
    </group>
  );
}

/* ------------------------------------------------------------------
   Geometry: one ribbon strip per lane, all merged
------------------------------------------------------------------- */

// Deterministic PRNG so the layout is stable across reloads.
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildLanes(laneCount: number, segments: number) {
  const rand = mulberry32(11);
  const verts = laneCount * (segments + 1) * 2;

  const position = new Float32Array(verts * 3);
  const along = new Float32Array(verts); // 0..1 along the lane
  const side = new Float32Array(verts); // -1 | 1 across the ribbon
  const lane = new Float32Array(verts * 4); // offset, speed, tail, intensity
  const color = new Float32Array(verts * 3);
  const base = new Float32Array(verts); // always-on hairline strength
  const index: number[] = [];

  const p = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const widthDir = new THREE.Vector3();
  const view = new THREE.Vector3(0, 0, 1);

  let v = 0;
  for (let l = 0; l < laneCount; l++) {
    // Cross-band position, biased toward the centre so the band has a core.
    const u = rand() + rand() - 1;
    const isHero = l === 0; // the single persistent red hairline
    const r = rand();
    const kind = isHero ? "red" : r < 0.14 ? "red" : r < 0.22 ? "muted" : "light";

    // Sweeping S-curve through depth; lanes fan out mid-curve.
    const curve = new THREE.CubicBezierCurve3(
      new THREE.Vector3(-8.5, -1.5 + u * 0.22, -7 + u * 0.8),
      new THREE.Vector3(-2.6, 1.3 + u * 0.7, -2.5 + u * 0.4),
      new THREE.Vector3(1.8, -0.9 + u * 0.85, 0.6),
      new THREE.Vector3(8.5, 0.8 + u * 0.35, 2.2 - u * 0.5),
    );

    const width = isHero ? 0.009 : 0.006 + rand() * 0.012;
    const offset = rand();
    const speed = 0.035 + rand() * 0.06; // laps per second: slow, calm
    const tail = 0.12 + rand() * 0.35;
    const intensity =
      kind === "red" ? 0.75 + rand() * 0.25 : kind === "muted" ? 0.35 : 0.25 + rand() * 0.5;
    const hairline = isHero ? 0.4 : rand() < 0.25 ? 0.035 : 0;
    const c = kind === "red" ? COLOR_RED : kind === "muted" ? COLOR_MUTED : COLOR_LIGHT;

    const start = v;
    for (let s = 0; s <= segments; s++) {
      const t = s / segments;
      curve.getPoint(t, p);
      curve.getTangent(t, tangent);
      widthDir.crossVectors(tangent, view).normalize().multiplyScalar(width);

      for (const sd of [-1, 1]) {
        position[v * 3] = p.x + widthDir.x * sd;
        position[v * 3 + 1] = p.y + widthDir.y * sd;
        position[v * 3 + 2] = p.z + widthDir.z * sd;
        along[v] = t;
        side[v] = sd;
        lane.set([offset, speed, tail, intensity], v * 4);
        color.set([c.r, c.g, c.b], v * 3);
        base[v] = hairline;
        v++;
      }
    }
    for (let s = 0; s < segments; s++) {
      const a = start + s * 2;
      index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(position, 3));
  g.setAttribute("aAlong", new THREE.BufferAttribute(along, 1));
  g.setAttribute("aSide", new THREE.BufferAttribute(side, 1));
  g.setAttribute("aLane", new THREE.BufferAttribute(lane, 4));
  g.setAttribute("aColor", new THREE.BufferAttribute(color, 3));
  g.setAttribute("aBase", new THREE.BufferAttribute(base, 1));
  g.setIndex(index);
  return g;
}

/* ------------------------------------------------------------------
   Material
------------------------------------------------------------------- */
function createTrailMaterial(reduced: boolean) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: reduced ? REDUCED_TIME : 0 },
      uReveal: { value: reduced ? 1 : 0 },
    },
    vertexShader: /* glsl */ `
      attribute float aAlong;
      attribute float aSide;
      attribute vec4 aLane;
      attribute vec3 aColor;
      attribute float aBase;
      varying float vAlong;
      varying float vSide;
      varying vec4 vLane;
      varying vec3 vColor;
      varying float vBase;
      void main() {
        vAlong = aAlong;
        vSide = aSide;
        vLane = aLane;
        vColor = aColor;
        vBase = aBase;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uReveal;
      varying float vAlong;
      varying float vSide;
      varying vec4 vLane;
      varying vec3 vColor;
      varying float vBase;

      void main() {
        float offset = vLane.x;
        float speed = vLane.y;
        float tail = vLane.z;
        float intensity = vLane.w;

        // Head runs past 1.0 by one tail length so streaks fully exit.
        float head = fract(offset + uTime * speed) * (1.0 + tail);
        float d = head - vAlong;
        float streak = step(0.0, d) * pow(clamp(1.0 - d / tail, 0.0, 1.0), 1.8);
        float tip = exp(-d * d * 4000.0) * step(0.0, d) * 0.6;

        float edge = 1.0 - vSide * vSide * 0.85; // soft across the ribbon
        float ends = smoothstep(0.0, 0.12, vAlong) * smoothstep(1.0, 0.85, vAlong);
        float reveal = smoothstep(vAlong - 0.08, vAlong, uReveal * 1.08);

        float a = ((streak + tip) * intensity + vBase) * edge * ends * reveal;
        gl_FragColor = vec4(vColor * a, a);
        #include <colorspace_fragment>
      }
    `,
  });
}
