"use client";

import Link from "next/link";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type {
  PortfolioPageSection,
  Project,
} from "../../lib/portfolio-types";
import { obtenerProyectos } from "../../lib/portfolio-db";
import { PORTFOLIO_DETAIL_STYLES } from "./portfolio-detail-styles";
import { analyticsEvents } from "@/lib/analytics";

const WHATSAPP_NUMBER = "593963328168";

/* ───────── utilidades ───────── */

function sectionHasContent(s: PortfolioPageSection): boolean {
  switch (s.type) {
    case "hero":
      return !!(s.title || s.subtitle || s.image);
    case "gallery":
      return (s.images?.length || 0) > 0;
    case "relatedProjects":
      return true;
    case "analysis":
      return (s.items?.length || 0) > 0;
    default:
      return !!(s.title || s.subtitle || s.body || s.items?.length || s.image);
  }
}

function ctaHref(s: PortfolioPageSection): string | null {
  if (s.ctaWhatsapp !== false) {
    const msg = s.ctaWhatsappMessage || "";
    return `https://wa.me/${WHATSAPP_NUMBER}${msg ? `?text=${encodeURIComponent(msg)}` : ""}`;
  }
  return s.ctaUrl || null;
}

const idx = (i: number) => ({ "--i": Math.min(i, 10) } as React.CSSProperties);

/** Spotlight que sigue al cursor (usa las variables --mx / --my). */
const spot = (e: React.MouseEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
};

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/* ───────── iconos ───────── */

const WhatsappIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

const ArrowIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M12 5l7 7-7 7" />
  </svg>
);

const QuoteIcon = () => (
  <svg className="pd-quote-mark" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M9.6 5C6.5 6.6 4 9.6 4 13.5V19h6.5v-6.2H7.3c.1-2 1.3-3.6 3.3-4.6L9.6 5zm9 0c-3.1 1.6-5.6 4.6-5.6 8.5V19h6.5v-6.2h-3.2c.1-2 1.3-3.6 3.3-4.6L18.6 5z" />
  </svg>
);

const ZoomIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
  </svg>
);

const CloseIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

const ChevronIcon = ({ dir }: { dir: "left" | "right" }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={dir === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
  </svg>
);

/* ───────── revelado al entrar en pantalla ───────── */

function useInView<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -6% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return [ref, seen] as const;
}

function Section({
  children,
  className = "",
}: {
  children: React.ReactNode | ((seen: boolean) => React.ReactNode);
  className?: string;
}) {
  const [ref, seen] = useInView<HTMLElement>();
  return (
    <section ref={ref} className={`pd-section pd-reveal${seen ? " is-in" : ""} ${className}`.trim()}>
      {typeof children === "function" ? children(seen) : children}
    </section>
  );
}

/* ───────── piezas compartidas ───────── */

function CtaButton({ section, location = "portfolio_section" }: { section: PortfolioPageSection; location?: string }) {
  const href = ctaHref(section);
  if (!href || !section.ctaLabel) return null;
  const isExternal = !href.startsWith("/");
  const isWhatsapp = section.ctaWhatsapp !== false;
  const inner = (
    <>
      {isWhatsapp ? <WhatsappIcon /> : null}
      {section.ctaLabel}
      {section.ctaWhatsapp === false ? <ArrowIcon /> : null}
    </>
  );
  if (isExternal) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="pd-btn"
        onClick={() => isWhatsapp && analyticsEvents.whatsappClick(location)}
      >
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className="pd-btn">
      {inner}
    </Link>
  );
}

function SectionHeader({ title, subtitle }: { title?: string; subtitle?: string }) {
  if (!title && !subtitle) return null;
  return (
    <div className={`pd-section-head${title && subtitle ? "" : " solo"}`}>
      {title && <h2 className="pd-h2">{title}</h2>}
      {subtitle && <p className="pd-lead">{subtitle}</p>}
    </div>
  );
}

const toParagraphs = (text?: string) => (text || "").split(/\n\s*\n/).filter(Boolean);

/* ───────── hero ───────── */

function HeroSection({ section }: { section: PortfolioPageSection }) {
  return (
    <section className="pd-hero">
      {section.image ? (
        <div className="pd-hero-media" style={{ backgroundImage: `url("${section.image}")` }} />
      ) : (
        <div className="pd-hero-fallback" />
      )}
      <div className="pd-hero-inner">
        {section.title && <h1 className="pd-h1">{section.title}</h1>}
        {section.subtitle && <p className="pd-lead">{section.subtitle}</p>}
        <div>
          <CtaButton section={section} />
        </div>
      </div>
    </section>
  );
}

/* ───────── contenido / about ───────── */

function ContentSection({ section, reversed = false }: { section: PortfolioPageSection; reversed?: boolean }) {
  const paragraphs = toParagraphs(section.body);
  const [lead, ...rest] = paragraphs;
  return (
    <Section>
      <SectionHeader title={section.title} subtitle={section.subtitle} />
      <div className={`pd-split${section.image ? " has-img" : ""}${reversed ? " reversed" : ""}`}>
        {paragraphs.length > 0 && (
          <div className="pd-copy">
            <p className="pd-copy-lead pd-item" style={idx(0)}>{lead}</p>
            {rest.map((p, i) => (
              <p key={i} className="pd-body pd-item" style={idx(i + 1)}>
                {p}
              </p>
            ))}
          </div>
        )}
        {section.image && (
          <div className="pd-split-img pd-item" style={idx(1)}>
            {section.imageLinkSlug ? (
              <Link href={`/proyectos/${section.imageLinkSlug}`} className="pd-img-link">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={section.image} alt={section.imageAlt || section.title || ""} loading="lazy" decoding="async" />
              </Link>
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={section.image} alt={section.imageAlt || section.title || ""} loading="lazy" decoding="async" />
            )}
          </div>
        )}
      </div>
    </Section>
  );
}

/* ───────── features ───────── */

function FeaturesSection({ section }: { section: PortfolioPageSection }) {
  const items = section.items || [];
  return (
    <Section>
      <SectionHeader title={section.title} subtitle={section.subtitle} />
      <div className="pd-grid">
        {items.map((item, i) => (
          <div key={item.id} className="pd-feature pd-spot pd-item" style={idx(i)} onMouseMove={spot}>
            {item.icon && (
              <span className="pd-feature-icon">
                <span className="material-icons-round">{item.icon}</span>
              </span>
            )}
            {item.title && <h3>{item.title}</h3>}
            {item.description && <p>{item.description}</p>}
          </div>
        ))}
      </div>
    </Section>
  );
}

/* ───────── stats con contador ───────── */

function parseStat(value: string) {
  const m = /^(\D*)(\d+(?:\.\d{1,2})?)(\D*)$/.exec((value || "").trim());
  if (!m) return null;
  const dec = m[2].includes(".") ? m[2].split(".")[1].length : 0;
  return { pre: m[1], num: parseFloat(m[2]), dec, suf: m[3] };
}

function CountUp({ value, active }: { value: string; active: boolean }) {
  const parsed = useMemo(() => parseStat(value), [value]);
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!parsed || !active) return;
    if (prefersReducedMotion()) {
      setN(parsed.num);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const duration = 1500;
    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 4);
      setN(parsed.num * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [parsed, active]);

  if (!parsed) return <>{value}</>;
  return (
    <>
      {parsed.pre}
      {n.toFixed(parsed.dec)}
      {parsed.suf}
    </>
  );
}

function StatsSection({ section }: { section: PortfolioPageSection }) {
  const items = section.items || [];
  return (
    <Section>
      {(seen) => (
        <>
          <SectionHeader title={section.title} subtitle={section.subtitle} />
          <div className="pd-stats pd-item" style={idx(1)}>
            {items.map((item) => (
              <div key={item.id} className="pd-stat">
                <div className="pd-stat-num">
                  <CountUp value={item.title || ""} active={seen} />
                </div>
                <div className="pd-stat-label">{item.description}</div>
              </div>
            ))}
          </div>
        </>
      )}
    </Section>
  );
}

/* ───────── testimonios ───────── */

function TestimonialsSection({ section }: { section: PortfolioPageSection }) {
  const items = section.items || [];
  const featured = items.length === 1;
  return (
    <Section>
      <SectionHeader title={section.title} subtitle={section.subtitle} />
      <div className={featured ? undefined : "pd-grid"}>
        {items.map((item, i) => (
          <figure
            key={item.id}
            className={`pd-quote pd-item${featured ? " pd-quote-featured" : ""}`}
            style={{ ...idx(i), margin: 0 }}
          >
            <QuoteIcon />
            {item.quote && <blockquote className="pd-quote-text" style={{ margin: 0 }}>{item.quote}</blockquote>}
            <figcaption className="pd-quote-person">
              {item.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.image} alt={item.title} className="pd-quote-avatar" loading="lazy" />
              ) : (
                <span className="pd-quote-avatar-fallback">{(item.title || "?")[0]}</span>
              )}
              <div>
                {item.title && <div className="pd-quote-name">{item.title}</div>}
                {item.description && <div className="pd-quote-role">{item.description}</div>}
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
    </Section>
  );
}

/* ───────── FAQ (acordeón) ───────── */

function FaqSection({ section }: { section: PortfolioPageSection }) {
  const items = section.items || [];
  const [open, setOpen] = useState<string | null>(items[0]?.id ?? null);
  return (
    <Section>
      <SectionHeader title={section.title} subtitle={section.subtitle} />
      <div className="pd-faq pd-item" style={idx(1)}>
        {items.map((item) => {
          const isOpen = open === item.id;
          const baseId = `${section.id}-${item.id}`;
          return (
            <div key={item.id} className={`pd-acc-item${isOpen ? " is-open" : ""}`}>
              <h3 style={{ margin: 0 }}>
                <button
                  type="button"
                  className="pd-acc-q"
                  id={`${baseId}-q`}
                  aria-expanded={isOpen}
                  aria-controls={`${baseId}-a`}
                  onClick={() => setOpen(isOpen ? null : item.id)}
                >
                  <span>{item.title}</span>
                  <span className="pd-acc-icon" aria-hidden="true" />
                </button>
              </h3>
              <div className="pd-acc-panel" id={`${baseId}-a`} role="region" aria-labelledby={`${baseId}-q`}>
                <div>{item.description && <div className="pd-acc-a">{item.description}</div>}</div>
              </div>
            </div>
          );
        })}
      </div>
    </Section>
  );
}

/* ───────── galería + lightbox ───────── */

function Lightbox({
  images,
  index,
  label,
  onClose,
  onChange,
}: {
  images: string[];
  index: number;
  label: string;
  onClose: () => void;
  onChange: (i: number) => void;
}) {
  const touchX = useRef<number | null>(null);
  const total = images.length;
  const go = useCallback((d: number) => onChange((index + d + total) % total), [index, total, onChange]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [go, onClose]);

  return createPortal(
    <div
      className="pd-lb"
      role="dialog"
      aria-modal="true"
      aria-label={label}
      onClick={onClose}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
    >
      <button type="button" className="pd-lb-btn pd-lb-close" onClick={onClose} aria-label="Cerrar" autoFocus>
        <CloseIcon />
      </button>
      {total > 1 && (
        <>
          <button
            type="button"
            className="pd-lb-btn pd-lb-prev"
            onClick={(e) => {
              e.stopPropagation();
              go(-1);
            }}
            aria-label="Imagen anterior"
          >
            <ChevronIcon dir="left" />
          </button>
          <button
            type="button"
            className="pd-lb-btn pd-lb-next"
            onClick={(e) => {
              e.stopPropagation();
              go(1);
            }}
            aria-label="Imagen siguiente"
          >
            <ChevronIcon dir="right" />
          </button>
        </>
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={index}
        src={images[index]}
        alt={`${label} ${index + 1}`}
        className="pd-lb-img"
        onClick={(e) => e.stopPropagation()}
      />
      {total > 1 && (
        <div className="pd-lb-count" onClick={(e) => e.stopPropagation()}>
          {index + 1} / {total}
        </div>
      )}
    </div>,
    document.body
  );
}

function GallerySection({ section }: { section: PortfolioPageSection }) {
  const images = section.images || [];
  const label = section.title || "Galería";
  const [current, setCurrent] = useState<number | null>(null);
  const close = useCallback(() => setCurrent(null), []);

  return (
    <Section>
      <SectionHeader title={section.title} subtitle={section.subtitle} />
      <div className="pd-gallery">
        {images.map((src, i) => (
          <button
            key={i}
            type="button"
            className="pd-gallery-item pd-item"
            style={idx(i)}
            onClick={() => setCurrent(i)}
            aria-label={`Ampliar imagen ${i + 1} de ${images.length}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={`${label} ${i + 1}`} loading="lazy" decoding="async" />
            <span className="pd-gallery-zoom">
              <ZoomIcon />
            </span>
          </button>
        ))}
      </div>
      {current !== null && (
        <Lightbox images={images} index={current} label={label} onClose={close} onChange={setCurrent} />
      )}
    </Section>
  );
}

/* ───────── CTA ───────── */

function CtaSection({ section }: { section: PortfolioPageSection }) {
  const paragraphs = toParagraphs(section.body);
  return (
    <Section>
      <div className="pd-cta-panel pd-item" style={idx(0)}>
        {section.title && <h2 className="pd-h2">{section.title}</h2>}
        {paragraphs.map((p, i) => (
          <p key={i} className="pd-lead">
            {p}
          </p>
        ))}
        <div style={{ marginTop: "38px" }}>
          <CtaButton section={section} />
        </div>
      </div>
    </Section>
  );
}

/* ───────── proyectos relacionados ───────── */

function RelatedCard({ p }: { p: Project }) {
  const body = (
    <>
      <div className="pd-related-media">
        {p.coverImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <picture>
            {p.coverImageMobile && (
              <source media="(max-width: 768px)" srcSet={p.coverImageMobile} />
            )}
            <img src={p.coverImage} alt={p.name} loading="lazy" decoding="async" />
          </picture>
        )}
        <span className="pd-badge pd-related-chip">{p.category}</span>
      </div>
      <div className="pd-related-body">
        <h3 className="pd-related-name">{p.name}</h3>
        <p className="pd-related-desc">{p.description}</p>
        <span className="pd-related-go">
          {p.hasContent ? "Ver detalle" : "Ver proyecto"}
          <ArrowIcon />
        </span>
      </div>
    </>
  );

  if (p.hasContent && p.slug) {
    return (
      <Link href={`/proyectos/${p.slug}`} className="pd-related-card pd-spot" onMouseMove={spot}>
        {body}
      </Link>
    );
  }
  if (p.url) {
    return (
      <a href={p.url} target="_blank" rel="noopener noreferrer" className="pd-related-card pd-spot" onMouseMove={spot}>
        {body}
      </a>
    );
  }
  return (
    <div className="pd-related-card pd-spot" onMouseMove={spot}>
      {body}
    </div>
  );
}

function RelatedProjectsSection({
  section,
  context,
}: {
  section: PortfolioPageSection;
  context: { type: "project" | "service"; slug: string; category?: string };
}) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    obtenerProyectos()
      .then((all) => {
        if (cancelled) return;

        let list = all.filter((p) => p.slug !== context.slug);

        if (context.type === "service") {
          const linked = list.filter((p) => p.relatedServiceSlug === context.slug);
          if (linked.length > 0) {
            list = linked;
          } else if (section.category) {
            list = list.filter((p) => p.category === section.category);
          }
        } else if (section.category) {
          list = list.filter((p) => p.category === section.category);
        }

        setProjects(list.slice(0, 6));
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [context.slug, context.type, section.category]);

  if (!loaded || projects.length === 0) return null;

  return (
    <Section>
      <SectionHeader title={section.title || "Proyectos relacionados"} subtitle={section.subtitle} />
      <div className="pd-related">
        {projects.map((p, i) => (
          <div key={p.id} className="pd-item" style={{ ...idx(i), display: "flex" }}>
            <div style={{ display: "flex", width: "100%" }}>
              <RelatedCard p={p} />
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}


/* ───────── análisis geométrico (FODA) ───────── */

const GEO = { w: 900, h: 720, cx: 450, cy: 360, r: 280 };
const FALLBACK_COLORS = ["#2a8c66", "#d65a5a", "#5577d0", "#d18a33", "#9a72c6", "#4a9aa8"];

// Reparte n vértices en un polígono regular
function getVertices(n: number) {
  // 4 = cuadrado (FODA clásico), 2 = horizontal, el resto empieza arriba
  const start = n === 4 ? -135 : n === 2 ? 180 : -90;
  return Array.from({ length: n }, (_, i) => {
    const a = ((start + (i * 360) / n) * Math.PI) / 180;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    const x = GEO.cx + GEO.r * cos;
    const y = GEO.cy + GEO.r * sin;
    return {
      x,
      y,
      // la etiqueta va encima (mitad superior) o debajo (mitad inferior)
      labelX: x + cos * 24,
      labelY: y + (sin > 0.01 ? 48 : -48),
    };
  });
}

// Columna de cada tarjeta en una cuadrícula de 12
function getCardColumn(i: number, n: number) {
  if (n === 1) return "4 / 10";
  if (n === 2 || n === 4) return i % 2 === 0 ? "1 / 7" : "7 / 13";
  if (n === 3) return i === 0 ? "4 / 10" : i === 1 ? "1 / 7" : "7 / 13";

  // 5 o más: una arriba, parejas a los lados y cierre abajo
  if (i === 0) return "4 / 10";
  if (n % 2 === 0 && i === n - 1) return "4 / 10";
  const isLeft = i % 2 === 1;
  if (n % 2 === 1 && i >= n - 2) return isLeft ? "2 / 7" : "7 / 12";
  return isLeft ? "1 / 6" : "8 / 13";
}

// Una línea = párrafo; varias líneas = viñetas
function AnalysisText({ text }: { text?: string }) {
  const lines = (text || "").split("\n").map((l) => l.trim()).filter(Boolean);
  if (lines.length === 0) return null;
  if (lines.length === 1) return <p className="pd-analysis-text">{lines[0]}</p>;
  return (
    <ul className="pd-analysis-text">
      {lines.map((line, i) => (
        <li key={i}>{line}</li>
      ))}
    </ul>
  );
}

function AnalysisSection({ section }: { section: PortfolioPageSection }) {
  const items = section.items || [];
  const viewMode = section.analysisViewMode || "geometric";
  const analysisTitle = section.analysisTitle || "ANÁLISIS";
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  if (items.length === 0) return null;

  const vertices = getVertices(items.length);
  const activeId = hoveredId || selectedId;
  const activeIndex = items.findIndex((i) => i.id === activeId);
  const activeItem = items[activeIndex];
  const isPinned = !!activeItem && activeId === selectedId;
  const colorVar = (i: number) =>
    ({ "--c": items[i].color || FALLBACK_COLORS[i % FALLBACK_COLORS.length] }) as React.CSSProperties;

  const close = () => {
    setHoveredId(null);
    setSelectedId(null);
  };
  const toggle = (id: string) => {
    if (selectedId === id) close();
    else setSelectedId(id);
  };
  const events = (id: string) => ({
    onMouseEnter: () => setHoveredId(id),
    onMouseLeave: () => setHoveredId(null),
    onClick: () => toggle(id),
  });

  return (
    <Section>
      <SectionHeader title={section.title} subtitle={section.subtitle} />

      {/* Gráfico: solo en laptop y en modo geométrico */}
      {viewMode !== "full" && (
        <div
          className="pd-analysis pd-item"
          style={idx(0)}
          onKeyDown={(e) => e.key === "Escape" && close()}
        >
          <svg className="pd-analysis-svg" viewBox={`0 0 ${GEO.w} ${GEO.h}`} aria-hidden="true">
            <polygon
              className="pd-analysis-shape"
              points={vertices.map((v) => `${v.x},${v.y}`).join(" ")}
            />
            {items.map((item, i) => (
              <line
                key={item.id}
                className={`pd-analysis-spoke${activeId === item.id ? " is-active" : ""}`}
                style={colorVar(i)}
                x1={GEO.cx}
                y1={GEO.cy}
                x2={vertices[i].x}
                y2={vertices[i].y}
              />
            ))}
            {items.map((item, i) => (
              <circle
                key={item.id}
                className="pd-analysis-dot"
                cx={vertices[i].x}
                cy={vertices[i].y}
                r={activeId === item.id ? 18 : 14}
                style={{ ...colorVar(i), fill: "var(--c)" }}
                {...events(item.id)}
              />
            ))}
          </svg>

          <div className="pd-analysis-center">
            <strong>{analysisTitle}</strong>
          </div>

          {items.map((item, i) => (
            <button
              key={item.id}
              type="button"
              className={`pd-analysis-label${activeId === item.id ? " is-active" : ""}`}
              style={{
                ...colorVar(i),
                left: `${(vertices[i].labelX / GEO.w) * 100}%`,
                top: `${(vertices[i].labelY / GEO.h) * 100}%`,
              }}
              aria-pressed={selectedId === item.id}
              onFocus={() => setHoveredId(item.id)}
              onBlur={() => setHoveredId(null)}
              {...events(item.id)}
            >
              {item.title}
            </button>
          ))}

          {activeItem && (
            <div
              key={activeItem.id}
              className={`pd-analysis-card${isPinned ? " is-pinned" : ""}`}
              style={colorVar(activeIndex)}
            >
              <div className="pd-analysis-card-header">
                <h4>{activeItem.title}</h4>
                {isPinned && (
                  <button type="button" onClick={close} className="pd-analysis-close" aria-label="Cerrar">
                    <CloseIcon />
                  </button>
                )}
              </div>
              <AnalysisText text={activeItem.description} />
            </div>
          )}
        </div>
      )}

      {/* Tarjetas geométricas: modo "full" y siempre en móvil */}
      <div className={`pd-analysis-cards${viewMode === "full" ? "" : " is-mobile-only"}`}>
        {items.map((item, i) => (
          <article
            key={item.id}
            className="pd-analysis-tile pd-item"
            style={{
              ...idx(i),
              ...colorVar(i),
              ...({ "--col": getCardColumn(i, items.length) } as React.CSSProperties),
            }}
          >
            <h3>{item.title}</h3>
            <AnalysisText text={item.description} />
          </article>
        ))}
      </div>
    </Section>
  );
}



/* ───────── export principal ───────── */

interface PortfolioSectionsProps {
  sections?: PortfolioPageSection[];
  context: {
    type: "project" | "service";
    slug: string;
    category?: string;
  };
}

export default function PortfolioSections({ sections, context }: PortfolioSectionsProps) {
  const valid = (sections || []).filter(sectionHasContent);
  if (valid.length === 0) return null;

  return (
    <>
      <style>{PORTFOLIO_DETAIL_STYLES}</style>
      {valid.map((section) => {
        switch (section.type) {
          case "hero":
            return <HeroSection key={section.id} section={section} />;
          case "content":
            return <ContentSection key={section.id} section={section} />;
          case "about":
            return <ContentSection key={section.id} section={section} reversed />;
          case "features":
            return <FeaturesSection key={section.id} section={section} />;
          case "stats":
            return <StatsSection key={section.id} section={section} />;
          case "testimonials":
            return <TestimonialsSection key={section.id} section={section} />;
          case "faq":
            return <FaqSection key={section.id} section={section} />;
          case "gallery":
            return <GallerySection key={section.id} section={section} />;
          case "cta":
            return <CtaSection key={section.id} section={section} />;
          case "relatedProjects":
            return <RelatedProjectsSection key={section.id} section={section} context={context} />;
          case "analysis":
            return <AnalysisSection key={section.id} section={section} />;
          default:
            return null;
        }
      })}
    </>
  );
}