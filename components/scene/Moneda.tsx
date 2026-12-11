"use client";

import { useMemo, useRef } from "react";
import { type ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useEstado, type Lado } from "@/lib/store";
import { corazon } from "@/lib/forma";
import { tintineo, vibrar } from "@/lib/audio";

const R = 1;
const H = 0.12;
const DUR = 2.1;
const TAU = Math.PI * 2;
const damp = THREE.MathUtils.damp;

type Modo = "color" | "relieve";

function dibujarCara(lado: Lado, modo: Modo) {
  const S = 512;
  const c = S / 2;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d")!;
  const color = modo === "color";

  if (color) {
    const g = ctx.createRadialGradient(c - 60, c - 80, 20, c, c, c);
    g.addColorStop(0, "#fff0c4");
    g.addColorStop(0.55, "#efc265");
    g.addColorStop(1, "#c8923a");
    ctx.fillStyle = g;
  } else ctx.fillStyle = "#7a7a7a";
  ctx.fillRect(0, 0, S, S);

  const alto = color ? "#b07a28" : "#ffffff";
  const brillo = color ? "#fff6dc" : "#ffffff";

  ctx.lineWidth = 12;
  ctx.strokeStyle = alto;
  ctx.beginPath();
  ctx.arc(c, c, 236, 0, TAU);
  ctx.stroke();
  ctx.fillStyle = alto;
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * TAU;
    ctx.beginPath();
    ctx.arc(c + Math.cos(a) * 212, c + Math.sin(a) * 212, 4, 0, TAU);
    ctx.fill();
  }

  const figura = () => {
    ctx.beginPath();
    if (lado === "cara") {
      const p = new THREE.Vector3();
      for (let i = 0; i <= 120; i++) {
        corazon((i / 120) * TAU, p);
        const x = c + p.x * 70;
        const y = c - 18 - p.y * 70;
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.closePath();
    } else {
      const b = 38;
      const l = 105;
      ctx.roundRect(c - b, c - 18 - l, b * 2, l * 2, 14);
      ctx.roundRect(c - l, c - 18 - b, l * 2, b * 2, 14);
    }
  };

  if (color) {
    ctx.save();
    ctx.translate(4, 5);
    figura();
    ctx.fillStyle = "rgba(90,50,10,0.45)";
    ctx.fill();
    ctx.restore();
    figura();
    const g2 = ctx.createLinearGradient(c - 100, c - 120, c + 100, c + 100);
    if (lado === "cara") {
      g2.addColorStop(0, "#ff9cb8");
      g2.addColorStop(1, "#e2456f");
    } else {
      g2.addColorStop(0, "#ffffff");
      g2.addColorStop(1, "#e7d3b0");
    }
    ctx.fillStyle = g2;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = brillo;
    ctx.stroke();
  } else {
    figura();
    ctx.fillStyle = "#ffffff";
    ctx.fill();
  }

  ctx.fillStyle = alto;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 40px Georgia, serif";
  ctx.fillText(lado === "cara" ? "CARA" : "SELLO", c, c + 150);

  const arco = lado === "cara" ? "TE AMO" : "ENFERMERA";
  ctx.font = "bold 34px Georgia, serif";
  const paso = 0.19;
  const ini = -Math.PI / 2 - ((arco.length - 1) * paso) / 2;
  [...arco].forEach((ch, i) => {
    const a = ini + i * paso;
    ctx.save();
    ctx.translate(c + Math.cos(a) * 178, c + Math.sin(a) * 178);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillText(ch, 0, 0);
    ctx.restore();
  });

  const tex = new THREE.CanvasTexture(cv);
  if (color) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function estriasCanto() {
  const cv = document.createElement("canvas");
  cv.width = 8;
  cv.height = 2;
  const ctx = cv.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, 4, 2);
  ctx.fillStyle = "#000";
  ctx.fillRect(4, 0, 4, 2);
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(90, 1);
  return tex;
}

export default function Moneda() {
  const raiz = useRef<THREE.Group>(null!);
  const balanceo = useRef<THREE.Group>(null!);
  const giro = useRef<THREE.Group>(null!);
  const viewport = useThree((s) => s.viewport);
  const anim = useRef({ id: 0, t0: 0, desde: 0, hasta: 0, activo: false, aterrizo: -10 });
  const s = useRef(0);

  const mats = useMemo(() => {
    const oro = { color: "#f2c46d", metalness: 1, roughness: 0.26 };
    const cara = (lado: Lado) => {
      const map = dibujarCara(lado, "color");
      return new THREE.MeshStandardMaterial({
        map,
        emissiveMap: map,
        emissive: "#ffffff",
        emissiveIntensity: 0.14,
        bumpMap: dibujarCara(lado, "relieve"),
        bumpScale: 2.5,
        metalness: 0.8,
        roughness: 0.3,
      });
    };
    return {
      canto: new THREE.MeshStandardMaterial({ ...oro, bumpMap: estriasCanto(), bumpScale: 1.2 }),
      borde: new THREE.MeshStandardMaterial(oro),
      cara: cara("cara"),
      sello: cara("sello"),
    };
  }, []);

  useFrame((state, dt) => {
    const { vista, lanzamiento, aterrizar } = useEstado.getState();
    const activa = vista === "moneda";
    s.current = damp(s.current, activa ? Math.min(1.05, viewport.width * 0.32) : 0, 5, dt);
    const r = raiz.current;
    r.visible = s.current > 0.01;
    if (!r.visible) return;

    const t = state.clock.elapsedTime;
    const a = anim.current;
    const g = giro.current;

    if (lanzamiento && lanzamiento.id !== a.id) {
      a.id = lanzamiento.id;
      a.t0 = t;
      a.desde = g.rotation.x;
      const vueltas = 5 + Math.floor(Math.random() * 2);
      const baseVuelta = a.desde - (((a.desde % TAU) + TAU) % TAU);
      a.hasta = baseVuelta + vueltas * TAU + (lanzamiento.resultado === "sello" ? Math.PI : 0);
      a.activo = true;
    }

    let alto = 0;
    let escala = 1;
    if (a.activo) {
      const p = Math.min(1, (t - a.t0) / DUR);
      const eased = 1 - Math.pow(1 - p, 3);
      g.rotation.x = a.desde + (a.hasta - a.desde) * eased;
      alto = 4 * p * (1 - p) * viewport.height * 0.15;
      escala = 1 + Math.sin(p * Math.PI) * 0.18;
      if (p >= 1) {
        a.activo = false;
        a.aterrizo = t;
        g.rotation.x = a.hasta;
        aterrizar();
        tintineo();
        vibrar(35);
      }
    }

    const tA = t - a.aterrizo;
    const rebote = tA < 1 ? Math.exp(-tA * 5) : 0;
    g.rotation.z = Math.sin(tA * 26) * 0.14 * rebote;
    balanceo.current.rotation.y = a.activo ? 0 : Math.sin(t * 0.8) * 0.28;
    balanceo.current.rotation.x = a.activo ? 0 : Math.sin(t * 0.6) * 0.08;

    r.position.set(0, viewport.height * 0.14 + alto - Math.abs(Math.sin(tA * 18)) * 0.08 * rebote, 0);
    r.scale.setScalar(s.current * escala);
  });

  const tocar = (ev: ThreeEvent<PointerEvent>) => {
    if (useEstado.getState().vista !== "moneda") return;
    ev.stopPropagation();
    useEstado.getState().lanzar();
  };

  return (
    <group ref={raiz} visible={false} onPointerDown={tocar}>
      <group ref={balanceo}>
        <group ref={giro}>
          <mesh rotation-x={Math.PI / 2} material={mats.canto}>
            <cylinderGeometry args={[R, R, H, 96, 1, true]} />
          </mesh>
          <mesh position-z={H / 2} material={mats.cara}>
            <circleGeometry args={[R, 96]} />
          </mesh>
          <mesh position-z={-H / 2} rotation-x={Math.PI} material={mats.sello}>
            <circleGeometry args={[R, 96]} />
          </mesh>
          <mesh position-z={H / 2} material={mats.borde}>
            <torusGeometry args={[R * 0.985, 0.03, 12, 96]} />
          </mesh>
          <mesh position-z={-H / 2} material={mats.borde}>
            <torusGeometry args={[R * 0.985, 0.03, 12, 96]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
