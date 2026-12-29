import { obtenerMonedaPorId } from "./monedas-db";

// Obtener el símbolo de moneda para un producto
// Prioridad: moneda del producto > moneda de la tienda > "$" por defecto
export async function obtenerSimboloMoneda(producto: any, tienda: any): Promise<string> {
  try {
    // Si el producto tiene monedaId, usar esa
    if (producto.monedaId) {
      const moneda = await obtenerMonedaPorId(producto.monedaId);
      if (moneda) return moneda.simbolo;
    }

    // Si no, usar la moneda de la tienda
    if (tienda?.paisId) {
      const moneda = await obtenerMonedaPorId(tienda.paisId);
      if (moneda) return moneda.simbolo;
    }

    // Por defecto, usar dólar
    return "$";
  } catch (error) {
    console.error("Error obteniendo símbolo de moneda:", error);
    return "$";
  }
}

// Obtener el símbolo de moneda sincrónicamente (para cliente cuando ya se tienen los datos)
export function obtenerSimboloMonedaSync(producto: any, tienda: any, monedasCache: Map<string, any>): string {
  try {
    // Si el producto tiene monedaId, usar esa
    if (producto.monedaId) {
      const moneda = monedasCache.get(producto.monedaId);
      if (moneda) return moneda.simbolo;
    }

    // Si no, usar la moneda de la tienda
    if (tienda?.paisId) {
      const moneda = monedasCache.get(tienda.paisId);
      if (moneda) return moneda.simbolo;
    }

    // Por defecto, usar dólar
    return "$";
  } catch (error) {
    console.error("Error obteniendo símbolo de moneda:", error);
    return "$";
  }
}
