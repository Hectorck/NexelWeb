"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "@/lib/ThemeContext";
import { useAuth } from "@/lib/AuthContext";
import { usePasos } from "@/lib/PasosContext";
import { obtenerTiendasUsuario, obtenerProductosUsuario, actualizarTienda } from "@/lib/firebaseService";
import { obtenerCategoriasUsuario } from "@/lib/categorias-db";
import { VistaPreviaConfig } from "@/lib/types";
import { calcularPrecio } from "@/lib/demo-cart";
import { obtenerMonedasActivas } from "@/lib/monedas-db";
import { obtenerSimboloMonedaSync } from "@/lib/moneda-utils";

type Dispositivo = "movil" | "laptop";

const INICIAL: VistaPreviaConfig = {
  dispositivo: "laptop",
  movil: { ordenComponentes: ["inicio", "categorias", "busqueda", "cart"] },
  laptop: { productosPorFila: 4, ordenNavbar: ["logo", "opciones", "busqueda-cart"] },
};

const NOMBRES: Record<string, string> = {
  logo: "Logo",
  opciones: "Menú",
  "busqueda-cart": "Búsqueda y carrito",
  inicio: "Inicio",
  categorias: "Categorías",
  busqueda: "Búsqueda",
  cart: "Carrito",
};

const ICONOS: Record<string, string> = { inicio: "🏠", categorias: "🗂️", busqueda: "🔍", cart: "🛒" };

/* Lista reordenable con mouse, dedo (pointer events) y teclado. */
function Ordenable({
  grupo, items, onChange, render, className,
}: {
  grupo: string;
  items: string[];
  onChange: (orden: string[]) => void;
  render: (id: string) => React.ReactNode;
  className?: string;
}) {
  const [activo, setActivo] = useState<string | null>(null);
  const orden = useRef(items);
  orden.current = items;
  const limpiar = useRef<() => void>(() => {});
  useEffect(() => () => limpiar.current(), []);

  const mover = (id: string, destino: number) => {
    const lista = [...orden.current];
    const desde = lista.indexOf(id);
    if (destino < 0 || destino >= lista.length || desde === destino) return;
    lista.splice(desde, 1);
    lista.splice(destino, 0, id);
    orden.current = lista;
    onChange(lista);
  };

  const iniciar = (id: string) => (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    limpiar.current();
    setActivo(id);

    const alMover = (ev: PointerEvent) => {
      const el = document
        .elementFromPoint(ev.clientX, ev.clientY)
        ?.closest<HTMLElement>(`[data-grupo="${grupo}"]`);
      const sobre = el?.dataset.id;
      if (!el || !sobre || sobre === id) return;
      const r = el.getBoundingClientRect();
      const desde = orden.current.indexOf(id);
      const hasta = orden.current.indexOf(sobre);
      // Solo cambia al cruzar la mitad del otro elemento (evita parpadeo)
      const cruzo = hasta > desde ? ev.clientX > r.left + r.width / 2 : ev.clientX < r.left + r.width / 2;
      if (cruzo) mover(id, hasta);
    };
    const soltar = () => {
      setActivo(null);
      limpiar.current();
    };
    limpiar.current = () => {
      window.removeEventListener("pointermove", alMover);
      window.removeEventListener("pointerup", soltar);
      window.removeEventListener("pointercancel", soltar);
    };
    window.addEventListener("pointermove", alMover);
    window.addEventListener("pointerup", soltar);
    window.addEventListener("pointercancel", soltar);
  };

  return (
    <div className={className}>
      {items.map((id, i) => (
        <button
          key={id}
          type="button"
          data-grupo={grupo}
          data-id={id}
          onPointerDown={iniciar(id)}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") { e.preventDefault(); mover(id, i - 1); }
            if (e.key === "ArrowRight") { e.preventDefault(); mover(id, i + 1); }
          }}
          aria-label={`${NOMBRES[id] ?? id}, posición ${i + 1}. Usa las flechas para moverlo`}
          className={`touch-none select-none cursor-grab rounded-lg border border-dashed border-current px-3 py-2 text-xs sm:text-sm transition ${
            activo === id ? "cursor-grabbing scale-105 bg-blue-500 text-white shadow-lg" : "hover:bg-blue-500/10"
          }`}
        >
          {render(id)}
        </button>
      ))}
    </div>
  );
}

export default function PasoVistaPrevia() {
  const router = useRouter();
  const { currentColors } = useTheme();
  const { usuario } = useAuth();
  const { marcarPasoCompletado, loading: pasosLoading } = usePasos();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [tienda, setTienda] = useState<any>(null);
  const [productos, setProductos] = useState<any[]>([]);
  const [categorias, setCategorias] = useState<any[]>([]);
  const [config, setConfig] = useState<VistaPreviaConfig>(INICIAL);
  const [monedasCache, setMonedasCache] = useState<Map<string, any>>(new Map());

  useEffect(() => {
    if (!usuario) return;
    Promise.all([obtenerTiendasUsuario(usuario.uid), obtenerProductosUsuario(usuario.uid)])
      .then(async ([tiendas, prods]) => {
        const t: any = tiendas?.[0];
        // Mezclar el diseño guardado con valores por defecto para asegurar que todos los campos existan
        if (t?.diseño) {
          t.diseño = {
            colorHeaderFondo: t.diseño.colorHeaderFondo || "#1f2937",
            colorHeaderTexto: t.diseño.colorHeaderTexto || "#ffffff",
            colorFondo: t.diseño.colorFondo || "#ffffff",
            colorTexto: t.diseño.colorTexto || "#1f2937",
            colorProductoCard: t.diseño.colorProductoCard || "#ffffff",
            filtrosHabilitados: {
              busquedaNombre: t.diseño.filtrosHabilitados?.busquedaNombre ?? true,
              filtroPrecio: t.diseño.filtrosHabilitados?.filtroPrecio ?? true,
              filtroCategorias: t.diseño.filtrosHabilitados?.filtroCategorias ?? true,
              filtroOrden: t.diseño.filtrosHabilitados?.filtroOrden ?? true,
            },
          };
        }
        setTienda(t ?? null);
        if (t?.vistaPrevia) setConfig(t.vistaPrevia);
        setProductos(prods ?? []);
        if (t?.id) {
          try {
            const cats = await obtenerCategoriasUsuario(usuario.uid, t.id);
            setCategorias(cats ?? []);
          } catch { /* categorías opcionales en la preview */ }
        }
      })
      .catch(() => setError("No pudimos cargar tu tienda. Recarga la página."));
  }, [usuario]);

  // Cargar monedas en cache
  useEffect(() => {
    obtenerMonedasActivas().then(monedas => {
      const cache = new Map<string, any>();
      monedas.forEach(m => cache.set(m.id, m));
      setMonedasCache(cache);
    }).catch(() => setMonedasCache(new Map()));
  }, []);

  const dispositivo = config.dispositivo as Dispositivo;
  const esMovil = dispositivo === "movil";

  const guardar = async () => {
    setLoading(true);
    setError("");
    try {
      await actualizarTienda(tienda.id, { vistaPrevia: config });
      await marcarPasoCompletado("vistaPrevia", router);
    } catch {
      setError("No se guardó. Revisa tu conexión e inténtalo otra vez.");
    } finally {
      setLoading(false);
    }
  };

  if (!tienda || pasosLoading) {
    return <p className="p-10 text-center">{error || "Cargando..."}</p>;
  }

  const diseno = tienda.diseño ?? { colorHeaderFondo: "#1f2937", colorHeaderTexto: "#ffffff", colorFondo: "#ffffff", colorTexto: "#1f2937", colorProductoCard: "#ffffff" };
  const columnas = esMovil ? 2 : config.laptop.productosPorFila;

  // Debug: Verificar los colores del header
  console.log("Colores del header en vista previa:", {
    colorHeaderFondo: diseno.colorHeaderFondo,
    colorHeaderTexto: diseno.colorHeaderTexto,
    colorFondo: diseno.colorFondo,
    colorTexto: diseno.colorTexto,
  });

  // Mismo orden que la demo pública: destacados primero, luego orden manual
  const ordenGuardado: string[] = tienda.ordenProductos || [];
  const productosOrdenados = [...productos].sort((a: any, b: any) => {
    const da = a.destacado ? 0 : 1;
    const db = b.destacado ? 0 : 1;
    if (da !== db) return da - db;
    const ia = ordenGuardado.indexOf(a.id);
    const ib = ordenGuardado.indexOf(b.id);
    if (ia !== -1 || ib !== -1) {
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    }
    return 0;
  });

  // Mostrar hasta 2 filas de productos REALES (sin repetir)
  const muestra = productosOrdenados.slice(0, columnas * 2);
  const logo = tienda.logo ? (
    <img src={tienda.logo} alt="" draggable={false} className="h-4 w-auto object-contain pointer-events-none" style={{ maxWidth: '60px' }} />
  ) : (
    <strong className="text-xs">{tienda.logoTexto || tienda.nombre}</strong>
  );

  const pieza = (id: string) => {
    if (id === "logo") return logo;
    if (id === "opciones") {
      // Menú real: Inicio + nombres de las categorías del cliente
      return (
        <span className="flex items-center gap-2 whitespace-nowrap">
          <span className="font-semibold">Inicio</span>
          {categorias.slice(0, 4).map((c: any) => (
            <span key={c.id} className="opacity-80">{c.nombre}</span>
          ))}
          {categorias.length > 4 && <span className="opacity-60">+{categorias.length - 4}</span>}
        </span>
      );
    }
    if (id === "busqueda-cart") {
      return (
        <span className="flex items-center gap-2">
          <span className="px-2 py-1 rounded bg-black/10 text-xs">🔍 Buscar...</span>
          <span>🛒</span>
        </span>
      );
    }
    return (
      <span className="flex flex-col items-center">
        <span aria-hidden>{ICONOS[id]}</span>
        <span className="text-[10px]">{NOMBRES[id]}</span>
      </span>
    );
  };

  const boton = (activo: boolean) =>
    `rounded-lg px-4 py-2 font-medium border ${activo ? "bg-blue-600 border-blue-600 text-white" : "border-current opacity-70"}`;

  return (
    <div style={{ backgroundColor: currentColors?.bgPrimary, color: currentColors?.textPrimary }} className="min-h-screen p-4 lg:p-8">
      <div className="max-w-5xl mx-auto space-y-5">
        <header>
          <h1 className="text-2xl lg:text-3xl font-bold">Paso 4: Vista previa</h1>
          <p style={{ color: currentColors?.textSecondary }}>
            Arrastra las piezas punteadas para ordenar tu tienda.
          </p>
        </header>

        <div className="flex flex-wrap gap-2 items-center">
          {(["laptop", "movil"] as const).map((d) => (
            <button key={d} type="button" aria-pressed={dispositivo === d} className={boton(dispositivo === d)}
              onClick={() => setConfig((c) => ({ ...c, dispositivo: d }))}>
              {d === "laptop" ? "💻 Laptop" : "📱 Móvil"}
            </button>
          ))}
          <button type="button" className="ml-auto underline text-sm"
            onClick={() => setConfig({ ...INICIAL, dispositivo })}>
            Restablecer orden
          </button>
        </div>

        {!esMovil && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold">Productos por fila</span>
            {[2, 3, 4, 5].map((n) => (
              <button key={n} type="button" aria-pressed={columnas === n} className={boton(columnas === n)}
                onClick={() => setConfig((c) => ({ ...c, laptop: { ...c.laptop, productosPorFila: n } }))}>
                {n}
              </button>
            ))}
          </div>
        )}

        {/* Maqueta en vivo */}
        <div
          className={`mx-auto overflow-hidden border-slate-800 shadow-2xl ${
            esMovil ? "max-w-[320px] rounded-[2rem] border-8" : "w-full rounded-xl border-4"
          }`}
          style={{ backgroundColor: diseno.colorFondo, color: diseno.colorTexto }}
        >
          {esMovil ? (
            <div
              className="p-3 text-center font-bold border-b border-black/10"
              style={{ backgroundColor: diseno.colorHeaderFondo, color: diseno.colorHeaderTexto }}
            >
              {logo}
            </div>
          ) : (
            <div
              className="flex items-center justify-around p-3 border-b border-black/10"
              style={{ backgroundColor: diseno.colorHeaderFondo, color: diseno.colorHeaderTexto }}
            >
              <Ordenable
                grupo="laptop"
                items={config.laptop.ordenNavbar}
                render={pieza}
                className="flex items-center justify-around w-full gap-8"
                onChange={(o) => setConfig((c) => ({ ...c, laptop: { ...c.laptop, ordenNavbar: o } }))}
              />
            </div>
          )}

          <div className="grid gap-2 p-3" style={{ gridTemplateColumns: `repeat(${columnas}, minmax(0, 1fr))` }}>
            {muestra.length === 0 && (
              <p className="col-span-full text-center text-sm py-6 opacity-60">
                Aún no tienes productos. Vuelve al paso 2 para agregarlos.
              </p>
            )}
            {muestra.map((p: any) => {
              const img = p.imagen || p.imagenes?.[0];
              const precioInfo = calcularPrecio(p);
              const simboloMoneda = obtenerSimboloMonedaSync(p, tienda, monedasCache);
              return (
                <div key={p.id} className="rounded-lg p-2 shadow-sm" style={{ backgroundColor: diseno.colorProductoCard }}>
                  {img ? (
                    <img src={img} alt="" className="aspect-square w-full rounded object-cover" />
                  ) : (
                    <div className="aspect-square rounded bg-black/10" />
                  )}
                  <p className="truncate text-xs mt-1">{p.nombre}</p>
                  <p className="text-xs font-bold">
                    {precioInfo.tieneDescuento && (
                      <span className="line-through font-normal opacity-60 mr-1">{simboloMoneda}{precioInfo.precioBase.toFixed(2)}</span>
                    )}
                    {simboloMoneda}{precioInfo.precioFinal.toFixed(2)}
                  </p>
                </div>
              );
            })}
          </div>

          {esMovil && (
            <Ordenable grupo="movil" items={config.movil.ordenComponentes} render={pieza}
              className="grid grid-cols-4 gap-1 p-2 border-t border-black/10"
              onChange={(o) => setConfig((c) => ({ ...c, movil: { ...c.movil, ordenComponentes: o } }))} />
          )}
        </div>

        {error && <p role="alert" className="rounded-lg bg-red-100 text-red-800 p-3 text-center">{error}</p>}

        <button type="button" onClick={guardar} disabled={loading}
          style={{ backgroundColor: currentColors?.buttonBg, color: currentColors?.buttonText }}
          className="fixed left-4 right-4 bottom-20 z-40 py-4 rounded-xl font-bold disabled:opacity-50 lg:static lg:w-full">
          {loading ? "Guardando..." : "Guardar y continuar"}
        </button>
      </div>
    </div>
  );
}