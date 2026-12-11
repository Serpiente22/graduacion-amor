import type { Cita } from "./citas";
import { desdeISO } from "./fechas";

const pad = (n: number) => String(n).padStart(2, "0");
const local = (d: Date) =>
  `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
const soloFecha = (d: Date) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

// Genera un .ics con alarma para que el celular avise la cita
export function descargarICS(c: Cita) {
  const dia = desdeISO(c.fecha);
  const lineas = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//nuestro-rincon//ES",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${c.id}@nuestro-rincon`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").split(".")[0]}Z`,
  ];
  if (c.hora) {
    const [h, m] = c.hora.split(":").map(Number);
    const ini = new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), h, m);
    const fin = new Date(ini.getTime() + 2 * 3600e3);
    lineas.push(`DTSTART:${local(ini)}`, `DTEND:${local(fin)}`);
  } else {
    const sig = new Date(dia.getFullYear(), dia.getMonth(), dia.getDate() + 1);
    lineas.push(`DTSTART;VALUE=DATE:${soloFecha(dia)}`, `DTEND;VALUE=DATE:${soloFecha(sig)}`);
  }
  lineas.push(`SUMMARY:${esc(c.titulo)}`);
  if (c.lugar) lineas.push(`LOCATION:${esc(c.lugar)}`);
  if (c.nota) lineas.push(`DESCRIPTION:${esc(c.nota)}`);
  lineas.push(
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${esc(c.titulo)}`,
    `TRIGGER:${c.hora ? "-PT2H" : "-PT12H"}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  );
  const blob = new Blob([lineas.join("\r\n")], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "cita.ics";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
