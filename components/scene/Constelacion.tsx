"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { corazon } from "@/lib/forma";
import { useEstado } from "@/lib/store";

const Z = -14;
const DIBUJO = 3.5;
const TS = [0, 0.32, 0.62, 0.95, 1.3, 1.7, 2.15, 2.65, Math.PI, 3.63, 4.13, 4.58, 4.98, 5.33, 5.66, 5.96];

export default function Constelacion() {
  const grupo = useRef<THREE.Group>(null!);
  const avance = useRef(0);
  const viewport = useThree((s) => s.viewport);
  const camara = useThree((s) => s.camera);

  const { nodos, linea, puntos, posLinea, onAttr, matPuntos } = useMemo(() => {
    const nodos = TS.map((t, i) => {
      const v = corazon(t);
      v.z = 0;
      v.x += Math.sin(i * 12.9) * 0.05;
      v.y += Math.cos(i * 7.3) * 0.05;
      return v;
    });
    const posLinea = new Float32Array(nodos.length * 6);
    const geoL = new THREE.BufferGeometry();
    geoL.setAttribute("position", new THREE.BufferAttribute(posLinea, 3));
    const linea = new THREE.LineSegments(
      geoL,
      new THREE.LineBasicMaterial({
        color: "#ff9cb8",
        transparent: true,
        opacity: 0.45,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    linea.frustumCulled = false;

    const pos = new Float32Array(nodos.length * 3);
    nodos.forEach((n, i) => pos.set([n.x, n.y, 0], i * 3));
    const on = new Float32Array(nodos.length);
    const geoP = new THREE.BufferGeometry();
    geoP.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const onAttr = new THREE.BufferAttribute(on, 1);
    geoP.setAttribute("aOn", onAttr);
    const matPuntos = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uPixel: { value: 1 } },
      vertexShader: /* glsl */ `
        uniform float uTime; uniform float uPixel;
        attribute float aOn;
        varying float vOn;
        void main() {
          vOn = aOn;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = 16.0 * uPixel * aOn * (0.8 + 0.2 * sin(uTime * 2.0 + position.x * 5.0));
        }
      `,
      fragmentShader: /* glsl */ `
        varying float vOn;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float core = smoothstep(0.5, 0.0, d);
          vec3 c = vec3(1.0, 0.85, 0.9) * (0.5 + 2.4 * pow(core, 5.0));
          gl_FragColor = vec4(c, core * core * vOn);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const puntos = new THREE.Points(geoP, matPuntos);
    puntos.frustumCulled = false;
    return { nodos, linea, puntos, posLinea, onAttr, matPuntos };
  }, []);

  useFrame((state, dt) => {
    const { vista } = useEstado.getState();
    const visible = vista === "hub";
    avance.current = visible ? Math.min(1, avance.current + dt / DIBUJO) : 0;

    const dist = camara.position.z - Z;
    const anchoLejos = viewport.width * (dist / camara.position.z);
    const altoLejos = viewport.height * (dist / camara.position.z);
    const s = Math.min((anchoLejos * 0.72) / 3.2, 3.4);
    const g = grupo.current;
    g.position.set(0, altoLejos * 0.16, Z);
    g.scale.setScalar(s);
    g.rotation.z = Math.sin(state.clock.elapsedTime * 0.1) * 0.03;

    const n = nodos.length;
    const total = avance.current * n;
    for (let i = 0; i < n; i++) {
      const a = nodos[i];
      const b = nodos[(i + 1) % n];
      const f = Math.min(1, Math.max(0, total - i));
      posLinea.set([a.x, a.y, 0, a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f, 0], i * 6);
      onAttr.setX(i, Math.min(1, Math.max(0, (total - i + 0.6) * 2)));
    }
    linea.geometry.attributes.position.needsUpdate = true;
    onAttr.needsUpdate = true;
    matPuntos.uniforms.uTime.value = state.clock.elapsedTime;
    matPuntos.uniforms.uPixel.value = viewport.dpr;
  });

  return (
    <group ref={grupo}>
      <primitive object={linea} />
      <primitive object={puntos} />
    </group>
  );
}
