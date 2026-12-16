"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "@/lib/ThemeContext";
import { usePasos, PASOS } from "@/lib/PasosContext";
import { PasoDemo } from "@/lib/types";

const NOMBRES_CORTOS: Record<PasoDemo, string> = {
  configuracion: "Config",
  productos: "Productos",
  diseno: "Diseño",
  vistaPrevia: "Vista",
  publicar: "Publicar",
};

// Azul celeste oscuro del avance (igual que el sidebar)
const CELESTE = {
  oscuro: "#075985",
  medio: "#0369a1",
  claro: "#0ea5e9",
  degradado: "linear-gradient(90deg, #075985, #0ea5e9)",
};

const IconoCheck = () => (
  <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

const IconoCandado = () => (
  <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 018 0v4" />
  </svg>
);

export default function PasosBottomBar() {
  const router = useRouter();
  const { currentColors } = useTheme();
  const { pasosCompletados, pasoActual, puedeAvanzar, irAPaso } = usePasos();

  const esClaro = currentColors?.bgPrimary === "#ffffff";
  const textoPrimario = currentColors?.textPrimary || "#1f2937";
  const textoSecundario = currentColors?.textSecondary || "#6b7280";
  const borde = esClaro ? currentColors?.borderColor || "#e5e7eb" : "rgba(255,255,255,0.08)";
  const pista = esClaro ? "#e2e8f0" : "rgba(255,255,255,0.10)";
  const acento = esClaro ? CELESTE.medio : CELESTE.claro;

  return (
    <nav
      className="lg:hidden fixed bottom-0 inset-x-0 z-50 border-t"
      aria-label="Pasos para crear la demo"
      style={{
        backgroundColor: currentColors?.bgPrimary || "#ffffff",
        borderColor: borde,
        boxShadow: "0 -8px 24px -16px rgba(3,105,161,0.45)",
        paddingBottom: "env(safe-area-inset-bottom, 0px)",
      }}
    >
      <div className="grid grid-cols-5 gap-1 px-1.5 py-1.5">
        {PASOS.map((paso, index) => {
          const isCompleted = pasosCompletados.includes(paso.id);
          const isCurrent = pasoActual === index;
          const isLocked = !puedeAvanzar(index);
          const avance = isCompleted ? 100 : isCurrent ? 50 : 0;

          return (
            <button
              key={paso.id}
              type="button"
              onClick={() => !isLocked && irAPaso(index, router)}
              disabled={isLocked}
              aria-label={`${paso.nombre}${isCompleted ? ", completado" : isLocked ? ", bloqueado" : ""}`}
              aria-current={isCurrent ? "step" : undefined}
              className={`min-w-0 flex flex-col items-center gap-1 rounded-lg px-1 pt-1.5 pb-1 transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                isLocked ? "cursor-not-allowed opacity-45" : "active:scale-95"
              }`}
              style={{ background: isCurrent ? "rgba(14,165,233,0.12)" : "transparent" }}
            >
              <span
                className="w-6 h-6 rounded-md flex items-center justify-center text-[11px] font-bold"
                style={{
                  background: isCompleted || isCurrent ? `linear-gradient(135deg, ${CELESTE.oscuro}, ${CELESTE.medio})` : pista,
                  color: isCompleted || isCurrent ? "#ffffff" : textoSecundario,
                }}
              >
                {isCompleted ? <IconoCheck /> : isLocked ? <IconoCandado /> : index + 1}
              </span>

              <span
                className="w-full truncate text-center text-[10px] font-semibold leading-none"
                style={{ color: isCurrent ? acento : isCompleted ? textoPrimario : textoSecundario }}
              >
                {NOMBRES_CORTOS[paso.id]}
              </span>

              {/* Línea de avance del paso */}
              <span className="block w-full h-[3px] rounded-full overflow-hidden" style={{ background: pista }}>
                <span
                  className="block h-full rounded-full transition-all duration-700 motion-reduce:transition-none"
                  style={{ width: `${avance}%`, background: CELESTE.degradado }}
                />
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}