"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "@/lib/ThemeContext";
import { usePasos, PASOS } from "@/lib/PasosContext";
import { PasoDemo } from "@/lib/types";

const NOMBRES_CORTOS: Record<PasoDemo, string> = {
  configuracion: "Config",
  productos: "Prod",
  diseno: "Diseño",
  vistaPrevia: "Vista",
  publicar: "Publicar",
};

export default function PasosBottomBar() {
  const router = useRouter();
  const { currentColors } = useTheme();
  const { pasosCompletados, pasoActual, puedeAvanzar, irAPaso } = usePasos();

  return (
    <div
      className="lg:hidden fixed bottom-0 inset-x-0 border-t z-50"
      style={{
        backgroundColor: currentColors?.bgPrimary || "#ffffff",
        borderColor: currentColors?.borderColor || "#e5e7eb",
      }}
    >
      <div className="grid grid-cols-5">
        {PASOS.map((paso, index) => {
          const isCompleted = pasosCompletados.includes(paso.id);
          const isCurrent = pasoActual === index;
          const isLocked = !puedeAvanzar(index);

          return (
            <button
              key={paso.id}
              onClick={() => !isLocked && irAPaso(index, router)}
              disabled={isLocked}
              className="flex flex-col items-center gap-0.5 py-2 px-1 transition-colors"
              style={{
                color: isCurrent
                  ? currentColors?.accentColor || "#3b82f6"
                  : isLocked
                    ? "rgba(0,0,0,0.3)"
                    : currentColors?.textSecondary || "#6b7280",
              }}
              aria-label={paso.nombre}
            >
              <span
                className={`text-sm font-bold ${isCurrent ? "scale-110" : ""}`}
                style={isCurrent ? { color: currentColors?.accentColor || "#3b82f6" } : undefined}
              >
                {isCompleted ? "✓" : isLocked ? "🔒" : index + 1}
              </span>
              <span className="text-[9px] font-medium leading-none">
                {NOMBRES_CORTOS[paso.id]}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
