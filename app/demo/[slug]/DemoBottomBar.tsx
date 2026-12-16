"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { getDemoCart } from "@/lib/demo-cart";

/* Iconos SVG para la barra inferior móvil (heredan currentColor) */
const svgProps = {
  xmlns: "http://www.w3.org/2000/svg",
  fill: "none",
  viewBox: "0 0 24 24",
  strokeWidth: 1.8,
  stroke: "currentColor",
  className: "w-6 h-6",
} as const;

const ICONO_SVG: Record<string, React.ReactNode> = {
  inicio: (
    <svg {...svgProps}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h7.5" />
    </svg>
  ),
  categorias: (
    <svg {...svgProps}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
    </svg>
  ),
  busqueda: (
    <svg {...svgProps}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
    </svg>
  ),
  cart: (
    <svg {...svgProps}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.637 1.243-1.383 1.243H6.34c-.746 0-1.453-.578-1.383-1.243l1.263-12c.07-.665.75-1.157 1.383-1.157h12.394c.633 0 1.313.492 1.383 1.157zM9.75 10.5a.75.75 0 01.75-.75h3a.75.75 0 01.75.75v1.5a.75.75 0 01-.75.75h-3a.75.75 0 01-.75-.75v-1.5z" />
    </svg>
  ),
};

const NOMBRES_ICONO: Record<string, string> = {
  inicio: "Inicio",
  categorias: "Categorías",
  busqueda: "Buscar",
  cart: "Carrito",
};

const ORDEN_DEFAULT = ["inicio", "categorias", "busqueda", "cart"];

interface DemoBottomBarProps {
  slug: string;
  colorFondo: string;
  colorTexto: string;
  /** Orden de componentes configurado en vista previa (móvil). */
  componentes?: string[];
}

export default function DemoBottomBar({ slug, colorFondo, colorTexto, componentes }: DemoBottomBarProps) {
  const [isMobile, setIsMobile] = useState(false);
  const [carritoCount, setCarritoCount] = useState(0);
  const pathname = usePathname();
  const router = useRouter();
  const enHome = pathname === `/demo/${slug}`;
  const orden = componentes && componentes.length > 0 ? componentes : ORDEN_DEFAULT;

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    const actualizar = () =>
      setCarritoCount(getDemoCart(slug).reduce((acc, p) => acc + p.cantidad, 0));
    actualizar();
    window.addEventListener("demo-cart-change", actualizar);
    window.addEventListener("storage", actualizar);
    return () => {
      window.removeEventListener("demo-cart-change", actualizar);
      window.removeEventListener("storage", actualizar);
    };
  }, [slug]);

  if (!isMobile) return null;

  // En subpáginas no existe #productos ni #busqueda-input:
  // esas acciones navegan de vuelta a la home de la demo.
  const accion = (item: string) => {
    if (item === "inicio") {
      if (enHome) window.scrollTo({ top: 0, behavior: "smooth" });
      else router.push(`/demo/${slug}`);
    } else if (item === "categorias") {
      const el = document.getElementById("productos");
      if (el) el.scrollIntoView({ behavior: "smooth" });
      else router.push(`/demo/${slug}`);
    } else if (item === "busqueda") {
      const input = document.getElementById("busqueda-input");
      if (input) input.focus();
      else document.getElementById("busqueda-toggle")?.click();
      if (!input && !enHome) router.push(`/demo/${slug}`);
    }
  };

  return (
    <nav
      className="fixed bottom-0 inset-x-0 border-t z-40"
      style={{
        backgroundColor: colorFondo,
        borderColor: "rgba(0,0,0,0.1)",
      }}
    >
      <div className="flex items-stretch justify-around px-2 py-1.5">
        {orden.map((item: string) => {
          if (item === "cart") {
            return (
              <Link
                key={item}
                href={`/demo/${slug}/carrito`}
                className="relative flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg hover:bg-black/5 transition-colors"
                style={{ color: colorTexto }}
                aria-label="Carrito"
              >
                {ICONO_SVG.cart}
                <span className="text-[10px] font-medium">{NOMBRES_ICONO.cart}</span>
                {carritoCount > 0 && (
                  <span className="absolute top-0 right-1 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">
                    {carritoCount > 99 ? "99+" : carritoCount}
                  </span>
                )}
              </Link>
            );
          }
          return (
            <button
              key={item}
              onClick={() => accion(item)}
              className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg hover:bg-black/5 transition-colors"
              style={{ color: colorTexto }}
              aria-label={NOMBRES_ICONO[item] || item}
            >
              {ICONO_SVG[item]}
              <span className="text-[10px] font-medium">{NOMBRES_ICONO[item]}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
