"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  getDemoCart,
  setDemoCartCantidad,
  removeDemoCartItem,
  type DemoCartItem,
} from "@/lib/demo-cart";

const AUTO_CLOSE_MS = 6000;
const ANIM_MS = 300;
const SWIPE_CLOSE_PX = 90;
const ACCENT = "#3b82f6";

const CSS = `
.dc-panel{position:absolute;left:0;right:0;bottom:0;display:flex;flex-direction:column;max-height:85vh;max-height:85dvh;border-radius:24px 24px 0 0;outline:none;transform:translateY(100%);transition:transform ${ANIM_MS}ms ease-out}
.dc-panel.dc-open{transform:none}
@media (min-width:768px){.dc-panel{top:4rem;left:auto;width:340px;max-height:none;border-radius:0;transform:translateX(100%)}}
@media (prefers-reduced-motion:reduce){.dc-panel{transition:none}}
.dc-head{display:flex;align-items:center;justify-content:space-between;padding:10px 12px 10px 20px}
.dc-foot{flex-shrink:0;padding:16px 20px calc(12px + env(safe-area-inset-bottom,0px))}
.dc-cta{width:100%;height:56px;border:0;border-radius:16px;font-size:16px;font-weight:700;cursor:pointer}
`;

type DemoDiseno = {
  colorFondo?: string;
  colorTexto?: string;
  colorProductoCard?: string;
  colorHeaderFondo?: string;
  colorHeaderTexto?: string;
};

type DemoCartDrawerProps = {
  slug: string;
  diseno: DemoDiseno;
};

const moneyConSimbolo = (simbolo: string, n: number) => `${simbolo || "$"}${n.toFixed(2)}`;

const precios = (item: DemoCartItem) => {
  const precioFinal = Number(item.precio || 0);
  const porcentajeDescuento = Number(item.descuento || 0);
  const precioTachado =
    porcentajeDescuento > 0 && porcentajeDescuento < 100
      ? Math.round(precioFinal / (1 - porcentajeDescuento / 100))
      : precioFinal;

  return {
    precioConDescuento: precioFinal,
    precioTachado,
    ahorro: precioTachado - precioFinal,
    descuentoPorcentaje: porcentajeDescuento > 0 ? porcentajeDescuento : 0,
  };
};

export default function DemoCartDrawer({ slug, diseno }: DemoCartDrawerProps) {
  const router = useRouter();
  const [items, setItems] = useState<DemoCartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [addedProduct, setAddedProduct] = useState<Partial<DemoCartItem> | null>(null);
  const [montado, setMontado] = useState(false);
  const [visible, setVisible] = useState(false);
  const [autoCierre, setAutoCierre] = useState(false);
  const [porEliminar, setPorEliminar] = useState<string | null>(null);
  const [dragY, setDragY] = useState(0);

  const panelRef = useRef<HTMLDivElement>(null);
  const touchStart = useRef<number | null>(null);
  const onCloseRef = useRef<() => void>(() => {});

  const recargar = () => setItems(getDemoCart(slug));

  useEffect(() => {
    recargar();
    const onChange = () => recargar();
    const onAdded = (event: Event) => {
      const detail = (event as CustomEvent<Partial<DemoCartItem>>).detail;
      setAddedProduct(detail || null);
      setIsOpen(true);
    };

    window.addEventListener("demo-cart-change", onChange);
    window.addEventListener("storage", onChange);
    window.addEventListener("demo-cart-added", onAdded);
    return () => {
      window.removeEventListener("demo-cart-change", onChange);
      window.removeEventListener("storage", onChange);
      window.removeEventListener("demo-cart-added", onAdded);
    };
  }, [slug]);

  const onClose = () => setIsOpen(false);
  onCloseRef.current = onClose;

  const ordenados = addedProduct?.id
    ? [...items].sort((a, b) => Number(b.id === addedProduct.id) - Number(a.id === addedProduct.id))
    : items;

  const unidades = items.reduce((s, i) => s + (i.cantidad || 1), 0);
  const subtotal = items.reduce((s, i) => s + precios(i).precioConDescuento * (i.cantidad || 1), 0);
  const ahorro = items.reduce((s, i) => {
    const p = precios(i);
    return s + p.ahorro * (i.cantidad || 1);
  }, 0);
  const simboloCarrito = items[0]?.simbolo || "$";
  const money = (n: number) => moneyConSimbolo(simboloCarrito, n);
  const moneyItem = (item: DemoCartItem, n: number) => moneyConSimbolo(item.simbolo || simboloCarrito, n);

  useEffect(() => {
    if (isOpen) {
      setMontado(true);
      setPorEliminar(null);
      setDragY(0);
      return;
    }
    setVisible(false);
    const t = setTimeout(() => setMontado(false), ANIM_MS);
    return () => clearTimeout(t);
  }, [isOpen]);

  useEffect(() => {
    if (!montado || !isOpen) return;
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)));
    return () => cancelAnimationFrame(raf);
  }, [montado, isOpen]);

  useEffect(() => {
    setAutoCierre(isOpen && !!addedProduct);
  }, [isOpen, addedProduct?.id]);

  useEffect(() => {
    if (!autoCierre) return;
    const t = setTimeout(() => onCloseRef.current(), AUTO_CLOSE_MS);
    return () => clearTimeout(t);
  }, [autoCierre, addedProduct?.id]);

  useEffect(() => {
    if (!montado) return;
    const previo = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onCloseRef.current();
      if (e.key !== "Tab" || !panelRef.current) return;
      setAutoCierre(false);
      const focusables = panelRef.current.querySelectorAll<HTMLElement>("button:not(:disabled), a[href]");
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const activo = document.activeElement;
      if (e.shiftKey && (activo === first || activo === panelRef.current)) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && activo === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previo?.focus();
    };
  }, [montado]);

  const irAlCarrito = () => {
    onClose();
    router.push(`/demo/${slug}/carrito`);
  };

  const onTouchStart = (e: React.TouchEvent) => {
    if (window.innerWidth < 768) touchStart.current = e.touches[0].clientY;
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (touchStart.current !== null) setDragY(Math.max(0, e.touches[0].clientY - touchStart.current));
  };
  const onTouchEnd = () => {
    if (dragY > SWIPE_CLOSE_PX) onClose();
    touchStart.current = null;
    setDragY(0);
  };

  if (!montado) return null;

  const interactuar = () => setAutoCierre(false);

  const fondo = diseno.colorFondo || "#ffffff";
  const texto = diseno.colorTexto || "#1f2937";
  const tarjeta = diseno.colorProductoCard || fondo;
  const ctaBg = diseno.colorHeaderFondo || ACCENT;
  const ctaTexto = diseno.colorHeaderTexto || "#ffffff";
  const borde = `color-mix(in srgb, ${texto} 14%, transparent)`;
  const hoverBg = `color-mix(in srgb, ${texto} 8%, transparent)`;
  const nuevoBg = `color-mix(in srgb, ${ACCENT} 12%, transparent)`;

  return createPortal(
    <div className="fixed inset-0" style={{ zIndex: 100000 }}>
      <div
        className={`absolute inset-0 transition-opacity duration-300 ${visible ? "opacity-100" : "opacity-0"}`}
        style={{ backgroundColor: "rgba(0, 0, 0, 0.55)" }}
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="demo-cart-titulo"
        tabIndex={-1}
        onPointerDown={interactuar}
        onPointerMove={interactuar}
        onWheel={interactuar}
        className={`dc-panel shadow-2xl ${visible ? "dc-open" : ""}`}
        style={{
          backgroundColor: tarjeta,
          color: texto,
          ...(dragY ? { transform: `translateY(${dragY}px)`, transition: "none" } : {}),
        }}
      >
        <style>{CSS}</style>
        <style>{`.dc-list > li + li { border-top: 1px solid ${borde}; }`}</style>

        <div
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
          onTouchCancel={onTouchEnd}
          className="touch-none"
          style={{ borderBottom: `1px solid ${borde}` }}
        >
          <div className="mx-auto mt-2 h-1 w-10 rounded-full md:hidden" style={{ backgroundColor: borde }} />
          <div className="dc-head">
            <div aria-live="polite">
              <h2 id="demo-cart-titulo" className="flex items-center gap-2 text-lg font-bold">
                {addedProduct && (
                  <span aria-hidden="true" className="material-icons-round text-[22px]" style={{ color: ACCENT }}>
                    check_circle
                  </span>
                )}
                {addedProduct ? "Añadido a tu carrito" : "Tu carrito"}
              </h2>
              <p className="text-sm opacity-70">
                {unidades} {unidades === 1 ? "artículo" : "artículos"}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar carrito"
              className="flex h-11 w-11 items-center justify-center rounded-full transition-colors"
              style={{ color: texto }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = hoverBg)}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
            >
              <span aria-hidden="true" className="material-icons-round">close</span>
            </button>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-14 text-center">
            <span aria-hidden="true" className="material-icons-round text-5xl opacity-30">
              shopping_bag
            </span>
            <p className="opacity-75">Aún no has añadido productos.</p>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-6 py-3 font-semibold transition-opacity hover:opacity-90"
              style={{ backgroundColor: ctaBg, color: ctaTexto }}
            >
              Ver productos
            </button>
          </div>
        ) : (
          <>
            <ul className="dc-list min-h-0 flex-1 overflow-y-auto overscroll-contain">
              {ordenados.map((item) => {
                const { precioConDescuento, precioTachado, descuentoPorcentaje } = precios(item);
                const cantidad = item.cantidad || 1;
                const nuevo = item.id === addedProduct?.id;
                const sinMas = item.stock !== undefined && cantidad >= item.stock;

                return (
                  <li
                    key={item.id}
                    className="flex gap-4 px-5 py-4 md:gap-3 md:px-4"
                    style={nuevo ? { backgroundColor: nuevoBg } : undefined}
                  >
                    <div
                      className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl"
                      style={{ backgroundColor: fondo }}
                    >
                      <img
                        src={item.imagenes?.[0] || "/no-image.png"}
                        alt={item.nombre}
                        className="h-full w-full object-contain p-1.5"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3 md:flex-col md:gap-1">
                        <p className="line-clamp-2 text-sm font-medium">{item.nombre}</p>
                        <div className="text-right tabular-nums md:flex md:items-baseline md:gap-2 md:text-left">
                          <p className="text-sm font-bold">{moneyItem(item, precioConDescuento * cantidad)}</p>
                          {descuentoPorcentaje > 0 && (
                            <p className="text-xs line-through opacity-60">{moneyItem(item, precioTachado * cantidad)}</p>
                          )}
                        </div>
                      </div>

                      {descuentoPorcentaje > 0 && (
                        <p className="mt-0.5 text-xs font-semibold" style={{ color: ACCENT }}>
                          -{descuentoPorcentaje}% de descuento
                        </p>
                      )}

                      {porEliminar === item.id ? (
                        <div className="mt-2 flex items-center gap-2 text-sm">
                          <span className="opacity-75">¿Quitar?</span>
                          <button
                            type="button"
                            onClick={() => {
                              removeDemoCartItem(slug, item.id);
                              setPorEliminar(null);
                              panelRef.current?.focus();
                            }}
                            className="h-9 rounded-lg px-3 font-semibold text-white transition-opacity hover:opacity-90"
                            style={{ backgroundColor: "#dc2626" }}
                          >
                            Sí, quitar
                          </button>
                          <button
                            type="button"
                            onClick={() => setPorEliminar(null)}
                            className="h-9 rounded-lg px-3 font-semibold transition-colors"
                            style={{ color: texto, backgroundColor: hoverBg }}
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <div className="mt-2 flex items-center justify-between">
                          <div
                            className="flex items-center rounded-full"
                            style={{ border: `1px solid ${borde}` }}
                          >
                            <button
                              type="button"
                              onClick={() =>
                                cantidad === 1
                                  ? setPorEliminar(item.id)
                                  : setDemoCartCantidad(slug, item.id, cantidad - 1)
                              }
                              aria-label={cantidad === 1 ? `Quitar ${item.nombre}` : `Reducir cantidad de ${item.nombre}`}
                              className="flex h-9 w-9 items-center justify-center rounded-full transition-colors"
                              style={{ color: texto }}
                              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = hoverBg)}
                              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                            >
                              <span aria-hidden="true" className="material-icons-round text-[18px]">
                                {cantidad === 1 ? "delete_outline" : "remove"}
                              </span>
                            </button>
                            <span className="w-8 text-center text-sm font-semibold tabular-nums">{cantidad}</span>
                            <button
                              type="button"
                              onClick={() => setDemoCartCantidad(slug, item.id, cantidad + 1)}
                              disabled={sinMas}
                              aria-label={`Aumentar cantidad de ${item.nombre}`}
                              className="flex h-9 w-9 items-center justify-center rounded-full transition-colors disabled:opacity-30"
                              style={{ color: texto }}
                              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = hoverBg)}
                              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                            >
                              <span aria-hidden="true" className="material-icons-round text-[18px]">add</span>
                            </button>
                          </div>

                          {cantidad > 1 && (
                            <button
                              type="button"
                              onClick={() => setPorEliminar(item.id)}
                              className="h-9 px-2 text-xs underline underline-offset-2 opacity-70 transition-opacity hover:opacity-100"
                            >
                              Quitar
                            </button>
                          )}
                        </div>
                      )}

                      {sinMas && <p className="mt-1 text-xs" style={{ color: "#d97706" }}>No hay más unidades disponibles</p>}
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="dc-foot" style={{ borderTop: `1px solid ${borde}` }}>
              {ahorro > 0 && (
                <div className="mb-1 flex justify-between text-sm font-semibold" style={{ color: "#059669" }}>
                  <span>Estás ahorrando</span>
                  <span className="tabular-nums">{money(ahorro)}</span>
                </div>
              )}
              <div className="mb-3 flex items-baseline justify-between">
                <span className="font-semibold">Subtotal</span>
                <span className="text-2xl font-black tabular-nums">{money(subtotal)}</span>
              </div>
              <button type="button" onClick={irAlCarrito} className="dc-cta text-white transition-opacity hover:opacity-90" style={{ backgroundColor: ctaBg, color: ctaTexto }}>
                Ir a pagar
              </button>
              <button
                type="button"
                onClick={onClose}
                className="mt-1 h-11 w-full text-sm font-semibold opacity-75 transition-opacity hover:opacity-100"
              >
                Seguir comprando
              </button>
            </div>
          </>
        )}

        {autoCierre && (
          <div aria-hidden="true" className="absolute inset-x-6 top-0 h-0.5 overflow-hidden motion-reduce:hidden md:inset-x-0">
            <div
              key={addedProduct?.id}
              className="h-full origin-left"
              style={{ backgroundColor: ACCENT, animation: `demo-cart-tiempo ${AUTO_CLOSE_MS}ms linear forwards` }}
            />
            <style>{`@keyframes demo-cart-tiempo { to { transform: scaleX(0); } }`}</style>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
