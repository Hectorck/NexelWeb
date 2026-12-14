import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  getBlogByIdServer,
  getBlogBySlugServer,
  getPublishedBlogsServer,
} from "../../../lib/blogs-db-server";
import { SITE_URL } from "../../../lib/site";
import Link from "next/link";

interface Props {
  params: Promise<{ id: string }>;
}

async function findBlog(id: string) {
  try {
    return (await getBlogBySlugServer(id)) || (await getBlogByIdServer(id));
  } catch (error) {
    console.error("Error cargando blog:", error);
    return null;
  }
}

export async function generateStaticParams() {
  try {
    const blogs = await getPublishedBlogsServer();
    return blogs
      .filter((blog) => blog.slug)
      .map((blog) => ({
        id: blog.slug,
      }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const blog = await findBlog(id);
  if (!blog) return { title: "Artículo no encontrado" };

  const url = `${SITE_URL}/blogs/${blog.slug || blog.id}`;
  const imageBlock = blog.blocks?.find((b) => b.type === "image" && b.url);

  return {
    title: blog.title,
    description: blog.description,
    alternates: { canonical: url },
    openGraph: {
      title: blog.title,
      description: blog.description,
      url,
      type: "article",
      ...(imageBlock?.type === "image" ? { images: [imageBlock.url] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: blog.title,
      description: blog.description,
    },
  };
}

export default async function BlogPage({ params }: Props) {
  // Buscar por slug (el parámetro 'id' contiene el slug de la URL)
  const { id } = await params;
  const blog = await findBlog(id);

  if (!blog) {
    notFound();
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: blog.title,
    description: blog.description,
    url: `${SITE_URL}/blogs/${blog.slug || blog.id}`,
    inLanguage: "es-EC",
    publisher: {
      "@type": "Organization",
      name: "Nexel",
      url: SITE_URL,
    },
  };

  return (
    <main className="min-h-screen py-20 px-4 md:px-8" style={{ background: "var(--bg)", color: "var(--text)" }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="max-w-4xl mx-auto">
        {/* Back button */}
        <Link 
          href="/blogs"
          className="inline-flex items-center gap-2 mb-8 text-sm font-medium hover:opacity-70 transition-opacity"
          style={{ color: "var(--textSecondary)" }}
        >
          <span className="material-icons-round text-base">arrow_back</span>
          Volver al blog
        </Link>

        {/* Blog Header */}
        <div className="mb-12">
          {blog.featured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 text-amber-400 px-3 py-1 text-xs font-semibold mb-4">
              <span className="material-icons-round text-sm">star</span>
              Artículo destacado
            </span>
          )}
          
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            {blog.title}
          </h1>
          
          <p className="text-xl leading-relaxed" style={{ color: "var(--textSecondary)" }}>
            {blog.description}
          </p>
        </div>

        {/* Blog Content */}
        <div className="prose prose-invert max-w-none">
          {blog.blocks && blog.blocks.length > 0 ? (
            blog.blocks.map((block: any, index: number) => (
              <div key={block.id || index} style={block.style || {}}>
                {block.type === "subtitle" && (
                  <h2 style={{ 
                    fontSize: block.style?.fontSize || "24px",
                    color: block.style?.color || "var(--text)",
                    fontWeight: block.style?.fontWeight || "bold",
                    textDecoration: block.style?.textDecoration || "none",
                    paddingBlock: block.style?.paddingBlock || "16px",
                  }}>
                    {block.text}
                  </h2>
                )}
                
                {block.type === "paragraph" && (
                  <p style={{ 
                    fontSize: block.style?.fontSize || "16px",
                    color: block.style?.color || "var(--text)",
                    paddingBlock: block.style?.paddingBlock || "8px",
                    backgroundColor: block.style?.backgroundColor || "transparent",
                  }}>
                    {block.text}
                  </p>
                )}
                
                {block.type === "image" && (
                  <figure style={{ 
                    margin: "24px 0",
                    borderRadius: block.style?.borderRadius || "0",
                    paddingBlock: block.style?.paddingBlock || "0",
                  }}>
                    <img 
                      src={block.url} 
                      alt={block.alt || ""}
                      loading="lazy"
                      decoding="async"
                      style={{ 
                        width: "100%",
                        borderRadius: block.style?.borderRadius || "0",
                      }}
                    />
                    {block.caption && (
                      <figcaption style={{ 
                        fontSize: "14px",
                        color: "var(--textSecondary)",
                        textAlign: "center",
                        marginTop: "8px",
                      }}>
                        {block.caption}
                      </figcaption>
                    )}
                  </figure>
                )}
                
                {block.type === "button" && (
                  <div style={{ margin: "24px 0" }}>
                    {block.action === "whatsapp" && block.whatsappPhone ? (
                      <a
                        href={`https://wa.me/${block.whatsappPhone}?text=${encodeURIComponent(block.whatsappMessage || "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all hover:scale-105"
                        style={{
                          backgroundColor: block.style?.backgroundColor || "#25D366",
                          color: "#fff",
                        }}
                      >
                        <span className="material-icons-round">whatsapp</span>
                        {block.label}
                      </a>
                    ) : block.action === "link" && block.url ? (
                      <a
                        href={block.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all hover:scale-105"
                        style={{
                          backgroundColor: block.style?.backgroundColor || "#00bfff",
                          color: "#fff",
                        }}
                      >
                        {block.label}
                        <span className="material-icons-round">open_in_new</span>
                      </a>
                    ) : null}
                  </div>
                )}
              </div>
            ))
          ) : (
            <p style={{ color: "var(--textSecondary)" }}>
              Este artículo no tiene contenido aún.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
