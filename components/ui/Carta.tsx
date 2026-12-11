"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CONTENIDO } from "@/lib/contenido";
import { useEstado } from "@/lib/store";

const { carta } = CONTENIDO;
const VEL = 32;

export default function Carta() {
  const ir = useEstado((s) => s.ir);
  const texto = useMemo(() => [carta.saludo, ...carta.parrafos].join("\n\n"), []);
  const [n, setN] = useState(0);
  const caja = useRef<HTMLDivElement>(null);
  const listo = n >= texto.length;

  useEffect(() => {
    if (listo) return;
    const ch = texto[n - 1];
    const pausa = ch === "." || ch === ":" ? 380 : ch === "," ? 160 : ch === "\n" ? 120 : VEL;
    const id = setTimeout(() => setN((x) => x + 1), n === 0 ? 900 : pausa);
    return () => clearTimeout(id);
  }, [n, listo, texto]);

  useEffect(() => {
    const el = caja.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [n]);

  return (
    <motion.div
      className="absolute inset-0 flex items-end justify-center px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[27vh] [perspective:1200px]"
      exit={{ opacity: 0, y: 40 }}
      transition={{ duration: 0.5 }}
    >
      <motion.article
        onClick={() => setN(texto.length)}
        style={{ background: "linear-gradient(160deg, rgba(24,22,60,0.88), rgba(10,11,32,0.84))" }}
        className="vidrio borde-brillo relative flex h-full max-h-[620px] w-full max-w-md flex-col overflow-hidden rounded-[2rem] shadow-[0_30px_80px_-20px_rgba(255,111,145,0.35)]"
        initial={{ rotateX: 55, y: 220, opacity: 0 }}
        animate={{ rotateX: 0, y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 60, damping: 14 }}
      >
        <div className="pointer-events-none absolute -top-24 left-1/2 size-56 -translate-x-1/2 rounded-full bg-rosa-400/25 blur-3xl" />
        <div
          ref={caja}
          className="sin-scroll relative flex-1 overflow-y-auto px-7 pb-6 pt-8 font-titulo text-[1.06rem] leading-relaxed text-white/90"
        >
          <p className="whitespace-pre-line">
            {texto.slice(0, n)}
            {!listo && (
              <motion.span
                className="ml-0.5 inline-block h-[1.1em] w-[2px] translate-y-[3px] bg-rosa-300"
                animate={{ opacity: [1, 0] }}
                transition={{ duration: 0.6, repeat: Infinity, repeatType: "reverse" }}
              />
            )}
          </p>
          <AnimatePresence>
            {listo && (
              <motion.div
                className="mt-6 text-right"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9 }}
              >
                <p className="italic text-white/70">{carta.despedida}</p>
                <p className="mt-1 font-guion text-[2rem] leading-[1.15] text-rosa-200">{carta.firma}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="relative flex min-h-20 items-center justify-center border-t border-white/10 px-6 py-4">
          <AnimatePresence mode="wait">
            {listo ? (
              <motion.button
                key="entrar"
                className="flex items-center gap-2 rounded-full bg-gradient-to-r from-rosa-400 to-rosa-500 px-7 py-3 text-sm font-bold text-white shadow-[0_0_30px_rgba(255,111,145,0.55)]"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                whileTap={{ scale: 0.94 }}
                onClick={(e) => {
                  e.stopPropagation();
                  ir("hub");
                }}
              >
                Entrar a nuestro rincón
                <span aria-hidden>→</span>
              </motion.button>
            ) : (
              <motion.p
                key="tip"
                className="text-[11px] uppercase tracking-[0.3em] text-white/40"
                exit={{ opacity: 0 }}
              >
                Toca para leer de una vez
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </motion.article>
    </motion.div>
  );
}
