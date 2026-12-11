"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { useEstado } from "@/lib/store";

export function Barra({ titulo, derecha }: { titulo: string; derecha?: ReactNode }) {
  const ir = useEstado((s) => s.ir);
  return (
    <header className="flex items-center gap-3 pt-[max(1rem,env(safe-area-inset-top))] pb-3">
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={() => ir("hub")}
        aria-label="Volver"
        className="vidrio grid size-10 shrink-0 place-items-center rounded-full"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2}>
          <path d="M15 5l-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </motion.button>
      <h1 className="flex-1 font-titulo text-2xl italic">{titulo}</h1>
      {derecha}
    </header>
  );
}

export function IconoCalendario({ className = "size-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth={1.8}>
      <rect x="4" y="6.5" width="24" height="21" rx="4" />
      <path d="M4 12.5h24M10.5 3.5v5M21.5 3.5v5" strokeLinecap="round" />
      <path
        d="M16 24.2c-3.3-2.2-5-3.8-5-5.8a2.6 2.6 0 0 1 5-1 2.6 2.6 0 0 1 5 1c0 2-1.7 3.6-5 5.8Z"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

export function IconoMoneda({ className = "size-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth={1.8}>
      <ellipse cx="16" cy="16" rx="11.5" ry="11.5" />
      <ellipse cx="16" cy="16" rx="8" ry="8" strokeDasharray="1.5 2.2" />
      <path d="M16 11v10M11 16h10" strokeLinecap="round" strokeWidth={2.4} />
    </svg>
  );
}
