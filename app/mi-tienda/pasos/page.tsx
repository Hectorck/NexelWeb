"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/AuthContext";
import { useTheme } from "@/lib/ThemeContext";
import { usePasos, PASOS } from "@/lib/PasosContext";
import { crearTienda, obtenerTiendasUsuario, obtenerLimitesPreCliente } from "@/lib/firebaseService";

export default function PasosPage() {
  const router = useRouter();
  const { usuario, loading } = useAuth();
  const { currentColors } = useTheme();
  const { pasoActual, loading: pasosLoading } = usePasos();

  const [tieneTienda, setTieneTienda] = useState<boolean | null>(null);
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [creando, setCreando] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (loading || pasosLoading || !usuario) return;

    if (usuario.role !== "pre-cliente") {
      router.push("/");
      return;
    }

    // Verificar si ya tiene tienda
    obtenerTiendasUsuario(usuario.uid)
      .then((tiendas) => {
        if (tiendas && tiendas.length > 0) {
          setTieneTienda(true);
          const pasoActualId = PASOS[pasoActual].id;
          router.push(`/mi-tienda/pasos/${pasoActualId}`);
        } else {
          setTieneTienda(false);
        }
      })
      .catch(() => setTieneTienda(false));
  }, [loading, pasosLoading, usuario, pasoActual, router]);

  const irAConfiguracion = () => {
    // Recarga completa para que el layout detecte la nueva tienda
    // y el PasosProvider cargue el tiendaId
    window.location.href = "/mi-tienda/pasos/configuracion";
  };

  const handleCrearTienda = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !descripcion.trim()) {
      setError("Completa el nombre y la descripción de tu negocio.");
      return;
    }
    setError("");
    setCreando(true);
    try {
      await crearTienda(usuario!.uid, nombre.trim(), descripcion.trim(), "demo", obtenerLimitesPreCliente());
      irAConfiguracion();
    } catch (err: any) {
      console.error("Error creando tienda:", err);
      // Si el error fue porque ya existe una tienda, igual avanzar
      try {
        const tiendas = await obtenerTiendasUsuario(usuario!.uid);
        if (tiendas && tiendas.length > 0) {
          irAConfiguracion();
          return;
        }
      } catch {}
      setError(err?.message || "No se pudo crear la tienda. Inténtalo de nuevo.");
      setCreando(false);
    }
  };

  if (loading || pasosLoading || !usuario || tieneTienda !== false || !currentColors) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-gray-600 dark:text-gray-400">Cargando...</p>
      </div>
    );
  }

  // Pantalla inicial: datos básicos del negocio antes de crear la tienda
  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{ backgroundColor: currentColors.bgPrimary, color: currentColors.textPrimary }}
    >
      <div
        className="w-full max-w-md rounded-3xl shadow-2xl border p-8 sm:p-10"
        style={{
          backgroundColor: currentColors.bgSecondary || currentColors.bgPrimary,
          borderColor: currentColors.borderColor || "rgba(0,0,0,0.1)",
        }}
      >
        <div className="text-center mb-8">
          <div className="text-5xl mb-4">🚀</div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">Crea tu página web</h1>
          <p className="mt-2 text-sm opacity-70">
            Cuéntanos lo básico de tu negocio y empezamos a armar tu demo en 5 pasos.
          </p>
        </div>

        <form
          onSubmit={handleCrearTienda}
          className="space-y-5"
          data-webmcp-form="create_tienda"
          data-webmcp-purpose="Crear una nueva tienda virtual en Nexelworks"
          data-webmcp-action="create_store"
        >
          <label className="block text-sm font-semibold">
            Nombre del negocio
            <input
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              maxLength={50}
              placeholder="Ej: Café Ñandú"
              data-webmcp-field="nombre"
              data-webmcp-label="Nombre del negocio"
              data-webmcp-type="text"
              data-webmcp-required="true"
              data-webmcp-max-length="50"
              className="mt-1.5 w-full px-4 py-3 rounded-xl border text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
              style={{
                backgroundColor: currentColors.bgPrimary,
                borderColor: currentColors.borderColor || "rgba(0,0,0,0.15)",
                color: currentColors.textPrimary,
              }}
            />
          </label>

          <label className="block text-sm font-semibold">
            ¿Qué vendes? (descripción)
            <textarea
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              maxLength={160}
              rows={3}
              placeholder="Ej: Café de especialidad y repostería artesanal en el centro de Quito"
              data-webmcp-field="descripcion"
              data-webmcp-label="Descripción del negocio"
              data-webmcp-type="textarea"
              data-webmcp-required="true"
              data-webmcp-max-length="160"
              className="mt-1.5 w-full px-4 py-3 rounded-xl border text-base focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              style={{
                backgroundColor: currentColors.bgPrimary,
                borderColor: currentColors.borderColor || "rgba(0,0,0,0.15)",
                color: currentColors.textPrimary,
              }}
            />
            <span className="block text-right text-xs font-normal opacity-60 mt-1">
              {descripcion.length}/160
            </span>
          </label>

          {error && (
            <div className="text-sm text-red-600 font-medium bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={creando || !nombre.trim() || !descripcion.trim()}
            className="w-full py-4 rounded-xl font-bold text-white text-base transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
            style={{ backgroundColor: currentColors.buttonBg || "#3b82f6", color: currentColors.buttonText || "#ffffff" }}
          >
            {creando ? "Creando tu tienda..." : "Crear mi tienda →"}
          </button>

          <p className="text-center text-xs opacity-60">
            Después podrás agregar logo, productos, colores y publicar tu demo.
          </p>
        </form>
      </div>
    </div>
  );
}
