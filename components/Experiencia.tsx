"use client";

import dynamic from "next/dynamic";
import { AnimatePresence } from "motion/react";
import { useEstado } from "@/lib/store";
import Puerta from "./ui/Puerta";
import IntroTextos from "./ui/IntroTextos";
import Carta from "./ui/Carta";
import Hub from "./ui/Hub";
import Calendario from "./ui/Calendario";
import MonedaUI from "./ui/MonedaUI";

const Escena = dynamic(() => import("./scene/Escena"), { ssr: false });

export default function Experiencia() {
  const vista = useEstado((s) => s.vista);
  return (
    <main className="fixed inset-0 overflow-hidden bg-noche">
      <div className="absolute inset-0">
        <Escena />
      </div>
      <AnimatePresence mode="wait">
        {vista === "puerta" && <Puerta key="puerta" />}
        {vista === "intro" && <IntroTextos key="intro" />}
        {vista === "carta" && <Carta key="carta" />}
        {vista === "hub" && <Hub key="hub" />}
        {vista === "calendario" && <Calendario key="calendario" />}
        {vista === "moneda" && <MonedaUI key="moneda" />}
      </AnimatePresence>
    </main>
  );
}
