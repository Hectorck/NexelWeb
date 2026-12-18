"use client";
import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import type { Producto } from "@/lib/productos-db";
import CategoriasAdminPanel from "../../inventario/CategoriasAdminPanel";
import MarcasAdminPanel from "../../inventario/MarcasAdminPanel";
import ProductoFormModal from "../../inventario/ProductoFormModal";
import {
  crearProducto,
  actualizarProducto,
  eliminarProducto,
} from "@/lib/productos-db";
import { obtenerProductosUsuario, obtenerTiendasUsuario, actualizarTienda } from "@/lib/firebaseService";
import { obtenerCategoriasUsuario } from "@/lib/categorias-db";
import { useAuth } from "@/lib/AuthContext";
import { useTheme } from "@/lib/ThemeContext";
import { usePasos } from "@/lib/PasosContext";

type FiltroStock = "todos" | "con-stock" | "poco-stock" | "sin-stock";
type Vista = "productos" | "marcas" | "categorias";

const contarCategorias = (cats: any[]): number =>
  cats.reduce((acc, c) => acc + 1 + contarCategorias(c.subcategorias || []), 0);

export default function PasoProductos() {
  const router = useRouter();
  const { usuario } = useAuth();
  const { currentColors } = useTheme();
  const { marcarPasoCompletado, loading: pasosLoading } = usePasos();

  const [showForm, setShowForm] = useState(false);
  const [editData, setEditData] = useState<Producto | null>(null);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [orden, setOrden] = useState("newest");
  const [vista, setVista] = useState<Vista>("categorias");
  const [filtroStock, setFiltroStock] = useState<FiltroStock>("todos");
  const [tiendas, setTiendas] = useState<any[]>([]);
  const [tiendaLoading, setTiendaLoading] = useState(false);
  const [modoOrden, setModoOrden] = useState(false);
  const [arrastrando, setArrastrando] = useState<string | null>(null);
  const [ordenManual, setOrdenManual] = useState<string[] | null>(null);
  const [numCategorias, setNumCategorias] = useState<number | null>(null);
  const [hintProductos, setHintProductos] = useState(false);

  const resumen = useMemo(() => {
    const total = productos.length;
    let conStock = 0, pocoStock = 0, sinStock = 0;
    productos.forEach((p) => {
      const s = Number(p.stock ?? 0);
      if (s === 0) sinStock++;
      else if (s <= 5) pocoStock++;
      else conStock++;
    });
    return { total, conStock, pocoStock, sinStock };
  }, [productos]);

  // Cargar tiendas del usuario
  useEffect(() => {
    if (!usuario?.uid) return;
    const cargarTiendas = async () => {
      setTiendaLoading(true);
      try {
        const tiendasData = await obtenerTiendasUsuario(usuario.uid);
        setTiendas(tiendasData);
      } catch (err) {
        console.error("Error cargando tiendas:", err);
      } finally {
        setTiendaLoading(false);
      }
    };
    cargarTiendas();
  }, [usuario?.uid]);

  useEffect(() => {
    if (!usuario?.uid) return;
    cargarProductos();
  }, [usuario?.uid]);

  // Obtener la tienda actual (la primera por ahora)
  const tiendaActual = tiendas.length > 0 ? tiendas[0] : null;
  const tiendaId = tiendaActual?.id;

  // Cargar categorías para el hint de "siguiente paso: productos"
  useEffect(() => {
    if (!usuario?.uid || !tiendaId) return;
    obtenerCategoriasUsuario(usuario.uid, tiendaId)
      .then((cats) => setNumCategorias(contarCategorias(cats || [])))
      .catch(() => {});
  }, [usuario?.uid, tiendaId]);

  // Mostrar el hint hacia "Productos" solo cuando ya hay categorías
  // y el usuario no lo ha descartado
  useEffect(() => {
    if (numCategorias === null || !usuario?.uid) return;
    const visto = localStorage.getItem(`nexel-hint-productos-${usuario.uid}`);
    setHintProductos(numCategorias > 0 && !visto);
  }, [numCategorias, usuario?.uid]);

  const cerrarHintProductos = () => {
    setHintProductos(false);
    if (usuario?.uid) localStorage.setItem(`nexel-hint-productos-${usuario.uid}`, "1");
  };

  if (!usuario || !currentColors) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: currentColors?.bgPrimary || "#0f172a" }}>
        <p style={{ color: currentColors?.textSecondary || "#64748b" }}>Cargando...</p>
      </div>
    );
  }

  async function cargarProductos() {
    if (!usuario?.uid) return;
    setLoading(true);
    try {
      const prods = await obtenerProductosUsuario(usuario.uid);
      setProductos(
        (prods as Producto[]).map((p) => ({
          ...p,
          precio: Number(p.precio ?? 0),
          stock: Number(p.stock ?? 0),
        }))
      );
    } catch (err) {
      console.error(err);
      alert("Error al cargar productos");
    } finally {
      setLoading(false);
    }
  }

  const alternarDestacado = async (p: Producto) => {
    const nuevoValor = !p.destacado;
    try {
      await actualizarProducto(p.id, { destacado: nuevoValor });
      setProductos((prev) => prev.map((x) => (x.id === p.id ? { ...x, destacado: nuevoValor } : x)));
    } catch (err) {
      console.error(err);
      alert("Error al actualizar el producto");
    }
  };

  // ===== Orden manual (drag & drop) =====
  const idsOrdenados = (): string[] => {
    const guardado: string[] = tiendaActual?.ordenProductos || [];
    const ids = productos.map((p) => p.id);
    const ordenados = guardado.filter((id) => ids.includes(id));
    const restantes = ids.filter((id) => !ordenados.includes(id));
    return [...ordenados, ...restantes];
  };

  const entrarModoOrden = () => {
    setOrdenManual(idsOrdenados());
    setModoOrden(true);
  };

  const moverEnOrden = (id: string, destino: number) => {
    setOrdenManual((prev) => {
      if (!prev) return prev;
      const lista = [...prev];
      const desde = lista.indexOf(id);
      if (desde < 0 || destino < 0 || destino >= lista.length || desde === destino) return prev;
      lista.splice(desde, 1);
      lista.splice(destino, 0, id);
      return lista;
    });
  };

  const guardarOrden = async () => {
    if (!tiendaId || !ordenManual) return;
    try {
      await actualizarTienda(tiendaId, { ordenProductos: ordenManual });
      setModoOrden(false);
      setOrdenManual(null);
      alert("✓ Orden guardado. Así se verán en tu demo.");
    } catch (err) {
      console.error(err);
      alert("No se pudo guardar el orden");
    }
  };

  // Drag con pointer events (mouse + táctil)
  const iniciarArrastre = (id: string) => (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    setArrastrando(id);

    const alMover = (ev: PointerEvent) => {
      const el = document
        .elementFromPoint(ev.clientX, ev.clientY)
        ?.closest<HTMLElement>("[data-prod]");
      const sobre = el?.dataset.prod;
      if (!el || !sobre || sobre === id || !ordenManual) return;
      const r = el.getBoundingClientRect();
      const lista = ordenManual;
      const desde = lista.indexOf(id);
      const hasta = lista.indexOf(sobre);
      const cruzo = hasta > desde ? ev.clientX > r.left + r.width / 2 : ev.clientX < r.left + r.width / 2;
      if (cruzo) moverEnOrden(id, hasta);
    };
    const soltar = () => {
      setArrastrando(null);
      window.removeEventListener("pointermove", alMover);
      window.removeEventListener("pointerup", soltar);
      window.removeEventListener("pointercancel", soltar);
    };
    window.addEventListener("pointermove", alMover);
    window.addEventListener("pointerup", soltar);
    window.addEventListener("pointercancel", soltar);
  };

  const productosFiltrados = productos
    .filter((p) => {
      const texto = search.trim().toLowerCase();
      const nombre = p.nombre?.toLowerCase() || "";
      const desc = p.descripcion?.toLowerCase() || "";
      if (texto && !nombre.includes(texto) && !desc.includes(texto)) return false;
      if (filtroStock === "sin-stock") return p.stock === 0;
      if (filtroStock === "poco-stock") return p.stock > 0 && p.stock <= 5;
      if (filtroStock === "con-stock") return p.stock > 5;
      return true;
    })
    .sort((a, b) => {
      const pa = Number(a.precio ?? 0);
      const pb = Number(b.precio ?? 0);
      if (orden === "price-low") return pa - pb;
      if (orden === "price-high") return pb - pa;
      return (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0);
    });

  const navItems: { key: Vista; label: string; emoji: string }[] = [
    { key: "productos", label: "Productos", emoji: "📦" },
    { key: "marcas", label: "Marcas", emoji: "🏷️" },
    { key: "categorias", label: "Categorías", emoji: "🗂️" },
  ];

  const badgeStock = (stock: number) => {
    if (stock === 0)
      return (
        <span 
          style={{
            backgroundColor: currentColors.bgPrimary === '#ffffff' ? '#fef2f2' : 'rgba(239, 68, 68, 0.1)',
            color: '#ef4444',
          }}
          className="px-2 py-0.5 rounded-full text-xs font-bold whitespace-nowrap"
        >
          Sin stock
        </span>
      );
    if (stock <= 5)
      return (
        <span 
          style={{
            backgroundColor: currentColors.bgPrimary === '#ffffff' ? '#fef3c7' : 'rgba(245, 158, 11, 0.1)',
            color: '#f59e0b',
          }}
          className="px-2 py-0.5 rounded-full text-xs font-bold whitespace-nowrap"
        >
          {stock} poco
        </span>
      );
    return (
      <span 
        style={{
          backgroundColor: currentColors.bgPrimary === '#ffffff' ? '#f0fdf4' : 'rgba(34, 197, 94, 0.1)',
          color: '#22c55e',
        }}
        className="px-2 py-0.5 rounded-full text-xs font-bold whitespace-nowrap"
      >
        {stock}
      </span>
    );
  };

  const handleCompletarPaso = async () => {
    if (productos.length === 0) {
      alert("Debes crear al menos un producto antes de continuar");
      return;
    }
    await marcarPasoCompletado("productos", router);
  };

  return (
    <div style={{ backgroundColor: currentColors.bgPrimary, color: currentColors.textPrimary }} className="min-h-screen flex flex-col transition-colors">
      <div className="flex-1 w-full max-w-5xl mx-auto py-4 sm:py-6 px-3 sm:px-4 pb-28">

        {/* Header del paso */}
        <div className="mb-6">
          <h1 className="text-2xl lg:text-3xl font-bold mb-2">Paso 2: Productos</h1>
          <p style={{ color: currentColors?.textSecondary }}>
            Primero crea y organiza tus categorías, luego agrega tus productos
          </p>
        </div>

        {/* NAV — 2x2 en móvil, fila en desktop */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-5">
          {navItems.map(({ key, label, emoji }) => {
            const isActive = vista === key;
            const esProductos = key === "productos";
            return (
              <div key={key} className={`relative ${esProductos ? "col-span-2 sm:col-span-1" : ""}`}>
                <button
                  onClick={() => {
                    setVista(key);
                    if (esProductos) cerrarHintProductos();
                  }}
                  style={{
                    backgroundColor: isActive ? currentColors.accentColor : currentColors.bgPrimary,
                    color: isActive ? currentColors.buttonText : currentColors.textSecondary,
                    borderColor: isActive ? currentColors.accentColor : currentColors.borderColor,
                  }}
                  className={`
                    w-full flex items-center justify-center gap-1.5 sm:gap-2
                    px-2 py-2.5 sm:py-3 rounded-xl font-bold border-2 text-xs sm:text-sm
                    transition-all whitespace-nowrap
                  `}
                >
                  {emoji} {label}
                </button>

                {/* Hint flotante: siguiente paso → productos */}
                {esProductos && hintProductos && vista !== "productos" && (
                  <div
                    className="absolute left-0 sm:left-1/2 sm:-translate-x-1/2 top-full mt-2 z-50 w-52 sm:w-60 rounded-xl p-3 shadow-2xl border-2"
                    style={{
                      backgroundColor: currentColors.bgSecondary,
                      borderColor: currentColors.accentColor,
                      color: currentColors.textPrimary,
                    }}
                  >
                    {/* Flecha apuntando al botón */}
                    <span
                      className="absolute -top-2 left-5 sm:left-1/2 sm:-translate-x-1/2 w-4 h-4 rotate-45 border-l-2 border-t-2"
                      style={{
                        backgroundColor: currentColors.bgSecondary,
                        borderColor: currentColors.accentColor,
                      }}
                    />
                    <div className="flex items-start gap-2">
                      <span className="text-base leading-none mt-0.5">📦</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold">Siguiente paso: agrega tus productos</p>
                        <p className="text-[11px] mt-1 opacity-80 leading-snug">
                          Crea tus productos aquí para tu demo.
                        </p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          cerrarHintProductos();
                        }}
                        className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold opacity-60 hover:opacity-100 transition-opacity"
                        style={{ backgroundColor: currentColors.bgPrimary }}
                        aria-label="Cerrar aviso"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* ====== VISTA PRODUCTOS ====== */}
        {vista === "productos" && (
          <>
            {/* RESUMEN */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 mb-5">
              {[
                { label: "Total",      value: resumen.total,     color: "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200" },
                { label: "Con stock",  value: resumen.conStock,  color: "bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300" },
                { label: "Poco stock", value: resumen.pocoStock, color: "bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300" },
                { label: "Sin stock",  value: resumen.sinStock,  color: "bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300" },
              ].map(({ label, value, color }) => (
                <div key={label} className={`rounded-xl px-3 sm:px-4 py-3 ${color}`}>
                  <p className="text-xs font-medium opacity-70">{label}</p>
                  <p className="text-2xl font-black">{value}</p>
                </div>
              ))}
            </div>

            {/* FILTROS STOCK — scroll horizontal, sangría negativa para tocar bordes */}
            <div className="-mx-3 px-3 overflow-x-auto scrollbar-none mb-4">
              <div className="flex gap-2 pb-1 w-max">
                {([
                  { key: "todos",      label: `Todos (${resumen.total})`,        active: "bg-slate-700 text-white border-slate-700",  idle: "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-600" },
                  { key: "con-stock",  label: `Con stock (${resumen.conStock})`, active: "bg-green-600 text-white border-green-600",  idle: "bg-white dark:bg-slate-900 text-green-700 dark:text-green-400 border-green-400" },
                  { key: "poco-stock", label: `Poco (${resumen.pocoStock})`,     active: "bg-amber-500 text-white border-amber-500",  idle: "bg-white dark:bg-slate-900 text-amber-700 dark:text-amber-400 border-amber-400" },
                  { key: "sin-stock",  label: `Sin stock (${resumen.sinStock})`, active: "bg-red-600 text-white border-red-600",      idle: "bg-white dark:bg-slate-900 text-red-700 dark:text-red-400 border-red-400" },
                ] as const).map(({ key, label, active, idle }) => (
                  <button
                    key={key}
                    onClick={() => setFiltroStock(key)}
                    className={`whitespace-nowrap px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold border transition-all ${filtroStock === key ? active : idle}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* ACCIONES */}
            <div className="flex flex-wrap gap-2 mb-3">
              <button
                className="flex-1 min-w-[140px] bg-purple-600 hover:bg-purple-700 active:bg-purple-800 text-white font-semibold py-2.5 px-3 rounded-lg transition text-sm"
                onClick={() => { setEditData(null); setShowForm((v) => !v); }}
              >
                {showForm && !editData ? "✕ Cerrar" : "+ Crear producto"}
              </button>
              <button
                className={`px-3 sm:px-4 font-semibold py-2.5 rounded-lg transition text-sm border whitespace-nowrap ${
                  modoOrden
                    ? "bg-amber-500 text-white border-amber-500"
                    : "border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
                onClick={() => (modoOrden ? (setModoOrden(false), setOrdenManual(null)) : entrarModoOrden())}
                title="Ordenar productos para la demo"
              >
                {modoOrden ? "✓ Listo" : "⇅ Ordenar"}
              </button>
              <button
                className="px-3 sm:px-4 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 font-semibold py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition text-sm"
                onClick={cargarProductos}
                disabled={loading}
                title="Recargar"
              >
                {loading ? "⏳" : "↺"}
              </button>
            </div>

            {/* BÚSQUEDA + ORDEN */}
            {!modoOrden && (
            <div className="flex flex-col sm:flex-row gap-2 mb-5">
              <input
                type="text"
                placeholder="Buscar productos..."
                className="flex-1 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <select
                className="px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                value={orden}
                onChange={(e) => setOrden(e.target.value)}
              >
                <option value="newest">Más nuevos</option>
                <option value="price-low">Menor precio</option>
                <option value="price-high">Mayor precio</option>
              </select>
            </div>
            )}

            {/* LISTA DE ORDENAMIENTO MANUAL */}
            {modoOrden && (
              <div className="bg-white dark:bg-slate-900 rounded-2xl shadow border border-slate-200 dark:border-slate-700 p-4 mb-5">
                <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-3">
                  Arrastra los productos para definir el orden en que aparecerán en tu demo
                </p>
                <div className="space-y-2 max-h-[50vh] overflow-y-auto">
                  {(ordenManual || []).map((id, i) => {
                    const p = productos.find((x) => x.id === id);
                    if (!p) return null;
                    return (
                      <div
                        key={id}
                        data-prod={id}
                        className={`flex items-center gap-3 p-3 rounded-lg border cursor-grab select-none transition ${
                          arrastrando === id
                            ? "bg-amber-50 dark:bg-amber-900/20 border-amber-400 scale-[1.01]"
                            : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                        }`}
                        onPointerDown={iniciarArrastre(id)}
                      >
                        <span className="text-slate-400 font-bold w-6 text-center">{i + 1}</span>
                        <span className="text-lg">⠿</span>
                        <span className="flex-1 min-w-0 font-medium text-slate-800 dark:text-slate-100 text-sm truncate">
                          {p.nombre}
                        </span>
                        <span className="text-xs text-slate-500">${Number(p.precio ?? 0).toFixed(2)}</span>
                        {p.destacado && <span className="text-amber-500">⭐</span>}
                      </div>
                    );
                  })}
                </div>
                <div className="flex gap-2 mt-4">
                  <button
                    onClick={guardarOrden}
                    disabled={!tiendaId}
                    className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-bold py-3 rounded-lg transition disabled:opacity-50"
                  >
                    Guardar orden
                  </button>
                  <button
                    onClick={() => { setModoOrden(false); setOrdenManual(null); }}
                    className="px-5 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 font-semibold py-3 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            )}

            {/* MODAL */}
            <ProductoFormModal
              show={showForm}
              initialData={editData}
              onClose={() => { setShowForm(false); setEditData(null); }}
              onSave={async (data: any) => {
                try {
                  if (editData) {
                    await actualizarProducto(editData.id, data);
                    setProductos((prev) =>
                      prev.map((p) =>
                        p.id === editData.id
                          ? {
                              ...p,
                              ...data,
                              precio: Number(data.precio ?? p.precio ?? 0),
                              stock: Number(data.stock ?? p.stock ?? 0),
                            }
                          : p
                      )
                    );
                  } else {
                    const nuevo = await crearProducto({ ...data, usuarioId: usuario.uid });
                    setProductos((prev) => [
                      {
                        ...nuevo,
                        precio: Number(nuevo.precio ?? 0),
                        stock: Number(nuevo.stock ?? 0),
                      } as Producto,
                      ...prev,
                    ]);
                  }
                  setShowForm(false);
                  setEditData(null);
                } catch (err) {
                  console.error(err);
                  alert("Error al guardar el producto");
                }
              }}
            />

            {/* CARDS MÓVILES — vista adaptable, sin scroll horizontal */}
            {!modoOrden && (
            <div className="sm:hidden space-y-3 mb-4">
              {loading ? (
                <div className="bg-white dark:bg-slate-900 rounded-2xl shadow border border-slate-200 dark:border-slate-700 p-8 text-center text-slate-400">
                  Cargando...
                </div>
              ) : productosFiltrados.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 rounded-2xl shadow border border-slate-200 dark:border-slate-700 p-8 text-center text-slate-400 dark:text-slate-500 text-sm">
                  No hay productos {search && `para "${search}"`}
                </div>
              ) : (
                productosFiltrados.map((p) => (
                  <div
                    key={p.id}
                    className="bg-white dark:bg-slate-900 rounded-2xl shadow border border-slate-200 dark:border-slate-700 p-3.5"
                  >
                    <div className="flex items-start gap-3">
                      {(p.imagenes?.[0] || p.imagen) ? (
                        <img
                          src={p.imagenes?.[0] || p.imagen}
                          alt={p.nombre}
                          className="w-16 h-16 rounded-xl object-cover border border-slate-200 dark:border-slate-700 flex-shrink-0"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-2xl flex-shrink-0">
                          📦
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-slate-800 dark:text-slate-100 text-sm leading-tight">
                          {p.destacado && <span title="Destacado en la demo">⭐ </span>}
                          {p.nombre}
                        </p>
                        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                          {badgeStock(Number(p.stock ?? 0))}
                          <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
                            ${Number(p.precio ?? 0).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-3">
                      <button
                        className={`flex-1 px-3 py-2 rounded-lg font-semibold text-xs transition border ${
                          p.destacado
                            ? "bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-700"
                            : "bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700"
                        }`}
                        onClick={() => alternarDestacado(p)}
                      >
                        {p.destacado ? "★ Destacado" : "☆ Destacar"}
                      </button>
                      <button
                        className="flex-1 px-3 py-2 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-semibold text-xs border border-blue-200 dark:border-blue-800"
                        onClick={() => { setEditData(p); setShowForm(true); }}
                      >
                        ✏️ Editar
                      </button>
                      <button
                        className="flex-1 px-3 py-2 rounded-lg bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 font-semibold text-xs border border-red-200 dark:border-red-800"
                        onClick={async () => {
                          if (!window.confirm(`¿Eliminar "${p.nombre}"?`)) return;
                          try {
                            await eliminarProducto(p.id);
                            setProductos((prev) => prev.filter((x) => x.id !== p.id));
                          } catch (err) {
                            console.error(err);
                            alert("Error al eliminar");
                          }
                        }}
                      >
                        🗑️ Eliminar
                      </button>
                    </div>
                  </div>
                ))
              )}
              {!loading && productosFiltrados.length > 0 && (
                <p className="text-center text-xs text-slate-400 dark:text-slate-500 pt-1">
                  {productosFiltrados.length} de {productos.length} productos
                </p>
              )}
            </div>
            )}

            {/* TABLA — solo desktop */}
            {!modoOrden && (
            <div className="hidden sm:block bg-white dark:bg-slate-900 rounded-2xl shadow border border-slate-200 dark:border-slate-700 overflow-hidden">
              {/* overflow-x-auto FUERA del max-h para que ambos scrolls funcionen independiente */}
              <div className="overflow-x-auto">
                <div className="max-h-[55vh] overflow-y-auto">
                  <table className="text-sm min-w-[520px] w-full">
                    <thead className="bg-slate-50 dark:bg-slate-800 sticky top-0 z-10">
                      <tr>
                        <th className="px-4 py-3 text-left font-semibold text-slate-600 dark:text-slate-300 text-xs sm:text-sm w-[40%]">Nombre</th>
                        <th className="px-4 py-3 text-left font-semibold text-slate-600 dark:text-slate-300 text-xs sm:text-sm">Stock</th>
                        <th className="px-4 py-3 text-left font-semibold text-slate-600 dark:text-slate-300 text-xs sm:text-sm">Precio</th>
                        <th className="px-4 py-3 text-left font-semibold text-slate-600 dark:text-slate-300 text-xs sm:text-sm">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loading ? (
                        <tr>
                          <td colSpan={4} className="text-center py-12 text-slate-400">
                            Cargando...
                          </td>
                        </tr>
                      ) : productosFiltrados.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="text-center py-12 text-slate-400 dark:text-slate-500 text-sm">
                            No hay productos {search && `para "${search}"`}
                          </td>
                        </tr>
                      ) : (
                        productosFiltrados.map((p) => (
                          <tr
                            key={p.id}
                            className="border-t border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                          >
                            <td className="px-4 py-3 font-medium text-slate-800 dark:text-slate-100 max-w-[160px] truncate text-xs sm:text-sm">
                              {p.destacado && <span title="Destacado en la demo">⭐ </span>}
                              {p.nombre}
                            </td>
                            <td className="px-4 py-3">{badgeStock(Number(p.stock ?? 0))}</td>
                            <td className="px-4 py-3 text-slate-700 dark:text-slate-300 font-semibold text-xs sm:text-sm whitespace-nowrap">
                              ${Number(p.precio ?? 0).toFixed(2)}
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex gap-1.5 whitespace-nowrap">
                                <button
                                  className={`px-3 py-1 rounded-lg font-semibold text-xs transition border ${
                                    p.destacado
                                      ? "bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-700"
                                      : "bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-amber-50"
                                  }`}
                                  onClick={() => alternarDestacado(p)}
                                  title={p.destacado ? "Quitar de destacados" : "Marcar como destacado"}
                                >
                                  {p.destacado ? "★ Destacado" : "☆ Destacar"}
                                </button>
                                <button
                                  className="px-3 py-1 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-semibold text-xs hover:bg-blue-100 dark:hover:bg-blue-900/60 transition border border-blue-200 dark:border-blue-800"
                                  onClick={() => { setEditData(p); setShowForm(true); }}
                                >
                                  ✏️ Editar
                                </button>
                                <button
                                  className="px-3 py-1 rounded-lg bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 font-semibold text-xs hover:bg-red-100 dark:hover:bg-red-900/60 transition border border-red-200 dark:border-red-800"
                                  onClick={async () => {
                                    if (!window.confirm(`¿Eliminar "${p.nombre}"?`)) return;
                                    try {
                                      await eliminarProducto(p.id);
                                      setProductos((prev) => prev.filter((x) => x.id !== p.id));
                                    } catch (err) {
                                      console.error(err);
                                      alert("Error al eliminar");
                                    }
                                  }}
                                >
                                  🗑️ Eliminar
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {!loading && productosFiltrados.length > 0 && (
                <div className="px-4 py-2.5 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-400 dark:text-slate-500">
                  {productosFiltrados.length} de {productos.length} productos
                </div>
              )}
            </div>
            )}

            {/* Botón Hecho, siguiente paso */}
            <div className="mt-6">
              <button
                onClick={handleCompletarPaso}
                disabled={productos.length === 0}
                style={{
                  backgroundColor: productos.length > 0 ? currentColors?.buttonBg : '#9ca3af',
                  color: currentColors?.buttonText
                }}
                className="fixed left-4 right-4 bottom-20 z-40 py-4 rounded-xl font-bold hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed lg:static lg:w-full"
              >
                {productos.length === 0 ? "Crea al menos un producto para continuar" : "Hecho, siguiente paso →"}
              </button>
            </div>
          </>
        )}

        {vista === "marcas" && <MarcasAdminPanel usuarioId={usuario!.uid} />}
        {vista === "categorias" && (
          <CategoriasAdminPanel
            usuarioId={usuario!.uid}
            tiendaId={tiendaId}
            simple
            onCategoriasChange={(cats) => setNumCategorias(contarCategorias(cats || []))}
          />
        )}
      </div>
    </div>
  );
}
