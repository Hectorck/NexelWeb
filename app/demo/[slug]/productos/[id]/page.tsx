"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import DemoBottomBar from "../../DemoBottomBar";
import { addDemoCartItem, removeDemoCartItem, getDemoCart, calcularPrecio } from "@/lib/demo-cart";
import { obtenerMonedasActivas } from "@/lib/monedas-db";
import { obtenerSimboloMonedaSync } from "@/lib/moneda-utils";

export default function DemoProductoDetallePage({
  params,
}: {
  params: Promise<{ slug: string; id: string }>;
}) {
  const { slug, id } = use(params);

  const [tienda, setTienda] = useState<any>(null);
  const [producto, setProducto] = useState<any>(null);
  const [relacionados, setRelacionados] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [imgIdx, setImgIdx] = useState(0);
  const [cantidad, setCantidad] = useState(1);
  const [enCarrito, setEnCarrito] = useState(false);
  const [carritoCount, setCarritoCount] = useState(0);
  const [monedasCache, setMonedasCache] = useState<Map<string, any>>(new Map());

  const actualizarCarrito = () => {
    const items = getDemoCart(slug);
    setEnCarrito(items.some((p) => p.id === id));
    setCarritoCount(items.reduce((acc, p) => acc + p.cantidad, 0));
  };

  useEffect(() => {
    actualizarCarrito();
    window.addEventListener("demo-cart-change", actualizarCarrito);
    return () => window.removeEventListener("demo-cart-change", actualizarCarrito);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, id]);

  const disenoDefault = {
    colorFondo: "#ffffff",
    colorTexto: "#1f2937",
    colorProductoCard: "#ffffff",
    filtrosHabilitados: { busquedaNombre: true, filtroPrecio: true, filtroCategorias: true, filtroOrden: true },
  };
  const diseno = tienda?.diseño
    ? { ...disenoDefault, ...tienda.diseño, filtrosHabilitados: { ...disenoDefault.filtrosHabilitados, ...(tienda.diseño.filtrosHabilitados || {}) } }
    : disenoDefault;

  useEffect(() => {
    const cargar = async () => {
      setLoading(true);
      try {
        const tRes = await fetch(`/api/tiendas/slug/${slug}`);
        const tData = await tRes.json();
        if (!tRes.ok) { setTienda(null); return; }
        setTienda(tData.tienda);

        const pRes = await fetch(`/api/productos/usuario/${tData.tienda.ownerId}`);
        const pData = await pRes.json();
        const prods = pData.productos || [];
        const prod = prods.find((p: any) => p.id === id);
        setProducto(prod || null);

        // Relacionados: misma categoría, excluyendo el actual
        if (prod?.categoria) {
          setRelacionados(
            prods.filter((p: any) => p.id !== id && p.categoria === prod.categoria).slice(0, 4)
          );
        }
      } catch {
        setTienda(null);
      } finally {
        setLoading(false);
      }
    };
    cargar();
  }, [slug, id]);

  // Cargar monedas en cache
  useEffect(() => {
    obtenerMonedasActivas().then(monedas => {
      const cache = new Map<string, any>();
      monedas.forEach(m => cache.set(m.id, m));
      setMonedasCache(cache);
    }).catch(() => setMonedasCache(new Map()));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: diseno.colorFondo }}>
        <p style={{ color: diseno.colorTexto }}>Cargando...</p>
      </div>
    );
  }

  if (!tienda || !producto) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3" style={{ backgroundColor: diseno.colorFondo, color: diseno.colorTexto }}>
        <p className="text-xl font-bold">Producto no encontrado</p>
        <Link href={`/demo/${slug}`} className="text-blue-500 underline">← Volver a la tienda</Link>
      </div>
    );
  }

  const imagenes: string[] = producto.imagenes?.length ? producto.imagenes : producto.imagen ? [producto.imagen] : [];
  const imgActual = imagenes[imgIdx] || "/no-image.png";
  const { precioBase, precioFinal, tieneDescuento, descuento } = calcularPrecio(producto);
  const stock = Number(producto.stock ?? 0);
  const sinStock = stock === 0;
  const simboloMoneda = obtenerSimboloMonedaSync(producto, tienda, monedasCache);

  const handleAgregar = () => {
    if (enCarrito) {
      removeDemoCartItem(slug, producto.id);
    } else {
      addDemoCartItem(slug, {
        id: producto.id,
        nombre: producto.nombre,
        precio: precioFinal,
        stock,
        imagenes,
        descripcion: producto.descripcion,
      }, cantidad);
    }
  };

  const ordenBottomBar = tienda?.vistaPrevia?.movil?.ordenComponentes || ["inicio", "categorias", "busqueda", "cart"];

  return (
    <div style={{ backgroundColor: diseno.colorFondo, color: diseno.colorTexto }} className="min-h-screen pb-20 md:pb-0">
      {/* Navbar simple */}
      <nav className="px-4 py-4 border-b" style={{ borderColor: "rgba(0,0,0,0.1)" }}>
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link href={`/demo/${slug}`} className="font-bold text-lg hover:opacity-80">
            ← {tienda.logoTexto || tienda.nombre}
          </Link>
          <Link href={`/demo/${slug}/carrito`} className="relative text-2xl hover:opacity-80" aria-label="Carrito">
            🛒
            {carritoCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                {carritoCount > 99 ? "99+" : carritoCount}
              </span>
            )}
          </Link>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Galería */}
          <div className="w-full md:w-[45%]">
            <div
              className="relative aspect-square rounded-2xl overflow-hidden border"
              style={{ backgroundColor: diseno.colorProductoCard, borderColor: "rgba(0,0,0,0.1)" }}
            >
              {tieneDescuento && (
                <span className="absolute top-3 left-3 z-10 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                  -{descuento}%
                </span>
              )}
              {sinStock && (
                <div className="absolute inset-0 flex items-center justify-center z-10" style={{ backgroundColor: "rgba(0,0,0,0.45)" }}>
                  <span className="text-white font-bold px-3 py-1 rounded-full border border-white/40">Sin stock</span>
                </div>
              )}
              <img src={imgActual} alt={producto.nombre} className="w-full h-full object-contain p-6" />
              {imagenes.length > 1 && imgIdx > 0 && (
                <button onClick={() => setImgIdx(imgIdx - 1)} className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/80 shadow flex items-center justify-center text-lg">‹</button>
              )}
              {imagenes.length > 1 && imgIdx < imagenes.length - 1 && (
                <button onClick={() => setImgIdx(imgIdx + 1)} className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/80 shadow flex items-center justify-center text-lg">›</button>
              )}
            </div>
            {imagenes.length > 1 && (
              <div className="flex gap-2 mt-3 overflow-x-auto">
                {imagenes.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setImgIdx(i)}
                    className={`flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${imgIdx === i ? "border-blue-500 scale-105" : "border-transparent opacity-60"}`}
                    style={{ backgroundColor: diseno.colorProductoCard }}
                  >
                    <img src={img} alt="" className="w-full h-full object-contain p-1" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 flex flex-col gap-4 min-w-0">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold leading-tight">{producto.nombre}</h1>
              {producto.sku && <p className="text-xs opacity-60 mt-1">SKU: {producto.sku}</p>}
            </div>

            <div className="flex items-baseline gap-3 flex-wrap">
              {tieneDescuento && (
                <span className="text-sm line-through opacity-60">{simboloMoneda}{precioBase.toFixed(2)}</span>
              )}
              <span className="text-3xl font-extrabold" style={{ color: "#3b82f6" }}>
                {simboloMoneda}{precioFinal.toFixed(2)}
              </span>
              {tieneDescuento && (
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-red-100 text-red-600">
                  {descuento}% OFF
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-medium opacity-70">Disponibilidad:</span>
              <span
                className="text-xs font-semibold px-2.5 py-1 rounded-full"
                style={{
                  backgroundColor: stock > 0 ? "#f0fdf4" : "#fef2f2",
                  color: stock > 0 ? "#15803d" : "#dc2626",
                }}
              >
                {stock > 0 ? `${stock} en stock` : "Sin stock"}
              </span>
            </div>

            {stock > 0 && (
              <div className="flex items-center gap-3">
                <span className="text-xs font-medium opacity-70">Cantidad:</span>
                <div className="flex items-center rounded-xl p-1 gap-1" style={{ backgroundColor: "rgba(0,0,0,0.06)" }}>
                  <button onClick={() => setCantidad((v) => Math.max(1, v - 1))} className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-lg">−</button>
                  <span className="w-9 text-center text-sm font-semibold">{cantidad}</span>
                  <button onClick={() => setCantidad((v) => Math.min(stock, v + 1))} className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-lg">+</button>
                </div>
              </div>
            )}

            <button
              onClick={handleAgregar}
              disabled={sinStock}
              className="w-full py-3.5 rounded-xl font-bold text-white transition-all disabled:opacity-50 hover:opacity-90 flex items-center justify-center gap-2"
              style={{
                backgroundColor: sinStock ? "#9ca3af" : enCarrito ? "#3b82f6" : "#25D366",
              }}
            >
              <span className="text-lg">{enCarrito ? "✓" : "🛒"}</span>
              {sinStock ? "Sin stock" : enCarrito ? "En el carrito — tocar para quitar" : "Añadir al carrito"}
            </button>

            {producto.descripcion?.trim() && (
              <p className="opacity-80 text-sm leading-relaxed">{producto.descripcion}</p>
            )}

            {producto.caracteristicas?.length > 0 && (
              <div>
                <h3 className="font-semibold text-sm mb-2">Características</h3>
                <ul className="space-y-1.5">
                  {producto.caracteristicas.map((c: string, i: number) => (
                    <li key={i} className="flex items-start gap-2 text-sm opacity-80">
                      <span className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 bg-current" />
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Relacionados */}
        {relacionados.length > 0 && (
          <div className="mt-12">
            <h2 className="text-xl font-bold mb-4">Productos relacionados</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {relacionados.map((p: any) => (
                <Link
                  key={p.id}
                  href={`/demo/${slug}/productos/${p.id}`}
                  className="rounded-xl p-3 shadow-sm border hover:shadow-md transition"
                  style={{ backgroundColor: diseno.colorProductoCard, borderColor: "rgba(0,0,0,0.1)" }}
                >
                  <img src={p.imagenes?.[0] || "/no-image.png"} alt={p.nombre} className="w-full aspect-square object-contain rounded-lg" />
                  <p className="text-xs font-semibold mt-2 line-clamp-2">{p.nombre}</p>
                  <p className="text-sm font-extrabold mt-1" style={{ color: "#3b82f6" }}>{obtenerSimboloMonedaSync(p, tienda, monedasCache)}{calcularPrecio(p).precioFinal.toFixed(2)}</p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      <DemoBottomBar
        slug={slug}
        colorFondo={diseno.colorFondo}
        colorTexto={diseno.colorTexto}
        componentes={ordenBottomBar}
      />
    </div>
  );
}
