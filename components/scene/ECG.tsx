"use client";

import { useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Line2 } from "three/examples/jsm/lines/Line2.js";
import { LineGeometry } from "three/examples/jsm/lines/LineGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { T, transcurrido, useEstado } from "@/lib/store";
import { clamp01, corazon, easeInOut, ecgY, layoutEsteto, prog } from "@/lib/forma";

const N = 720;
const MENTA = new THREE.Color("#5cffb0");
const ROSA = new THREE.Color("#ff7aa2");

export default function ECG() {
  const viewport = useThree((s) => s.viewport);
  const size = useThree((s) => s.size);

  const { linea, geo, mat, posData, colData, pts, cols, cabeza } = useMemo(() => {
    const geo = new LineGeometry();
    geo.setPositions(new Float32Array(N * 3));
    geo.setColors(new Float32Array(N * 3));
    const mat = new LineMaterial({
      linewidth: 3.2,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      worldUnits: false,
    });
    mat.toneMapped = false;
    const linea = new Line2(geo, mat);
    linea.frustumCulled = false;
    const posData = (geo.attributes.instanceStart as THREE.InterleavedBufferAttribute).data;
    const colData = (geo.attributes.instanceColorStart as THREE.InterleavedBufferAttribute).data;
    const cabeza = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 16, 16),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 4, 3), toneMapped: false }),
    );
    return {
      linea,
      geo,
      mat,
      posData,
      colData,
      pts: new Float32Array(N * 3),
      cols: new Float32Array(N * 3),
      cabeza,
    };
  }, []);

  const tmp = useMemo(() => new THREE.Vector3(), []);
  const col = useMemo(() => new THREE.Color(), []);

  useFrame((state) => {
    const { vista, introInicio } = useEstado.getState();
    const e = transcurrido(introInicio);
    if (vista !== "intro" || e > T.tuboFin) {
      linea.visible = false;
      cabeza.visible = false;
      return;
    }
    linea.visible = true;

    const L = layoutEsteto("intro", viewport.width, viewport.height);
    const W = Math.min(viewport.width * 0.92, 9);
    const baseY = L.y - 0.25 * L.s;
    const amp = 1.15 * L.s;
    const pDraw = clamp01(e / T.ecgFin);
    const m = easeInOut(prog(e, T.morphIni, T.morphFin));
    const fade = 1 - prog(e, T.tuboIni + 0.4, T.tuboFin - 0.3);
    const remolino = Math.sin(m * Math.PI);
    const t = state.clock.elapsedTime;

    const P = posData.array as Float32Array;
    const C = colData.array as Float32Array;
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1);
      const ex = (u - 0.5) * W;
      const ey = baseY + ecgY(u) * amp;
      corazon(Math.PI + Math.PI * 2 * u, tmp);
      const hx = tmp.x * L.s;
      const hy = L.y + tmp.y * L.s;
      pts[i * 3] = ex + (hx - ex) * m;
      pts[i * 3 + 1] = ey + (hy - ey) * m;
      pts[i * 3 + 2] = tmp.z * L.s * m + remolino * Math.sin(u * Math.PI * 4 + t * 3) * 0.6;

      let k: number;
      if (m === 0) {
        const d = pDraw - u;
        k = d < 0 ? 0 : 0.35 + 2.6 * Math.exp(-d * 5);
      } else {
        k = 1.4 + 0.8 * Math.sin(u * 30 - t * 8) * remolino;
      }
      col.copy(MENTA).lerp(ROSA, m).multiplyScalar(k * fade);
      cols[i * 3] = col.r;
      cols[i * 3 + 1] = col.g;
      cols[i * 3 + 2] = col.b;
    }
    // Line2 guarda segmentos [inicio, fin] intercalados: 6 floats por segmento
    for (let i = 0; i < N - 1; i++) {
      P.set(pts.subarray(i * 3, i * 3 + 6), i * 6);
      C.set(cols.subarray(i * 3, i * 3 + 6), i * 6);
    }
    posData.needsUpdate = true;
    colData.needsUpdate = true;
    geo.instanceCount = m > 0 ? N - 1 : Math.floor(pDraw * (N - 1));
    mat.opacity = fade;
    mat.resolution.set(size.width, size.height);

    const tip = Math.floor(pDraw * (N - 1));
    cabeza.visible = m === 0 && pDraw > 0 && pDraw < 1;
    if (cabeza.visible) {
      cabeza.position.set(pts[tip * 3], pts[tip * 3 + 1], pts[tip * 3 + 2]);
      cabeza.scale.setScalar(1 + Math.sin(t * 20) * 0.15);
    }
  });

  return (
    <>
      <primitive object={linea} />
      <primitive object={cabeza} />
    </>
  );
}
