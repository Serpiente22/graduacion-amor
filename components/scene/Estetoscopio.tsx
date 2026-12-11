"use client";

import { type RefObject, useMemo, useRef } from "react";
import { type ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { T, transcurrido, useEstado } from "@/lib/store";
import { backOut, corazon, EPS, easeOut, layoutEsteto, prog } from "@/lib/forma";
import { bip, vibrar } from "@/lib/audio";

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const damp = THREE.MathUtils.damp;
const DIP = 0.52;
const PUNTA = -1.7;

export default function Estetoscopio() {
  const grupo = useRef<THREE.Group>(null!);
  const orejas = useRef<THREE.Group>(null!);
  const cola = useRef<THREE.Group>(null!);
  const base = useRef({ s: 1, y: 0, init: false });
  const latidoExtra = useRef(-10);
  const viewport = useThree((s) => s.viewport);
  const clock = useThree((s) => s.clock);

  const geo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 200; i++) pts.push(corazon(EPS + (Math.PI * 2 - 2 * EPS) * (i / 200)));
    const tubo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 320, 0.075, 16, false);
    const der = [v(0.03, DIP, 0), v(0.16, 0.95, 0.06), v(0.34, 1.5, 0.1), v(0.5, 1.95, 0.06), v(0.4, 2.22, 0)];
    const izq = der.map((p) => v(-p.x, p.y, p.z));
    return {
      tubo,
      total: tubo.index!.count,
      oidoDer: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(der), 64, 0.034, 10, false),
      oidoIzq: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(izq), 64, 0.034, 10, false),
      cola: new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          v(0, PUNTA + 0.02, 0),
          v(0.04, -1.98, 0.02),
          v(0.24, -2.18, 0.04),
          v(0.5, -2.12, 0.03),
          v(0.6, -1.95, 0),
        ]),
        48,
        0.07,
        14,
        false,
      ),
    };
  }, []);

  const mat = useMemo(
    () => ({
      goma: new THREE.MeshPhysicalMaterial({
        color: "#ff5c8a",
        roughness: 0.32,
        clearcoat: 1,
        clearcoatRoughness: 0.12,
        emissive: "#ff2e6a",
        emissiveIntensity: 0.18,
      }),
      metal: new THREE.MeshStandardMaterial({ color: "#eef2f8", metalness: 1, roughness: 0.16 }),
      oliva: new THREE.MeshPhysicalMaterial({ color: "#3a3f4d", roughness: 0.45, clearcoat: 0.6 }),
      diafragma: new THREE.MeshPhysicalMaterial({
        color: "#f7f2ff",
        roughness: 0.15,
        clearcoat: 1,
        iridescence: 0.6,
        iridescenceIOR: 1.4,
      }),
    }),
    [],
  );

  useFrame((state, dt) => {
    const { vista, introInicio } = useEstado.getState();
    const e = vista === "intro" ? transcurrido(introInicio) : vista === "puerta" ? -1 : 999;
    const g = grupo.current;
    g.visible = e > T.tuboIni;
    if (!g.visible) {
      base.current.init = false;
      return;
    }

    const L = layoutEsteto(vista, viewport.width, viewport.height);
    const b = base.current;
    if (!b.init || (vista === "intro" && e < T.tuboFin)) {
      b.s = L.s;
      b.y = L.y;
      b.init = true;
    } else {
      b.s = damp(b.s, L.s, 3.5, dt);
      b.y = damp(b.y, L.y, 3.5, dt);
    }

    const pTubo = easeOut(prog(e, T.tuboIni, T.tuboFin));
    geo.tubo.setDrawRange(0, Math.floor((geo.total * pTubo) / 3) * 3);
    orejas.current.scale.setScalar(Math.max(1e-4, backOut(prog(e, T.piezasIni, T.piezasFin - 0.3))));
    cola.current.scale.setScalar(Math.max(1e-4, backOut(prog(e, T.piezasIni + 0.3, T.piezasFin))));

    const t = state.clock.elapsedTime;
    const idle = prog(e, T.tuboFin, T.tuboFin + 1.5);
    const ph = (t % 1.15) / 1.15;
    const latido = Math.exp(-(((ph - 0.06) / 0.035) ** 2)) + 0.55 * Math.exp(-(((ph - 0.22) / 0.045) ** 2));
    const extra = Math.max(0, t - latidoExtra.current) < 1.2 ? Math.exp(-(t - latidoExtra.current) * 5) : 0;

    g.position.set(0, b.y + Math.sin(t * 0.9) * 0.05 * idle, 0);
    g.scale.setScalar(b.s * (1 + 0.035 * latido * idle + 0.14 * extra));
    g.rotation.y = Math.sin(t * 0.55) * 0.35 * idle;
    g.rotation.x = Math.sin(t * 0.4) * 0.06 * idle;
  });

  const tocar = (ev: ThreeEvent<PointerEvent>) => {
    ev.stopPropagation();
    latidoExtra.current = clock.elapsedTime;
    bip(660);
    vibrar([18, 60, 18]);
  };

  return (
    <group ref={grupo} visible={false} onPointerDown={tocar}>
      <Pulso refLatido={latidoExtra} />
      <mesh geometry={geo.tubo} material={mat.goma} />

      <group ref={orejas} position={[0, DIP, 0]}>
        <group position={[0, -DIP, 0]}>
          <mesh geometry={geo.oidoDer} material={mat.metal} />
          <mesh geometry={geo.oidoIzq} material={mat.metal} />
          <mesh position={[0.4, 2.22, 0]} scale={[1, 1.25, 1]} material={mat.oliva}>
            <sphereGeometry args={[0.08, 20, 20]} />
          </mesh>
          <mesh position={[-0.4, 2.22, 0]} scale={[1, 1.25, 1]} material={mat.oliva}>
            <sphereGeometry args={[0.08, 20, 20]} />
          </mesh>
          <mesh position={[0, DIP, 0]} material={mat.metal}>
            <sphereGeometry args={[0.085, 20, 20]} />
          </mesh>
        </group>
      </group>

      <group ref={cola} position={[0, PUNTA, 0]}>
        <group position={[0, -PUNTA, 0]}>
          <mesh geometry={geo.cola} material={mat.goma} />
          <group position={[0.92, -1.9, 0]}>
            <mesh rotation-x={Math.PI / 2} material={mat.metal}>
              <cylinderGeometry args={[0.3, 0.3, 0.12, 48]} />
            </mesh>
            <mesh position-z={0.03} rotation-x={Math.PI / 2} material={mat.diafragma}>
              <cylinderGeometry args={[0.25, 0.25, 0.11, 48]} />
            </mesh>
            <mesh position-z={0.065} material={mat.metal}>
              <torusGeometry args={[0.255, 0.025, 12, 48]} />
            </mesh>
            <mesh position={[-0.33, -0.04, 0]} rotation-z={Math.PI / 2} material={mat.metal}>
              <cylinderGeometry args={[0.045, 0.045, 0.14, 16]} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}

// Anillo de luz que se expande con cada toque
function Pulso({ refLatido }: { refLatido: RefObject<number> }) {
  const malla = useRef<THREE.Mesh>(null!);
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(2.2, 0.9, 1.4),
        transparent: true,
        toneMapped: false,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );
  useFrame((state) => {
    const d = state.clock.elapsedTime - refLatido.current;
    const m = malla.current;
    m.visible = d >= 0 && d < 0.9;
    if (!m.visible) return;
    m.scale.setScalar(1 + d * 2.2);
    mat.opacity = (1 - d / 0.9) * 0.6;
  });
  return (
    <mesh ref={malla} position={[0, -0.3, -0.2]} material={mat} visible={false}>
      <ringGeometry args={[1.6, 1.68, 96]} />
    </mesh>
  );
}
