"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "@/lib/ThemeContext";
import { useAuth } from "@/lib/AuthContext";
import { usePasos, PASOS } from "@/lib/PasosContext";
import { PasoDemo } from "@/lib/types";
import { obtenerTiendasUsuario, obtenerProductosUsuario } from "@/lib/firebaseService";

export default function PasosSidebar() {
  const router = useRouter();
  const { currentColors } = useTheme();
  const { usuario } = useAuth();
  const { pasosCompletados, pasoActual, puedeAvanzar, irAPaso } = usePasos();
  const [tienda, setTienda] = useState<any>(null);
  const [numProductos, setNumProductos] = useState(0);

  // Cargar datos mínimos para mostrar qué falta en cada paso
  useEffect(() => {
    if (!usuario?.uid) return;
    Promise.all([obtenerTiendasUsuario(usuario.uid), obtenerProductosUsuario(usuario.uid)])
      .then(([tiendas, prods]) => {
        setTienda(tiendas?.[0] ?? null);
        setNumProductos(prods?.length ?? 0);
      })
      .catch(() => {});
  }, [usuario?.uid]);

  // Qué falta para completar cada paso (solo si no está completado)
  const pendienteDe = (pasoId: PasoDemo): string | null => {
    if (pasosCompletados.includes(pasoId)) return null;
    switch (pasoId) {
      case "configuracion":
        if (!tienda?.nombre?.trim()) return "Escribe el nombre de tu tienda";
        if (!tienda?.telefono) return "Agrega tu WhatsApp";
        return null;
      case "productos":
        return numProductos === 0 ? "Agrega al menos 1 producto" : null;
      case "diseno":
        return tienda?.diseño ? null : "Elige tus colores";
      case "vistaPrevia":
        return tienda?.vistaPrevia ? null : "Ordena tu navbar";
      default:
        return null;
    }
  };

  const getIconForPaso = (pasoId: PasoDemo, index: number) => {
    const isCompleted = pasosCompletados.includes(pasoId);
    const isCurrent = pasoActual === index;
    const isLocked = !puedeAvanzar(index);

    if (isCompleted) {
      return (
        <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white font-bold text-sm">
          ✓
        </div>
      );
    }

    if (isCurrent) {
      return (
        <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold text-sm animate-pulse">
          {index + 1}
        </div>
      );
    }

    if (isLocked) {
      return (
        <div className="w-8 h-8 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center text-gray-500 dark:text-gray-400 font-bold text-sm">
          🔒
        </div>
      );
    }

    return (
      <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-gray-600 dark:text-gray-300 font-bold text-sm">
        {index + 1}
      </div>
    );
  };

  return (
    <div className="hidden lg:flex lg:flex-shrink-0">
      <div className="flex flex-col w-80">
        <div
          className="flex flex-col flex-grow shadow-xl overflow-hidden"
          style={{
            background: `linear-gradient(to bottom, ${currentColors?.bgPrimary || '#ffffff'}, ${currentColors?.bgSecondary || '#f5f5f5'})`,
            borderRight: currentColors?.bgPrimary === '#ffffff' ? `1px solid ${currentColors?.borderColor || '#e5e7eb'}` : '1px solid rgba(255, 255, 255, 0.08)'
          }}
        >
          {/* Header */}
          <div
            className="p-6"
            style={{ borderBottom: currentColors?.bgPrimary === '#ffffff' ? `1px solid ${currentColors?.borderColor || '#e5e7eb'}` : '1px solid rgba(255, 255, 255, 0.08)' }}
          >
            <div className="text-center">
              <h1
                className="text-xl font-bold"
                style={{ color: currentColors?.textPrimary || '#1f2937' }}
              >
                Crear Demo
              </h1>
              <p
                className="text-sm mt-1"
                style={{ color: currentColors?.textSecondary || '#6b7280' }}
              >
                Sigue los pasos para crear tu tienda
              </p>
            </div>
          </div>

          {/* Progress bar */}
          <div className="px-6 py-4">
            <div className="flex justify-between text-xs mb-2" style={{ color: currentColors?.textSecondary }}>
              <span>Progreso</span>
              <span>{pasosCompletados.length} / {PASOS.length}</span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${(pasosCompletados.length / PASOS.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-5 space-y-2">
            {PASOS.map((paso, index) => {
              const isCompleted = pasosCompletados.includes(paso.id);
              const isCurrent = pasoActual === index;
              const isLocked = !puedeAvanzar(index);

              return (
                <button
                  key={paso.id}
                  onClick={() => !isLocked && irAPaso(index, router)}
                  disabled={isLocked}
                  className={`group flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 w-full ${
                    isLocked ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:scale-102'
                  }`}
                  style={{
                    background: isCurrent
                      ? `linear-gradient(to right, ${currentColors?.accentColor || '#06b6d4'}, ${currentColors?.buttonBg || '#3b82f6'})`
                      : 'transparent',
                    color: isCurrent
                      ? (currentColors?.buttonText || '#ffffff')
                      : (currentColors?.textPrimary || '#1f2937'),
                    boxShadow: isCurrent
                      ? '0 4px 15px rgba(0,0,0,0.1)'
                      : 'none',
                  }}
                >
                  {getIconForPaso(paso.id, index)}

                  <div className="flex-1 text-left">
                    <div
                      className="font-semibold text-sm"
                      style={{ color: isCurrent
                        ? (currentColors?.buttonText || '#ffffff')
                        : (currentColors?.textPrimary || '#1f2937')
                      }}
                    >
                      {paso.nombre}
                    </div>
                    <div
                      className="text-xs mt-0.5"
                      style={{
                        color: isCurrent
                          ? (currentColors?.buttonText || '#ffffff')
                          : (currentColors?.textSecondary || '#6b7280'),
                        opacity: isCurrent ? 0.9 : 0.7
                      }}
                    >
                      {paso.descripcion}
                    </div>
                    {!isCompleted && pendienteDe(paso.id) && (
                      <div className="text-[11px] mt-0.5 text-amber-500">
                        ⚠ {pendienteDe(paso.id)}
                      </div>
                    )}
                  </div>

                  {isLocked && (
                    <div className="text-xs" style={{ color: currentColors?.textSecondary }}>
                      🔒
                    </div>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Footer */}
          <div
            className="p-6"
            style={{ borderTop: currentColors?.bgPrimary === '#ffffff' ? `1px solid ${currentColors?.borderColor || '#e5e7eb'}` : '1px solid rgba(255, 255, 255, 0.08)' }}
          >
            <Link
              href="/"
              className="text-sm font-medium transition-all text-center block py-2 rounded-lg"
              style={{
                color: currentColors?.textSecondary,
              }}
            >
              ← Volver al inicio
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
