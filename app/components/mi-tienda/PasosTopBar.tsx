"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "@/lib/ThemeContext";
import { usePasos, PASOS } from "@/lib/PasosContext";
import { PasoDemo } from "@/lib/types";

export default function PasosTopBar() {
  const router = useRouter();
  const { currentColors } = useTheme();
  const { pasosCompletados, pasoActual, puedeAvanzar, irAPaso } = usePasos();
  const [expanded, setExpanded] = useState(false);

  const getIconForPaso = (pasoId: PasoDemo, index: number) => {
    const isCompleted = pasosCompletados.includes(pasoId);
    const isCurrent = pasoActual === index;
    const isLocked = !puedeAvanzar(index);

    if (isCompleted) {
      return "✓";
    }

    if (isCurrent) {
      return (index + 1).toString();
    }

    if (isLocked) {
      return "🔒";
    }

    return (index + 1).toString();
  };

  return (
    <div className="lg:hidden sticky top-0 z-40" style={{ backgroundColor: currentColors?.bgPrimary }}>
      {/* Header compacto */}
      <div className="px-4 py-3 flex items-center justify-between" style={{ borderBottom: `1px solid ${currentColors?.borderColor}` }}>
        <div>
          <h1 className="text-lg font-bold" style={{ color: currentColors?.textPrimary }}>
            Crear Demo
          </h1>
          <p className="text-xs" style={{ color: currentColors?.textSecondary }}>
            Paso {pasoActual + 1} de {PASOS.length}
          </p>
        </div>
        <button
          onClick={() => setExpanded(!expanded)}
          className="p-2 rounded-lg"
          style={{ backgroundColor: currentColors?.bgSecondary }}
        >
          <span className="text-xl">{expanded ? "▲" : "▼"}</span>
        </button>
      </div>

      {/* Progress bar */}
      <div className="px-4 py-2">
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
          <div
            className="bg-gradient-to-r from-green-500 to-emerald-500 h-1.5 rounded-full transition-all duration-500"
            style={{ width: `${(pasosCompletados.length / PASOS.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Pasos expandidos */}
      {expanded && (
        <div className="px-4 py-3 space-y-2" style={{ borderBottom: `1px solid ${currentColors?.borderColor}` }}>
          {PASOS.map((paso, index) => {
            const isCompleted = pasosCompletados.includes(paso.id);
            const isCurrent = pasoActual === index;
            const isLocked = !puedeAvanzar(index);

            return (
              <button
                key={paso.id}
                onClick={() => !isLocked && irAPaso(index, router)}
                disabled={isLocked}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg w-full text-left ${
                  isLocked ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                }`}
                style={{
                  backgroundColor: isCurrent ? currentColors?.accentColor : 'transparent',
                  color: isCurrent ? '#ffffff' : currentColors?.textPrimary,
                }}
              >
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    isCompleted ? 'bg-green-500 text-white' :
                    isCurrent ? 'bg-white text-blue-500' :
                    isLocked ? 'bg-gray-300 dark:bg-gray-600 text-gray-500' :
                    'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                  }`}
                >
                  {getIconForPaso(paso.id, index)}
                </div>
                <div className="flex-1">
                  <div className="text-sm font-semibold">{paso.nombre}</div>
                  <div className="text-xs opacity-75">{paso.descripcion}</div>
                </div>
                {isLocked && <span className="text-xs">🔒</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
