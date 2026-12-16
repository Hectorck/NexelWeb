"use client";

import React, { useEffect, useState } from "react";
import { use } from "react";
import Link from "next/link";
import DemoBottomBar from "../DemoBottomBar";
import { getDemoCart, setDemoCartCantidad, removeDemoCartItem, type DemoCartItem } from "@/lib/demo-cart";

export default function DemoCarritoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const [tienda, setTienda] = useState<any>(null);
  const [carrito, setCarrito] = useState<DemoCartItem[]>([]);
  const [error, setError] = useState("");

  const disenoDefault = {
    colorFondo: "#ffffff",
    colorTexto: "#1f2937",
    colorProductoCard: "#ffffff",
  };
  const diseno = tienda?.diseño
    ? { ...disenoDefault, ...tienda.diseño }
    : disenoDefault;

  const recargar = () => setCarrito(getDemoCart(slug));

  useEffect(() => {
    const cargar = async () => {
      try {
        const tRes = await fetch(`/api/tiendas/slug/${slug}`);
        const tData = await tRes.json();
        if (tRes.ok) setTienda(tData.tienda);
      } catch {}
      recargar();
    };
    cargar();
    window.addEventListener("demo-cart-change", recargar);
    window.addEventListener("storage", recargar);
    return () => {
      window.removeEventListener("demo-cart-change", recargar);
      window.removeEventListener("storage", recargar);
    };
  }, [slug]);

  const subtotal = carrito.reduce((acc, p) => acc + p.precio * p.cantidad, 0);
  const total = subtotal;

  const handleCantidad = (id: string, cantidad: number) => {
    const prod = carrito.find((p) => p.id === id);
    if (!prod) return;
    if (cantidad > prod.stock) {
      setError(`Solo hay ${prod.stock} unidades disponibles de "${prod.nombre}".`);
      return;
    }
    setError("");
    setDemoCartCantidad(slug, id, cantidad);
  };

  const handleComprarWhatsApp = () => {
    const telefono = tienda?.telefono || tienda?.redesSociales?.whatsapp;
    if (!telefono) {
      setError("Esta tienda no tiene WhatsApp configurado. Contacta al vendedor por otro medio.");
      return;
    }
    let mensaje = `Hola ${tienda?.nombre || ""}, me gustaría realizar una compra:\n\n`;
    carrito.forEach((p) => {
      mensaje += `${p.nombre.toUpperCase()} (Cantidad: ${p.cantidad})\n`;
    });
    mensaje += "━━━━━━━━━━━━━━━\n";
    mensaje += `TOTAL: $${total.toFixed(2)}\n`;
    mensaje += "━━━━━━━━━━━━━━━\n\nQuiero confirmar disponibilidad y conocer más detalles. ¡Gracias!";
    const numeroLimpio = String(telefono).replace(/\D/g, "");
    window.open(`https://wa.me/${numeroLimpio}?text=${encodeURIComponent(mensaje)}`, "_blank");
  };

  const ordenBottomBar = tienda?.vistaPrevia?.movil?.ordenComponentes || ["inicio", "categorias", "busqueda", "cart"];

  return (
    <div style={{ backgroundColor: diseno.colorFondo, color: diseno.colorTexto }} className="min-h-screen pb-20 md:pb-0">
      {/* Navbar simple */}
      <nav className="px-4 py-4 border-b" style={{ borderColor: "rgba(0,0,0,0.1)" }}>
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link href={`/demo/${slug}`} className="font-bold text-lg hover:opacity-80">
            ← {tienda?.logoTexto || tienda?.nombre || "Tienda"}
          </Link>
          <span className="text-xl" aria-label="Carrito">🛒</span>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">Carrito de compras</h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm mb-4">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Items */}
          <div className="lg:col-span-2">
            {carrito.length === 0 ? (
              <div className="text-center py-12">
                <span className="text-6xl opacity-30">🛍️</span>
                <h3 className="text-xl font-semibold mt-4">Carrito vacío</h3>
                <p className="text-sm opacity-70 mt-2">Agrega productos para comenzar tu compra</p>
                <Link
                  href={`/demo/${slug}`}
                  className="inline-block mt-4 px-6 py-2 rounded-lg font-semibold text-white"
                  style={{ backgroundColor: "#3b82f6" }}
                >
                  Continuar comprando
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {carrito.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center gap-4 rounded-xl shadow-sm border p-4"
                    style={{ backgroundColor: diseno.colorProductoCard, borderColor: "rgba(0,0,0,0.08)" }}
                  >
                    <Link href={`/demo/${slug}/productos/${p.id}`}>
                      <img
                        src={p.imagenes?.[0] || "/no-image.png"}
                        alt={p.nombre}
                        className="w-20 h-20 object-contain rounded-lg border"
                        style={{ borderColor: "rgba(0,0,0,0.1)" }}
                      />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link href={`/demo/${slug}/productos/${p.id}`} className="font-bold text-base hover:underline">
                        {p.nombre}
                      </Link>
                      <div className="opacity-60 text-sm">${p.precio.toFixed(2)}</div>
                      <div className="flex items-center gap-2 mt-2">
                        <label className="text-sm">Cantidad:</label>
                        <input
                          type="number"
                          min={1}
                          max={p.stock}
                          value={p.cantidad}
                          onChange={(e) => handleCantidad(p.id, Number(e.target.value))}
                          className="w-16 px-2 py-1 rounded border"
                          style={{ backgroundColor: diseno.colorFondo, borderColor: "rgba(0,0,0,0.15)", color: diseno.colorTexto }}
                        />
                        <button
                          className="ml-2 transition-colors"
                          style={{ color: "#ef4444" }}
                          onClick={() => removeDemoCartItem(slug, p.id)}
                          title="Eliminar"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                    <div className="font-bold text-lg">${(p.precio * p.cantidad).toFixed(2)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Resumen */}
          <div className="lg:col-span-1">
            <div
              className="rounded-xl p-6 sticky top-6 border"
              style={{ backgroundColor: diseno.colorProductoCard, borderColor: "rgba(0,0,0,0.08)", color: diseno.colorTexto }}
            >
              <h2 className="text-lg font-bold mb-4">Resumen</h2>
              <div className="space-y-3 border-b pb-4 mb-4" style={{ borderColor: "rgba(0,0,0,0.1)" }}>
                <div className="flex justify-between text-sm">
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Envío</span>
                  <span className="text-green-600">Gratis</span>
                </div>
              </div>
              <div className="flex justify-between text-lg font-bold mb-6">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>

              {carrito.length > 0 && (
                <div className="space-y-3">
                  <button
                    onClick={handleComprarWhatsApp}
                    className="w-full block text-center px-4 py-3 font-bold rounded-lg text-white transition-all hover:opacity-90"
                    style={{ backgroundColor: "#25D366" }}
                  >
                    🟢 Comprar por WhatsApp
                  </button>
                  <Link
                    href={`/demo/${slug}`}
                    className="w-full block text-center px-4 py-3 border rounded-lg transition-colors"
                    style={{ borderColor: "rgba(0,0,0,0.15)" }}
                  >
                    ← Seguir comprando
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <DemoBottomBar
        slug={slug}
        colorFondo={diseno.colorFondo}
        colorTexto={diseno.colorTexto}
        componentes={ordenBottomBar}
      />
    </div>
  );
}
