import Link from "next/link";
import type { Metadata } from "next";
import { getServiciosPublicadosServer } from "../../lib/portfolio-db-server";
import { SITE_URL } from "../../lib/site";
import { PORTFOLIO_DETAIL_STYLES } from "../components/portfolio-detail-styles";
import WhatsappIcon from "../components/WhatsappIcon";

export const revalidate = 3600;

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

const ArrowIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M12 5l7 7-7 7" />
  </svg>
);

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
    <div className="pd-root">
      <style>{PORTFOLIO_DETAIL_STYLES}</style>
      <div className="pd-wrap" style={{ paddingTop: "88px" }}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        {/* Header */}
        <header className="pd-rise">
          <span className="pd-eyebrow">Servicios</span>
          <h1 className="pd-h1">Soluciones digitales para tu negocio</h1>
          <p className="pd-lead">
            Desde tiendas virtuales hasta sistemas a medida — cada servicio está
            diseñado para ayudarte a vender más y crecer en línea.
          </p>
        </header>

        {/* Grid de servicios */}
        <section className="pd-section">
          {servicios.length > 0 ? (
            <div className="pd-grid">
              {servicios.map((servicio) => {
                const inner = (
                  <>
                    <div className="pd-related-media">
                      {servicio.coverImage ? (
                        <img src={servicio.coverImage} alt={servicio.title} loading="lazy" decoding="async" />
                      ) : (
                        <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
                          <span
                            className="material-icons-round"
                            style={{
                              fontSize: "64px",
                              color: "rgba(0,191,255,0.35)",
                              textShadow: "0 0 40px rgba(0,191,255,0.25)",
                            }}
                          >
                            {servicio.icon || "design_services"}
                          </span>
                        </div>
                      )}
                      <span className="pd-related-chip pd-tag">{servicio.category}</span>
                    </div>
                    <div className="pd-related-body">
                      <h2 className="pd-related-name">{servicio.title}</h2>
                      <p className="pd-related-desc">{servicio.description}</p>
                      {servicio.price && <div className="pd-price" style={{ marginTop: "6px" }}>{servicio.price}</div>}
                      {servicio.hasContent && servicio.slug && (
                        <span className="pd-related-go">
                          Ver detalle <ArrowIcon />
                        </span>
                      )}
                    </div>
                  </>
                );

                const cardClass = "pd-related-card";
                return servicio.hasContent && servicio.slug ? (
                  <Link key={servicio.id} href={`/servicios/${servicio.slug}`} className={cardClass}>
                    {inner}
                  </Link>
                ) : (
                  <div key={servicio.id} className={cardClass}>
                    {inner}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="pd-empty">
              <span className="material-icons-round" style={{ fontSize: "56px", color: "#3a3838" }}>design_services</span>
              <h2 className="pd-h2">Próximamente</h2>
              <p className="pd-lead" style={{ marginBottom: "8px" }}>
                Estamos preparando nuestros servicios. Mientras tanto, escríbenos por WhatsApp.
              </p>
              <a
                href="https://wa.me/593963328168?text=Hola!%20Quiero%20información%20sobre%20sus%20servicios"
                target="_blank"
                rel="noopener noreferrer"
                className="pd-btn"
                style={{ marginTop: "16px" }}
              >
                <WhatsappIcon />
                Contáctanos
              </a>
            </div>
          )}
        </section>

        {/* CTA */}
        <section className="pd-section">
          <div className="pd-cta-panel">
            <h2 className="pd-h2">¿No encuentras lo que buscas?</h2>
            <p className="pd-lead" style={{ margin: "0 auto" }}>
              Cuéntanos tu idea y te proponemos la solución ideal para tu negocio.
            </p>
            <div style={{ marginTop: "36px", display: "flex", justifyContent: "center" }}>
              <a
                href="https://wa.me/593963328168?text=Hola!%20Quiero%20una%20cotización%20para%20un%20proyecto"
                target="_blank"
                rel="noopener noreferrer"
                className="pd-btn"
              >
                <WhatsappIcon />
                Solicitar cotización
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
