import Link from "next/link";
import type { Metadata } from "next";
import { getServiciosPublicadosServer } from "../../lib/portfolio-db-server";
import { SITE_URL } from "../../lib/site";
import type { PortfolioService } from "../../lib/portfolio-types";

export const metadata: Metadata = {
  title: "Servicios — Desarrollo web y tiendas virtuales",
  description:
    "Servicios de Nexel: desarrollo de tiendas virtuales, marketplaces, landing pages, sistemas web y mantenimiento para negocios de Ecuador.",
  alternates: { canonical: `${SITE_URL}/servicios` },
  openGraph: {
    title: "Servicios | Nexel",
    description:
      "Tiendas virtuales, marketplaces, landing pages y sistemas web desarrollados por Nexel.",
    url: `${SITE_URL}/servicios`,
    type: "website",
  },
};

export default async function ServiciosPage() {
  const servicios = await getServiciosPublicadosServer();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Servicios de Nexel",
    itemListElement: servicios.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Service",
        name: s.title,
        description: s.description,
        url: `${SITE_URL}/servicios${s.hasContent && s.slug ? `/${s.slug}` : ""}`,
        provider: { "@type": "Organization", name: "Nexel", url: SITE_URL },
      },
    })),
  };

  return (
    <main className="min-h-screen py-20 px-4 md:px-8" style={{ background: "var(--bg)", color: "var(--text)" }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Nuestros Servicios
          </h1>
          <p className="text-lg max-w-2xl mx-auto" style={{ color: "var(--textSecondary)" }}>
            Soluciones integrales para emprendedores y empresas que buscan destacar en el mundo digital
          </p>
        </div>

        {/* Grid de servicios */}
        {servicios.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {servicios.map((servicio) => {
              const card = (
                <div
                  className="rounded-2xl overflow-hidden border transition-all hover:shadow-xl hover:scale-105"
                  style={{
                    borderColor: "rgba(255,255,255,0.1)",
                    background: "rgba(255,255,255,0.03)",
                  }}
                >
                  {/* Icono */}
                  <div className="aspect-square w-full relative overflow-hidden flex items-center justify-center bg-gradient-to-br from-blue-900/20 to-purple-900/20">
                    <span className="material-icons-round text-6xl" style={{ color: "#00bfff" }}>
                      {servicio.icon || "code"}
                    </span>
                  </div>

                  {/* Contenido */}
                  <div className="p-6">
                    <span
                      className="inline-block px-3 py-1 rounded-full text-xs font-semibold mb-3"
                      style={{
                        background: "rgba(0,191,255,0.1)",
                        color: "#00bfff",
                      }}
                    >
                      {servicio.category}
                    </span>

                    <h2 className="text-xl font-bold mb-2 group-hover:text-[#00bfff] transition-colors">
                      {servicio.title}
                    </h2>

                    <p
                      className="text-sm leading-relaxed mb-4 line-clamp-3"
                      style={{ color: "var(--textSecondary)" }}
                    >
                      {servicio.description}
                    </p>

                    {servicio.price && (
                      <div className="text-lg font-bold mb-4" style={{ color: "#00bfff" }}>
                        {servicio.price}
                      </div>
                    )}

                    {servicio.hasContent && (
                      <div className="flex items-center gap-2 text-sm font-medium" style={{ color: "#00bfff" }}>
                        <span>Ver más</span>
                        <span className="material-icons-round text-base">arrow_forward</span>
                      </div>
                    )}
                  </div>
                </div>
              );

              return servicio.hasContent && servicio.slug ? (
                <Link key={servicio.id} href={`/servicios/${servicio.slug}`} className="group block">
                  {card}
                </Link>
              ) : (
                <div key={servicio.id}>{card}</div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-lg" style={{ color: "var(--textSecondary)" }}>
              No hay servicios publicados en este momento.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
