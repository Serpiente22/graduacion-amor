"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const DUR = 1.1;

export default function EstrellasFugaces() {
  const malla = useRef<THREE.Mesh>(null!);
  const estado = useRef({ t0: -10, proxima: 2.5, x: 0, y: 0, ang: 0 });

  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uOpacidad: { value: 0 } },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
        `,
        fragmentShader: /* glsl */ `
          uniform float uOpacidad;
          varying vec2 vUv;
          void main() {
            float cola = pow(vUv.x, 3.0);
            float ancho = 1.0 - abs(vUv.y - 0.5) * 2.0;
            gl_FragColor = vec4(vec3(2.2, 2.0, 2.4) * cola, cola * ancho * uOpacidad);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const e = estado.current;
    if (t > e.proxima) {
      e.t0 = t;
      e.proxima = t + 4 + Math.random() * 5;
      e.x = -1 + Math.random() * 9;
      e.y = 3 + Math.random() * 6;
      e.ang = Math.PI + 0.35 + Math.random() * 0.3;
    }
    const p = (t - e.t0) / DUR;
    const m = malla.current;
    if (p < 0 || p > 1) {
      m.visible = false;
      return;
    }
    m.visible = true;
    const d = p * 9;
    m.position.set(e.x + Math.cos(e.ang) * d, e.y + Math.sin(e.ang) * d, -18);
    m.rotation.z = e.ang + Math.PI;
    m.scale.set(1.5 + p * 2.5, 1, 1);
    mat.uniforms.uOpacidad.value = Math.sin(p * Math.PI);
  });

  return (
    <mesh ref={malla} material={mat} visible={false}>
      <planeGeometry args={[1, 0.035]} />
    </mesh>
  );
}
