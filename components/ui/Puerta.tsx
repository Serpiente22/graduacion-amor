"use client";

import { motion } from "motion/react";
import { CONTENIDO } from "@/lib/contenido";
import { useEstado } from "@/lib/store";
import { desbloquearAudio, vibrar } from "@/lib/audio";

const CORAZON =
  "M50 88 C20 66 6 50 6 32 C6 18 17 8 30 8 C39 8 46 13 50 21 C54 13 61 8 70 8 C83 8 94 18 94 32 C94 50 80 66 50 88 Z";

export default function Puerta() {
  const iniciar = useEstado((s) => s.iniciar);

  const empezar = () => {
    desbloquearAudio();
    vibrar(20);
    iniciar();
  };

  return (
    <motion.div
      className="absolute inset-0 flex flex-col items-center justify-center gap-10 px-8 text-center select-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.08, filter: "blur(10px)" }}
      transition={{ duration: 0.8 }}
    >
      <motion.h1
        className="font-guion text-[clamp(2.6rem,11vw,4rem)] leading-none text-rosa-200"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 1.2 }}
      >
        {CONTENIDO.puerta.titulo}
      </motion.h1>

      <button onClick={empezar} aria-label="Comenzar" className="relative grid size-44 place-items-center">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="absolute inset-0 rounded-full border border-rosa-300/40"
            animate={{ scale: [0.6, 1.4], opacity: [0.7, 0] }}
            transition={{ duration: 2.6, repeat: Infinity, delay: i * 0.85, ease: "easeOut" }}
          />
        ))}
        <motion.svg
          viewBox="0 0 100 96"
          className="w-28 drop-shadow-[0_0_18px_rgba(255,111,145,0.8)]"
          animate={{ scale: [1, 1.08, 1, 1.05, 1] }}
          transition={{ duration: 1.15, repeat: Infinity, times: [0, 0.08, 0.2, 0.3, 0.5] }}
        >
          <motion.path
            d={CORAZON}
            fill="rgba(255,111,145,0.12)"
            stroke="#ff9cb8"
            strokeWidth={2.5}
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 2, ease: "easeInOut" }}
          />
          <motion.polyline
            points="14,46 34,46 40,36 46,58 52,26 58,52 62,46 86,46"
            fill="none"
            stroke="#8df0d3"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: [0, 1, 1], opacity: [1, 1, 0] }}
            transition={{ duration: 2.3, repeat: Infinity, ease: "linear", delay: 1 }}
          />
        </motion.svg>
      </button>

      <motion.div
        className="flex flex-col items-center gap-2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6, duration: 1 }}
      >
        <p className="text-xs uppercase tracking-[0.35em] text-white/70">{CONTENIDO.puerta.accion}</p>
        <p className="text-[11px] text-white/35">{CONTENIDO.puerta.nota}</p>
      </motion.div>
    </motion.div>
  );
}
