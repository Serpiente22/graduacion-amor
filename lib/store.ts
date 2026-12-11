import { create } from "zustand";

export type Vista = "puerta" | "intro" | "carta" | "hub" | "calendario" | "moneda";
export type Lado = "cara" | "sello";

// Línea de tiempo de la intro, en segundos desde que toca el corazón
export const T = {
  ecgFin: 4.4,
  morphIni: 5.0,
  morphFin: 7.0,
  tuboIni: 7.0,
  tuboFin: 9.0,
  piezasIni: 8.5,
  piezasFin: 9.6,
  dedicatoria: 9.4,
  titulo: 11.4,
  boton: 13.4,
};

// Posición (0..1) de cada latido en el monitor
export const LATIDOS = [0.14, 0.37, 0.6, 0.83];

export const transcurrido = (inicio: number | null) =>
  inicio == null ? 0 : (performance.now() - inicio) / 1000;

interface Estado {
  vista: Vista;
  introInicio: number | null;
  confeti: number;
  lanzamiento: { id: number; resultado: Lado } | null;
  aterrizado: boolean;
  iniciar: () => void;
  saltarIntro: () => void;
  ir: (v: Vista) => void;
  confetear: () => void;
  lanzar: () => void;
  aterrizar: () => void;
}

export const useEstado = create<Estado>((set, get) => ({
  vista: "puerta",
  introInicio: null,
  confeti: 0,
  lanzamiento: null,
  aterrizado: false,
  iniciar: () => set({ vista: "intro", introInicio: performance.now() }),
  saltarIntro: () => set({ introInicio: performance.now() - (T.dedicatoria - 0.3) * 1000 }),
  ir: (vista) => set({ vista }),
  confetear: () => set((s) => ({ confeti: s.confeti + 1 })),
  lanzar: () => {
    const { lanzamiento, aterrizado } = get();
    if (lanzamiento && !aterrizado) return;
    const bit = crypto.getRandomValues(new Uint32Array(1))[0] & 1;
    set({
      aterrizado: false,
      lanzamiento: { id: (lanzamiento?.id ?? 0) + 1, resultado: bit ? "cara" : "sello" },
    });
  },
  aterrizar: () => set({ aterrizado: true }),
}));

if (typeof window !== "undefined" && process.env.NODE_ENV !== "production") {
  (window as unknown as { __estado: typeof useEstado }).__estado = useEstado;
}
