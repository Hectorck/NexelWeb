import type { Metadata } from "next";
import {
  obtenerTiendaPorSlugAdmin,
  obtenerProductosDeTiendaAdmin,
} from "@/lib/demo.server";
import { SITE_URL } from "@/lib/site";
import { calcularPrecio } from "@/lib/demo-cart";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; id: string }>;
}): Promise<Metadata> {
  const { slug, id } = await params;

  try {
    const tienda: any = await obtenerTiendaPorSlugAdmin(slug);
    if (!tienda) return { title: "Demo no encontrada", robots: { index: false, follow: false } };

    const productos = await obtenerProductosDeTiendaAdmin(tienda.ownerId);
    const producto: any = productos.find((p: any) => p.id === id);

    if (!producto) {
      return {
        title: { absolute: `Producto no encontrado | ${tienda.nombre}` },
        robots: { index: false, follow: false },
      };
    }

    const descripcion = (
      producto.descripcion?.trim() ||
      `${producto.nombre} — disponible en ${tienda.nombre}`
    ).slice(0, 160);

    const imagenes: string[] = producto.imagenes?.length
      ? producto.imagenes
      : producto.imagen
        ? [producto.imagen]
        : [];
    const url = `${SITE_URL}/demo/${slug}/productos/${id}`;

    return {
      title: { absolute: `${producto.nombre} | ${tienda.nombre}` },
      description: descripcion,
      alternates: { canonical: url },
      // Productos de demos: no indexables (contenido de muestra)
      robots: { index: false, follow: false },
      openGraph: {
        title: `${producto.nombre} | ${tienda.nombre}`,
        description: descripcion,
        url,
        siteName: tienda.nombre,
        locale: "es_EC",
        type: "website",
        ...(imagenes[0] ? { images: [{ url: imagenes[0] }] } : {}),
      },
      twitter: {
        card: "summary_large_image",
        title: `${producto.nombre} | ${tienda.nombre}`,
        description: descripcion,
        ...(imagenes[0] ? { images: [imagenes[0]] } : {}),
      },
    };
  } catch (error) {
    console.error("Error generando metadata de producto demo:", error);
    return { title: "Producto" };
  }
}

// JSON-LD Product: precio, imagen y marca para rich results de Google.
function jsonLdProducto(producto: any, tienda: any, slug: string, id: string) {
  const imagenes: string[] = producto.imagenes?.length
    ? producto.imagenes
    : producto.imagen
      ? [producto.imagen]
      : [];
  const { precioFinal } = calcularPrecio(producto);

  const schema: Record<string, any> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: producto.nombre,
    description: producto.descripcion || undefined,
    image: imagenes.length ? imagenes : undefined,
    url: `${SITE_URL}/demo/${slug}/productos/${id}`,
    brand: producto.marca ? { "@type": "Brand", name: producto.marca } : undefined,
    offers:
      precioFinal > 0
        ? {
            "@type": "Offer",
            price: precioFinal.toFixed(2),
            priceCurrency: "USD",
            availability:
              Number(producto.stock ?? 0) > 0
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
            url: `${SITE_URL}/demo/${slug}/productos/${id}`,
          }
        : undefined,
  };

  Object.keys(schema).forEach((k) => schema[k] === undefined && delete schema[k]);
  return schema;
}

export default async function DemoProductoLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string; id: string }>;
}) {
  const { slug, id } = await params;

  try {
    const tienda: any = await obtenerTiendaPorSlugAdmin(slug);
    if (!tienda) return children;

    const productos = await obtenerProductosDeTiendaAdmin(tienda.ownerId);
    const producto: any = productos.find((p: any) => p.id === id);
    if (!producto) return children;

    return (
      <>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLdProducto(producto, tienda, slug, id)),
          }}
        />
        {children}
      </>
    );
  } catch {
    return children;
  }
}
