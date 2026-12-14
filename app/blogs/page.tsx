import Link from "next/link";
import type { Metadata } from "next";
import { getPublishedBlogsServer } from "../../lib/blogs-db-server";
import { SITE_URL } from "../../lib/site";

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
    <main className="min-h-screen py-20 px-4 md:px-8" style={{ background: "var(--bg)", color: "var(--text)" }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Nuestro Blog
          </h1>
          <p className="text-lg max-w-2xl mx-auto" style={{ color: "var(--textSecondary)" }}>
            Artículos, tutoriales y novedades sobre desarrollo web, e-commerce y tecnología
          </p>
        </div>

        {/* Grid de blogs */}
        {blogs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {blogs.map((blog) => (
              <Link
                key={blog.id}
                href={`/blogs/${blog.slug || blog.id}`}
                className="group"
              >
                <div
                  className="rounded-2xl overflow-hidden border transition-all hover:shadow-xl hover:scale-105"
                  style={{
                    borderColor: "rgba(255,255,255,0.1)",
                    background: "rgba(255,255,255,0.03)",
                  }}
                >
                  {/* Featured badge */}
                  {blog.featured && (
                    <div className="absolute top-4 right-4 z-10">
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 text-white px-3 py-1 text-xs font-semibold">
                        <span className="material-icons-round text-sm">star</span>
                        Destacado
                      </span>
                    </div>
                  )}

                  {/* Contenido */}
                  <div className="p-6">
                    <h2 className="text-xl font-bold mb-3 group-hover:text-[#00bfff] transition-colors">
                      {blog.title}
                    </h2>

                    <p
                      className="text-sm leading-relaxed mb-4 line-clamp-3"
                      style={{ color: "var(--textSecondary)" }}
                    >
                      {blog.description}
                    </p>

                    <div className="flex items-center gap-2 text-sm font-medium" style={{ color: "#00bfff" }}>
                      <span>Leer más</span>
                      <span className="material-icons-round text-base">arrow_forward</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-lg" style={{ color: "var(--textSecondary)" }}>
              No hay artículos publicados en este momento.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
