/* Carrito de la demo pública — persiste en localStorage por slug de tienda.
   Emite evento "demo-cart-change" para que las páginas se actualicen. */

export interface DemoCartItem {
  id: string;
  nombre: string;
  precio: number;
  descuento?: number;
  stock: number;
  cantidad: number;
  imagenes?: string[];
  descripcion?: string;
  simbolo?: string;
}

const key = (slug: string) => `demo-cart-${slug}`;

export function getDemoCart(slug: string): DemoCartItem[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(key(slug)) || "[]");
  } catch {
    return [];
  }
}

const emitir = () => window.dispatchEvent(new Event("demo-cart-change"));

export function addDemoCartItem(slug: string, item: Omit<DemoCartItem, "cantidad">, cantidad = 1) {
  const carrito = getDemoCart(slug);
  const idx = carrito.findIndex((p) => p.id === item.id);
  if (idx >= 0) {
    const maximo = item.stock ?? carrito[idx].stock ?? 99;
    carrito[idx] = {
      ...carrito[idx],
      ...item,
      cantidad: Math.min(maximo, carrito[idx].cantidad + cantidad),
    };
  } else {
    carrito.push({ ...item, cantidad });
  }
  localStorage.setItem(key(slug), JSON.stringify(carrito));
  emitir();
}

export function setDemoCartCantidad(slug: string, id: string, cantidad: number) {
  const carrito = getDemoCart(slug).map((p) =>
    p.id === id ? { ...p, cantidad: Math.max(1, Math.min(p.stock ?? 99, cantidad)) } : p
  );
  localStorage.setItem(key(slug), JSON.stringify(carrito));
  emitir();
}

export function removeDemoCartItem(slug: string, id: string) {
  localStorage.setItem(key(slug), JSON.stringify(getDemoCart(slug).filter((p) => p.id !== id)));
  emitir();
}

export function clearDemoCart(slug: string) {
  localStorage.removeItem(key(slug));
  emitir();
}

export function agregarProductoADemoCarrito(slug: string, producto: any, cantidad = 1, simboloMoneda = "$") {
  const { precioFinal, tieneDescuento, descuento } = calcularPrecio(producto);
  const imagenes = producto.imagenes?.length
    ? producto.imagenes
    : producto.imagen
      ? [producto.imagen]
      : [];
  const item = {
    id: producto.id,
    nombre: producto.nombre,
    precio: precioFinal,
    descuento: tieneDescuento ? descuento : undefined,
    stock: Number(producto.stock ?? 0),
    imagenes,
    descripcion: producto.descripcion,
    simbolo: simboloMoneda,
  };

  addDemoCartItem(slug, item, cantidad);
  window.dispatchEvent(new CustomEvent("demo-cart-added", { detail: item }));
}

export function useDemoCartCount(slug: string): number {
  // Versión sin hook para usar dentro de handlers; para React usar estado + listener
  return getDemoCart(slug).reduce((acc, p) => acc + p.cantidad, 0);
}

/* Precio de la demo: `precio` es el precio original y `descuento` es el
   porcentaje a rebajar. El precio final = precio - precio*descuento/100. */
export function calcularPrecio(producto: { precio?: any; descuento?: any }) {
  const precioBase = Number(producto?.precio || 0);
  const descuento = Number(producto?.descuento || 0);
  const tieneDescuento = !isNaN(descuento) && descuento > 0 && descuento < 100;
  const precioFinal = tieneDescuento
    ? Math.round(precioBase * (1 - descuento / 100) * 100) / 100
    : precioBase;
  return { precioBase, precioFinal, tieneDescuento, descuento };
}
