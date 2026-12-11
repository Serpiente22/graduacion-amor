"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

const N = 1800;
const PALETA = ["#ffffff", "#ffffff", "#ffe4ec", "#ffc2d1", "#c3f7e8", "#ffe6b0"];

const vertex = /* glsl */ `
  uniform float uTime;
  uniform float uPixel;
  attribute float aSize;
  attribute float aFase;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vTw;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    float tw = 0.55 + 0.45 * sin(uTime * (0.6 + aFase * 1.7) + aFase * 40.0);
    vTw = tw;
    vColor = aColor;
    gl_PointSize = aSize * uPixel * (0.6 + 0.4 * tw) * (60.0 / -mv.z);
  }
`;

const fragment = /* glsl */ `
  varying vec3 vColor;
  varying float vTw;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float core = smoothstep(0.5, 0.0, d);
    float glow = pow(core, 4.0);
    gl_FragColor = vec4(vColor * (0.5 + 1.8 * glow) * vTw, core * core);
  }
`;

export default function Estrellas() {
  const grupo = useRef<THREE.Group>(null!);
  const dpr = useThree((s) => s.viewport.dpr);

  const { geo, mat } = useMemo(() => {
    const pos = new Float32Array(N * 3);
    const size = new Float32Array(N);
    const fase = new Float32Array(N);
    const color = new Float32Array(N * 3);
    const c = new THREE.Color();
    for (let i = 0; i < N; i++) {
      const r = 25 + Math.random() * 45;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      pos.set([r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th)], i * 3);
      size[i] = Math.random() < 0.06 ? 3 + Math.random() * 2.5 : 0.8 + Math.random() * 1.6;
      fase[i] = Math.random();
      c.set(PALETA[i % PALETA.length]);
      color.set([c.r, c.g, c.b], i * 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    geo.setAttribute("aFase", new THREE.BufferAttribute(fase, 1));
    geo.setAttribute("aColor", new THREE.BufferAttribute(color, 3));
    const mat = new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms: { uTime: { value: 0 }, uPixel: { value: 1 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { geo, mat };
  }, []);

  useFrame((state, dt) => {
    mat.uniforms.uTime.value = state.clock.elapsedTime;
    mat.uniforms.uPixel.value = dpr;
    grupo.current.rotation.y += dt * 0.006;
    grupo.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.05) * 0.05;
  });

  return (
    <group ref={grupo}>
      <points geometry={geo} material={mat} frustumCulled={false} />
    </group>
  );
}
