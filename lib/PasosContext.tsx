"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { usePathname } from "next/navigation";
import { PasoDemo } from "./types";
import { obtenerTienda, actualizarTienda } from "./firebaseService";

interface PasosContextType {
  pasosCompletados: PasoDemo[];
  pasoActual: number;
  marcarPasoCompletado: (paso: PasoDemo, router?: any) => Promise<void>;
  puedeAvanzar: (pasoIndex: number) => boolean;
  irAPaso: (pasoIndex: number, router?: any) => void;
  loading: boolean;
}

const PasosContext = createContext<PasosContextType | undefined>(undefined);

const PASOS: { id: PasoDemo; nombre: string; descripcion: string }[] = [
  { id: "configuracion", nombre: "Configuración", descripcion: "Datos del negocio" },
  { id: "productos", nombre: "Productos", descripcion: "Inventario" },
  { id: "diseno", nombre: "Diseño", descripcion: "Colores y filtros" },
  { id: "vistaPrevia", nombre: "Vista Previa", descripcion: "Ajustes de visualización" },
  { id: "publicar", nombre: "Publicar", descripcion: "Publicar tu demo" },
];

export function PasosProvider({ children, tiendaId }: { children: ReactNode; tiendaId?: string }) {
  const [pasosCompletados, setPasosCompletados] = useState<PasoDemo[]>([]);
  const [pasoActual, setPasoActual] = useState(0);
  const [loading, setLoading] = useState(false);
  const pathname = usePathname();

  // El paso "actual" se deriva de la URL para que el sidebar/topbar
  // siempre reflejen la página real aunque el guardado en Firestore falle.
  const pasoDeRuta = PASOS.findIndex((p) => pathname?.includes(`/mi-tienda/pasos/${p.id}`));
  const pasoActualEfectivo = pasoDeRuta >= 0 ? pasoDeRuta : pasoActual;

  useEffect(() => {
    if (tiendaId) {
      cargarPasosCompletados();
    }
  }, [tiendaId]);

  const cargarPasosCompletados = async () => {
    if (!tiendaId) return;
    setLoading(true);
    try {
      const tienda = await obtenerTienda(tiendaId);
      if (tienda?.pasosCompletados) {
        // Sanitizar: solo ids válidos de PASOS, sin duplicados
        // (el array guardado puede tener pasos repetidos o ids de versiones anteriores)
        const idsValidos = PASOS.map((p) => p.id);
        const completados = [
          ...new Set(
            (tienda.pasosCompletados as PasoDemo[]).filter((id) => idsValidos.includes(id))
          ),
        ];
        setPasosCompletados(completados);
        // Encontrar el primer paso no completado
        const primerPasoNoCompletado = PASOS.findIndex(
          (paso) => !completados.includes(paso.id)
        );
        setPasoActual(primerPasoNoCompletado === -1 ? PASOS.length - 1 : primerPasoNoCompletado);
      }
    } catch (error) {
      console.error("Error cargando pasos completados:", error);
    } finally {
      setLoading(false);
    }
  };

  const marcarPasoCompletado = async (paso: PasoDemo, router?: any) => {
    // Sin tiendaId no se puede guardar el progreso, pero igual avanzar
    if (!tiendaId) {
      const ruta = rutaSiguientePaso(paso);
      if (router && ruta) router.push(ruta);
      return;
    }

    setLoading(true);
    try {
      // Evitar duplicados si el paso ya estaba completado
      const nuevosPasos = pasosCompletados.includes(paso)
        ? pasosCompletados
        : [...pasosCompletados, paso];
      setPasosCompletados(nuevosPasos);

      await actualizarTienda(tiendaId, {
        pasosCompletados: nuevosPasos,
      });

      // Avanzar al siguiente paso si no es el último
      const pasoIndex = PASOS.findIndex((p) => p.id === paso);
      if (pasoIndex < PASOS.length - 1) {
        setPasoActual(pasoIndex + 1);
        // Redirigir al siguiente paso si se proporciona router
        if (router) {
          router.push(`/mi-tienda/pasos/${PASOS[pasoIndex + 1].id}`);
        }
      }
    } catch (error) {
      console.error("Error marcando paso como completado:", error);
      // Aunque falle el guardado del progreso, avanzar al siguiente paso
      const ruta = rutaSiguientePaso(paso);
      if (router && ruta) router.push(ruta);
    } finally {
      setLoading(false);
    }
  };

  const puedeAvanzar = (pasoIndex: number): boolean => {
    // Puede ver el paso si:
    // - Es el paso actual
    // - Es un paso anterior ya completado
    // - Es el siguiente paso al actual
    return pasoIndex <= pasoActualEfectivo || pasosCompletados.includes(PASOS[pasoIndex].id);
  };

  const irAPaso = (pasoIndex: number, router?: any) => {
    if (puedeAvanzar(pasoIndex)) {
      setPasoActual(pasoIndex);
      // Redirigir a la ruta del paso si se proporciona router
      if (router) {
        router.push(`/mi-tienda/pasos/${PASOS[pasoIndex].id}`);
      }
    }
  };

  return (
    <PasosContext.Provider
      value={{
        pasosCompletados,
        pasoActual: pasoActualEfectivo,
        marcarPasoCompletado,
        puedeAvanzar,
        irAPaso,
        loading,
      }}
    >
      {children}
    </PasosContext.Provider>
  );
}

export function usePasos() {
  const context = useContext(PasosContext);
  if (!context) {
    // Retornar valores por defecto en lugar de lanzar error.
    // marcarPasoCompletado igual navega al siguiente paso usando la
    // ruta estática, aunque no haya provider (no persiste progreso).
    return {
      pasosCompletados: [],
      pasoActual: 0,
      marcarPasoCompletado: async (paso: PasoDemo, router?: any) => {
        const ruta = rutaSiguientePaso(paso);
        if (router && ruta) router.push(ruta);
      },
      puedeAvanzar: () => false,
      irAPaso: () => {},
      loading: false,
    };
  }
  return context;
}

export { PASOS };

// Ruta del siguiente paso (o null si es el último)
export const rutaSiguientePaso = (paso: PasoDemo): string | null => {
  const i = PASOS.findIndex((p) => p.id === paso);
  return i >= 0 && i < PASOS.length - 1 ? `/mi-tienda/pasos/${PASOS[i + 1].id}` : null;
};
