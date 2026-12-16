"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "@/lib/ThemeContext";
import { useAuth } from "@/lib/AuthContext";
import { usePasos, PASOS } from "@/lib/PasosContext";
import { PasoDemo } from "@/lib/types";
import { obtenerTiendasUsuario, obtenerProductosUsuario } from "@/lib/firebaseService";

// Azul celeste oscuro del avance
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
  }, [usuario?.uid, pasoActual]);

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

  const esClaro = currentColors?.bgPrimary === "#ffffff";
  const textoPrimario = currentColors?.textPrimary || "#1f2937";
  const textoSecundario = currentColors?.textSecondary || "#6b7280";
  const borde = esClaro ? currentColors?.borderColor || "#e5e7eb" : "rgba(255,255,255,0.08)";
  const pista = esClaro ? "#e2e8f0" : "rgba(255,255,255,0.10)";
  const acento = esClaro ? CELESTE.medio : CELESTE.claro;
  const porcentaje = Math.round((pasosCompletados.length / PASOS.length) * 100);

  return (
    <aside className="hidden lg:flex lg:flex-shrink-0">
      <div className="flex flex-col w-80">
        <div
          className="flex flex-col flex-grow min-h-0 overflow-hidden"
          style={{
            background: `linear-gradient(to bottom, ${currentColors?.bgPrimary || "#ffffff"}, ${currentColors?.bgSecondary || "#f5f5f5"})`,
            borderRight: `1px solid ${borde}`,
          }}
        >
          {/* Encabezado y avance general */}
          <div className="px-5 pt-6 pb-4" style={{ borderBottom: `1px solid ${borde}` }}>
            <div className="flex items-end justify-between gap-3">
              <div>
                <h1 className="text-lg font-bold tracking-tight" style={{ color: textoPrimario }}>
                  Crear Demo
                </h1>
                <p className="text-xs mt-0.5" style={{ color: textoSecundario }}>
                  {pasosCompletados.length} de {PASOS.length} pasos listos
                </p>
              </div>
              <span className="text-2xl font-bold tabular-nums leading-none" style={{ color: acento }}>
                {porcentaje}%
              </span>
            </div>
            <div className="mt-3 h-1.5 rounded-full overflow-hidden" style={{ background: pista }}>
              <div
                className="h-full rounded-full transition-all duration-700 motion-reduce:transition-none"
                style={{ width: `${porcentaje}%`, background: CELESTE.degradado }}
              />
            </div>
          </div>

          {/* Pasos */}
          <nav className="flex-1 min-h-0 overflow-y-auto px-3 py-3 space-y-1.5" aria-label="Pasos para crear la demo">
            {PASOS.map((paso, index) => {
              const isCompleted = pasosCompletados.includes(paso.id);
              const isCurrent = pasoActual === index;
              const isLocked = !puedeAvanzar(index);
              const pendiente = pendienteDe(paso.id);
              const avance = isCompleted ? 100 : isCurrent ? 50 : 0;

              return (
                <button
                  key={paso.id}
                  type="button"
                  onClick={() => !isLocked && irAPaso(index, router)}
                  disabled={isLocked}
                  aria-current={isCurrent ? "step" : undefined}
                  className={`w-full text-left rounded-xl px-3 pt-2.5 pb-2 border transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                    isLocked ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:-translate-y-px hover:shadow-md"
                  }`}
                  style={{
                    background: isCurrent ? "rgba(14,165,233,0.10)" : "transparent",
                    borderColor: isCurrent ? "rgba(14,165,233,0.45)" : borde,
                    boxShadow: isCurrent ? "0 6px 18px -10px rgba(3,105,161,0.6)" : undefined,
                  }}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold"
                      style={{
                        background: isCompleted || isCurrent ? `linear-gradient(135deg, ${CELESTE.oscuro}, ${CELESTE.medio})` : pista,
                        color: isCompleted || isCurrent ? "#ffffff" : textoSecundario,
                      }}
                    >
                      {isCompleted ? <IconoCheck /> : isLocked ? <IconoCandado /> : index + 1}
                    </span>

                    <span className="flex-1 min-w-0">
                      <span className="block text-sm font-semibold leading-tight truncate" style={{ color: textoPrimario }}>
                        {paso.nombre}
                      </span>
                      {/* Una sola línea: lo que falta tiene prioridad sobre la descripción */}
                      <span
                        className={`block text-[11px] leading-tight mt-0.5 truncate ${pendiente && !isLocked ? "text-amber-500" : ""}`}
                        style={pendiente && !isLocked ? undefined : { color: textoSecundario }}
                        title={pendiente && !isLocked ? pendiente : paso.descripcion}
                      >
                        {pendiente && !isLocked ? pendiente : paso.descripcion}
                      </span>
                    </span>
                  </div>

                  {/* Línea de avance del paso */}
                  <span className="block mt-2 h-[3px] rounded-full overflow-hidden" style={{ background: pista }}>
                    <span
                      className="block h-full rounded-full transition-all duration-700 motion-reduce:transition-none"
                      style={{ width: `${avance}%`, background: CELESTE.degradado }}
                    />
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Pie */}
          <div className="px-5 py-3" style={{ borderTop: `1px solid ${borde}` }}>
            <Link
              href="/"
              className="block text-center text-sm font-medium py-2 rounded-lg transition-opacity hover:opacity-70"
              style={{ color: textoSecundario }}
            >
              ← Volver al inicio
            </Link>
          </div>
        </div>
      </div>
    </aside>
  );
}