"use client";

import { useState } from "react";
import { motion, useDragControls } from "motion/react";
import { type Cita, TIPOS, type TipoCita } from "@/lib/citas";
import { nuevoId } from "@/lib/fechas";

export default function FormCita({
  inicial,
  fecha,
  onCerrar,
  onGuardar,
}: {
  inicial: Cita | null;
  fecha: string;
  onCerrar: () => void;
  onGuardar: (c: Cita) => void;
}) {
  const [f, setF] = useState<Cita>(
    () =>
      inicial ?? {
        id: nuevoId(),
        fecha,
        hora: "",
        titulo: "",
        lugar: "",
        nota: "",
        tipo: "Cena",
        creado: Date.now(),
      },
  );
  const set = <K extends keyof Cita>(k: K, v: Cita[K]) => setF((p) => ({ ...p, [k]: v }));
  const arrastre = useDragControls();

  return (
    <>
      <motion.div
        className="fixed inset-0 z-40 bg-black/60"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onCerrar}
      />
      <motion.form
        className="fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[92dvh] max-w-md overflow-y-auto rounded-t-[2rem] border-t border-white/15 bg-[#0d0f2b]/95 px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl"
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", stiffness: 260, damping: 30 }}
        drag="y"
        dragListener={false}
        dragControls={arrastre}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.6 }}
        onDragEnd={(_, info) => info.offset.y > 100 && onCerrar()}
        onSubmit={(e) => {
          e.preventDefault();
          onGuardar({ ...f, titulo: f.titulo.trim() || f.tipo });
        }}
      >
        <div className="-mx-5 -mt-3 touch-none px-5 pb-4 pt-3" onPointerDown={(e) => arrastre.start(e)}>
          <div className="mx-auto h-1.5 w-12 rounded-full bg-white/25" />
        </div>
        <h2 className="mb-4 font-titulo text-2xl italic">{inicial ? "Editar cita" : "Nueva cita"}</h2>

        <div className="mb-4 flex flex-wrap gap-2">
          {(Object.keys(TIPOS) as TipoCita[]).map((t) => {
            const activo = f.tipo === t;
            return (
              <motion.button
                type="button"
                key={t}
                whileTap={{ scale: 0.9 }}
                onClick={() => set("tipo", t)}
                className="rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors"
                style={{
                  background: activo ? TIPOS[t] : `${TIPOS[t]}1f`,
                  color: activo ? "#05061a" : TIPOS[t],
                  boxShadow: activo ? `0 0 16px ${TIPOS[t]}88` : "none",
                }}
              >
                {t}
              </motion.button>
            );
          })}
        </div>

        <div className="flex flex-col gap-3">
          <input
            className="campo"
            placeholder="¿Qué vamos a hacer?"
            value={f.titulo}
            maxLength={80}
            onChange={(e) => set("titulo", e.target.value)}
          />
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 text-xs text-white/50">
              Fecha
              <input
                type="date"
                className="campo"
                required
                value={f.fecha}
                onChange={(e) => set("fecha", e.target.value)}
              />
            </label>
            <label className="flex flex-col gap-1 text-xs text-white/50">
              Hora (opcional)
              <input type="time" className="campo" value={f.hora} onChange={(e) => set("hora", e.target.value)} />
            </label>
          </div>
          <input
            className="campo"
            placeholder="Lugar"
            value={f.lugar}
            maxLength={120}
            onChange={(e) => set("lugar", e.target.value)}
          />
          <textarea
            className="campo min-h-24 resize-none"
            placeholder="Notas: qué ponernos, qué llevar…"
            value={f.nota}
            maxLength={500}
            onChange={(e) => set("nota", e.target.value)}
          />
        </div>

        <div className="mt-5 flex gap-3">
          <button type="button" onClick={onCerrar} className="flex-1 rounded-full bg-white/8 py-3.5 font-semibold text-white/75">
            Cancelar
          </button>
          <motion.button
            type="submit"
            whileTap={{ scale: 0.95 }}
            className="flex-[2] rounded-full bg-gradient-to-r from-rosa-400 to-rosa-500 py-3.5 font-bold shadow-[0_0_24px_rgba(255,111,145,0.5)]"
          >
            Guardar
          </motion.button>
        </div>
      </motion.form>
    </>
  );
}
