import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getServicioBySlugServer, getPortfolioSlugsServer } from "../../../lib/portfolio-db-server";
import type { PortfolioService } from "../../../lib/portfolio-types";
import { SITE_URL } from "../../../lib/site";
import PortfolioSections from "../../components/PortfolioSections";
import PortfolioDetailShell from "../../components/PortfolioDetailShell";
import WhatsappIcon from "../../components/WhatsappIcon";

export const revalidate = 3600;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  try {
    const { services } = await getPortfolioSlugsServer();
    return services.map((slug) => ({ slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try {
    const servicio = await getServicioBySlugServer(slug);
    if (!servicio) return { title: "Servicio no encontrado" };
    return {
      title: `${servicio.title} | Servicios`,
      description: servicio.description,
      alternates: { canonical: `${SITE_URL}/servicios/${servicio.slug}` },
      openGraph: {
        title: `${servicio.title} | Nexel`,
        description: servicio.description,
        url: `${SITE_URL}/servicios/${servicio.slug}`,
        type: "website",
        ...(servicio.coverImage ? { images: [servicio.coverImage] } : {}),
      },
    };
  } catch {
    return { title: "Servicio" };
  }
}

export default async function ServicioPage({ params }: Props) {
  const { slug } = await params;

  let servicio: PortfolioService | null = null;
  try {
    servicio = await getServicioBySlugServer(slug);
  } catch (error) {
    console.error("Error cargando servicio:", error);
  }

  if (!servicio) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: servicio.title,
    description: servicio.description,
    url: `${SITE_URL}/servicios/${servicio.slug}`,
    provider: {
      "@type": "Organization",
      name: "Nexel",
      url: SITE_URL,
    },
    areaServed: { "@type": "Country", name: "Ecuador" },
    ...(servicio.price ? { offers: { "@type": "Offer", price: servicio.price, priceCurrency: "USD" } } : {}),
  };

  // Página con secciones personalizadas
  if (servicio.hasContent && servicio.sections?.length) {
    return (
      <PortfolioDetailShell backHref="/servicios" backLabel="Volver a servicios">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <PortfolioSections
          sections={servicio.sections}
          context={{ type: "service", slug: servicio.slug, category: servicio.category }}
        />
      </PortfolioDetailShell>
    );
  }

  return (
    <PortfolioDetailShell backHref="/servicios" backLabel="Volver a servicios">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Header */}
      <header className="pd-rise">
        <span className="pd-eyebrow pd-badge-cyan" style={{ border: "1px solid rgba(0,191,255,0.4)", padding: "6px 14px", borderRadius: "999px", background: "rgba(0,191,255,0.1)" }}>
          {servicio.category}
        </span>
        <h1 className="pd-h1" style={{ marginTop: "18px" }}>{servicio.title}</h1>
        <p className="pd-lead">{servicio.description}</p>

        {servicio.price && <div className="pd-price" style={{ marginTop: "24px" }}>{servicio.price}</div>}
      </header>

      {/* Cover image */}
      {servicio.coverImage && (
        <div className="pd-cover pd-rise-1">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={servicio.coverImage} alt={servicio.title} loading="lazy" decoding="async" />
        </div>
      )}

      {/* CTA */}
      <section className="pd-section pd-rise-2">
        <div className="pd-cta-panel">
          <h2 className="pd-h2">¿Interesado en este servicio?</h2>
          <p className="pd-lead" style={{ margin: "0 auto" }}>
            Contáctanos para comenzar tu proyecto
          </p>
          <div style={{ marginTop: "36px", display: "flex", justifyContent: "center" }}>
            <a
              href={`https://wa.me/593963328168?text=${encodeURIComponent(`Hola! Estoy interesado en el servicio de ${servicio.title}`)}`}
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
    </PortfolioDetailShell>
  );
}
