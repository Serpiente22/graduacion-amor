const pad = (n: number) => String(n).padStart(2, "0");

export const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const hoyISO = () => iso(new Date());

export function desdeISO(s: string) {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export const diasHasta = (s: string) =>
  Math.round((desdeISO(s).getTime() - desdeISO(hoyISO()).getTime()) / 864e5);

export function textoFalta(s: string) {
  const n = diasHasta(s);
  if (n === 0) return "Hoy";
  if (n === 1) return "Mañana";
  if (n > 1) return `En ${n} días`;
  return "Ya pasó";
}

const fmt = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("es", opts);
const mayus = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const fmtLargo = (s: string) =>
  mayus(fmt({ weekday: "long", day: "numeric", month: "long" }).format(desdeISO(s)));
export const fmtCorto = (s: string) => fmt({ weekday: "short", day: "numeric", month: "short" }).format(desdeISO(s));
export const fmtMes = (y: number, m: number) =>
  mayus(fmt({ month: "long", year: "numeric" }).format(new Date(y, m, 1)));

export const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
