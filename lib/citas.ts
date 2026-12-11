export const TIPOS = {
  Cena: "#ff6f91",
  Café: "#e8b04f",
  Cine: "#a78bfa",
  Paseo: "#5ad8b6",
  Viaje: "#60a5fa",
  Especial: "#f472b6",
  Otro: "#cbd5e1",
} as const;

export type TipoCita = keyof typeof TIPOS;

export interface Cita {
  id: string;
  fecha: string;
  hora: string;
  titulo: string;
  lugar: string;
  nota: string;
  tipo: TipoCita;
  creado: number;
}

// Valida y recorta una cita que viene de afuera (API o localStorage)
export function limpiarCita(x: unknown): Cita | null {
  if (!x || typeof x !== "object") return null;
  const c = x as Record<string, unknown>;
  const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const id = str(c.id, 40);
  const fecha = str(c.fecha, 10);
  const hora = str(c.hora, 5);
  const tipo = str(c.tipo, 20);
  if (!/^[\w-]{6,40}$/.test(id)) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return null;
  if (hora && !/^\d{2}:\d{2}$/.test(hora)) return null;
  if (!(tipo in TIPOS)) return null;
  return {
    id,
    fecha,
    hora,
    tipo: tipo as TipoCita,
    titulo: str(c.titulo, 80) || tipo,
    lugar: str(c.lugar, 120),
    nota: str(c.nota, 500),
    creado: typeof c.creado === "number" ? c.creado : Date.now(),
  };
}

export const ordenar = (a: Cita, b: Cita) =>
  (a.fecha + (a.hora || "99")).localeCompare(b.fecha + (b.hora || "99"));
