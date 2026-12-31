"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import WhatsappIcon from "@/app/components/WhatsappIcon";
import CompositeVideo from "@/app/components/CompositeVideo";
import type { Blog, BlogBlock } from "@/lib/blog-types";
import { analyticsEvents } from "@/lib/analytics";

export type BlogPreviewProps = {
  blog: Blog;
  device: "desktop" | "mobile";
};

function renderInline(text: string): React.ReactNode[] {
  if (!text) return [];
  return text.split(/(\*[^*\n]+\*)/g).map((part, i) =>
    part.length > 2 && part.startsWith("*") && part.endsWith("*") ? (
      <strong key={i}>{part.slice(1, -1)}</strong>
    ) : (
      part
    )
  );
}

function renderParagraphs(text: string, style: React.CSSProperties, className: string, keyBase: string): React.ReactNode[] {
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

/**
 * Tabla adaptable según el ancho REAL de su contenedor (container queries),
 * así funciona igual en la vista previa "mobile" y en un teléfono de verdad.
 * - En móvil: tabla con scroll horizontal, muestra 2.5 columnas
 * - En desktop: tabla normal sin restricciones
 */
function ResponsiveTable({ block }: { block: any }) {
  const headers: string[] = block.headers || [];
  const rows: string[][] = block.rows || [];
  const rowLabels: string[] = block.rowLabels || [];
  const isComparative = !!block.isComparative;
  const firstColumnLabel = block.firstColumnLabel || "Apartado";
  const columns = isComparative
    ? Math.max(headers.length + 1, ...rows.map((row) => row.length + 1), 0)
    : Math.max(headers.length, ...rows.map((row) => row.length), 0);
  if (columns === 0) return null;

  const line = `${block.borderWidth || "1px"} solid ${block.borderColor || "#e5e7eb"}`;
  const cellBorder = block.showBorders ? line : undefined;
  const background = block.backgroundColor || "#ffffff";
  const headBackground = block.headerStyle?.backgroundColor || "#f9fafb";
  const headColor = block.headerStyle?.color || "#111827";
  const headSize = block.headerStyle?.fontSize || "14px";
  const textColor = block.cellStyle?.color || "#374151";
  const textSize = block.cellStyle?.fontSize || "13px";
  const wrap: React.CSSProperties = { overflowWrap: "anywhere" };

  return (
    <div className="not-prose my-7 w-full min-w-0 max-w-full [container-type:inline-size]">
      <div
        className="w-full max-w-full overflow-x-auto rounded-xl [@container(min-width:540px)]:overflow-x-visible"
        style={{
          border: cellBorder,
          backgroundColor: background
        }}
      >
        <table
          className="m-0 border-collapse"
          style={{
            width: columns > 2 ? "auto" : "100%",
            minWidth: columns > 2 ? "100%" : "auto"
          }}
        >
          {headers.length > 0 && (
            <thead>
              <tr>
                {isComparative && (
                  <th
                    className="p-3 text-left align-bottom font-semibold"
                    style={{ border: cellBorder, backgroundColor: headBackground, color: headColor, fontSize: headSize }}
                  >
                    {firstColumnLabel}
                  </th>
                )}
                {headers.map((header, hIndex) => (
                  <th
                    key={hIndex}
                    className="p-3 text-left align-bottom font-semibold"
                    style={{ border: cellBorder, backgroundColor: headBackground, color: headColor, fontSize: headSize }}
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {rows.map((row, rIndex) => (
              <tr key={rIndex}>
                {isComparative && (
                  <td
                    className="p-3 align-top font-semibold"
                    style={{ ...wrap, border: cellBorder, backgroundColor: headBackground, color: headColor, fontSize: textSize }}
                  >
                    {rowLabels[rIndex] || `${firstColumnLabel} ${rIndex + 1}`}
                  </td>
                )}
                {row.map((cell, cIndex) => (
                  <td
                    key={cIndex}
                    className="p-3 align-top"
                    style={{ ...wrap, border: cellBorder, color: textColor, fontSize: textSize }}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function renderBlock(block: BlogBlock, index: number, blogTitle: string) {
  if (block.type === "subtitle") {
    const style: React.CSSProperties = {
      color: block.style?.color,
      fontSize: block.style?.fontSize,
      fontWeight: (block.style?.fontWeight as any) || "600",
      textDecoration: block.style?.textDecoration,
    };
    const Tag = (`h${block.level || 2}`) as "h1" | "h2" | "h3" | "h4";
    return (
      <Tag
        key={block.id || index}
        className="font-semibold mt-8 mb-4 text-slate-900 dark:text-white scroll-m-20"
        style={style}
      >
        {renderInline(block.text)}
      </Tag>
    );
  }

  if (block.type === "paragraph") {
    const style: React.CSSProperties = {
      color: block.style?.color,
      fontSize: block.style?.fontSize,
      paddingBlock: block.style?.paddingBlock,
      backgroundColor: block.style?.backgroundColor,
    };
    // Aplicar estilos inline con !important para sobrescribir clases de Tailwind
    const inlineStyle: React.CSSProperties = {
      ...style,
      ...(block.style?.fontSize && { fontSize: `${block.style.fontSize} !important` }),
      ...(block.style?.color && { color: `${block.style.color} !important` }),
      ...(block.style?.backgroundColor && { backgroundColor: `${block.style.backgroundColor} !important` }),
    };
    return (
      <div key={block.id || index}>
        {renderParagraphs(
          block.text,
          inlineStyle,
          "text-base leading-7 mb-6 text-slate-700 dark:text-slate-300",
          `${block.id || index}`
        )}
      </div>
    );
  }

  if (block.type === "image") {
    const style: React.CSSProperties = {
      borderRadius: block.style?.borderRadius,
      padding: block.style?.paddingBlock,
    };
    const altText = block.alt || block.caption || "Imagen del blog";
    return (
      <figure
        key={block.id || index}
        className="my-8 flex flex-col items-center"
        style={style}
      >
        {block.url &&
          (block.projectSlug ? (
            <Link href={`/proyectos/${block.projectSlug}`} className="block w-full">
              <Image
                src={block.url}
                alt={altText}
                title={block.caption || block.alt}
                width={800}
                height={400}
                className="w-full rounded-lg max-h-96 object-cover shadow-md"
                sizes="(max-width: 768px) 100vw, 800px"
                loading="lazy"
              />
            </Link>
          ) : (
            <Image
              src={block.url}
              alt={altText}
              title={block.caption || block.alt}
              width={800}
              height={400}
              className="w-full rounded-lg max-h-96 object-cover shadow-md"
              sizes="(max-width: 768px) 100vw, 800px"
              loading="lazy"
            />
          ))}
        {block.caption && (
          <figcaption className="mt-3 text-sm text-slate-500 dark:text-slate-400 text-center">
            {block.caption}
          </figcaption>
        )}
      </figure>
    );
  }

  if (block.type === "button") {
    const style: React.CSSProperties = {
      backgroundColor: block.style?.backgroundColor || "#00bfff",
      color: block.style?.color || "#ffffff",
      fontSize: block.style?.fontSize,
      borderRadius: block.style?.borderRadius || "8px",
      padding: block.style?.paddingBlock || block.style?.paddingInline
        ? `${block.style?.paddingBlock || "12px"} ${block.style?.paddingInline || "24px"}`
        : undefined,
      width: "fit-content",
    };

    const content = (
      <>
        {block.action === "whatsapp" && <WhatsappIcon size={18} />}
        {block.label || "Button"}
        {block.action === "link" && (
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0 }}>
            <path d="M7 17L17 7M9 7h8v8" />
          </svg>
        )}
      </>
    );

    const className =
      "inline-flex items-center justify-center gap-2 px-6 py-3 font-semibold transition-all hover:scale-105 my-6";

    if (block.action === "whatsapp" && block.whatsappPhone) {
      return (
        <div key={block.id || index} className="my-6">
          <a
            href={`https://wa.me/${block.whatsappPhone}?text=${encodeURIComponent(block.whatsappMessage || "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className={className}
            style={style}
            onClick={() => analyticsEvents.whatsappClick(`blog_preview_${blogTitle}`)}
          >
            {content}
          </a>
        </div>
      );
    }

    if (block.action === "link" && block.url) {
      return (
        <div key={block.id || index} className="my-6">
          <a
            href={block.url}
            target="_blank"
            rel="noopener noreferrer"
            className={className}
            style={style}
          >
            {content}
          </a>
        </div>
      );
    }

    return null;
  }

  if (block.type === "table") {
    return <ResponsiveTable key={block.id || index} block={block} />;
  }

  if (block.type === "video") {
    const style: React.CSSProperties = {
      borderRadius: block.style?.borderRadius,
      padding: block.style?.paddingBlock,
    };
    return (
      <figure
        key={block.id || index}
        className="my-8 flex flex-col items-center"
        style={style}
      >
        {block.url && (
          <CompositeVideo url={block.url} mobileUrl={block.composite ? block.mobileUrl : undefined} />
        )}
        {block.caption && (
          <figcaption className="mt-3 text-sm text-slate-500 dark:text-slate-400 text-center">
            {block.caption}
          </figcaption>
        )}
      </figure>
    );
  }

  return null;
}

export default function BlogPreview({ blog, device }: BlogPreviewProps) {
  const wrapperClass =
    device === "mobile"
      ? "w-full min-w-0 max-w-[390px] mx-auto px-4 py-8"
      : "w-full min-w-0 max-w-3xl mx-auto px-4 py-12 lg:px-0";

  return (
    <article className={wrapperClass}>
      <header className="mb-12 border-b border-slate-200 dark:border-slate-800 pb-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-4 text-slate-900 dark:text-white leading-tight">
          {blog.title || "(Sin título)"}
        </h1>
        {blog.description && (
          <p className="text-lg text-slate-600 dark:text-slate-400">
            {blog.description}
          </p>
        )}
      </header>

      <section className={device === "mobile" ? "prose prose-sm md:prose-base dark:prose-invert min-w-0 max-w-full" : "prose prose-sm md:prose-base dark:prose-invert min-w-0 max-w-none"}>
        {Array.isArray(blog.blocks) && blog.blocks.length > 0 ? (
          blog.blocks.map((block, index) => renderBlock(block, index, blog.title || "unknown"))
        ) : (
          <div className="text-center py-12">
            <p className="text-slate-500 dark:text-slate-400">
              No hay contenido disponible en este blog.
            </p>
          </div>
        )}
      </section>
    </article>
  );
}