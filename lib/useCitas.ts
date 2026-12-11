"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { type Cita, limpiarCita, ordenar } from "./citas";
import { hoyISO } from "./fechas";

const CLAVE = "citas-v1";
export type Modo = "cargando" | "compartido" | "local";

function leerLocal(): Cita[] {
  try {
    const arr = JSON.parse(localStorage.getItem(CLAVE) ?? "[]");
    return Array.isArray(arr) ? arr.map(limpiarCita).filter((c): c is Cita => !!c) : [];
  } catch {
    return [];
  }
}

export function useCitas() {
  const [citas, setCitas] = useState<Cita[]>([]);
  const [modo, setModo] = useState<Modo>("cargando");

  const cargar = useCallback(async () => {
    try {
      const r = await fetch("/api/citas", { cache: "no-store" });
      if (!r.ok) throw new Error(String(r.status));
      const data = (await r.json()) as { citas: unknown[] };
      setCitas(data.citas.map(limpiarCita).filter((c): c is Cita => !!c));
      setModo("compartido");
    } catch {
      setCitas(leerLocal());
      setModo("local");
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    cargar();
    const alVolver = () => document.visibilityState === "visible" && cargar();
    document.addEventListener("visibilitychange", alVolver);
    return () => document.removeEventListener("visibilitychange", alVolver);
  }, [cargar]);

  useEffect(() => {
    if (modo !== "cargando") localStorage.setItem(CLAVE, JSON.stringify(citas));
  }, [citas, modo]);

  const guardar = useCallback(
    async (c: Cita) => {
      setCitas((prev) => [...prev.filter((x) => x.id !== c.id), c]);
      if (modo === "compartido") {
        await fetch("/api/citas", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(c),
        }).catch(() => {});
      }
    },
    [modo],
  );

  const borrar = useCallback(
    async (id: string) => {
      setCitas((prev) => prev.filter((x) => x.id !== id));
      if (modo === "compartido") {
        await fetch(`/api/citas?id=${encodeURIComponent(id)}`, { method: "DELETE" }).catch(() => {});
      }
    },
    [modo],
  );

  const ordenadas = useMemo(() => [...citas].sort(ordenar), [citas]);

  const proxima = useMemo(() => {
    const hoy = hoyISO();
    const d = new Date();
    const ahora = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
    return ordenadas.find((c) => c.fecha > hoy || (c.fecha === hoy && (!c.hora || c.hora >= ahora))) ?? null;
  }, [ordenadas]);

  return { citas: ordenadas, modo, guardar, borrar, proxima };
}
