"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "@/lib/ThemeContext";
import { useAuth } from "@/lib/AuthContext";
import { usePasos } from "@/lib/PasosContext";
import { obtenerTiendasUsuario, actualizarTienda, obtenerProductosUsuario } from "@/lib/firebaseService";
import { TiendaDiseño } from "@/lib/types";
import { obtenerMonedasActivas } from "@/lib/monedas-db";
import { obtenerSimboloMonedaSync } from "@/lib/moneda-utils";

export default function PasoDiseno() {
  const router = useRouter();
  const { currentColors } = useTheme();
  const { usuario } = useAuth();
  const { marcarPasoCompletado, loading: pasosLoading } = usePasos();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [tienda, setTienda] = useState<any>(null);
  const [productos, setProductos] = useState<any[]>([]);
  const [monedasCache, setMonedasCache] = useState<Map<string, any>>(new Map());
  const [monedasLoading, setMonedasLoading] = useState(true);
  const [simboloMoneda, setSimboloMoneda] = useState("$");

  const [mostrarMasColores, setMostrarMasColores] = useState(false);

  const [diseno, setDiseno] = useState<TiendaDiseño>({
    colorHeaderFondo: "",
    colorHeaderTexto: "",
    colorFondo: "#ffffff",
    colorTexto: "#1f2937",
    colorProductoCard: "#ffffff",
    colorFooterFondo: "",
    colorFooterTexto: "",
    filtrosHabilitados: {
      busquedaNombre: true,
      filtroPrecio: true,
      filtroCategorias: true,
      filtroOrden: true,
    },
  });

  useEffect(() => {
    if (usuario) {
      cargarTienda();
    }
  }, [usuario]);

  // Cargar monedas en cache
  useEffect(() => {
    setMonedasLoading(true);
    obtenerMonedasActivas().then(monedas => {
      const cache = new Map<string, any>();
      monedas.forEach(m => cache.set(m.id, m));
      setMonedasCache(cache);
      setMonedasLoading(false);
    }).catch(() => {
      setMonedasCache(new Map());
      setMonedasLoading(false);
    });
  }, []);

  // Actualizar símbolo de moneda cuando cambia el paisId de la tienda
  useEffect(() => {
    if (tienda?.paisId && monedasCache.size > 0) {
      const moneda = monedasCache.get(tienda.paisId);
      setSimboloMoneda(moneda?.simbolo || "$");
    }
  }, [tienda?.paisId, monedasCache]);

  const cargarTienda = async () => {
    if (!usuario) return;
    try {
      const tiendas = await obtenerTiendasUsuario(usuario.uid);
      if (tiendas && tiendas.length > 0) {
        const tiendaData = tiendas[0];
        setTienda(tiendaData);
        if (tiendaData.diseño) {
          // Mezclar el diseño guardado con valores por defecto para asegurar que todos los campos existan
          setDiseno({
            colorHeaderFondo: tiendaData.diseño.colorHeaderFondo || "",
            colorHeaderTexto: tiendaData.diseño.colorHeaderTexto || "",
            colorFondo: tiendaData.diseño.colorFondo || "#ffffff",
            colorTexto: tiendaData.diseño.colorTexto || "#1f2937",
            colorProductoCard: tiendaData.diseño.colorProductoCard || "#ffffff",
            colorFooterFondo: tiendaData.diseño.colorFooterFondo || "",
            colorFooterTexto: tiendaData.diseño.colorFooterTexto || "",
            filtrosHabilitados: {
              busquedaNombre: tiendaData.diseño.filtrosHabilitados?.busquedaNombre ?? true,
              filtroPrecio: tiendaData.diseño.filtrosHabilitados?.filtroPrecio ?? true,
              filtroCategorias: tiendaData.diseño.filtrosHabilitados?.filtroCategorias ?? true,
              filtroOrden: tiendaData.diseño.filtrosHabilitados?.filtroOrden ?? true,
            },
          });
        }
        // Cargar productos del usuario
        const prods = await obtenerProductosUsuario(usuario.uid);
        setProductos(prods || []);
      }
    } catch (error) {
      console.error("Error cargando tienda:", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");

    setLoading(true);
    try {
      await actualizarTienda(tienda.id, { diseño: diseno });

      setMessage("✓ Diseño guardado correctamente");
      setTimeout(() => setMessage(""), 3000);

      // Marcar paso como completado
      await marcarPasoCompletado("diseno", router);
    } catch (error) {
      setMessage("✗ Error al guardar diseño");
      setTimeout(() => setMessage(""), 3000);
    } finally {
      setLoading(false);
    }
  };

  if (!tienda || pasosLoading) {
    return (
      <div className="flex items-center justify-center h-screen" style={{ backgroundColor: currentColors?.bgPrimary }}>
        <p style={{ color: currentColors?.textSecondary }}>Cargando...</p>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: currentColors?.bgPrimary, color: currentColors?.textPrimary }} className="min-h-screen p-4 lg:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl lg:text-3xl font-bold mb-2">Paso 3: Diseño</h1>
          <p style={{ color: currentColors?.textSecondary }}>
            Personaliza los colores y filtros de tu tienda
          </p>
        </div>

        {/* Message */}
        {message && (
          <div className={`mb-6 p-4 rounded-lg text-center font-medium ${
            message.startsWith('✓') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Colores */}
          <div
            className="p-6 rounded-xl"
            style={{ backgroundColor: currentColors?.bgSecondary, borderColor: currentColors?.borderColor }}
          >
            <h2 className="text-xl font-bold mb-4">Colores</h2>

            {/* Vista previa en vivo: navbar + card de producto con los colores actuales */}
            <div className="mb-6 space-y-3">
              <p className="text-sm font-semibold" style={{ color: currentColors?.textSecondary }}>
                Vista previa en vivo
              </p>
              <div
                className="rounded-xl border overflow-hidden shadow-sm"
                style={{ backgroundColor: diseno.colorFondo, color: diseno.colorTexto }}
              >
                {/* Navbar simulado con colores del header */}
                <div
                  className="flex items-center justify-between gap-2 px-4 py-3 border-b"
                  style={{
                    backgroundColor: (diseno.colorHeaderFondo || diseno.colorFondo),
                    color: (diseno.colorHeaderTexto || diseno.colorTexto),
                    borderColor: "rgba(0,0,0,0.1)"
                  }}
                >
                  <strong className="text-sm">{tienda?.logoTexto || tienda?.nombre || "Tu tienda"}</strong>
                  <div className="flex items-center gap-3 text-xs opacity-80">
                    <span>Inicio</span>
                    <span>Categorías</span>
                    <span>🔍</span>
                    <span>🛒</span>
                  </div>
                </div>
                {/* Card de producto simulado */}
                <div className="p-4">
                  {productos.length > 0 ? (
                    (() => {
                      const producto = productos[0]; // Usar el primer producto real
                      const img = producto.imagen || producto.imagenes?.[0];
                      const simbolo = obtenerSimboloMonedaSync(producto, tienda, monedasCache);
                      const precio = producto.precio || 0;
                      return (
                        <div
                          className="rounded-xl p-4 shadow-sm flex items-center gap-4"
                          style={{ backgroundColor: diseno.colorProductoCard, color: diseno.colorTexto }}
                        >
                          {img ? (
                            <img src={img} alt="" className="w-16 h-16 rounded-lg object-cover flex-shrink-0" />
                          ) : (
                            <div className="w-16 h-16 rounded-lg bg-black/10 flex-shrink-0" />
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-sm truncate">{producto.nombre || "Producto"}</p>
                            <p className="text-xs opacity-60 truncate">{producto.descripcion || "Descripción"}</p>
                            <p className="font-extrabold mt-1" style={{ color: "#3b82f6" }}>
                              {simbolo}{precio.toFixed(2)}
                            </p>
                          </div>
                        </div>
                      );
                    })()
                  ) : (
                    <div
                      className="rounded-xl p-4 shadow-sm flex items-center gap-4"
                      style={{ backgroundColor: diseno.colorProductoCard, color: diseno.colorTexto }}
                    >
                      <div className="w-16 h-16 rounded-lg bg-black/10 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm truncate">Producto de ejemplo</p>
                        <p className="text-xs opacity-60">Crea productos para verlos aquí</p>
                        <p className="font-extrabold mt-1" style={{ color: "#3b82f6" }}>
                          {simboloMoneda}19.99
                        </p>
                      </div>
                    </div>
                  )}
                </div>
                {/* Footer simulado con colores del pie de página */}
                <div
                  className="px-4 py-3 border-t text-center text-xs"
                  style={{
                    backgroundColor: (diseno.colorFooterFondo || diseno.colorFondo),
                    color: (diseno.colorFooterTexto || diseno.colorTexto),
                    borderColor: "rgba(0,0,0,0.08)"
                  }}
                >
                  Pie de página
                </div>
              </div>
            </div>


            <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-5 gap-y-4">

              <div>
                <label className="block text-sm font-semibold mb-2">Color de fondo</label>
                <div className="flex gap-4 items-center">
                  <label
                    className="relative w-16 h-12 rounded-lg cursor-pointer border-2 flex-shrink-0 overflow-hidden"
                    style={{ backgroundColor: diseno.colorFondo, borderColor: currentColors?.borderColor }}
                    title="Elegir color"
                  >
                    <input
                      type="color"
                      value={diseno.colorFondo}
                      onChange={(e) => setDiseno({ ...diseno, colorFondo: e.target.value })}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                  </label>
                  <input
                    type="text"
                    value={diseno.colorFondo}
                    onChange={(e) => setDiseno({ ...diseno, colorFondo: e.target.value })}
                    className="flex-1 min-w-0 px-4 py-3 border rounded-xl"
                    style={{
                      backgroundColor: currentColors?.bgPrimary,
                      borderColor: currentColors?.borderColor,
                      color: currentColors?.textPrimary
                    }}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Color de texto</label>
                <div className="flex gap-4 items-center">
                  <label
                    className="relative w-16 h-12 rounded-lg cursor-pointer border-2 flex-shrink-0 overflow-hidden"
                    style={{ backgroundColor: diseno.colorTexto, borderColor: currentColors?.borderColor }}
                    title="Elegir color"
                  >
                    <input
                      type="color"
                      value={diseno.colorTexto}
                      onChange={(e) => setDiseno({ ...diseno, colorTexto: e.target.value })}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                  </label>
                  <input
                    type="text"
                    value={diseno.colorTexto}
                    onChange={(e) => setDiseno({ ...diseno, colorTexto: e.target.value })}
                    className="flex-1 min-w-0 px-4 py-3 border rounded-xl"
                    style={{
                      backgroundColor: currentColors?.bgPrimary,
                      borderColor: currentColors?.borderColor,
                      color: currentColors?.textPrimary
                    }}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Color de tarjeta de producto</label>
                <div className="flex gap-4 items-center">
                  <label
                    className="relative w-16 h-12 rounded-lg cursor-pointer border-2 flex-shrink-0 overflow-hidden"
                    style={{ backgroundColor: diseno.colorProductoCard, borderColor: currentColors?.borderColor }}
                    title="Elegir color"
                  >
                    <input
                      type="color"
                      value={diseno.colorProductoCard}
                      onChange={(e) => setDiseno({ ...diseno, colorProductoCard: e.target.value })}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                  </label>
                  <input
                    type="text"
                    value={diseno.colorProductoCard}
                    onChange={(e) => setDiseno({ ...diseno, colorProductoCard: e.target.value })}
                    className="flex-1 min-w-0 px-4 py-3 border rounded-xl"
                    style={{
                      backgroundColor: currentColors?.bgPrimary,
                      borderColor: currentColors?.borderColor,
                      color: currentColors?.textPrimary
                    }}
                  />
                </div>
              </div>

            </div>

              <button
              	type="button"
              	onClick={() => setMostrarMasColores(!mostrarMasColores)}
              	className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-dashed text-sm font-semibold transition hover:opacity-80"
              	style={{
              		borderColor: currentColors?.borderColor,
              		color: currentColors?.textSecondary,
              		backgroundColor: currentColors?.bgPrimary,
              	}}
              >
              	<span className="text-base leading-none">{mostrarMasColores ? "−" : "+"}</span>
              	{mostrarMasColores ? "Ocultar colores avanzados" : "Configurar más colores (navbar y pie de página — opcional)"}
              </button>

              {mostrarMasColores && (<>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Color de fondo del encabezado</label>
                <div className="flex gap-4 items-center">
                  <label
                    className="relative w-16 h-12 rounded-lg cursor-pointer border-2 flex-shrink-0 overflow-hidden"
                    style={{ backgroundColor: (diseno.colorHeaderFondo || diseno.colorFondo), borderColor: currentColors?.borderColor }}
                    title="Elegir color"
                  >
                    <input
                      type="color"
                      value={(diseno.colorHeaderFondo || diseno.colorFondo)}
                      onChange={(e) => setDiseno({ ...diseno, colorHeaderFondo: e.target.value })}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                  </label>
                  <input
                    type="text"
                    value={(diseno.colorHeaderFondo || diseno.colorFondo)}
                    onChange={(e) => setDiseno({ ...diseno, colorHeaderFondo: e.target.value })}
                    className="flex-1 min-w-0 px-4 py-3 border rounded-xl"
                    style={{
                      backgroundColor: currentColors?.bgPrimary,
                      borderColor: currentColors?.borderColor,
                      color: currentColors?.textPrimary
                    }}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Color de texto del encabezado</label>
                <div className="flex gap-4 items-center">
                  <label
                    className="relative w-16 h-12 rounded-lg cursor-pointer border-2 flex-shrink-0 overflow-hidden"
                    style={{ backgroundColor: (diseno.colorHeaderTexto || diseno.colorTexto), borderColor: currentColors?.borderColor }}
                    title="Elegir color"
                  >
                    <input
                      type="color"
                      value={(diseno.colorHeaderTexto || diseno.colorTexto)}
                      onChange={(e) => setDiseno({ ...diseno, colorHeaderTexto: e.target.value })}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                  </label>
                  <input
                    type="text"
                    value={(diseno.colorHeaderTexto || diseno.colorTexto)}
                    onChange={(e) => setDiseno({ ...diseno, colorHeaderTexto: e.target.value })}
                    className="flex-1 min-w-0 px-4 py-3 border rounded-xl"
                    style={{
                      backgroundColor: currentColors?.bgPrimary,
                      borderColor: currentColors?.borderColor,
                      color: currentColors?.textPrimary
                    }}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Color de fondo del pie de página</label>
                <div className="flex gap-4 items-center">
                  <label
                    className="relative w-16 h-12 rounded-lg cursor-pointer border-2 flex-shrink-0 overflow-hidden"
                    style={{ backgroundColor: (diseno.colorFooterFondo || diseno.colorFondo), borderColor: currentColors?.borderColor }}
                    title="Elegir color"
                  >
                    <input
                      type="color"
                      value={(diseno.colorFooterFondo || diseno.colorFondo)}
                      onChange={(e) => setDiseno({ ...diseno, colorFooterFondo: e.target.value })}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                  </label>
                  <input
                    type="text"
                    value={(diseno.colorFooterFondo || diseno.colorFondo)}
                    onChange={(e) => setDiseno({ ...diseno, colorFooterFondo: e.target.value })}
                    className="flex-1 min-w-0 px-4 py-3 border rounded-xl"
                    style={{
                      backgroundColor: currentColors?.bgPrimary,
                      borderColor: currentColors?.borderColor,
                      color: currentColors?.textPrimary
                    }}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Color de texto del pie de página</label>
                <div className="flex gap-4 items-center">
                  <label
                    className="relative w-16 h-12 rounded-lg cursor-pointer border-2 flex-shrink-0 overflow-hidden"
                    style={{ backgroundColor: (diseno.colorFooterTexto || diseno.colorTexto), borderColor: currentColors?.borderColor }}
                    title="Elegir color"
                  >
                    <input
                      type="color"
                      value={(diseno.colorFooterTexto || diseno.colorTexto)}
                      onChange={(e) => setDiseno({ ...diseno, colorFooterTexto: e.target.value })}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                  </label>
                  <input
                    type="text"
                    value={(diseno.colorFooterTexto || diseno.colorTexto)}
                    onChange={(e) => setDiseno({ ...diseno, colorFooterTexto: e.target.value })}
                    className="flex-1 min-w-0 px-4 py-3 border rounded-xl"
                    style={{
                      backgroundColor: currentColors?.bgPrimary,
                      borderColor: currentColors?.borderColor,
                      color: currentColors?.textPrimary
                    }}
                  />
                </div>
              </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setDiseno({
                    ...diseno,
                    colorHeaderFondo: "",
                    colorHeaderTexto: "",
                    colorFooterFondo: "",
                    colorFooterTexto: "",
                  })
                }
                className="mt-3 text-xs font-semibold underline underline-offset-2 hover:opacity-70 transition"
                style={{ color: currentColors?.textSecondary }}
              >
                Restablecer navbar y pie de página a colores generales
              </button>
              </>)}

          </div>

          {/* Filtros */}
          <div
            className="p-6 rounded-xl"
            style={{ backgroundColor: currentColors?.bgSecondary, borderColor: currentColors?.borderColor }}
          >
            <h2 className="text-xl font-bold mb-4">Filtros habilitados</h2>
            <p className="text-sm mb-4" style={{ color: currentColors?.textSecondary }}>
              Selecciona qué filtros deseas mostrar en tu tienda
            </p>

            <div className="space-y-3">
              <label className="flex items-center gap-3 p-3 rounded-lg cursor-pointer hover:opacity-80 transition" style={{ backgroundColor: currentColors?.bgPrimary }}>
                <input
                  type="checkbox"
                  checked={diseno.filtrosHabilitados.busquedaNombre}
                  onChange={(e) => setDiseno({
                    ...diseno,
                    filtrosHabilitados: {
                      ...diseno.filtrosHabilitados,
                      busquedaNombre: e.target.checked
                    }
                  })}
                  className="w-5 h-5 rounded"
                />
                <div>
                  <div className="font-semibold">Búsqueda por nombre</div>
                  <div className="text-sm" style={{ color: currentColors?.textSecondary }}>
                    Permite buscar productos por nombre
                  </div>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3 rounded-lg cursor-pointer hover:opacity-80 transition" style={{ backgroundColor: currentColors?.bgPrimary }}>
                <input
                  type="checkbox"
                  checked={diseno.filtrosHabilitados.filtroPrecio}
                  onChange={(e) => setDiseno({
                    ...diseno,
                    filtrosHabilitados: {
                      ...diseno.filtrosHabilitados,
                      filtroPrecio: e.target.checked
                    }
                  })}
                  className="w-5 h-5 rounded"
                />
                <div>
                  <div className="font-semibold">Filtro de precio</div>
                  <div className="text-sm" style={{ color: currentColors?.textSecondary }}>
                    Permite filtrar por rango de precios
                  </div>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3 rounded-lg cursor-pointer hover:opacity-80 transition" style={{ backgroundColor: currentColors?.bgPrimary }}>
                <input
                  type="checkbox"
                  checked={diseno.filtrosHabilitados.filtroCategorias}
                  onChange={(e) => setDiseno({
                    ...diseno,
                    filtrosHabilitados: {
                      ...diseno.filtrosHabilitados,
                      filtroCategorias: e.target.checked
                    }
                  })}
                  className="w-5 h-5 rounded"
                />
                <div>
                  <div className="font-semibold">Filtro de categorías</div>
                  <div className="text-sm" style={{ color: currentColors?.textSecondary }}>
                    Permite filtrar por categorías
                  </div>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3 rounded-lg cursor-pointer hover:opacity-80 transition" style={{ backgroundColor: currentColors?.bgPrimary }}>
                <input
                  type="checkbox"
                  checked={diseno.filtrosHabilitados.filtroOrden}
                  onChange={(e) => setDiseno({
                    ...diseno,
                    filtrosHabilitados: {
                      ...diseno.filtrosHabilitados,
                      filtroOrden: e.target.checked
                    }
                  })}
                  className="w-5 h-5 rounded"
                />
                <div>
                  <div className="font-semibold">Filtro de orden</div>
                  <div className="text-sm" style={{ color: currentColors?.textSecondary }}>
                    Permite ordenar productos (nuevos, precio, etc.)
                  </div>
                </div>
              </label>
            </div>
          </div>

          {/* Botón guardar */}
          <button
            type="submit"
            disabled={loading}
            style={{
              backgroundColor: currentColors?.buttonBg,
              color: currentColors?.buttonText
            }}
            className="fixed left-4 right-4 bottom-20 z-40 py-4 rounded-xl font-bold hover:opacity-90 transition-all disabled:opacity-50 lg:static lg:w-full"
          >
            {loading ? "Guardando..." : "Hecho, siguiente paso →"}
          </button>
        </form>
      </div>
    </div>
  );
}
