import type { Metadata } from "next";
import { obtenerTiendaPorSlugAdmin } from "@/lib/demo.server";
import { SITE_URL } from "@/lib/site";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  try {
    const tienda: any = await obtenerTiendaPorSlugAdmin(slug);

    if (!tienda) {
      return { title: "Demo no encontrada", robots: { index: false, follow: false } };
    }

    const descripcion = (
      tienda.descripcion ||
      `${tienda.nombre} — tienda online creada con Nexel`
    ).slice(0, 160);

    const url = `${SITE_URL}/demo/${slug}`;

    return {
      // absolute: el nombre del negocio ES el título (sin sufijo "| Nexel")
      // para que el link compartido parezca el sitio propio del negocio.
      title: { absolute: tienda.nombre || "Demo" },
      description: descripcion,
      keywords: [
        tienda.nombre,
        "tienda online",
        "tienda virtual",
        "comprar online",
        ...(Array.isArray(tienda.categorias) ? tienda.categorias.slice(0, 5) : []),
      ].filter(Boolean),
      alternates: { canonical: url },
      // Las demos son contenido de muestra: no deben indexarse en Google
      // para no competir con el sitio real del negocio ni restar
      // profesionalismo a Nexel. OG/Twitter se mantienen para compartir.
      robots: { index: false, follow: false },
      openGraph: {
        title: tienda.nombre,
        description: descripcion,
        url,
        siteName: tienda.nombre,
        locale: "es_EC",
        type: "website",
      },
      twitter: {
        card: "summary_large_image",
        title: tienda.nombre,
        description: descripcion,
      },
    };
  } catch (error) {
    console.error("Error generando metadata de demo:", error);
    return { title: "Demo" };
  }
}

// JSON-LD Store: datos estructurados para Google (nombre, descripción,
// dirección, teléfono, redes sociales) — SEO real, no solo el preview.
function jsonLdStore(tienda: any, slug: string) {
  const url = `${SITE_URL}/demo/${slug}`;
  const sameAs: string[] = [];
  const rs = tienda.redesSociales || {};
  if (rs.instagram) sameAs.push(rs.instagram.startsWith("http") ? rs.instagram : `https://instagram.com/${String(rs.instagram).replace("@", "")}`);
  if (rs.facebook) sameAs.push(rs.facebook.startsWith("http") ? rs.facebook : `https://facebook.com/${rs.facebook}`);
  if (rs.tiktok) sameAs.push(rs.tiktok.startsWith("http") ? rs.tiktok : `https://tiktok.com/@${String(rs.tiktok).replace("@", "")}`);
  if (rs.whatsapp) sameAs.push(`https://wa.me/${String(rs.whatsapp).replace(/\D/g, "")}`);

  const schema: Record<string, any> = {
    "@context": "https://schema.org",
    "@type": "Store",
    name: tienda.nombre,
    description: tienda.descripcion || undefined,
    url,
    image: tienda.logo || `${SITE_URL}/demo/${slug}/opengraph-image`,
    telephone: tienda.telefono || undefined,
    address: tienda.ubicacion?.direccion
      ? {
          "@type": "PostalAddress",
          streetAddress: tienda.ubicacion.direccion,
          addressCountry: "EC",
        }
      : undefined,
    sameAs: sameAs.length ? sameAs : undefined,
  };

  // Quitar claves undefined para JSON limpio
  Object.keys(schema).forEach((k) => schema[k] === undefined && delete schema[k]);
  return schema;
}

export default async function DemoLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tienda: any = await obtenerTiendaPorSlugAdmin(slug).catch(() => null);

  return (
    <>
      {tienda && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdStore(tienda, slug)) }}
        />
      )}
      {children}
    </>
  );
}
