"use client";

import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const d = THREE.MathUtils.damp;

export default function CamaraRig() {
  useFrame((state, dt) => {
    const cam = state.camera;
    const t = state.clock.elapsedTime;
    cam.position.x = d(cam.position.x, state.pointer.x * 0.35 + Math.sin(t * 0.2) * 0.12, 2, dt);
    cam.position.y = d(cam.position.y, state.pointer.y * 0.25 + Math.cos(t * 0.17) * 0.08, 2, dt);
    cam.lookAt(0, 0, 0);
  });
  return null;
}
