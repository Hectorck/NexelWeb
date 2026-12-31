"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getPublishedBlogs } from "../../lib/blogs-db";
import { SITE_URL } from "../../lib/site";
import { PORTFOLIO_DETAIL_STYLES } from "../components/portfolio-detail-styles";
import { BLOG_CATEGORIES, type BlogCategory, type Blog } from "../../lib/blog-types";

// Componente para Schema.org CollectionPage
function BlogStructuredData({ blogs }: { blogs: Blog[] }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Blog de Nexelworks",
    description: "Artículos sobre desarrollo web, e-commerce, tiendas virtuales y tecnología en Ecuador",
    url: `${SITE_URL}/blogs`,
    publisher: {
      "@type": "Organization",
      name: "Nexelworks",
      url: SITE_URL,
      logo: { "@type": "ImageObject", url: `${SITE_URL}/img/nl.png` },
    },
    about: [
      {
        "@type": "Thing",
        name: "Desarrollo Web",
        description: "Artículos sobre desarrollo de sitios web y aplicaciones",
      },
      {
        "@type": "Thing",
        name: "E-commerce",
        description: "Guías sobre tiendas virtuales y comercio electrónico",
      },
      {
        "@type": "Thing",
        name: "Tecnología",
        description: "Noticias y tendencias tecnológicas",
      },
    ],
    hasPart: blogs.map((blog) => ({
      "@type": "BlogPosting",
      headline: blog.title,
      description: blog.description,
      url: `${SITE_URL}/blogs/${blog.slug || blog.id}`,
      datePublished: blog.createdAt?.toISOString?.() || blog.createdAt,
      author: blog.author || "Nexelworks",
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

const ArrowIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M12 5l7 7-7 7" />
  </svg>
);

export default function BlogsPage() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<BlogCategory | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const data = await getPublishedBlogs();
      setBlogs(data);
      setLoading(false);
    }
    load();
  }, []);

  const featured = blogs.find((b) => b.featured);
  const others = blogs.filter((b) => !b.featured);

  // Filtrar blogs por categoría seleccionada
  const filteredBlogs = selectedCategory
    ? others.filter((b) => b.category === selectedCategory)
    : others;

  // Obtener categorías que tienen blogs
  const categoriesWithBlogs = BLOG_CATEGORIES.filter((cat) =>
    others.some((b) => b.category === cat.id)
  );

  // Si solo hay 1 categoría, mostrar directamente los blogs sin cards de categorías
  const shouldShowCategories = categoriesWithBlogs.length >= 2;
  const defaultCategory = categoriesWithBlogs.length === 1 ? categoriesWithBlogs[0].id : null;

  // Si hay solo 1 categoría y no se ha seleccionado ninguna, usar esa por defecto
  const displayCategory = selectedCategory || (defaultCategory && !shouldShowCategories ? defaultCategory : null);
  const displayBlogs = displayCategory
    ? others.filter((b) => b.category === displayCategory)
    : others;

  return (
    <div className="pd-root">
      <style>{PORTFOLIO_DETAIL_STYLES}</style>
      <BlogStructuredData blogs={blogs} />
      <div className="pd-wrap" style={{ paddingTop: "88px" }}>

        {/* Header */}
        <header className="pd-rise">
          <span className="pd-eyebrow">Blog</span>
          <h1 className="pd-h1">Ideas, tutoriales y novedades</h1>
          <p className="pd-lead">
            Artículos sobre desarrollo web, e-commerce, marketplaces y tecnología
            escritos por el equipo de Nexel.
          </p>
        </header>

        {loading ? (
          <div className="pd-section">
            <div className="pd-empty">
              <p className="pd-lead">Cargando artículos...</p>
            </div>
          </div>
        ) : blogs.length === 0 ? (
          <div className="pd-section">
            <div className="pd-empty">
              <span className="material-icons-round" style={{ fontSize: "56px", color: "#3a3838" }}>article</span>
              <h2 className="pd-h2">Próximamente</h2>
              <p className="pd-lead" style={{ marginBottom: "8px" }}>
                Estamos escribiendo nuestros primeros artículos. Vuelve pronto.
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Blog destacado */}
            {featured && (
              <section className="pd-section">
                <h2 className="pd-h2" style={{ marginBottom: "24px" }}>Destacado</h2>
                <Link
                  href={`/blogs/${featured.slug || featured.id}`}
                  className="pd-feature"
                  style={{ gridColumn: "1 / -1" }}
                >
                  <span className="pd-feature-icon">
                    <span className="material-icons-round">star</span>
                  </span>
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
                  <h2>{featured.title}</h2>
                  <p>{featured.description}</p>
                  <div className="pd-feature-foot">
                    <span />
                    <span className="pd-feature-go">
                      Leer más <ArrowIcon />
                    </span>
                  </div>
                </Link>
              </section>
            )}

            {/* Categorías - solo si hay 2 o más */}
            {shouldShowCategories && !selectedCategory && (
              <section className="pd-section">
                <h2 className="pd-h2" style={{ marginBottom: "24px" }}>Explorar por categoría</h2>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "20px" }}>
                  {categoriesWithBlogs.map((cat) => {
                    const count = others.filter((b) => b.category === cat.id).length;
                    return (
                      <button
                        key={cat.id}
                        onClick={() => setSelectedCategory(cat.id)}
                        style={{
                          backgroundColor: "#1a1a1a",
                          border: "1px solid rgba(255,255,255,0.1)",
                          borderRadius: "16px",
                          padding: "24px",
                          textAlign: "left",
                          cursor: "pointer",
                          transition: "all 0.2s",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = "translateY(-4px)";
                          e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.3)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = "translateY(0)";
                          e.currentTarget.style.boxShadow = "none";
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
                          <span className="material-icons-round" style={{ fontSize: "32px", color: "#f5b942" }}>
                            {cat.icon}
                          </span>
                          <span style={{ fontSize: "28px", fontWeight: "600", color: "#fff" }}>
                            {count}
                          </span>
                        </div>
                        <h3 style={{ fontSize: "18px", fontWeight: "600", color: "#fff", marginBottom: "4px" }}>
                          {cat.label}
                        </h3>
                        <p style={{ fontSize: "14px", color: "#888" }}>
                          {cat.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Blogs - cuando hay 1 categoría o después de seleccionar una */}
            {(displayCategory || selectedCategory || !shouldShowCategories) && (
              <section className="pd-section">
                {selectedCategory && (
                  <button
                    onClick={() => setSelectedCategory(null)}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "8px",
                      fontSize: "14px",
                      marginBottom: "24px",
                      color: "#f5b942",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                    }}
                  >
                    <span className="material-icons-round">arrow_back</span>
                    Volver a categorías
                  </button>
                )}
                {displayCategory && !selectedCategory && (
                  <h2 className="pd-h2" style={{ marginBottom: "24px" }}>
                    {BLOG_CATEGORIES.find((c) => c.id === displayCategory)?.label}
                  </h2>
                )}
                {selectedCategory && (
                  <h2 className="pd-h2" style={{ marginBottom: "24px" }}>
                    {BLOG_CATEGORIES.find((c) => c.id === selectedCategory)?.label}
                  </h2>
                )}
                {!displayCategory && !selectedCategory && !shouldShowCategories && (
                  <h2 className="pd-h2" style={{ marginBottom: "24px" }}>
                    Todos los artículos
                  </h2>
                )}
                {displayBlogs.length === 0 ? (
                  <div className="pd-empty">
                    <p className="pd-lead">No hay artículos en esta categoría.</p>
                  </div>
                ) : (
                  <div className="pd-grid">
                    {displayBlogs.map((blog) => (
                      <Link
                        key={blog.id}
                        href={`/blogs/${blog.slug || blog.id}`}
                        className="pd-feature"
                      >
                        <span className="pd-feature-icon">
                          <span className="material-icons-round">article</span>
                        </span>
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
                )}
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
