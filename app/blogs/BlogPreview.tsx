"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import WhatsappIcon from "@/app/components/WhatsappIcon";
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
    return (
      <div key={block.id || index}>
        {renderParagraphs(
          block.text,
          style,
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
    const borderColor = (block as any).borderColor || "#e5e7eb";
    const borderWidth = (block as any).borderWidth || "1px";
    const borderStyle = block.showBorders ? `${borderWidth} solid ${borderColor}` : "none";

    const tableStyle: React.CSSProperties = {
      width: "100%",
      borderCollapse: "collapse",
      margin: "28px 0",
      backgroundColor: (block as any).backgroundColor || "#ffffff",
      ...(block.showBorders ? { border: borderStyle } : {}),
    };

    const headerStyle: React.CSSProperties = {
      padding: "12px",
      textAlign: "left",
      ...(block.showBorders ? { border: borderStyle } : {}),
      backgroundColor: (block as any).headerStyle?.backgroundColor || "#f9fafb",
      color: (block as any).headerStyle?.color || "#111827",
      fontSize: (block as any).headerStyle?.fontSize || "14px",
      fontWeight: "600",
    };

    const cellStyle: React.CSSProperties = {
      padding: "12px",
      ...(block.showBorders ? { border: borderStyle } : {}),
      color: (block as any).cellStyle?.color || "#374151",
      fontSize: (block as any).cellStyle?.fontSize || "13px",
    };

    return (
      <table key={block.id || index} style={tableStyle}>
        <thead>
          <tr>
            {(block as any).headers?.map((header: string, hIndex: number) => (
              <th key={hIndex} style={headerStyle}>
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {(block as any).rows?.map((row: string[], rIndex: number) => (
            <tr key={rIndex}>
              {row.map((cell: string, cIndex: number) => (
                <td key={cIndex} style={cellStyle}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  return null;
}

export default function BlogPreview({ blog, device }: BlogPreviewProps) {
  const wrapperClass =
    device === "mobile"
      ? "w-[390px] max-w-full mx-auto px-4 py-8"
      : "w-full max-w-3xl mx-auto px-4 py-12 lg:px-0";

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

      <section className="prose prose-sm md:prose-base dark:prose-invert max-w-none">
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
