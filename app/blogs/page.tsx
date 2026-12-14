import Link from "next/link";
import type { Metadata } from "next";
import { getPublishedBlogsServer } from "../../lib/blogs-db-server";
import { SITE_URL } from "../../lib/site";
import { PORTFOLIO_DETAIL_STYLES } from "../components/portfolio-detail-styles";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Blog — Desarrollo web, e-commerce y tecnología",
  description:
    "Artículos, tutoriales y novedades sobre desarrollo web, e-commerce, marketplaces y tecnología por Nexel.",
  alternates: { canonical: `${SITE_URL}/blogs` },
  openGraph: {
    title: "Blog | Nexel",
    description:
      "Artículos y novedades sobre desarrollo web, e-commerce y tecnología.",
    url: `${SITE_URL}/blogs`,
    type: "website",
  },
};

const ArrowIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M12 5l7 7-7 7" />
  </svg>
);

export default async function BlogsPage() {
  const blogs = await getPublishedBlogsServer();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "Blog de Nexel",
    url: `${SITE_URL}/blogs`,
    inLanguage: "es-EC",
    publisher: {
      "@type": "Organization",
      name: "Nexel",
      url: SITE_URL,
    },
    blogPost: blogs.map((b) => ({
      "@type": "BlogPosting",
      headline: b.title,
      description: b.description,
      url: `${SITE_URL}/blogs/${b.slug || b.id}`,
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
          <span className="pd-eyebrow">Blog</span>
          <h1 className="pd-h1">Ideas, tutoriales y novedades</h1>
          <p className="pd-lead">
            Artículos sobre desarrollo web, e-commerce, marketplaces y tecnología
            escritos por el equipo de Nexel.
          </p>
        </header>

        {/* Grid de blogs */}
        <section className="pd-section">
          {blogs.length > 0 ? (
            <div className="pd-grid">
              {blogs.map((blog) => (
                <Link
                  key={blog.id}
                  href={`/blogs/${blog.slug || blog.id}`}
                  className="pd-feature"
                >
                  <span className="pd-feature-icon">
                    <span className="material-icons-round">article</span>
                  </span>
                  {blog.featured && (
                    <span
                      className="pd-tag"
                      style={{
                        alignSelf: "flex-start",
                        marginBottom: "14px",
                        borderColor: "rgba(245,185,66,0.4)",
                        color: "#f5b942",
                      }}
                    >
                      <span className="material-icons-round" style={{ fontSize: "13px" }}>star</span>
                      Destacado
                    </span>
                  )}
                  {!blog.featured && <span style={{ marginBottom: "14px" }} />}
                  <h2>{blog.title}</h2>
                  <p>{blog.description}</p>
                  <div className="pd-feature-foot">
                    <span />
                    <span className="pd-feature-go">
                      Leer más <ArrowIcon />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="pd-empty">
              <span className="material-icons-round" style={{ fontSize: "56px", color: "#3a3838" }}>article</span>
              <h2 className="pd-h2">Próximamente</h2>
              <p className="pd-lead" style={{ marginBottom: "8px" }}>
                Estamos escribiendo nuestros primeros artículos. Vuelve pronto.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
