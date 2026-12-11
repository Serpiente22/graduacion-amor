"use client";

import { type ReactNode, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useCitas, type Modo } from "@/lib/useCitas";
import { type Cita, TIPOS } from "@/lib/citas";
import { fmtLargo, fmtMes, hoyISO, iso, textoFalta, fmtCorto } from "@/lib/fechas";
import { descargarICS } from "@/lib/ics";
import { Barra } from "./Comun";
import FormCita from "./FormCita";

const DIAS = ["L", "M", "M", "J", "V", "S", "D"];

export default function Calendario() {
  const { citas, modo, guardar, borrar, proxima } = useCitas();
  const hoy = hoyISO();
  const [mes, setMes] = useState(() => {
    const d = new Date();
    return { y: d.getFullYear(), m: d.getMonth(), dir: 0 };
  });
  const [sel, setSel] = useState(hoy);
  const [editando, setEditando] = useState<Cita | "nueva" | null>(null);

  const porDia = useMemo(() => {
    const m = new Map<string, Cita[]>();
    for (const c of citas) m.set(c.fecha, [...(m.get(c.fecha) ?? []), c]);
    return m;
  }, [citas]);

  const celdas = useMemo(() => {
    const primero = new Date(mes.y, mes.m, 1);
    const offset = (primero.getDay() + 6) % 7;
    const total = Math.ceil((offset + new Date(mes.y, mes.m + 1, 0).getDate()) / 7) * 7;
    return Array.from({ length: total }, (_, i) => {
      const d = new Date(mes.y, mes.m, i - offset + 1);
      return { iso: iso(d), dia: d.getDate(), fuera: d.getMonth() !== mes.m };
    });
  }, [mes]);

  const mover = (dir: number) =>
    setMes((p) => {
      const d = new Date(p.y, p.m + dir, 1);
      return { y: d.getFullYear(), m: d.getMonth(), dir };
    });

  const irA = (fecha: string) => {
    const [y, m] = fecha.split("-").map(Number);
    setMes((p) => ({ y, m: m - 1, dir: y * 12 + m - 1 > p.y * 12 + p.m ? 1 : -1 }));
    setSel(fecha);
  };

  const delDia = porDia.get(sel) ?? [];

  return (
    <motion.div
      className="absolute inset-0 overflow-y-auto bg-noche/55"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="mx-auto flex min-h-full max-w-md flex-col gap-4 px-4 pb-32">
        <Barra titulo="Nuestras citas" derecha={<Sync modo={modo} />} />

        {proxima && (
          <motion.button
            onClick={() => irA(proxima.fecha)}
            className="relative overflow-hidden rounded-3xl p-5 text-left"
            style={{ background: `linear-gradient(135deg, ${TIPOS[proxima.tipo]}55, #ffffff08)` }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-white/10 blur-2xl" />
            <p className="text-[11px] uppercase tracking-[0.3em] text-white/60">Próxima cita</p>
            <p className="mt-1 font-titulo text-3xl italic">{textoFalta(proxima.fecha)}</p>
            <p className="mt-1 text-white/85">
              {proxima.titulo} · {fmtCorto(proxima.fecha)}
              {proxima.hora && ` · ${proxima.hora}`}
            </p>
          </motion.button>
        )}

        <section className="vidrio rounded-3xl p-4">
          <div className="mb-3 flex items-center justify-between">
            <BotonMes onClick={() => mover(-1)} dir="‹" />
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.p
                key={`${mes.y}-${mes.m}`}
                className="font-titulo text-xl"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
              >
                {fmtMes(mes.y, mes.m)}
              </motion.p>
            </AnimatePresence>
            <BotonMes onClick={() => mover(1)} dir="›" />
          </div>

          <div className="mb-1 grid grid-cols-7 text-center text-[11px] font-bold text-white/40">
            {DIAS.map((d, i) => (
              <span key={i}>{d}</span>
            ))}
          </div>

          <div className="relative overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false} custom={mes.dir}>
              <motion.div
                key={`${mes.y}-${mes.m}`}
                custom={mes.dir}
                variants={{
                  entra: (dir: number) => ({ x: dir * 80, opacity: 0 }),
                  centro: { x: 0, opacity: 1 },
                  sale: (dir: number) => ({ x: dir * -80, opacity: 0 }),
                }}
                initial="entra"
                animate="centro"
                exit="sale"
                transition={{ type: "spring", stiffness: 260, damping: 30 }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.25}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -60) mover(1);
                  else if (info.offset.x > 60) mover(-1);
                }}
                className="grid touch-pan-y grid-cols-7 gap-1"
              >
                {celdas.map((c) => {
                  const lista = porDia.get(c.iso) ?? [];
                  const esHoy = c.iso === hoy;
                  const esSel = c.iso === sel;
                  return (
                    <button
                      key={c.iso}
                      onClick={() => setSel(c.iso)}
                      className={`relative flex aspect-square flex-col items-center justify-center rounded-2xl text-[15px] transition-colors ${
                        esSel
                          ? "bg-gradient-to-br from-rosa-400 to-rosa-500 font-bold text-white shadow-[0_0_18px_rgba(255,111,145,0.5)]"
                          : esHoy
                            ? "text-menta-300 ring-1 ring-menta-300/70"
                            : c.fuera
                              ? "text-white/20"
                              : "text-white/85 active:bg-white/10"
                      }`}
                    >
                      {c.dia}
                      {lista.length > 0 && (
                        <span className="absolute bottom-1.5 flex gap-0.5">
                          {lista.slice(0, 3).map((x) => (
                            <span
                              key={x.id}
                              className="size-1.5 rounded-full"
                              style={{
                                background: esSel ? "#fff" : TIPOS[x.tipo],
                                boxShadow: `0 0 6px ${TIPOS[x.tipo]}`,
                              }}
                            />
                          ))}
                        </span>
                      )}
                    </button>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        <section>
          <div className="mb-2 flex items-baseline justify-between px-1">
            <h2 className="font-titulo text-lg">{fmtLargo(sel)}</h2>
            {sel !== hoy && (
              <button onClick={() => irA(hoy)} className="text-xs text-menta-300">
                Ir a hoy
              </button>
            )}
          </div>
          <AnimatePresence mode="popLayout">
            {delDia.length === 0 ? (
              <motion.p
                key="vacio"
                className="rounded-3xl border border-dashed border-white/15 px-5 py-6 text-center text-sm text-white/45"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                Nada planeado este día… ¿y si salimos?
              </motion.p>
            ) : (
              delDia.map((c, i) => (
                <TarjetaCita
                  key={c.id}
                  c={c}
                  i={i}
                  onEditar={() => setEditando(c)}
                  onBorrar={() => borrar(c.id)}
                />
              ))
            )}
          </AnimatePresence>
        </section>
      </div>

      <motion.button
        onClick={() => setEditando("nueva")}
        className="fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-gradient-to-r from-rosa-400 to-rosa-500 px-6 py-3.5 font-bold shadow-[0_10px_40px_-5px_rgba(255,111,145,0.7)]"
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        transition={{ delay: 0.3, type: "spring", stiffness: 120, damping: 14 }}
        whileTap={{ scale: 0.94 }}
      >
        <span className="text-xl leading-none">+</span> Nueva cita
      </motion.button>

      <AnimatePresence>
        {editando && (
          <FormCita
            inicial={editando === "nueva" ? null : editando}
            fecha={sel}
            onCerrar={() => setEditando(null)}
            onGuardar={(c) => {
              guardar(c);
              irA(c.fecha);
              setEditando(null);
            }}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function BotonMes({ onClick, dir }: { onClick: () => void; dir: string }) {
  return (
    <motion.button
      whileTap={{ scale: 0.85 }}
      onClick={onClick}
      className="grid size-9 place-items-center rounded-full bg-white/5 text-xl text-white/70"
    >
      {dir}
    </motion.button>
  );
}

function Sync({ modo }: { modo: Modo }) {
  const txt = modo === "compartido" ? "Compartido" : modo === "local" ? "Solo este celular" : "…";
  const color = modo === "compartido" ? "bg-menta-400" : modo === "local" ? "bg-oro-400" : "bg-white/40";
  return (
    <span className="vidrio flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] text-white/70">
      <span className={`size-1.5 rounded-full ${color} ${modo === "cargando" ? "animate-pulse" : ""}`} />
      {txt}
    </span>
  );
}

function TarjetaCita({
  c,
  i,
  onEditar,
  onBorrar,
}: {
  c: Cita;
  i: number;
  onEditar: () => void;
  onBorrar: () => void;
}) {
  const [confirmar, setConfirmar] = useState(false);
  const color = TIPOS[c.tipo];
  return (
    <motion.article
      layout
      className="vidrio relative mb-3 overflow-hidden rounded-3xl p-4 pl-5"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -60 }}
      transition={{ delay: i * 0.05 }}
    >
      <span className="absolute inset-y-0 left-0 w-1.5" style={{ background: color, boxShadow: `0 0 14px ${color}` }} />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-titulo text-lg leading-snug">{c.titulo}</p>
          <p className="text-sm text-white/60">
            {[c.hora, c.lugar].filter(Boolean).join(" · ") || "Todo el día"}
          </p>
        </div>
        <span className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold" style={{ background: `${color}33`, color }}>
          {c.tipo}
        </span>
      </div>
      {c.nota && <p className="mt-2 whitespace-pre-line text-sm text-white/75">{c.nota}</p>}
      <div className="mt-3 flex flex-wrap gap-2 text-xs">
        <Accion onClick={() => descargarICS(c)}>Recordatorio</Accion>
        <Accion onClick={onEditar}>Editar</Accion>
        <Accion
          peligro={confirmar}
          onClick={() => {
            if (confirmar) onBorrar();
            else {
              setConfirmar(true);
              setTimeout(() => setConfirmar(false), 3000);
            }
          }}
        >
          {confirmar ? "¿Seguro? Toca otra vez" : "Borrar"}
        </Accion>
      </div>
    </motion.article>
  );
}

function Accion({ children, onClick, peligro }: { children: ReactNode; onClick: () => void; peligro?: boolean }) {
  return (
    <motion.button
      whileTap={{ scale: 0.92 }}
      onClick={onClick}
      className={`rounded-full px-3 py-1.5 ${peligro ? "bg-rosa-500 text-white" : "bg-white/8 text-white/75"}`}
    >
      {children}
    </motion.button>
  );
}
