import * as THREE from "three";
import { LATIDOS, type Vista } from "./store";

const K = 0.1;
export const EPS = 0.025;

// Corazón paramétrico. t=0 → hendidura de arriba, t=π → punta de abajo
export function corazon(t: number, out = new THREE.Vector3()) {
  const s = Math.sin(t);
  return out.set(
    16 * s * s * s * K,
    (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * K,
    Math.sin(2 * t) * 0.12,
  );
}

const ESTETO = { ancho: 3.4, alto: 4.6 };

export function layoutEsteto(vista: Vista, vw: number, vh: number) {
  const base = Math.min((vw * 0.78) / ESTETO.ancho, (vh * 0.5) / ESTETO.alto, 1.15);
  const arriba = vh / 2;
  const colocar = (s: number, margen: number) => ({ s, y: arriba - (ESTETO.alto * s) / 2 - margen });
  switch (vista) {
    case "puerta":
    case "intro":
      return colocar(base, 0.5);
    case "carta":
      return colocar(base * 0.42, 0.3);
    case "hub":
      return colocar(base * 0.62, 0.45);
    default:
      return { s: base * 0.4, y: arriba + ESTETO.alto * base };
  }
}

const g = (x: number, s: number) => Math.exp(-(x * x) / (2 * s * s));

export function ecgY(u: number) {
  let y = 0;
  for (const b of LATIDOS) {
    const d = u - b;
    if (d < -0.09 || d > 0.12) continue;
    y +=
      0.1 * g(d + 0.055, 0.012) -
      0.14 * g(d + 0.011, 0.0035) +
      g(d, 0.0045) -
      0.28 * g(d - 0.011, 0.004) +
      0.2 * g(d - 0.065, 0.016);
  }
  return y;
}

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const prog = (e: number, a: number, b: number) => clamp01((e - a) / (b - a));
export const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
export const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const backOut = (x: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
