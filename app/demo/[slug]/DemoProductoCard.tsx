"use client";

import React from "react";
import { calcularPrecio, agregarProductoADemoCarrito } from "@/lib/demo-cart";
import { obtenerSimboloMonedaSync } from "@/lib/moneda-utils";

interface DemoProductoCardProps {
  producto: any;
  slug: string;
  diseno: {
    colorFondo: string;
    colorTexto: string;
    colorProductoCard: string;
  };
  tienda?: any;
  monedasCache?: Map<string, any>;
}

export default function DemoProductoCard({ producto, slug, diseno, tienda, monedasCache }: DemoProductoCardProps) {
  const { precioBase, precioFinal, tieneDescuento, descuento } = calcularPrecio(producto);
  const sinStock = Number(producto.stock ?? 0) === 0;
  const simboloMoneda = monedasCache ? obtenerSimboloMonedaSync(producto, tienda, monedasCache) : "$";

  return (
    <div
      className="
        group cursor-pointer
        rounded-2xl overflow-hidden
        shadow-sm
        hover:shadow-xl
        transition-all duration-300
        border
        flex flex-col items-stretch
      "
      style={{
        backgroundColor: diseno.colorProductoCard,
        borderColor: "rgba(0,0,0,0.1)",
        color: diseno.colorTexto,
      }}
    >
      {/* Imagen */}
      <div
        style={{
          backgroundColor: diseno.colorFondo,
        }}
        className="
          relative flex-shrink-0 overflow-hidden
          w-full h-44
          sm:h-48
        "
      >
        <img
          src={producto.imagenes?.[0] || "/no-image.png"}
          alt={producto.nombre}
          width="300"
          height="300"
          className="
            w-full h-full
            object-contain
            p-3 sm:p-5
            group-hover:scale-105
            transition-transform duration-500
          "
          loading="lazy"
        />
        {/* Badge descuento */}
        {tieneDescuento && (
          <span 
            className="
              absolute top-2 left-2 z-10
              text-[10px] sm:text-xs font-bold
              px-1.5 sm:px-2 py-0.5 sm:py-1
              rounded-full shadow
            "
            style={{
              backgroundColor: '#3b82f6',
              color: '#ffffff',
            }}
          >
            -{descuento}%
          </span>
        )}

        {/* Badge destacado */}
        {producto.destacado && (
          <span
            className="
              absolute top-2 right-2 z-10
              text-[10px] sm:text-xs font-bold
              px-1.5 sm:px-2 py-0.5 sm:py-1
              rounded-full shadow
            "
            style={{
              backgroundColor: '#f59e0b',
              color: '#ffffff',
            }}
          >
            ⭐ Destacado
          </span>
        )}

        {/* Overlay sin stock */}
        {sinStock && (
          <div 
            className="absolute inset-0 flex items-center justify-center z-10"
            style={{
              backgroundColor: diseno.colorFondo === '#ffffff' ? 'rgba(255, 255, 255, 0.6)' : 'rgba(0, 0, 0, 0.5)',
            }}
          >
            <span 
              className="text-[10px] sm:text-xs font-bold px-2 py-0.5 rounded-full border"
              style={{
                backgroundColor: diseno.colorFondo,
                borderColor: 'rgba(0,0,0,0.2)',
                color: diseno.colorTexto,
              }}
            >
              Sin stock
            </span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="
        flex flex-col flex-1 min-w-0
        p-2 sm:p-4
        justify-between
        sm:h-full
      ">
        {/* Nombre */}
        <p
          className="
            font-semibold leading-tight
            text-base
            sm:text-sm
            line-clamp-2
            h-12
            sm:h-10
          "
          style={{ color: diseno.colorTexto }}
        >
          {producto.nombre}
        </p>

        {/* Descripción corta — solo en móvil */}
        {producto.descripcion?.trim() && (
          <p 
            className="mt-0.5 text-xs line-clamp-2 sm:hidden"
            style={{ color: diseno.colorTexto, opacity: 0.7 }}
          >
            {producto.descripcion}
          </p>
        )}

        {/* Precios: precio original tachado, precio final con descuento */}
        <div className="mt-1 sm:mt-3 flex items-baseline gap-2 flex-wrap">
          {tieneDescuento && (
            <span
              className="text-xs sm:text-sm line-through"
              style={{ color: diseno.colorTexto, opacity: 0.6 }}
            >
              {simboloMoneda}{precioBase.toFixed(2)}
            </span>
          )}
          <span
            className="text-xl sm:text-lg font-extrabold"
            style={{ color: '#3b82f6' }}
          >
            {simboloMoneda}{precioFinal.toFixed(2)}
          </span>
        </div>

        {/* Stock */}
        <div className="mt-1 sm:mt-2">
          <span 
            className="text-xs font-semibold"
            style={{ color: diseno.colorTexto, opacity: 0.7 }}
          >
            Stock: {producto.stock}
          </span>
        </div>

        {/* Acción rápida */}
        <button
          type="button"
          disabled={sinStock}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (!sinStock) agregarProductoADemoCarrito(slug, producto, 1, simboloMoneda);
          }}
          className="mt-2 sm:mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-semibold text-white transition-all disabled:cursor-not-allowed disabled:opacity-50"
          style={{ backgroundColor: sinStock ? "#9ca3af" : "#3b82f6" }}
        >
          <span className="material-icons-round text-[16px]">
            {sinStock ? "block" : "add_shopping_cart"}
          </span>
          {sinStock ? "Sin stock" : "Añadir"}
        </button>
      </div>
    </div>
  );
}
