"use client";

import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer, Sparkles } from "@react-three/drei";
import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";
import Estrellas from "./Estrellas";
import EstrellasFugaces from "./EstrellasFugaces";
import Constelacion from "./Constelacion";
import CamaraRig from "./CamaraRig";
import ECG from "./ECG";
import Estetoscopio from "./Estetoscopio";
import Moneda from "./Moneda";
import Confeti from "./Confeti";

// En GPUs de celular el MSAA del postprocesado parpadea
const MOVIL = matchMedia("(pointer: coarse)").matches || innerWidth < 768;

export default function Escena() {
  return (
    <Canvas
      dpr={MOVIL ? [1, 1.5] : [1, 1.75]}
      camera={{ position: [0, 0, 8], fov: 45, near: 0.1, far: 200 }}
      gl={{ antialias: false, alpha: false, stencil: false, powerPreference: "high-performance" }}
    >
      <color attach="background" args={["#05061a"]} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 5, 6]} intensity={1.6} />
      <pointLight position={[-3, -1, 3]} intensity={14} color="#ff8fab" />
      <pointLight position={[3, 2, 2]} intensity={8} color="#8df0d3" />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={3} position={[0, 4, 4]} scale={[8, 2, 1]} />
        <Lightformer form="ring" color="#ffc2d1" intensity={4} position={[-4, 1, 3]} scale={2} />
        <Lightformer form="rect" color="#a7f3e0" intensity={2} position={[4, -1, 3]} scale={[2, 6, 1]} />
        <Lightformer form="rect" color="#fff1d6" intensity={1.5} position={[0, -4, 2]} scale={[6, 1, 1]} />
      </Environment>

      <Estrellas />
      <EstrellasFugaces />
      <Constelacion />
      <CamaraRig />
      <ECG />
      <Estetoscopio />
      <Moneda />
      <Confeti />
      <Sparkles count={45} scale={[9, 9, 4]} size={2.2} speed={0.25} opacity={0.7} color="#ffc2d1" />

      <EffectComposer multisampling={MOVIL ? 0 : 4}>
        <Bloom mipmapBlur intensity={1.1} luminanceThreshold={0.75} luminanceSmoothing={0.25} />
        <Vignette darkness={0.55} offset={0.25} />
      </EffectComposer>
    </Canvas>
  );
}
