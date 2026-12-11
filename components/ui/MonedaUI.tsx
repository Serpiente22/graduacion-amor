"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { type Lado, useEstado } from "@/lib/store";
import { Barra } from "./Comun";

interface Tiro {
  id: number;
  lado: Lado;
  cara: string;
  sello: string;
  t: number;
}

const CLAVE_OPC = "moneda-opciones";
const CLAVE_HIST = "moneda-historial";
let ultimoGuardado = 0;

function leer<T>(k: string, def: T): T {
  try {
    return JSON.parse(localStorage.getItem(k) ?? "") as T;
  } catch {
    return def;
  }
}

export default function MonedaUI() {
  const lanzamiento = useEstado((s) => s.lanzamiento);
  const aterrizado = useEstado((s) => s.aterrizado);
  const lanzar = useEstado((s) => s.lanzar);
  const [opc, setOpc] = useState(() => leer(CLAVE_OPC, { cara: "", sello: "" }));
  const [hist, setHist] = useState<Tiro[]>(() => leer<Tiro[]>(CLAVE_HIST, []));
  const girando = !!lanzamiento && !aterrizado;

  useEffect(() => {
    localStorage.setItem(CLAVE_OPC, JSON.stringify(opc));
  }, [opc]);

  useEffect(() => {
    if (!lanzamiento || !aterrizado || lanzamiento.id === ultimoGuardado) return;
    ultimoGuardado = lanzamiento.id;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHist((h) => {
      const sig = [
        { id: lanzamiento.id, lado: lanzamiento.resultado, cara: opc.cara, sello: opc.sello, t: Date.now() },
        ...h,
      ].slice(0, 20);
      localStorage.setItem(CLAVE_HIST, JSON.stringify(sig));
      return sig;
    });
    // opc no se incluye: el historial guarda las opciones del momento del aterrizaje
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lanzamiento, aterrizado]);

  const ultimo = aterrizado && lanzamiento ? lanzamiento.resultado : null;
  const ganadora = ultimo ? (ultimo === "cara" ? opc.cara : opc.sello) : "";

  return (
    <motion.div
      className="pointer-events-none absolute inset-0 flex flex-col"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="pointer-events-auto mx-auto w-full max-w-md px-4">
        <Barra titulo="Cara o sello" />
      </div>

      <div className="flex-1" />

      <div className="pointer-events-auto mx-auto flex w-full max-w-md flex-col gap-3 px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <div className="flex h-20 items-center justify-center text-center">
          <AnimatePresence mode="wait">
            {girando ? (
              <motion.p
                key="girando"
                className="font-guion text-4xl text-white/70"
                initial={{ opacity: 0 }}
                animate={{ opacity: [0.4, 1, 0.4], transition: { duration: 1, repeat: Infinity } }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
              >
                Que decida el destino…
              </motion.p>
            ) : ultimo ? (
              <motion.div
                key={`res-${lanzamiento!.id}`}
                initial={{ opacity: 0, scale: 0.6, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 220, damping: 12 }}
              >
                <p className="text-[11px] uppercase tracking-[0.4em] text-oro-300">Salió {ultimo}</p>
                <p className="texto-oro font-titulo text-4xl font-semibold italic">
                  {ganadora ? `¡${ganadora}!` : ultimo === "cara" ? "¡Cara!" : "¡Sello!"}
                </p>
              </motion.div>
            ) : (
              <motion.p key="hint" className="text-sm text-white/50" exit={{ opacity: 0 }}>
                Escriban las opciones y lancen. También pueden tocar la moneda.
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Opcion
            etiqueta="Cara"
            color="text-rosa-300"
            valor={opc.cara}
            ph="Ej: Pizza"
            gana={ultimo === "cara"}
            onChange={(v) => setOpc((o) => ({ ...o, cara: v }))}
          />
          <Opcion
            etiqueta="Sello"
            color="text-menta-300"
            valor={opc.sello}
            ph="Ej: Sushi"
            gana={ultimo === "sello"}
            onChange={(v) => setOpc((o) => ({ ...o, sello: v }))}
          />
        </div>

        <motion.button
          disabled={girando}
          onClick={lanzar}
          whileTap={{ scale: 0.95 }}
          className="rounded-full bg-gradient-to-r from-oro-300 via-oro-200 to-oro-400 py-4 font-bold text-noche shadow-[0_0_30px_rgba(247,207,122,0.45)] transition-opacity disabled:opacity-50"
        >
          {girando ? "Girando…" : "Lanzar moneda"}
        </motion.button>

        {hist.length > 0 && (
          <details className="vidrio rounded-2xl px-4 py-3 text-sm">
            <summary className="flex cursor-pointer list-none items-center justify-between text-white/70">
              Historial
              <span className="text-xs text-white/40">{hist.length} tiros</span>
            </summary>
            <ul className="sin-scroll mt-2 flex max-h-40 flex-col gap-1.5 overflow-y-auto">
              {hist.map((h) => (
                <li key={`${h.id}-${h.t}`} className="flex items-center justify-between gap-2 text-white/70">
                  <span className="truncate">
                    <b className={h.lado === "cara" ? "text-rosa-300" : "text-menta-300"}>
                      {h.lado === "cara" ? "Cara" : "Sello"}
                    </b>
                    {(h.cara || h.sello) && ` · ${(h.lado === "cara" ? h.cara : h.sello) || "—"}`}
                  </span>
                  <span className="shrink-0 text-xs text-white/35">
                    {new Date(h.t).toLocaleString("es", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                  </span>
                </li>
              ))}
            </ul>
            <button
              onClick={() => {
                setHist([]);
                localStorage.removeItem(CLAVE_HIST);
              }}
              className="mt-2 text-xs text-white/40"
            >
              Borrar historial
            </button>
          </details>
        )}
      </div>
    </motion.div>
  );
}

function Opcion(p: {
  etiqueta: string;
  color: string;
  valor: string;
  ph: string;
  gana: boolean;
  onChange: (v: string) => void;
}) {
  return (
    <motion.label
      animate={p.gana ? { scale: [1, 1.06, 1] } : { scale: 1 }}
      transition={{ duration: 0.5 }}
      className={`vidrio flex flex-col gap-1 rounded-2xl px-3 py-2.5 transition-shadow ${
        p.gana ? "shadow-[0_0_24px_rgba(247,207,122,0.5)] ring-1 ring-oro-300" : ""
      }`}
    >
      <span className={`text-[11px] font-bold uppercase tracking-widest ${p.color}`}>{p.etiqueta}</span>
      <input
        value={p.valor}
        maxLength={40}
        placeholder={p.ph}
        onChange={(e) => p.onChange(e.target.value)}
        className="w-full bg-transparent text-[16px] outline-none placeholder:text-white/30"
      />
    </motion.label>
  );
}
