import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  getBlogByIdServer,
  getBlogBySlugServer,
  getPublishedBlogsServer,
} from "../../../lib/blogs-db-server";
import { SITE_URL } from "../../../lib/site";
import PortfolioDetailShell from "../../components/PortfolioDetailShell";
import WhatsappIcon from "../../components/WhatsappIcon";

export const revalidate = 3600;

interface Props {
  params: Promise<{ id: string }>;
}

/** Convierte *texto* en <strong> negrita dentro de párrafos/subtítulos. */
function renderInline(text: string): ReactNode[] {
  return text.split(/(\*[^*\n]+\*)/g).map((part, i) =>
    part.length > 2 && part.startsWith("*") && part.endsWith("*") ? (
      <strong key={i}>{part.slice(1, -1)}</strong>
    ) : (
      part
    )
  );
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
    <PortfolioDetailShell backHref="/blogs" backLabel="Volver al blog">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <article className="blog-wide" style={{ maxWidth: "1060px", margin: "0 auto", width: "100%" }}>
        {/* Header */}
        <header className="pd-rise">
          {blog.featured && (
            <span className="pd-tag" style={{ borderColor: "rgba(245,185,66,0.4)", color: "#f5b942", marginBottom: "18px" }}>
              <span className="material-icons-round" style={{ fontSize: "13px" }}>star</span>
              Artículo destacado
            </span>
          )}
          <h1 className="pd-h1">{blog.title}</h1>
          <p className="pd-lead">{blog.description}</p>
        </header>

        {/* Contenido */}
        <div className="pd-section">
          {blog.blocks && blog.blocks.length > 0 ? (
            blog.blocks.map((block: any, index: number) => (
              <div key={block.id || index} style={block.type === "button" ? {} : block.style || {}}>
                {block.type === "subtitle" && (() => {
                  const Tag = (`h${block.level || 2}`) as "h1" | "h2" | "h3" | "h4";
                  return (
                    <Tag
                      className="pd-h2"
                      style={{
                        fontSize: block.style?.fontSize || (block.level === 1 ? "2.1rem" : block.level === 4 ? "1.15rem" : block.level === 3 ? "1.3rem" : "1.5rem"),
                        color: block.style?.color || "#f3f1f0",
                        fontWeight: block.style?.fontWeight || "700",
                        textDecoration: block.style?.textDecoration || "none",
                        paddingBlock: block.style?.paddingBlock || "16px",
                      }}
                    >
                      {renderInline(block.text)}
                    </Tag>
                  );
                })()}

                {block.type === "paragraph" && (
                  <p
                    className="pd-body"
                    style={{
                      fontSize: block.style?.fontSize || "1.02rem",
                      color: block.style?.color || "#b9b5b4",
                      paddingBlock: block.style?.paddingBlock || "8px",
                      backgroundColor: block.style?.backgroundColor || "transparent",
                    }}
                  >
                    {renderInline(block.text)}
                  </p>
                )}

                {block.type === "image" && (
                  <figure
                    style={{
                      margin: "28px 0",
                      borderRadius: block.style?.borderRadius || "16px",
                      overflow: "hidden",
                      paddingBlock: block.style?.paddingBlock || "0",
                    }}
                  >
                    {block.projectSlug ? (
                      <Link href={`/proyectos/${block.projectSlug}`} className="pd-img-link block">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={block.url}
                          alt={block.alt || ""}
                          loading="lazy"
                          decoding="async"
                          style={{
                            width: "100%",
                            display: "block",
                            borderRadius: block.style?.borderRadius || "16px",
                          }}
                        />
                      </Link>
                    ) : (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={block.url}
                        alt={block.alt || ""}
                        loading="lazy"
                        decoding="async"
                        style={{
                          width: "100%",
                          display: "block",
                          borderRadius: block.style?.borderRadius || "16px",
                        }}
                      />
                    )}
                    {block.caption && (
                      <figcaption className="pd-muted" style={{ fontSize: "0.9rem", textAlign: "center", marginTop: "10px" }}>
                        {block.caption}
                      </figcaption>
                    )}
                  </figure>
                )}

                {block.type === "button" && (
                  <div style={{ margin: "28px 0", display: "flex", justifyContent: "center" }}>
                    {(() => {
                      const btnStyle: CSSProperties = {
                        backgroundColor: block.style?.backgroundColor || (block.action === "whatsapp" ? "#25D366" : "#00bfff"),
                        color: block.style?.color || "#04141a",
                        fontSize: block.style?.fontSize || undefined,
                        borderRadius: block.style?.borderRadius || undefined,
                        padding: block.style?.paddingBlock || block.style?.paddingInline
                          ? `${block.style?.paddingBlock || "15px"} ${block.style?.paddingInline || "32px"}`
                          : undefined,
                        width: "fit-content",
                      };
                      if (block.action === "whatsapp" && block.whatsappPhone) {
                        return (
                          <a
                            href={`https://wa.me/${block.whatsappPhone}?text=${encodeURIComponent(block.whatsappMessage || "")}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="pd-btn"
                            style={btnStyle}
                          >
                            <WhatsappIcon size={20} />
                            {block.label}
                          </a>
                        );
                      }
                      if (block.action === "link" && block.url) {
                        return (
                          <a
                            href={block.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="pd-btn"
                            style={btnStyle}
                          >
                            {block.label}
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0 }}>
                              <path d="M7 17L17 7M9 7h8v8" />
                            </svg>
                          </a>
                        );
                      }
                      return null;
                    })()}
                  </div>
                )}
              </div>
            ))
          ) : (
            <p className="pd-muted">Este artículo no tiene contenido aún.</p>
          )}
        </div>
      </article>
    </PortfolioDetailShell>
  );
}
