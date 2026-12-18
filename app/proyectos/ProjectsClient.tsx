"use client";

import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import Link from "next/link";
import { obtenerProyectos } from "../../lib/portfolio-db";
import type { Project } from "../../lib/portfolio-types";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600&display=swap');

  @keyframes proj-rise {
    from { opacity: 0; transform: translateY(24px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  @keyframes proj-shimmer {
    from { background-position: 200% 0; }
    to   { background-position: -200% 0; }
  }

  @keyframes proj-ping {
    0%   { box-shadow: 0 0 0 0 rgba(34,197,94,0.55); }
    100% { box-shadow: 0 0 0 9px rgba(34,197,94,0); }
  }

  /* ───────── sección ───────── */
  .proj-section {
    background:
      radial-gradient(60% 38% at 12% 0%, rgba(0,191,255,0.10), transparent 70%),
      #141313;
    color: #f3f1f0;
    font-family: 'Inter', sans-serif;
    padding: 104px clamp(20px, 5vw, 64px) 96px;
    min-height: 100vh;
  }

  .proj-wrap {
    max-width: 1240px;
    margin: 0 auto;
  }

  /* ───────── header ───────── */
  .proj-header {
    margin-bottom: 56px;
    animation: proj-rise 0.7s cubic-bezier(.22,1,.36,1) both;
  }

  .proj-title {
    font-family: 'Space Grotesk', sans-serif;
    font-size: clamp(2.3rem, 5.4vw, 4.4rem);
    font-weight: 700;
    letter-spacing: -0.035em;
    line-height: 1.02;
    margin: 0 0 20px;
    max-width: 18ch;
    text-wrap: balance;
    color: #fff;
  }

  .proj-subtitle {
    font-size: 1.08rem;
    line-height: 1.65;
    color: #8c8887;
    max-width: 52ch;
    margin: 0 0 28px;
  }

  .proj-meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px 28px;
    font-family: 'Space Grotesk', sans-serif;
    font-size: 0.92rem;
    font-weight: 500;
    color: #b9b5b4;
  }

  .proj-meta span {
    display: inline-flex;
    align-items: center;
    gap: 9px;
  }

  .proj-meta .proj-pulse {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #22c55e;
    animation: proj-ping 1.8s ease-out infinite;
  }

  /* ───────── toolbar (filtros + búsqueda) ───────── */
  .proj-toolbar {
    position: sticky;
    top: 14px;
    z-index: 20;
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: 18px;
  }

  .proj-seg {
    min-width: 0;
    max-width: 100%;
    overflow-x: auto;
    scrollbar-width: none;
    border-radius: 999px;
    border: 1px solid #2a2828;
    background: rgba(26,25,25,0.82);
    -webkit-backdrop-filter: blur(14px);
    backdrop-filter: blur(14px);
    box-shadow: 0 10px 30px -14px rgba(0,0,0,0.7);
  }

  .proj-seg::-webkit-scrollbar { display: none; }

  .proj-seg-track {
    position: relative;
    display: flex;
    gap: 2px;
    padding: 5px;
    width: max-content;
  }

  .proj-seg-ind {
    position: absolute;
    top: 5px;
    bottom: 5px;
    left: 0;
    border-radius: 999px;
    background: #00bfff;
    box-shadow: 0 8px 26px -8px rgba(0,191,255,0.7);
    opacity: 0;
    z-index: 0;
    pointer-events: none;
  }

  .proj-seg-ind.is-ready {
    opacity: 1;
    transition:
      left 0.5s cubic-bezier(.22,1,.36,1),
      width 0.5s cubic-bezier(.22,1,.36,1),
      opacity 0.25s;
  }

  .proj-seg-btn {
    position: relative;
    z-index: 1;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 9px 16px;
    border: 0;
    border-radius: 999px;
    background: transparent;
    color: #9a9695;
    font-family: 'Space Grotesk', sans-serif;
    font-size: 14px;
    font-weight: 600;
    white-space: nowrap;
    cursor: pointer;
    transition: color 0.25s;
  }

  .proj-seg-btn:hover { color: #fff; }
  .proj-seg-btn.active { color: #04141a; }

  .proj-seg-count {
    min-width: 20px;
    height: 20px;
    padding: 0 6px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 999px;
    background: rgba(255,255,255,0.08);
    font-size: 11px;
    font-weight: 700;
    transition: background 0.25s;
  }

  .proj-seg-btn.active .proj-seg-count {
    background: rgba(4,20,26,0.16);
  }

  .proj-search {
    position: relative;
    margin-left: auto;
    width: 290px;
    flex-shrink: 0;
  }

  .proj-search input {
    width: 100%;
    height: 48px;
    padding: 0 42px 0 44px;
    border-radius: 999px;
    border: 1px solid #2a2828;
    background: rgba(26,25,25,0.82);
    -webkit-backdrop-filter: blur(14px);
    backdrop-filter: blur(14px);
    color: #fff;
    font-family: 'Inter', sans-serif;
    font-size: 14px;
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;
  }

  .proj-search input::placeholder { color: #6f6b6a; }

  .proj-search input:focus {
    border-color: #00bfff;
    box-shadow: 0 0 0 4px rgba(0,191,255,0.14);
  }

  .proj-search-icon {
    position: absolute;
    left: 16px;
    top: 50%;
    width: 17px;
    height: 17px;
    transform: translateY(-50%);
    color: #6f6b6a;
    pointer-events: none;
  }

  .proj-search-clear {
    position: absolute;
    right: 10px;
    top: 50%;
    width: 28px;
    height: 28px;
    transform: translateY(-50%);
    display: grid;
    place-items: center;
    border: 0;
    border-radius: 50%;
    background: rgba(255,255,255,0.08);
    color: #b9b5b4;
    cursor: pointer;
    transition: background 0.2s, color 0.2s;
  }

  .proj-search-clear:hover { background: rgba(255,255,255,0.16); color: #fff; }
  .proj-search-clear svg { width: 13px; height: 13px; }

  .proj-result {
    min-height: 20px;
    margin: 0 4px 22px;
    font-size: 13px;
    color: #6f6b6a;
  }

  /* ───────── grid ───────── */
  .proj-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 360px), 1fr));
    gap: 24px;
  }

  /* ───────── card ───────── */
  .proj-card {
    position: relative;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border-radius: 22px;
    border: 1px solid #262424;
    background: #1a1919;
    opacity: 0;
    animation: proj-rise 0.65s cubic-bezier(.22,1,.36,1) forwards;
    animation-delay: calc(var(--i, 0) * 55ms);
    transition: border-color 0.3s, transform 0.35s cubic-bezier(.22,1,.36,1);
  }

  .proj-card::before {
    content: "";
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.3s;
    background: radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), rgba(0,191,255,0.13), transparent 60%);
  }

  .proj-card:hover {
    border-color: rgba(0,191,255,0.38);
    transform: translateY(-4px);
  }

  .proj-card:hover::before { opacity: 1; }

  .proj-main {
    display: flex;
    flex-direction: column;
    flex: 1;
    color: inherit;
    text-decoration: none;
  }

  a.proj-main { cursor: pointer; }

  /* imagen */
  .proj-media {
    position: relative;
    aspect-ratio: 16 / 10;
    overflow: hidden;
    background: linear-gradient(135deg, #222020, #121111);
  }

  .proj-media::after {
    content: "";
    position: absolute;
    inset: 0;
    background: linear-gradient(to top, #1a1919 0%, rgba(26,25,25,0) 48%);
    pointer-events: none;
  }

  .proj-media-bg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    background-size: cover;
    background-position: center;
    transition: transform 0.8s cubic-bezier(.22,1,.36,1);
  }

  .proj-card:hover .proj-media-bg { transform: scale(1.06); }

  .proj-chip,
  .proj-year {
    position: absolute;
    top: 14px;
    z-index: 2;
    padding: 6px 12px;
    border-radius: 999px;
    border: 1px solid rgba(255,255,255,0.14);
    background: rgba(20,19,19,0.62);
    -webkit-backdrop-filter: blur(10px);
    backdrop-filter: blur(10px);
    font-family: 'Space Grotesk', sans-serif;
    font-size: 12px;
    font-weight: 600;
  }

  .proj-chip { left: 14px; color: #fff; }
  .proj-year { right: 14px; color: rgba(255,255,255,0.7); }

  .proj-open {
    position: absolute;
    right: 14px;
    bottom: 14px;
    z-index: 2;
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 8px 14px;
    border-radius: 999px;
    background: #00bfff;
    color: #04141a;
    font-family: 'Space Grotesk', sans-serif;
    font-size: 12px;
    font-weight: 700;
    opacity: 0;
    transform: translateY(8px);
    transition: opacity 0.3s, transform 0.3s cubic-bezier(.22,1,.36,1);
  }

  .proj-open svg { width: 13px; height: 13px; }

  .proj-card:hover .proj-open,
  a.proj-main:focus-visible .proj-open {
    opacity: 1;
    transform: translateY(0);
  }

  /* info */
  .proj-info {
    display: flex;
    flex-direction: column;
    gap: 12px;
    flex: 1;
    padding: 6px 26px 24px;
  }

  .proj-name {
    margin: 0;
    font-family: 'Space Grotesk', sans-serif;
    font-size: 1.32rem;
    font-weight: 700;
    letter-spacing: -0.02em;
    line-height: 1.2;
    color: #fff;
  }

  .proj-desc {
    margin: 0;
    font-size: 0.92rem;
    line-height: 1.62;
    color: #9a9695;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .proj-stack {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: auto;
    padding-top: 4px;
  }

  .proj-tech {
    padding: 4px 10px;
    border-radius: 7px;
    border: 1px solid #2d2b2b;
    font-size: 12px;
    font-weight: 500;
    color: #a6a2a1;
  }

  .proj-tech.more {
    border-style: dashed;
    color: #6f6b6a;
  }

  /* footer */
  .proj-card-footer {
    position: relative;
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 15px 26px 18px;
    border-top: 1px solid #262424;
  }

  .proj-status {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    font-weight: 500;
    color: #b9b5b4;
  }

  .proj-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .proj-dot.prod { background: #22c55e; box-shadow: 0 0 10px #22c55e88; }
  .proj-dot.dev  { background: #f5b942; box-shadow: 0 0 10px #f5b94288; }

  .proj-link {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-family: 'Space Grotesk', sans-serif;
    font-size: 13px;
    font-weight: 700;
    color: #00bfff;
    text-decoration: none;
    transition: gap 0.2s, color 0.2s;
  }

  .proj-link:hover { gap: 11px; color: #5fd6ff; }
  .proj-link svg { width: 14px; height: 14px; }

  /* ───────── skeleton ───────── */
  .proj-skel {
    height: 400px;
    border-radius: 22px;
    border: 1px solid #262424;
    background: linear-gradient(100deg, #1a1919 30%, #242222 50%, #1a1919 70%);
    background-size: 200% 100%;
    animation: proj-shimmer 1.6s linear infinite;
  }

  /* ───────── vacío / error ───────── */
  .proj-empty {
    grid-column: 1 / -1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    padding: 72px 24px;
    text-align: center;
    border-radius: 22px;
    border: 1px dashed #2d2b2b;
    animation: proj-rise 0.5s cubic-bezier(.22,1,.36,1) both;
  }

  .proj-empty h3 {
    margin: 0;
    font-family: 'Space Grotesk', sans-serif;
    font-size: 1.3rem;
    font-weight: 700;
    color: #fff;
  }

  .proj-empty p {
    margin: 0 0 12px;
    max-width: 42ch;
    font-size: 0.95rem;
    line-height: 1.6;
    color: #8c8887;
  }

  .proj-ghost-btn {
    padding: 11px 22px;
    border-radius: 999px;
    border: 1px solid #00bfff66;
    background: transparent;
    color: #00bfff;
    font-family: 'Space Grotesk', sans-serif;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
    transition: background 0.25s, color 0.25s;
  }

  .proj-ghost-btn:hover { background: #00bfff; color: #04141a; }

  /* ───────── CTA ───────── */
  .proj-cta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
    margin-top: 72px;
    padding: 40px clamp(24px, 4vw, 48px);
    border-radius: 26px;
    border: 1px solid #2a2828;
    background:
      radial-gradient(70% 140% at 100% 50%, rgba(0,191,255,0.10), transparent 70%),
      #1a1919;
  }

  .proj-cta h2 {
    margin: 0 0 6px;
    font-family: 'Space Grotesk', sans-serif;
    font-size: clamp(1.4rem, 2.6vw, 1.9rem);
    font-weight: 700;
    letter-spacing: -0.02em;
    color: #fff;
  }

  .proj-cta p {
    margin: 0;
    font-size: 0.98rem;
    color: #8c8887;
  }

  .proj-cta-btn {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 15px 30px;
    border-radius: 999px;
    background: #00bfff;
    color: #04141a;
    font-family: 'Space Grotesk', sans-serif;
    font-size: 15px;
    font-weight: 700;
    text-decoration: none;
    transition: transform 0.25s cubic-bezier(.22,1,.36,1), box-shadow 0.25s;
  }

  .proj-cta-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 14px 34px -10px rgba(0,191,255,0.65);
  }

  .proj-cta-btn svg { width: 15px; height: 15px; }

  /* ───────── foco visible ───────── */
  .proj-seg-btn:focus-visible,
  .proj-link:focus-visible,
  .proj-main:focus-visible,
  .proj-cta-btn:focus-visible,
  .proj-ghost-btn:focus-visible,
  .proj-search-clear:focus-visible {
    outline: 2px solid #00bfff;
    outline-offset: 3px;
  }

  /* ───────── responsive ───────── */
  @media (max-width: 760px) {
    .proj-section { padding-top: 88px; }
    .proj-toolbar {
      position: static;
      flex-direction: column;
      align-items: stretch;
      gap: 12px;
    }
    .proj-search { width: 100%; margin-left: 0; }
    .proj-header { margin-bottom: 40px; }
    .proj-cta { margin-top: 56px; padding: 32px 24px; }
  }

  /* ───────── accesibilidad ───────── */
  @media (prefers-reduced-motion: reduce) {
    .proj-header,
    .proj-card,
    .proj-empty { animation: none; opacity: 1; }
    .proj-meta .proj-pulse,
    .proj-skel { animation: none; }
    .proj-card,
    .proj-media-bg,
    .proj-seg-ind.is-ready,
    .proj-open { transition: none; }
  }
`;

/* ───────── iconos ───────── */
const ArrowIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M12 5l7 7-7 7" />
  </svg>
);

const SearchIcon = () => (
  <svg className="proj-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <path d="M21 21l-4.3-4.3" />
  </svg>
);

const CloseIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

/* ───────── envoltorio del cuerpo de la tarjeta ───────── */
function CardMain({ proj, children }: { proj: Project; children: React.ReactNode }) {
  if (proj.hasContent && proj.slug) {
    return (
      <Link href={`/proyectos/${proj.slug}`} className="proj-main">
        {children}
      </Link>
    );
  }
  return <div className="proj-main">{children}</div>;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

interface ProjectsClientProps {
  // null = el fetch del servidor falló → recargar en el cliente
  initialProjects: Project[] | null;
}

export default function ProjectsClient({ initialProjects }: ProjectsClientProps) {
  const [projects, setProjects] = useState<Project[]>(initialProjects ?? []);
  const [loading, setLoading] = useState(initialProjects === null);
  const [error, setError] = useState(initialProjects === null);
  const [active, setActive] = useState("Todos");
  const [query, setQuery] = useState("");

  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [ind, setInd] = useState({ left: 0, width: 0 });
  const [indReady, setIndReady] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const data = await obtenerProyectos();
      setProjects(data);
    } catch (e) {
      console.error("Error cargando proyectos:", e);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialProjects === null) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [load]);

  /* categorías y conteos */
  const categories = useMemo(() => {
    const cats = new Set(projects.map((p) => p.category));
    return ["Todos", ...Array.from(cats)];
  }, [projects]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { Todos: projects.length };
    projects.forEach((p) => {
      map[p.category] = (map[p.category] || 0) + 1;
    });
    return map;
  }, [projects]);

  /* filtro por categoría + búsqueda */
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (active !== "Todos" && p.category !== active) return false;
      if (!q) return true;
      const haystack = [p.name, p.description, p.category, ...(p.tags ?? [])]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [projects, active, query]);

  const production = useMemo(
    () => projects.filter((p) => p.status === "production").length,
    [projects]
  );

  /* indicador deslizante */
  const measure = useCallback(() => {
    const el = btnRefs.current[active];
    if (!el) return;
    setInd({ left: el.offsetLeft, width: el.offsetWidth });
  }, [active]);

  useEffect(() => {
    measure();
    btnRefs.current[active]?.scrollIntoView({
      inline: "center",
      block: "nearest",
      behavior: "smooth",
    });
  }, [active, categories, counts, measure]);

  useEffect(() => {
    window.addEventListener("resize", measure);
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(measure).catch(() => {});
    }
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  useEffect(() => {
    if (ind.width > 0 && !indReady) {
      const t = setTimeout(() => setIndReady(true), 60);
      return () => clearTimeout(t);
    }
  }, [ind.width, indReady]);

  /* spotlight que sigue al cursor */
  const handleMove = (e: React.MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  const resetFilters = () => {
    setActive("Todos");
    setQuery("");
  };

  return (
    <>
      <style>{styles}</style>
      <section className="proj-section">
        <div className="proj-wrap">
          {/* Header */}
          <header className="proj-header">
            <h1 className="proj-title">Tiendas online hechas a medida para negocios de Ecuador</h1>
            <p className="proj-subtitle">
              Una selección de proyectos desarrollados con Nexel, de la idea a la tienda funcionando.
            </p>
            {!loading && !error && projects.length > 0 && (
              <div className="proj-meta">
                <span>{plural(projects.length, "proyecto", "proyectos")}</span>
                <span>
                  <i className="proj-pulse" />
                  {production} en producción
                </span>
              </div>
            )}
          </header>

          {/* Filtros + búsqueda */}
          <div className="proj-toolbar">
            <div className="proj-seg" role="group" aria-label="Filtrar por categoría">
              <div className="proj-seg-track">
                <span
                  className={`proj-seg-ind${indReady ? " is-ready" : ""}`}
                  style={{ left: ind.left, width: ind.width }}
                  aria-hidden="true"
                />
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    ref={(el) => {
                      btnRefs.current[cat] = el;
                    }}
                    className={`proj-seg-btn${active === cat ? " active" : ""}`}
                    aria-pressed={active === cat}
                    onClick={() => setActive(cat)}
                  >
                    {cat}
                    {!loading && <span className="proj-seg-count">{counts[cat] ?? 0}</span>}
                  </button>
                ))}
              </div>
            </div>

            <div className="proj-search">
              <SearchIcon />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar por nombre o tecnología"
                aria-label="Buscar proyectos"
              />
              {query && (
                <button
                  type="button"
                  className="proj-search-clear"
                  onClick={() => setQuery("")}
                  aria-label="Borrar búsqueda"
                >
                  <CloseIcon />
                </button>
              )}
            </div>
          </div>

          <p className="proj-result" aria-live="polite">
            {!loading && !error && projects.length > 0
              ? `Mostrando ${filtered.length} de ${plural(projects.length, "proyecto", "proyectos")}`
              : ""}
          </p>

          {/* Grid */}
          <div className="proj-grid" key={active}>
            {loading &&
              Array.from({ length: 4 }).map((_, i) => <div key={i} className="proj-skel" aria-hidden="true" />)}

            {!loading && error && (
              <div className="proj-empty">
                <h3>No se pudieron cargar los proyectos</h3>
                <p>Revisa tu conexión e inténtalo de nuevo.</p>
                <button type="button" className="proj-ghost-btn" onClick={load}>
                  Reintentar
                </button>
              </div>
            )}

            {!loading && !error && filtered.length === 0 && (
              <div className="proj-empty">
                <h3>{projects.length === 0 ? "Aún no hay proyectos" : "Sin resultados"}</h3>
                <p>
                  {projects.length === 0
                    ? "Pronto publicaré aquí los primeros proyectos."
                    : query
                    ? `No encontré proyectos para «${query}»${active !== "Todos" ? ` en ${active}` : ""}.`
                    : `No hay proyectos en ${active}.`}
                </p>
                {projects.length > 0 && (
                  <button type="button" className="proj-ghost-btn" onClick={resetFilters}>
                    Ver todos los proyectos
                  </button>
                )}
              </div>
            )}

            {!loading &&
              !error &&
              filtered.map((proj, i) => {
                const tags = proj.tags ?? [];
                const hasDetail = Boolean(proj.hasContent && proj.slug);
                const inProduction = proj.status === "production";
                return (
                  <article
                    key={proj.id}
                    className="proj-card"
                    style={{ "--i": Math.min(i, 9) } as React.CSSProperties}
                    onMouseMove={handleMove}
                  >
                    <CardMain proj={proj}>
                      <div className="proj-media">
                        {proj.coverImage ? (
                          <picture>
                            {proj.coverImageMobile && (
                              <source media="(max-width: 768px)" srcSet={proj.coverImageMobile} />
                            )}
                            <img
                              className="proj-media-bg"
                              src={proj.coverImage}
                              alt=""
                              loading="lazy"
                              decoding="async"
                            />
                          </picture>
                        ) : (
                          <div className="proj-media-bg" />
                        )}
                        <span className="proj-chip">{proj.category}</span>
                        <span className="proj-year">{proj.year}</span>
                        {hasDetail && (
                          <span className="proj-open">
                            Ver detalle
                            <ArrowIcon />
                          </span>
                        )}
                      </div>

                      <div className="proj-info">
                        <h2 className="proj-name">{proj.name}</h2>
                        <p className="proj-desc">{proj.description}</p>
                        {tags.length > 0 && (
                          <div className="proj-stack">
                            {tags.slice(0, 4).map((tech) => (
                              <span key={tech} className="proj-tech">
                                {tech}
                              </span>
                            ))}
                            {tags.length > 4 && (
                              <span className="proj-tech more">+{tags.length - 4}</span>
                            )}
                          </div>
                        )}
                      </div>
                    </CardMain>

                    <div className="proj-card-footer">
                      <span className="proj-status">
                        <span className={`proj-dot ${inProduction ? "prod" : "dev"}`} />
                        {inProduction ? "En producción" : "En desarrollo"}
                      </span>
                      {proj.url && (
                        <a
                          href={proj.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="proj-link"
                        >
                          Ver proyecto
                          <ArrowIcon />
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
          </div>

          {/* CTA */}
          <div className="proj-cta">
            <div>
              <h2>¿Tienes un proyecto en mente?</h2>
              <p>Cuéntame qué necesitas y lo convertimos en tu tienda online.</p>
            </div>
            <a
              href="https://wa.me/593963328168?text=Hola!%20Vi%20sus%20proyectos%20y%20me%20interesa%20uno"
              target="_blank"
              rel="noopener noreferrer"
              className="proj-cta-btn"
            >
              Hablemos
              <ArrowIcon />
            </a>
          </div>
        </div>
      </section>
    </>
  );
}