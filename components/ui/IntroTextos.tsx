"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CONTENIDO } from "@/lib/contenido";
import { LATIDOS, T, transcurrido, useEstado } from "@/lib/store";
import { bip, campanita, vibrar } from "@/lib/audio";

const CLAVE_VISTO = "graduacion-visto";

export default function IntroTextos() {
  const inicio = useEstado((s) => s.introInicio);
  const saltar = useEstado((s) => s.saltarIntro);
  const ir = useEstado((s) => s.ir);
  const confetear = useEstado((s) => s.confetear);
  const [t, setT] = useState(0);
  const [visto] = useState(() => typeof window !== "undefined" && localStorage.getItem(CLAVE_VISTO) === "1");

  useEffect(() => {
    const id = setInterval(() => setT(transcurrido(inicio)), 100);
    return () => clearInterval(id);
  }, [inicio]);

  useEffect(() => {
    const ahora = transcurrido(inicio);
    const eventos: [number, () => void][] = [
      ...LATIDOS.map((u): [number, () => void] => [
        u * T.ecgFin,
        () => {
          bip();
          vibrar(25);
        },
      ]),
      [
        T.titulo,
        () => {
          campanita();
          confetear();
          vibrar([30, 80, 30]);
          localStorage.setItem(CLAVE_VISTO, "1");
        },
      ],
    ];
    const ids = eventos
      .filter(([s]) => s >= ahora - 0.05)
      .map(([s, fn]) => setTimeout(fn, Math.max(0, (s - ahora) * 1000)));
    return () => ids.forEach(clearTimeout);
  }, [inicio, confetear]);

  const palabras = CONTENIDO.dedicatoria.split(" ");

  return (
    <motion.div
      className="pointer-events-none absolute inset-0"
      exit={{ opacity: 0, y: 30, filter: "blur(8px)" }}
      transition={{ duration: 0.6 }}
    >
      <AnimatePresence>
        {visto && t < T.dedicatoria && (
          <motion.button
            key="saltar"
            className="vidrio pointer-events-auto absolute right-4 top-[max(1rem,env(safe-area-inset-top))] rounded-full px-4 py-2 text-xs tracking-wider text-white/70"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={saltar}
          >
            Saltar
          </motion.button>
        )}
      </AnimatePresence>

      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 px-6 pb-[max(2rem,env(safe-area-inset-bottom))] text-center">
        {t >= T.dedicatoria && (
          <p className="font-guion text-[clamp(2.3rem,10vw,3.6rem)] leading-[1.05] text-rosa-100 drop-shadow-[0_0_20px_rgba(255,156,184,0.55)]">
            {palabras.map((p, i) => (
              <motion.span
                key={i}
                className="inline-block whitespace-pre"
                initial={{ opacity: 0, y: 18, filter: "blur(10px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ delay: i * 0.18, duration: 0.9, ease: "easeOut" }}
              >
                {p + (i < palabras.length - 1 ? " " : "")}
              </motion.span>
            ))}
          </p>
        )}

        {t >= T.titulo && (
          <motion.div
            className="flex flex-col items-center gap-1"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 120, damping: 14 }}
          >
            <h1 className="texto-oro font-titulo text-[clamp(2rem,8.5vw,3.2rem)] font-semibold italic leading-tight">
              {CONTENIDO.titulo}
            </h1>
            <p className="font-titulo text-[clamp(1rem,4.4vw,1.35rem)] text-white/90">{CONTENIDO.subtitulo}</p>
            <div className="mt-1 flex items-center gap-3 text-[10px] uppercase tracking-[0.4em] text-menta-300/80">
              <span className="h-px w-8 bg-menta-300/50" />
              {CONTENIDO.promocion}
              <span className="h-px w-8 bg-menta-300/50" />
            </div>
          </motion.div>
        )}

        {t >= T.boton && (
          <motion.button
            className="vidrio borde-brillo pointer-events-auto mt-3 flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold tracking-wide text-white"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => ir("carta")}
          >
            <IconoSobre />
            Abrir tu carta
          </motion.button>
        )}
      </div>
    </motion.div>
  );
}

function IconoSobre() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.6}>
      <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
      <path d="m3.5 7 8.5 6.5L20.5 7" strokeLinejoin="round" />
    </svg>
  );
}
