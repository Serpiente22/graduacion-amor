"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useEstado } from "@/lib/store";

const N = 170;
const VIDA = 6.5;
const PALETA = ["#ff6f91", "#ffc2d1", "#f7cf7a", "#8df0d3", "#ffffff", "#c9b6ff"];

export default function Confeti() {
  const malla = useRef<THREE.InstancedMesh>(null!);
  const viewport = useThree((s) => s.viewport);
  const ultimo = useRef(0);
  const sim = useMemo(
    () => ({
      p: new Float32Array(N * 3),
      v: new Float32Array(N * 3),
      r: new Float32Array(N * 3),
      w: new Float32Array(N * 3),
      t0: -100,
    }),
    [],
  );
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useLayoutEffect(() => {
    const c = new THREE.Color();
    for (let i = 0; i < N; i++) {
      malla.current.setColorAt(i, c.set(PALETA[i % PALETA.length]));
      dummy.scale.setScalar(0);
      dummy.updateMatrix();
      malla.current.setMatrixAt(i, dummy.matrix);
    }
    malla.current.instanceColor!.needsUpdate = true;
    malla.current.instanceMatrix.needsUpdate = true;
  }, [dummy]);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const n = useEstado.getState().confeti;
    if (n !== ultimo.current) {
      ultimo.current = n;
      sim.t0 = t;
      const x0 = viewport.width / 2 + 0.3;
      const y0 = -viewport.height / 2 - 0.3;
      for (let i = 0; i < N; i++) {
        const lado = i % 2 ? 1 : -1;
        sim.p.set([lado * x0, y0, (Math.random() - 0.5) * 1.5], i * 3);
        sim.v.set(
          [-lado * (1.5 + Math.random() * 3.5), 7 + Math.random() * 6, (Math.random() - 0.5) * 3],
          i * 3,
        );
        sim.r.set([Math.random() * 6, Math.random() * 6, Math.random() * 6], i * 3);
        sim.w.set([(Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 6], i * 3);
      }
    }
    const edad = t - sim.t0;
    if (edad > VIDA + 0.1) return;

    const d = Math.min(dt, 1 / 30);
    const arrastre = 1 - 2.2 * d;
    const { p, v, r, w } = sim;
    for (let i = 0; i < N; i++) {
      const k = i * 3;
      v[k + 1] -= 5.5 * d;
      v[k] *= arrastre;
      v[k + 1] *= arrastre;
      v[k + 2] *= arrastre;
      p[k] += (v[k] + Math.sin(t * 3 + i) * 0.5) * d;
      p[k + 1] += v[k + 1] * d;
      p[k + 2] += v[k + 2] * d;
      r[k] += w[k] * d;
      r[k + 1] += w[k + 1] * d;
      r[k + 2] += w[k + 2] * d;
      dummy.position.set(p[k], p[k + 1], p[k + 2]);
      dummy.rotation.set(r[k], r[k + 1], r[k + 2]);
      dummy.scale.setScalar(edad > VIDA ? 0 : Math.min(1, (VIDA - edad) * 1.5));
      dummy.updateMatrix();
      malla.current.setMatrixAt(i, dummy.matrix);
    }
    malla.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={malla} args={[undefined, undefined, N]} frustumCulled={false}>
      <planeGeometry args={[0.07, 0.13]} />
      <meshStandardMaterial side={THREE.DoubleSide} roughness={0.4} metalness={0.25} emissive="#ffffff" emissiveIntensity={0.1} />
    </instancedMesh>
  );
}
