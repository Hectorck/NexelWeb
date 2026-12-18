import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProyectoBySlugServer, getPortfolioSlugsServer } from "../../../lib/portfolio-db-server";
import type { Project } from "../../../lib/portfolio-types";
import { SITE_URL } from "../../../lib/site";
import PortfolioSections from "../../components/PortfolioSections";
import PortfolioDetailShell from "../../components/PortfolioDetailShell";
import WhatsappIcon from "../../components/WhatsappIcon";
import ProjectWhatsappButton from "../../components/ProjectWhatsappButton";

export const revalidate = 3600;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  try {
    const { projects } = await getPortfolioSlugsServer();
    return projects.map((slug) => ({ slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try {
    const project = await getProyectoBySlugServer(slug);
    if (!project) return { title: "Proyecto no encontrado" };
    return {
      title: `${project.name} | Proyectos`,
      description: project.description,
      alternates: { canonical: `${SITE_URL}/proyectos/${project.slug}` },
      openGraph: {
        title: `${project.name} | Nexel`,
        description: project.description,
        url: `${SITE_URL}/proyectos/${project.slug}`,
        type: "website",
        ...(project.coverImage ? { images: [project.coverImage] } : {}),
      },
    };
  } catch {
    return { title: "Proyecto" };
  }
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;

  let project: Project | null = null;
  try {
    project = await getProyectoBySlugServer(slug);
  } catch (error) {
    console.error("Error cargando proyecto:", error);
  }

  if (!project) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.name,
    description: project.description,
    url: `${SITE_URL}/proyectos/${project.slug}`,
    genre: project.category,
    creator: {
      "@type": "Organization",
      name: "Nexel",
      url: SITE_URL,
    },
    ...(project.coverImage ? { image: project.coverImage } : {}),
    ...(project.url ? { sameAs: project.url } : {}),
  };

  // Página con secciones personalizadas
  if (project.hasContent && project.sections?.length) {
    return (
      <PortfolioDetailShell backHref="/proyectos" backLabel="Volver a proyectos">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <PortfolioSections
          sections={project.sections}
          context={{ type: "project", slug: project.slug, category: project.category }}
        />
      </PortfolioDetailShell>
    );
  }

  const statusDot =
    project.status === "production" ? "prod" : project.status === "development" ? "dev" : "maint";
  const statusLabel =
    project.status === "production"
      ? "En producción"
      : project.status === "development"
      ? "En desarrollo"
      : "En mantenimiento";

  return (
    <PortfolioDetailShell backHref="/proyectos" backLabel="Volver a proyectos">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Header */}
      <header className="pd-rise">
        <span className="pd-eyebrow">{project.category}</span>
        <h1 className="pd-h1">{project.name}</h1>
        <p className="pd-lead">{project.description}</p>

        <div className="pd-meta-row">
          <span className="pd-badge">
            <i className={`pd-dot ${statusDot}`} />
            {statusLabel}
          </span>
          <span className="pd-badge">{project.year}</span>
          {project.client && <span className="pd-badge">{project.client}</span>}
        </div>
      </header>

      {/* Cover image */}
      {project.coverImage && (
        <div className="pd-cover pd-rise-1">
          {project.coverLinkSlug ? (
            <Link href={`/proyectos/${project.coverLinkSlug}`} className="pd-img-link">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <picture>
                {project.coverImageMobile && (
                  <source media="(max-width: 768px)" srcSet={project.coverImageMobile} />
                )}
                <img src={project.coverImage} alt={project.name} loading="lazy" decoding="async" />
              </picture>
            </Link>
          ) : (
            /* eslint-disable-next-line @next/next/no-img-element */
            <picture>
              {project.coverImageMobile && (
                <source media="(max-width: 768px)" srcSet={project.coverImageMobile} />
              )}
              <img src={project.coverImage} alt={project.name} loading="lazy" decoding="async" />
            </picture>
          )}
        </div>
      )}

      {/* Tech stack */}
      {project.tags && project.tags.length > 0 && (
        <section className="pd-section pd-rise-2">
          <div className="pd-section-head">
            <h2 className="pd-h2">Tecnologías utilizadas</h2>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", justifyContent: "center" }}>
            {project.tags.map((tag) => (
              <span key={tag} className="pd-tag">{tag}</span>
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      {project.url && (
        <section className="pd-section pd-rise-3">
          <div className="pd-cta-panel">
            <h2 className="pd-h2">¿Te interesa un proyecto similar?</h2>
            <p className="pd-lead" style={{ margin: "0 auto" }}>
              Visita el proyecto en vivo o contáctanos para empezar el tuyo.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "14px", justifyContent: "center", marginTop: "36px" }}>
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="pd-btn-ghost"
              >
                <span className="material-icons-round" style={{ fontSize: "18px" }}>open_in_new</span>
                Ver proyecto en vivo
              </a>
              <ProjectWhatsappButton
                projectName={project.name}
                className="pd-btn"
              />
            </div>
          </div>
        </section>
      )}
    </PortfolioDetailShell>
  );
}
