"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { CONTENIDO } from "@/lib/contenido";
import { useEstado } from "@/lib/store";
import { useCitas } from "@/lib/useCitas";
import { fmtCorto, textoFalta } from "@/lib/fechas";
import { IconoCalendario, IconoMoneda } from "./Comun";

export default function Hub() {
  const ir = useEstado((s) => s.ir);
  const { proxima, modo } = useCitas();

  const subCitas =
    modo === "cargando"
      ? "Cargando…"
      : proxima
        ? `${textoFalta(proxima.fecha)}: ${proxima.titulo} · ${fmtCorto(proxima.fecha)}`
        : "Planeemos la próxima";

  return (
    <motion.div
      className="pointer-events-none absolute inset-0 flex flex-col justify-end px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.5 }}
    >
      <div className="pointer-events-auto mx-auto flex w-full max-w-md flex-col gap-4">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8 }}
        >
          <h2 className="font-guion text-5xl leading-tight text-rosa-100 drop-shadow-[0_0_18px_rgba(255,156,184,0.5)]">
            {CONTENIDO.rincon.titulo}
          </h2>
          <p className="text-xs uppercase tracking-[0.3em] text-white/50">{CONTENIDO.rincon.sub}</p>
        </motion.div>

        <Tarjeta
          i={0}
          onClick={() => ir("calendario")}
          icono={<IconoCalendario />}
          color="from-rosa-400/30 to-rosa-500/10 text-rosa-200"
          titulo="Nuestras citas"
          sub={subCitas}
        />
        <Tarjeta
          i={1}
          onClick={() => ir("moneda")}
          icono={<IconoMoneda />}
          color="from-oro-300/30 to-oro-400/10 text-oro-200"
          titulo="Cara o sello"
          sub="Para cuando no nos decidimos"
        />

        <motion.div
          className="flex justify-center gap-5 pt-1 text-xs text-white/45"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          <button onClick={() => ir("carta")} className="underline-offset-4 active:underline">
            Leer la carta
          </button>
          <span aria-hidden>·</span>
          <button onClick={() => ir("puerta")} className="underline-offset-4 active:underline">
            Ver la sorpresa otra vez
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
}

function Tarjeta(props: {
  i: number;
  onClick: () => void;
  icono: ReactNode;
  color: string;
  titulo: string;
  sub: string;
}) {
  return (
    <motion.button
      onClick={props.onClick}
      className="vidrio borde-brillo group flex w-full items-center gap-4 rounded-3xl p-4 text-left"
      initial={{ opacity: 0, y: 30, rotateX: 25 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ delay: 0.45 + props.i * 0.12, type: "spring", stiffness: 90, damping: 15 }}
      whileTap={{ scale: 0.97 }}
    >
      <span
        className={`grid size-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${props.color} shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]`}
      >
        {props.icono}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-titulo text-xl">{props.titulo}</span>
        <span className="block truncate text-sm text-white/55">{props.sub}</span>
      </span>
      <span aria-hidden className="text-xl text-white/40 transition-transform group-active:translate-x-1">
        ›
      </span>
    </motion.button>
  );
}
