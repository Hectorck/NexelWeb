import type { Metadata } from "next";
import { obtenerTiendaPorSlugAdmin } from "@/lib/demo.server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  try {
    const tienda: any = await obtenerTiendaPorSlugAdmin(slug);

    if (!tienda) {
      return { title: "Demo no encontrada" };
    }

    const descripcion = (
      tienda.descripcion ||
      `${tienda.nombre} — demo de tienda creada con Nexel`
    ).slice(0, 160);

    return {
      title: tienda.nombre || "Demo",
      description: descripcion,
      openGraph: {
        title: `${tienda.nombre} — Demo`,
        description: descripcion,
        url: `/demo/${slug}`,
        siteName: "Nexel",
        locale: "es_EC",
        type: "website",
      },
      twitter: {
        card: "summary_large_image",
        title: `${tienda.nombre} — Demo`,
        description: descripcion,
      },
    };
  } catch (error) {
    console.error("Error generando metadata de demo:", error);
    return { title: "Demo" };
  }
}

export default function DemoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
