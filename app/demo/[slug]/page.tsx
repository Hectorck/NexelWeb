"use client";

import React, { useState, useEffect } from "react";
import { use } from "react";
import Link from "next/link";
import DemoProductoCard from "./DemoProductoCard";
import DemoBottomBar from "./DemoBottomBar";
import DemoCartDrawer from "./DemoCartDrawer";
import { getDemoCart, calcularPrecio } from "@/lib/demo-cart";
import { obtenerMonedasActivas } from "@/lib/monedas-db";

export default function DemoPublicaPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = use(params).slug;

  const [tienda, setTienda] = useState<any>(null);
  const [productos, setProductos] = useState<any[]>([]);
  const [categorias, setCategorias] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isMobile, setIsMobile] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState<string>("");
  const [ordenPrecio, setOrdenPrecio] = useState<"" | "asc" | "desc">("");
  const [ordenGeneral, setOrdenGeneral] = useState<"" | "recientes" | "nombre" | "destacados">("");
  const [carritoCount, setCarritoCount] = useState(0);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [busquedaExpandida, setBusquedaExpandida] = useState(false);
  const [monedasCache, setMonedasCache] = useState<Map<string, any>>(new Map());

  const actualizarCarrito = () => setCarritoCount(getDemoCart(slug).reduce((acc, p) => acc + p.cantidad, 0));

  useEffect(() => {
    actualizarCarrito();
    window.addEventListener("demo-cart-change", actualizarCarrito);
    window.addEventListener("storage", actualizarCarrito);
    return () => {
      window.removeEventListener("demo-cart-change", actualizarCarrito);
      window.removeEventListener("storage", actualizarCarrito);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  // Aplicar estilos del diseño (mezclando con valores por defecto
  // por si el diseño guardado está incompleto)
  const disenoDefault = {
    colorHeaderFondo: "#1f2937",
    colorHeaderTexto: "#ffffff",
    colorFondo: "#ffffff",
    colorTexto: "#1f2937",
    colorProductoCard: "#ffffff",
    colorFooterFondo: "#ffffff",
    colorFooterTexto: "#1f2937",
    filtrosHabilitados: {
      busquedaNombre: true,
      filtroPrecio: true,
      filtroCategorias: true,
      filtroOrden: true,
    },
  };
  const diseno = tienda?.diseño
    ? {
        ...disenoDefault,
        ...tienda.diseño,
        filtrosHabilitados: {
          ...disenoDefault.filtrosHabilitados,
          ...(tienda.diseño.filtrosHabilitados || {}),
        },
      }
    : disenoDefault;

  // Colores avanzados: si no están configurados, heredan de la paleta general
  const headerFondo = tienda?.diseño?.colorHeaderFondo || diseno.colorFondo;
  const headerTexto = tienda?.diseño?.colorHeaderTexto || diseno.colorTexto;
  const footerFondo = tienda?.diseño?.colorFooterFondo || diseno.colorFondo;
  const footerTexto = tienda?.diseño?.colorFooterTexto || diseno.colorTexto;

  // Vista previa por defecto (mezclando por si el guardado está incompleto)
  const vistaPreviaDefault = {
    dispositivo: "laptop" as const,
    movil: {
      ordenComponentes: ["inicio", "categorias", "busqueda", "cart"] as const,
    },
    laptop: {
      productosPorFila: 4,
      ordenNavbar: ["logo", "opciones", "busqueda-cart"] as const,
    },
  };
  const vistaPrevia = tienda?.vistaPrevia
    ? {
        ...vistaPreviaDefault,
        ...tienda.vistaPrevia,
        movil: { ...vistaPreviaDefault.movil, ...(tienda.vistaPrevia.movil || {}) },
        laptop: { ...vistaPreviaDefault.laptop, ...(tienda.vistaPrevia.laptop || {}) },
      }
    : vistaPreviaDefault;

  useEffect(() => {
    cargarDatos();
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, [slug]);

  // Cargar monedas en cache
  useEffect(() => {
    obtenerMonedasActivas().then(monedas => {
      const cache = new Map<string, any>();
      monedas.forEach(m => cache.set(m.id, m));
      setMonedasCache(cache);
    }).catch(() => setMonedasCache(new Map()));
  }, []);

  const cargarDatos = async () => {
    setLoading(true);
    try {
      // Cargar tienda por slug
      const tiendaResponse = await fetch(`/api/tiendas/slug/${slug}`);
      const tiendaData = await tiendaResponse.json();

      if (!tiendaResponse.ok) {
        setError(tiendaData.error || "Error al cargar la demo");
        return;
      }

      setTienda(tiendaData.tienda);

      // Cargar productos del dueño de la tienda
      const productosResponse = await fetch(`/api/productos/usuario/${tiendaData.tienda.ownerId}`);
      const productosData = await productosResponse.json();

      if (productosResponse.ok) {
        setProductos(productosData.productos || []);
      }

      // Cargar categorías del usuario/tienda
      const categoriasResponse = await fetch(`/api/categorias/usuario/${tiendaData.tienda.ownerId}?tiendaId=${tiendaData.tienda.id}`);
      const categoriasData = await categoriasResponse.json();

      if (categoriasResponse.ok) {
        setCategorias(categoriasData.categorias || []);
      }
    } catch (err) {
      console.error("Error cargando datos:", err);
      setError("Error al cargar la demo");
    } finally {
      setLoading(false);
    }
  };

  // Registrar visita una sola vez por sesión de navegador
  useEffect(() => {
    if (!tienda?.id) return;
    const key = `demo-visita-${slug}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {}
    fetch("/api/demo/visita", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug }),
    }).catch(() => {});
  }, [tienda?.id, slug]);

  // Orden de productos: destacados primero, luego el orden manual
  // guardado en la tienda (si existe), el resto al final
  const ordenProductos = tienda?.ordenProductos || [];
  const productosOrdenados = [...productos].sort((a: any, b: any) => {
    const da = a.destacado ? 0 : 1;
    const db = b.destacado ? 0 : 1;
    if (da !== db) return da - db;
    const ia = ordenProductos.indexOf(a.id);
    const ib = ordenProductos.indexOf(b.id);
    if (ia !== -1 || ib !== -1) {
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    }
    return 0;
  });

  const productosFiltrados = productosOrdenados.filter((p) => {
    // Filtro por búsqueda
    if (busqueda) {
      const texto = busqueda.toLowerCase();
      const matchBusqueda = 
        p.nombre?.toLowerCase().includes(texto) ||
        p.descripcion?.toLowerCase().includes(texto);
      if (!matchBusqueda) return false;
    }

    // Filtro por categoría
    if (categoriaSeleccionada) {
      const cat = categorias.find((c: any) => c.id === categoriaSeleccionada);
      if (cat) {
        const matchCategoria = 
          p.categoria === categoriaSeleccionada ||
          p.subcategoria === categoriaSeleccionada ||
          p.subsubcategoria === categoriaSeleccionada ||
          // También verificar si la categoría es subcategoría de alguna principal
          categorias.some((c: any) => 
            c.id === categoriaSeleccionada && 
            (p.categoria === c.id || 
             c.subcategorias?.some((sub: any) => p.subcategoria === sub.id || 
             sub.subcategorias?.some((subsub: any) => p.subsubcategoria === subsub.id)))
          );
        if (!matchCategoria) return false;
      }
    }

    return true;
  });

  // Ordenamiento: precio tiene prioridad sobre el orden general
  const productosMostrados = [...productosFiltrados].sort((a: any, b: any) => {
    if (ordenPrecio === "asc") {
      return calcularPrecio(a).precioFinal - calcularPrecio(b).precioFinal;
    }
    if (ordenPrecio === "desc") {
      return calcularPrecio(b).precioFinal - calcularPrecio(a).precioFinal;
    }
    if (ordenGeneral === "recientes") {
      return (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0);
    }
    if (ordenGeneral === "nombre") {
      return (a.nombre || "").localeCompare(b.nombre || "", "es");
    }
    if (ordenGeneral === "destacados") {
      return (b.destacado ? 1 : 0) - (a.destacado ? 1 : 0);
    }
    return 0;
  });

  const renderComponente = (item: string) => {
    switch (item) {
      case "logo":
        return (
          <div className="flex items-center gap-2">
            {tienda.logo ? (
              <img src={tienda.logo} alt={tienda.nombre} className="h-7 w-auto object-contain" style={{ maxWidth: '100px' }} />
            ) : (
              <div className="text-base font-bold">{tienda.logoTexto || tienda.nombre}</div>
            )}
          </div>
        );
      case "opciones":
        return (
          <div className="flex items-center gap-4 flex-wrap">
            <button
              className="font-semibold hover:opacity-80 transition"
              onClick={() => {
                setCategoriaSeleccionada("");
                setBusqueda("");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            >
              Inicio
            </button>
            {categorias.map((cat: any) => (
              <button
                key={cat.id}
                className="font-semibold hover:opacity-80 transition"
                style={categoriaSeleccionada === cat.id ? { textDecoration: "underline" } : undefined}
                onClick={() => {
                  setCategoriaSeleccionada(cat.id);
                  document.getElementById("productos")?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                {cat.nombre}
              </button>
            ))}
          </div>
        );
      case "busqueda-cart":
        return (
          <div className="flex items-center gap-3">
            <div className="relative">
              <input
                type="text"
                placeholder="Buscar..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="pl-8 pr-3 py-2 rounded-lg border text-sm"
                style={{
                  backgroundColor: diseno.colorFondo,
                  borderColor: "rgba(0,0,0,0.2)",
                  color: diseno.colorTexto
                }}
              />
              <span className="absolute left-2 top-1/2 -translate-y-1/2">🔍</span>
            </div>
            <Link href={`/demo/${slug}/carrito`} className="relative p-2 rounded-lg hover:bg-black/5 transition" aria-label="Carrito">
              🛒
              {carritoCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {carritoCount > 99 ? "99+" : carritoCount}
                </span>
              )}
            </Link>
          </div>
        );
      case "inicio":
        return <span className="font-semibold">🏠 Inicio</span>;
      case "categorias":
        if (categorias.length === 0) {
          return <span className="font-semibold">📂 Categorías</span>;
        }
        return (
          <div className="flex items-center gap-3 overflow-x-auto whitespace-nowrap max-w-[60vw]">
            {categorias.map((cat: any) => (
              <button
                key={cat.id}
                className="font-semibold hover:opacity-80 transition text-sm whitespace-nowrap"
                style={categoriaSeleccionada === cat.id ? { textDecoration: "underline" } : undefined}
                onClick={() => {
                  setCategoriaSeleccionada(cat.id);
                  document.getElementById("productos")?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                {cat.nombre}
              </button>
            ))}
          </div>
        );
      case "busqueda":
        return (
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Buscar..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full pl-8 pr-3 py-2 rounded-lg border text-sm"
              style={{
                backgroundColor: diseno.colorFondo,
                borderColor: "rgba(0,0,0,0.2)",
                color: diseno.colorTexto
              }}
            />
            <span className="absolute left-2 top-1/2 -translate-y-1/2">🔍</span>
          </div>
        );
      case "cart":
        return (
          <Link href={`/demo/${slug}/carrito`} className="relative p-2 rounded-lg hover:bg-black/5 transition" aria-label="Carrito">
            🛒
            {carritoCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                {carritoCount > 99 ? "99+" : carritoCount}
              </span>
            )}
          </Link>
        );
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: diseno.colorFondo }}>
        <p style={{ color: diseno.colorTexto }}>Cargando...</p>
      </div>
    );
  }

  if (error || !tienda) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: diseno.colorFondo }}>
        <div className="text-center p-8">
          <h1 className="text-2xl font-bold mb-4" style={{ color: diseno.colorTexto }}>
            Demo no encontrada
          </h1>
          <p style={{ color: diseno.colorTexto }}>{error || "Esta demo no existe o no ha sido publicada"}</p>
        </div>
      </div>
    );
  }

  // Orden de la barra inferior móvil y del navbar de laptop (vista previa)
  const componentesOrdenados = isMobile
    ? vistaPrevia.movil.ordenComponentes
    : vistaPrevia.laptop.ordenNavbar;
  const navbarOrden = vistaPrevia.laptop.ordenNavbar as string[];

  return (
    <div
      style={{ backgroundColor: diseno.colorFondo, color: diseno.colorTexto, paddingBottom: isMobile ? "5.5rem" : 0, paddingTop: "28px" }}
      className="min-h-screen"
    >
      {/* Banner de expectativa - marquee arriba del navbar */}
      <div className="fixed top-0 inset-x-0 z-50 overflow-hidden bg-amber-50 dark:bg-amber-900/90 border-b border-amber-200 dark:border-amber-800">
        <div className={`flex whitespace-nowrap py-1.5 ${isMobile ? 'animate-marquee-mobile' : 'animate-marquee'}`}>
          {/* Primera mitad */}
          {isMobile ? (
            <>
              <span className="text-xs font-medium text-amber-800 dark:text-amber-200 px-4 inline-block">
                👀 Demo: Vista previa — Contacta a Nexel para tu tienda virtual
              </span>
              <span className="text-xs font-medium text-amber-800 dark:text-amber-200 px-4 inline-block">
                👀 Demo: Vista previa — Contacta a Nexel para tu tienda virtual
              </span>
              <span className="text-xs font-medium text-amber-800 dark:text-amber-200 px-4 inline-block">
                👀 Demo: Vista previa — Contacta a Nexel para tu tienda virtual
              </span>
              <span className="text-xs font-medium text-amber-800 dark:text-amber-200 px-4 inline-block">
                👀 Demo: Vista previa — Contacta a Nexel para tu tienda virtual
              </span>
              {/* Segunda mitad - duplicada para loop perfecto */}
              <span className="text-xs font-medium text-amber-800 dark:text-amber-200 px-4 inline-block">
                👀 Demo: Vista previa — Contacta a Nexel para tu tienda virtual
              </span>
              <span className="text-xs font-medium text-amber-800 dark:text-amber-200 px-4 inline-block">
                👀 Demo: Vista previa — Contacta a Nexel para tu tienda virtual
              </span>
              <span className="text-xs font-medium text-amber-800 dark:text-amber-200 px-4 inline-block">
                👀 Demo: Vista previa — Contacta a Nexel para tu tienda virtual
              </span>
              <span className="text-xs font-medium text-amber-800 dark:text-amber-200 px-4 inline-block">
                👀 Demo: Vista previa — Contacta a Nexel para tu tienda virtual
              </span>
            </>
          ) : (
            <>
              <span className="text-xs font-medium text-amber-800 dark:text-amber-200 px-4 inline-block">
                👀 Vista previa — No es la tienda final • Esta demo muestra cómo podría verse tu tienda • Para pagos, pedidos y más funcionalidades, contacta a Nexel
              </span>
              <span className="text-xs font-medium text-amber-800 dark:text-amber-200 px-4 inline-block">
                👀 Vista previa — No es la tienda final • Esta demo muestra cómo podría verse tu tienda • Para pagos, pedidos y más funcionalidades, contacta a Nexel
              </span>
              <span className="text-xs font-medium text-amber-800 dark:text-amber-200 px-4 inline-block">
                👀 Vista previa — No es la tienda final • Esta demo muestra cómo podría verse tu tienda • Para pagos, pedidos y más funcionalidades, contacta a Nexel
              </span>
              <span className="text-xs font-medium text-amber-800 dark:text-amber-200 px-4 inline-block">
                👀 Vista previa — No es la tienda final • Esta demo muestra cómo podría verse tu tienda • Para pagos, pedidos y más funcionalidades, contacta a Nexel
              </span>
              <span className="text-xs font-medium text-amber-800 dark:text-amber-200 px-4 inline-block">
                👀 Vista previa — No es la tienda final • Esta demo muestra cómo podría verse tu tienda • Para pagos, pedidos y más funcionalidades, contacta a Nexel
              </span>
              {/* Segunda mitad - duplicada para loop perfecto */}
              <span className="text-xs font-medium text-amber-800 dark:text-amber-200 px-4 inline-block">
                👀 Vista previa — No es la tienda final • Esta demo muestra cómo podría verse tu tienda • Para pagos, pedidos y más funcionalidades, contacta a Nexel
              </span>
              <span className="text-xs font-medium text-amber-800 dark:text-amber-200 px-4 inline-block">
                👀 Vista previa — No es la tienda final • Esta demo muestra cómo podría verse tu tienda • Para pagos, pedidos y más funcionalidades, contacta a Nexel
              </span>
              <span className="text-xs font-medium text-amber-800 dark:text-amber-200 px-4 inline-block">
                👀 Vista previa — No es la tienda final • Esta demo muestra cómo podría verse tu tienda • Para pagos, pedidos y más funcionalidades, contacta a Nexel
              </span>
              <span className="text-xs font-medium text-amber-800 dark:text-amber-200 px-4 inline-block">
                👀 Vista previa — No es la tienda final • Esta demo muestra cómo podría verse tu tienda • Para pagos, pedidos y más funcionalidades, contacta a Nexel
              </span>
              <span className="text-xs font-medium text-amber-800 dark:text-amber-200 px-4 inline-block">
                👀 Vista previa — No es la tienda final • Esta demo muestra cómo podría verse tu tienda • Para pagos, pedidos y más funcionalidades, contacta a Nexel
              </span>
            </>
          )}
        </div>
      </div>

      {/* Navbar/Header */}
      <nav
        className="px-4 py-4 border-b"
        style={{
          backgroundColor: headerFondo,
          color: headerTexto,
          borderColor: "rgba(0,0,0,0.1)"
        }}
      >
        <div className="max-w-7xl mx-auto">
          {isMobile ? (
            /* ── Navbar móvil: ☰ izquierda + logo centro + búsqueda/carrito derecha ── */
            <div className="flex items-center gap-2">
              {/* Menú: solo icono, a la izquierda */}
              <div className="relative flex-shrink-0">
                <button
                  onClick={() => setMenuAbierto((v) => !v)}
                  className="p-2 rounded-lg hover:bg-black/5 transition text-xl leading-none"
                  style={{ color: headerTexto }}
                  aria-label="Menú"
                >
                  ☰
                </button>
                {menuAbierto && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setMenuAbierto(false)} />
                    <div
                      className="absolute left-0 top-full mt-1 z-40 rounded-xl border shadow-lg py-2 min-w-[190px] max-h-[70vh] overflow-y-auto"
                      style={{ backgroundColor: diseno.colorFondo, borderColor: "rgba(0,0,0,0.15)", color: diseno.colorTexto }}
                    >
                      <button
                        className="w-full text-left px-4 py-2.5 text-sm font-semibold hover:bg-black/5"
                        onClick={() => {
                          setCategoriaSeleccionada("");
                          setBusqueda("");
                          setMenuAbierto(false);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                      >
                        Inicio
                      </button>
                      {categorias.length > 0 && (
                        <div className="my-1 border-t" style={{ borderColor: "rgba(0,0,0,0.1)" }} />
                      )}
                      {categorias.map((cat: any) => (
                        <button
                          key={cat.id}
                          className="w-full text-left px-4 py-2.5 text-sm hover:bg-black/5"
                          onClick={() => {
                            setCategoriaSeleccionada(cat.id);
                            setMenuAbierto(false);
                            document.getElementById("productos")?.scrollIntoView({ behavior: "smooth" });
                          }}
                        >
                          {cat.nombre}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Logo centrado */}
              <div className="flex-1 flex justify-center min-w-0 px-1">
                {tienda.logo ? (
                  <img src={tienda.logo} alt={tienda.nombre} className="h-6 w-auto object-contain" style={{ maxWidth: '80px' }} />
                ) : (
                  <div className="text-base font-bold truncate max-w-full">{tienda.logoTexto || tienda.nombre}</div>
                )}
              </div>

              {/* Búsqueda (lupa que se expande) + carrito */}
              <div className={`flex items-center gap-1 ${busquedaExpandida ? "flex-1 min-w-0" : "flex-shrink-0"}`}>
                {busquedaExpandida ? (
                  <div className="relative flex-1 min-w-[130px]">
                    <input
                      id="busqueda-input"
                      autoFocus
                      type="text"
                      placeholder="Buscar..."
                      value={busqueda}
                      onChange={(e) => setBusqueda(e.target.value)}
                      className="w-full pl-8 pr-8 py-2 rounded-lg border text-sm"
                      style={{
                        backgroundColor: diseno.colorFondo,
                        borderColor: "rgba(0,0,0,0.2)",
                        color: diseno.colorTexto
                      }}
                    />
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2">🔍</span>
                    <button
                      onClick={() => setBusquedaExpandida(false)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100"
                      aria-label="Cerrar búsqueda"
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <button
                    id="busqueda-toggle"
                    onClick={() => setBusquedaExpandida(true)}
                    className="p-2 rounded-lg hover:bg-black/5 transition"
                    style={{ color: headerTexto }}
                    aria-label="Buscar"
                  >
                    🔍
                  </button>
                )}
                <Link
                  href={`/demo/${slug}/carrito`}
                  className="relative p-2 rounded-lg hover:bg-black/5 transition"
                  style={{ color: headerTexto }}
                  aria-label="Carrito"
                >
                  🛒
                  {carritoCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                      {carritoCount > 99 ? "99+" : carritoCount}
                    </span>
                  )}
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-4 flex-wrap">
              {navbarOrden.map((item) => (
                <React.Fragment key={item}>
                  {renderComponente(item)}
                </React.Fragment>
              ))}
            </div>
          )}
        </div>
      </nav>

      {/* Header */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-2">{tienda.nombre}</h1>
        <p className="opacity-75">{tienda.descripcion || ""}</p>
      </div>

      {/* Filtros adicionales — solo los habilitados en el paso de diseño */}
      {diseno.filtrosHabilitados && (
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex gap-3 flex-wrap">
            {diseno.filtrosHabilitados.busquedaNombre && (
              <div className="relative flex-1 min-w-[180px]">
                <input
                  type="text"
                  placeholder="Buscar productos..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-lg border text-sm"
                  style={{
                    backgroundColor: diseno.colorFondo,
                    borderColor: "rgba(0,0,0,0.2)",
                    color: diseno.colorTexto
                  }}
                />
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm">🔍</span>
              </div>
            )}
            {diseno.filtrosHabilitados.filtroCategorias && (
              <select
                className="px-4 py-2 rounded-lg border flex-1 min-w-[140px] sm:flex-none"
                value={categoriaSeleccionada}
                onChange={(e) => setCategoriaSeleccionada(e.target.value)}
                style={{
                  backgroundColor: diseno.colorFondo,
                  borderColor: "rgba(0,0,0,0.2)",
                  color: diseno.colorTexto
                }}
              >
                <option value="">Todas las categorías</option>
                {categorias.map((cat: any) => (
                  <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                ))}
              </select>
            )}
            {diseno.filtrosHabilitados.filtroPrecio && (
              <select
                className="px-4 py-2 rounded-lg border flex-1 min-w-[140px] sm:flex-none"
                value={ordenPrecio}
                onChange={(e) => setOrdenPrecio(e.target.value as "" | "asc" | "desc")}
                style={{
                  backgroundColor: diseno.colorFondo,
                  borderColor: "rgba(0,0,0,0.2)",
                  color: diseno.colorTexto
                }}
              >
                <option value="">Precio</option>
                <option value="asc">Precio: menor a mayor</option>
                <option value="desc">Precio: mayor a menor</option>
              </select>
            )}
            {diseno.filtrosHabilitados.filtroOrden && (
              <select
                className="px-4 py-2 rounded-lg border flex-1 min-w-[140px] sm:flex-none"
                value={ordenGeneral}
                onChange={(e) => setOrdenGeneral(e.target.value as "" | "recientes" | "nombre" | "destacados")}
                style={{
                  backgroundColor: diseno.colorFondo,
                  borderColor: "rgba(0,0,0,0.2)",
                  color: diseno.colorTexto
                }}
              >
                <option value="">Ordenar por</option>
                <option value="recientes">Más recientes</option>
                <option value="nombre">Nombre A-Z</option>
                <option value="destacados">Destacados primero</option>
              </select>
            )}
          </div>
        </div>
      )}

      {/* Productos */}
      <div id="productos" className="max-w-7xl mx-auto px-4 py-8 scroll-mt-4">
        {productosMostrados.length === 0 ? (
          <div className="text-center py-12">
            <p style={{ opacity: 0.75 }}>No hay productos disponibles</p>
          </div>
        ) : (
          <div
            className="grid gap-4"
            style={{
              gridTemplateColumns: `repeat(${isMobile ? 2 : vistaPrevia.laptop.productosPorFila}, 1fr)`
            }}
          >
            {productosMostrados.map((producto) => (
              <Link key={producto.id} href={`/demo/${slug}/productos/${producto.id}`} className="block">
                <DemoProductoCard
                  producto={producto}
                  slug={slug}
                  diseno={diseno}
                  tienda={tienda}
                  monedasCache={monedasCache}
                />
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <footer
        className="px-4 sm:px-8 pt-12 pb-10 border-t mt-10"
        style={{
          borderColor: `color-mix(in srgb, ${footerTexto} 15%, transparent)`,
          backgroundColor: footerFondo,
          color: footerTexto,
        }}
      >
        <div className="max-w-7xl mx-auto">
          {/* Marca */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-2 mb-2">
              {tienda.logo ? (
                <img src={tienda.logo} alt={tienda.nombre} className="h-7 w-auto object-contain" style={{ maxWidth: '90px' }} />
              ) : (
                <span className="text-2xl">🏪</span>
              )}
              <p className="font-extrabold text-xl">{tienda.nombre}</p>
            </div>
            {tienda.descripcion && (
              <p className="opacity-70 text-sm max-w-md mx-auto">{tienda.descripcion}</p>
            )}
          </div>

          {/* Info de contacto — chips con iconos */}
          <div className="flex flex-wrap justify-center gap-2.5 text-sm">
            {tienda.horario && (
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full border" style={{ borderColor: `color-mix(in srgb, ${footerTexto} 22%, transparent)` }}>
                <svg className="w-4 h-4 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
                {tienda.horario}
              </span>
            )}
            {tienda.ubicacion?.direccion && (
              <a
                href={tienda.ubicacion.lat && tienda.ubicacion.lng
                  ? `https://www.openstreetmap.org/?mlat=${tienda.ubicacion.lat}&mlon=${tienda.ubicacion.lng}#map=17/${tienda.ubicacion.lat}/${tienda.ubicacion.lng}`
                  : "#"}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border hover:opacity-80 transition"
                style={{ borderColor: `color-mix(in srgb, ${footerTexto} 22%, transparent)` }}
              >
                <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
                {tienda.ubicacion.direccion}
              </a>
            )}
            {tienda.telefono && (
              <a
                href={`tel:${tienda.telefono}`}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border hover:opacity-80 transition"
                style={{ borderColor: `color-mix(in srgb, ${footerTexto} 22%, transparent)` }}
              >
                <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>
                {tienda.telefono}
              </a>
            )}
          </div>

          {/* Redes sociales — iconos de marca */}
          {tienda.redesSociales && Object.values(tienda.redesSociales).some(Boolean) && (
            <div className="flex justify-center items-center gap-3 mt-6">
              {tienda.redesSociales.instagram && (
                <a
                  href={tienda.redesSociales.instagram.startsWith("http") ? tienda.redesSociales.instagram : `https://instagram.com/${tienda.redesSociales.instagram.replace("@", "")}`}
                  target="_blank" rel="noopener noreferrer" aria-label="Instagram"
                  className="w-11 h-11 rounded-full flex items-center justify-center text-white shadow-md hover:scale-110 transition-transform"
                  style={{ background: "linear-gradient(45deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888)" }}
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
                </a>
              )}
              {tienda.redesSociales.facebook && (
                <a
                  href={tienda.redesSociales.facebook.startsWith("http") ? tienda.redesSociales.facebook : `https://facebook.com/${tienda.redesSociales.facebook}`}
                  target="_blank" rel="noopener noreferrer" aria-label="Facebook"
                  className="w-11 h-11 rounded-full flex items-center justify-center text-white shadow-md hover:scale-110 transition-transform"
                  style={{ backgroundColor: "#1877F2" }}
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                </a>
              )}
              {tienda.redesSociales.tiktok && (
                <a
                  href={tienda.redesSociales.tiktok.startsWith("http") ? tienda.redesSociales.tiktok : `https://tiktok.com/@${tienda.redesSociales.tiktok.replace("@", "")}`}
                  target="_blank" rel="noopener noreferrer" aria-label="TikTok"
                  className="w-11 h-11 rounded-full flex items-center justify-center text-white shadow-md hover:scale-110 transition-transform"
                  style={{ backgroundColor: "#010101" }}
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg>
                </a>
              )}
              {(tienda.redesSociales.whatsapp || tienda.telefono) && (
                <a
                  href={`https://wa.me/${String(tienda.redesSociales.whatsapp || tienda.telefono).replace(/\D/g, "")}`}
                  target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"
                  className="w-11 h-11 rounded-full flex items-center justify-center text-white shadow-md hover:scale-110 transition-transform"
                  style={{ backgroundColor: "#25D366" }}
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                </a>
              )}
            </div>
          )}

        </div>
      </footer>

      {/* CTA — branding de Nexel (no colores de la demo) */}
      <div className="mt-14 pt-10 text-center" style={{ backgroundColor: "#000000" }}>
        <div className="max-w-2xl mx-auto">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4" style={{ backgroundColor: "#00bfff" }}>
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h3 className="text-2xl font-bold mb-3 text-white">¿Te gustó esta demo?</h3>
          <p className="text-sm opacity-70 mb-6 max-w-md mx-auto text-gray-300">
            Podemos crear la versión final de tu tienda con todas las funcionalidades: pagos, gestión de pedidos, envíos y más.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
            <a
              href={`https://wa.me/593963328168?text=${encodeURIComponent(`Hola, vi la demo de "${tienda.nombre}" y me interesa tener una tienda virtual profesional`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full font-bold text-white text-base shadow-xl hover:scale-105 transition-transform"
              style={{ backgroundColor: "#00bfff" }}
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              Quiero una tienda virtual
            </a>
            <a
              href="/pages/crear-demos"
              className="inline-flex items-center gap-2 px-6 py-4 rounded-full font-semibold text-sm border-2 hover:bg-opacity-10 transition"
              style={{ 
                borderColor: "#00bfff",
                color: "#00bfff"
              }}
            >
              Crear mi propia demo
            </a>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-4 text-xs opacity-60" style={{ color: "white" }}>
            <span className="flex items-center gap-1">
              <svg className="w-3.5 h-3.5" fill="white" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
              Pagos integrados
            </span>
            <span className="flex items-center gap-1">
              <svg className="w-3.5 h-3.5" fill="white" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
              Gestión de pedidos
            </span>
            <span className="flex items-center gap-1">
              <svg className="w-3.5 h-3.5" fill="white" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
              Diseño personalizado
            </span>
            <span className="flex items-center gap-1">
              <svg className="w-3.5 h-3.5" fill="white" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
              SEO optimizado
            </span>
          </div>
          <p className="text-[11px] opacity-40 mt-6 text-gray-400">
            {tienda.nombre} — Creado con Nexel
          </p>
        </div>
      </div>

      <DemoCartDrawer slug={slug} diseno={diseno} />

      {/* Barra inferior móvil — iconos bonitos con el color del diseño */}
      <DemoBottomBar
        slug={slug}
        colorFondo={diseno.colorFondo}
        colorTexto={diseno.colorTexto}
        componentes={[...componentesOrdenados]}
      />

    </div>
  );
}
