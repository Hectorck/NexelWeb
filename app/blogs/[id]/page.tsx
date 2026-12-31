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
import BlogWhatsappButton from "../../components/BlogWhatsappButton";
import CompositeVideo from "../../components/CompositeVideo";

export const revalidate = 3600;

interface Props {
  params: Promise<{ id: string }>;
}

/** Convierte *texto* en <strong> negrita dentro de párrafos/subtítulos. */
function renderInline(text: string): ReactNode[] {
  if (!text) return [];
  return text.split(/(\*[^*\n]+\*)/g).map((part, i) =>
    part.length > 2 && part.startsWith("*") && part.endsWith("*") ? (
      <strong key={i}>{part.slice(1, -1)}</strong>
    ) : (
      part
    )
  );
}

/** Convierte saltos de línea en múltiples párrafos. */
function renderParagraphs(text: string, style: CSSProperties, className: string, keyBase: string): ReactNode[] {
  if (!text) return [];
  const paragraphs = text.split(/\n+/).filter(p => p.trim() !== "");
  return paragraphs.map((para, i) => (
    <p
      key={`${keyBase}-${i}`}
      className={className}
      style={style}
    >
      {renderInline(para)}
    </p>
  ));
}

function toISODate(value: unknown): string | undefined {
  if (!value) return undefined;
  if (typeof value === "string") return value;
  const v = value as { toDate?: () => Date };
  if (typeof v.toDate === "function") return v.toDate().toISOString();
  const d = new Date(value as string | number | Date);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
}

function formatDateEs(iso: string): string {
  return new Date(iso).toLocaleDateString("es-EC", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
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
  const authorName = blog.author || "Nexel";

  // Use SEO fields if available, otherwise fall back to blog title/description
  const seoTitle = (blog as any).seoTitle || blog.title;
  const seoDescription = (blog as any).seoDescription || blog.description;

  return {
    title: seoTitle,
    description: seoDescription,
    alternates: { canonical: url },
    openGraph: {
      title: seoTitle,
      description: seoDescription,
      url,
      type: "article",
      ...(imageBlock?.type === "image" ? { images: [imageBlock.url] } : {}),
      publishedTime: toISODate(blog.createdAt),
      modifiedTime: toISODate(blog.updatedAt) || toISODate(blog.createdAt),
      authors: [authorName],
    },
    twitter: {
      card: "summary_large_image",
      title: seoTitle,
      description: seoDescription,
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

  const pageUrl = `${SITE_URL}/blogs/${blog.slug || blog.id}`;
  const imageBlock = blog.blocks?.find((b: any) => b.type === "image" && b.url);
  const datePublished = toISODate(blog.createdAt);
  const dateModified = toISODate(blog.updatedAt) || datePublished;
  const authorName = blog.author || "Nexel";

  // Extraer todas las imágenes del blog para JSON-LD
  const blogImages = blog.blocks
    ?.filter((b: any) => b.type === "image" && b.url)
    .map((b: any, index: number) => ({
      "@type": "ImageObject",
      url: b.url,
      caption: b.caption || `Imagen ${index + 1} del blog`,
      alt: b.alt || blog.title,
    })) || [];

  // Extraer botones con acciones para JSON-LD
  const blogActions = blog.blocks
    ?.filter((b: any) => b.type === "button")
    .map((b: any) => {
      if (b.action === "whatsapp" && b.whatsappPhone) {
        return {
          "@type": "Action",
          name: b.label || "Contactar por WhatsApp",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `https://wa.me/${b.whatsappPhone}${b.whatsappMessage ? `?text=${encodeURIComponent(b.whatsappMessage)}` : ""}`,
            actionPlatform: ["http://schema.org/DesktopWebPlatform", "http://schema.org/MobileWebPlatform"],
          },
        };
      }
      if (b.action === "link" && b.url) {
        return {
          "@type": "Action",
          name: b.label || "Visitar enlace",
          target: {
            "@type": "EntryPoint",
            urlTemplate: b.url,
            actionPlatform: ["http://schema.org/DesktopWebPlatform", "http://schema.org/MobileWebPlatform"],
          },
        };
      }
      return null;
    })
    .filter(Boolean) || [];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: blog.title,
        description: blog.description,
        url: pageUrl,
        mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl },
        inLanguage: "es-EC",
        ...(imageBlock?.type === "image" ? { image: imageBlock.url } : {}),
        ...(blogImages.length > 0 ? { image: blogImages.map((img: any) => img.url) } : {}),
        ...(datePublished ? { datePublished } : {}),
        ...(dateModified ? { dateModified } : {}),
        author:
          authorName === "Nexel"
            ? { "@type": "Organization", name: "Nexel", url: SITE_URL }
            : { "@type": "Person", name: authorName },
        publisher: {
          "@type": "Organization",
          name: "Nexel",
          url: SITE_URL,
          logo: { "@type": "ImageObject", url: `${SITE_URL}/img/nl.png` },
        },
        ...(blogImages.length > 0 ? { about: blogImages } : {}),
        ...(blogActions.length > 0 ? { potentialAction: blogActions } : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blogs` },
          { "@type": "ListItem", position: 3, name: blog.title, item: pageUrl },
        ],
      },
      ...(blogImages.map((img: any, index: number) => ({
        "@type": "ImageObject",
        "@id": `${pageUrl}#image-${index}`,
        url: img.url,
        caption: img.caption,
        contentUrl: img.url,
      }))),
    ],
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
          <p className="pd-muted" style={{ marginTop: "20px", fontSize: "0.85rem" }}>
            Por <strong style={{ color: "#d6d2d1", fontWeight: 600 }}>{authorName}</strong>
            {datePublished && <> · Publicado el {formatDateEs(datePublished)}</>}
            {dateModified && dateModified.slice(0, 10) !== (datePublished || "").slice(0, 10) && (
              <> · Actualizado el {formatDateEs(dateModified)}</>
            )}
          </p>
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
                  <div>
                    {renderParagraphs(
                      block.text,
                      {
                        fontSize: block.style?.fontSize || "1.02rem",
                        color: block.style?.color || "#b9b5b4",
                        paddingBlock: block.style?.paddingBlock || "8px",
                        backgroundColor: block.style?.backgroundColor || "transparent",
                      },
                      "pd-body",
                      `${block.id || index}`
                    )}
                  </div>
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
                          alt={block.alt || block.caption || `Imagen relacionada con ${blog.title}`}
                          title={block.caption || block.alt || blog.title}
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
                        alt={block.alt || block.caption || `Imagen del blog: ${blog.title}`}
                        title={block.caption || block.alt || blog.title}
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

                {block.type === "video" && (
                  <figure style={{ margin: "28px 0" }}>
                    {block.url && (
                      <CompositeVideo url={block.url} mobileUrl={block.composite ? block.mobileUrl : undefined} borderRadius={block.style?.borderRadius || "16px"} />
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
                          <BlogWhatsappButton
                            phone={block.whatsappPhone}
                            message={block.whatsappMessage || ""}
                            label={block.label}
                            className="pd-btn"
                            style={btnStyle}
                            blogTitle={blog.title}
                          />
                        );
                      }
                      if (block.action === "link" && block.url) {
                        return (
                          <a
                            href={block.url}
                            target="_blank"
                            rel="noopener noreferrer nofollow"
                            aria-label={block.label || "Enlace externo"}
                            title={block.label || "Abrir enlace en nueva pestaña"}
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

                {block.type === "table" && (() => {
                  const borderColor = block.borderColor || "#e5e7eb";
                  const borderWidth = block.borderWidth || "1px";
                  const borderStyle = block.showBorders ? `${borderWidth} solid ${borderColor}` : "none";
                  const isComparative = block.isComparative || false;
                  const firstColumnLabel = block.firstColumnLabel || "Apartado";
                  const headers = block.headers || [];
                  const rows = block.rows || [];
                  const rowLabels = block.rowLabels || [];

                  const thStyle = {
                    padding: "12px",
                    textAlign: "left" as const,
                    ...(block.showBorders ? { border: borderStyle } : {}),
                    backgroundColor: block.headerStyle?.backgroundColor || "#f9fafb",
                    color: block.headerStyle?.color || "#111827",
                    fontSize: block.headerStyle?.fontSize || "14px",
                    fontWeight: "600",
                  };
                  const tdStyle = {
                    padding: "12px",
                    ...(block.showBorders ? { border: borderStyle } : {}),
                    color: block.cellStyle?.color || "#374151",
                    fontSize: block.cellStyle?.fontSize || "13px",
                  };
                  const firstColStyle = {
                    ...tdStyle,
                    backgroundColor: block.headerStyle?.backgroundColor || "#f9fafb",
                    color: block.headerStyle?.color || "#111827",
                    fontWeight: "600",
                  };

                  return (
                    <table
                      style={{
                        width: "100%",
                        borderCollapse: "collapse",
                        margin: "28px 0",
                        backgroundColor: block.backgroundColor || "#ffffff",
                        ...(block.showBorders ? { border: borderStyle } : {}),
                      }}
                    >
                      <thead>
                        <tr>
                          {isComparative && <th style={thStyle}>{firstColumnLabel}</th>}
                          {headers.map((header: string, hIndex: number) => (
                            <th key={hIndex} style={thStyle}>
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((row: string[], rIndex: number) => (
                          <tr key={rIndex}>
                            {isComparative && (
                              <td style={firstColStyle}>
                                {rowLabels[rIndex] || `${firstColumnLabel} ${rIndex + 1}`}
                              </td>
                            )}
                            {row.map((cell: string, cIndex: number) => (
                              <td key={cIndex} style={tdStyle}>
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  );
                })()}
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
