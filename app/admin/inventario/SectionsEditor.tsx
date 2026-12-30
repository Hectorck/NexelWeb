"use client";

import React, { useState } from "react";
import type {
  PortfolioPageSection,
  PortfolioSectionItem,
  PortfolioSectionType,
} from "../../../lib/portfolio-types";
import ImageUploadInput from "./ImageUploadInput";

interface SectionsEditorProps {
  sections: PortfolioPageSection[];
  onChange: (sections: PortfolioPageSection[]) => void;
  onClose: () => void;
  projects?: { slug: string; name: string }[];
  currentSlug?: string;
}

const SECTION_TYPES: {
  type: PortfolioSectionType;
  label: string;
  description: string;
  icon: string;
}[] = [
  { type: "hero", label: "Hero", description: "Portada con título, imagen y botón", icon: "web" },
  { type: "content", label: "Contenido", description: "Texto libre en párrafos", icon: "article" },
  { type: "features", label: "Partes importantes", description: "Lista de características o beneficios", icon: "star" },
  { type: "about", label: "Sobre el proyecto", description: "Historia, contexto y detalles", icon: "info" },
  { type: "gallery", label: "Galería", description: "Grid de imágenes", icon: "photo_library" },
  { type: "stats", label: "Cifras y resultados", description: "Números destacados", icon: "analytics" },
  { type: "testimonials", label: "Testimonios", description: "Opiniones de clientes", icon: "format_quote" },
  { type: "faq", label: "Preguntas frecuentes", description: "Dudas antes de contratar", icon: "help" },
  { type: "cta", label: "Llamado a la acción", description: "Botón de contacto final", icon: "call_to_action" },
  { type: "relatedProjects", label: "Proyectos relacionados", description: "Muestra proyectos vinculados (ideal para servicios)", icon: "work" },
  { type: "analysis", label: "Análisis según apartados", description: "FODA o análisis dinámico geométrico", icon: "hub" },
];

const TYPE_LABELS: Record<PortfolioSectionType, string> = Object.fromEntries(
  SECTION_TYPES.map((t) => [t.type, t.label])
) as Record<PortfolioSectionType, string>;

function createSectionId() {
  return `section-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function createItemId() {
  return `item-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function emptySection(type: PortfolioSectionType): PortfolioPageSection {
  const base: PortfolioPageSection = { id: createSectionId(), type };
  switch (type) {
    case "hero":
      return { ...base, title: "", subtitle: "", image: "", ctaLabel: "", ctaWhatsapp: true, ctaWhatsappMessage: "" };
    case "features":
    case "stats":
    case "testimonials":
    case "faq":
    case "analysis":
      return { ...base, title: "", subtitle: "", items: [] };
    case "gallery":
      return { ...base, title: "", images: [] };
    case "relatedProjects":
      return { ...base, title: "Proyectos relacionados", subtitle: "", category: "" };
    default:
      return { ...base, title: "", subtitle: "", body: "", image: "" };
  }
}

const inputCls =
  "w-full px-4 py-2 border border-slate-600 bg-slate-800 text-white rounded-lg focus:border-blue-500 focus:outline-none text-sm";
const labelCls = "block text-sm font-medium mb-2 text-slate-300";

interface ItemsEditorProps {
  items: PortfolioSectionItem[];
  onChange: (items: PortfolioSectionItem[]) => void;
  type: PortfolioSectionType;
}

function ItemsEditor({ items, onChange, type }: ItemsEditorProps) {
  const isTestimonial = type === "testimonials";
  const isFaq = type === "faq";
  const isStats = type === "stats";
  const isAnalysis = type === "analysis";

  const titlePlaceholder = isFaq
    ? "Pregunta"
    : isTestimonial
    ? "Nombre del cliente"
    : isAnalysis
    ? "Nombre del apartado"
    : "Título";
  const descPlaceholder = isFaq
    ? "Respuesta"
    : isTestimonial
    ? "Rol / Empresa"
    : isAnalysis
    ? "Contenido del análisis"
    : "Descripción";

  const updateItem = (id: string, patch: Partial<PortfolioSectionItem>) => {
    onChange(items.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const addItem = () => {
    onChange([...items, { id: createItemId(), title: "", description: "", icon: "", image: "", quote: "", color: "#3b82f6" }]);
  };

  const removeItem = (id: string) => {
    onChange(items.filter((it) => it.id !== id));
  };

  return (
    <div className="space-y-3">
      {items.map((item, idx) => (
        <div key={item.id} className="border border-slate-700 rounded-lg p-3 space-y-2 bg-slate-800/50">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
              {isFaq ? `Pregunta ${idx + 1}` : isStats ? `Métrica ${idx + 1}` : isTestimonial ? `Testimonio ${idx + 1}` : isAnalysis ? `Apartado ${idx + 1}` : `Item ${idx + 1}`}
            </span>
            <button type="button" onClick={() => removeItem(item.id)} className="text-red-400 hover:text-red-300">
              <span className="material-icons-round text-base">delete</span>
            </button>
          </div>

          {isStats ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Valor *</label>
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) => updateItem(item.id, { title: e.target.value })}
                  className={inputCls}
                  placeholder="Ej. 50+, 10k, 98%"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Nombre *</label>
                <input
                  type="text"
                  value={item.description}
                  onChange={(e) => updateItem(item.id, { description: e.target.value })}
                  className={inputCls}
                  placeholder="Ej. Productos en catálogo"
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <input
                type="text"
                value={item.title}
                onChange={(e) => updateItem(item.id, { title: e.target.value })}
                className={inputCls}
                placeholder={titlePlaceholder}
              />
              {isAnalysis ? (
                <textarea
                  value={item.description}
                  onChange={(e) => updateItem(item.id, { description: e.target.value })}
                  className={inputCls}
                  placeholder={descPlaceholder}
                  rows={4}
                />
              ) : (
                <input
                  type="text"
                  value={item.description}
                  onChange={(e) => updateItem(item.id, { description: e.target.value })}
                  className={inputCls}
                  placeholder={descPlaceholder}
                />
              )}
            </div>
          )}

          {isAnalysis && (
            <div>
              <label className="block text-xs text-slate-400 mb-1">Color del punto</label>
              <div className="flex gap-2 items-center">
                <input
                  type="color"
                  value={item.color || "#3b82f6"}
                  onChange={(e) => updateItem(item.id, { color: e.target.value })}
                  className="w-12 h-10 rounded cursor-pointer bg-transparent"
                />
                <input
                  type="text"
                  value={item.color || "#3b82f6"}
                  onChange={(e) => updateItem(item.id, { color: e.target.value })}
                  className={inputCls}
                  placeholder="#3b82f6"
                />
              </div>
            </div>
          )}

          {type === "features" && (
            <input
              type="text"
              value={item.icon || ""}
              onChange={(e) => updateItem(item.id, { icon: e.target.value })}
              className={inputCls}
              placeholder="Icono Material (ej. speed, security, devices)"
            />
          )}

          {isTestimonial && (
            <>
              <textarea
                value={item.quote || ""}
                onChange={(e) => updateItem(item.id, { quote: e.target.value })}
                className={inputCls}
                rows={2}
                placeholder="Testimonio / cita del cliente"
              />
              <ImageUploadInput
                label="Foto del cliente (opcional)"
                value={item.image || ""}
                onChange={(v) => updateItem(item.id, { image: v })}
                uploadPath="testimonials"
              />
            </>
          )}
        </div>
      ))}

      <button
        type="button"
        onClick={addItem}
        className="w-full py-2 border border-dashed border-slate-600 rounded-lg text-sm text-slate-400 hover:border-blue-500 hover:text-blue-400 transition-colors"
      >
        <span className="material-icons-round text-base align-middle mr-1">add</span>
        Agregar {isFaq ? "pregunta" : isStats ? "métrica" : isTestimonial ? "testimonio" : "item"}
      </button>
    </div>
  );
}

interface SectionFormProps {
  section: PortfolioPageSection;
  onChange: (section: PortfolioPageSection) => void;
  projects?: { slug: string; name: string }[];
  currentSlug?: string;
}

function ProjectImageLinkPicker({
  value,
  onChange,
  projects,
  currentSlug,
}: {
  value?: string;
  onChange: (slug: string) => void;
  projects: { slug: string; name: string }[];
  currentSlug?: string;
}) {
  const options = projects.filter((p) => p.slug && p.slug !== currentSlug);
  if (options.length === 0) return null;
  return (
    <div>
      <label className={labelCls}>Enlazar imagen a un proyecto (opcional)</label>
      <select
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        className={inputCls}
      >
        <option value="">Ninguno</option>
        {options.map((p) => (
          <option key={p.slug} value={p.slug}>{p.name}</option>
        ))}
      </select>
      <p className="text-xs text-slate-500 mt-1">
        Al hacer clic en la imagen, el visitante irá a la página de ese proyecto.
      </p>
    </div>
  );
}

function SectionForm({ section, onChange, projects, currentSlug }: SectionFormProps) {
  const set = (patch: Partial<PortfolioPageSection>) => onChange({ ...section, ...patch });
  const setCta = (patch: Partial<PortfolioPageSection>) => onChange({ ...section, ...patch });

  const ctaFields = (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      <div>
        <label className={labelCls}>Texto del botón</label>
        <input type="text" value={section.ctaLabel || ""} onChange={(e) => setCta({ ctaLabel: e.target.value })} className={inputCls} placeholder="Ej. Contáctanos" />
      </div>
      <div className="flex items-center gap-2 pt-6">
        <input
          type="checkbox"
          id="ctaWhatsapp"
          checked={section.ctaWhatsapp !== false}
          onChange={(e) => setCta({ ctaWhatsapp: e.target.checked })}
          className="w-4 h-4"
        />
        <label htmlFor="ctaWhatsapp" className="text-sm text-slate-300">
          Abrir WhatsApp
        </label>
      </div>
      {section.ctaWhatsapp !== false ? (
        <div className="md:col-span-2">
          <label className={labelCls}>Mensaje de WhatsApp (opcional)</label>
          <input type="text" value={section.ctaWhatsappMessage || ""} onChange={(e) => setCta({ ctaWhatsappMessage: e.target.value })} className={inputCls} placeholder="Hola, me interesa..." />
        </div>
      ) : (
        <div className="md:col-span-2">
          <label className={labelCls}>URL del botón</label>
          <input type="url" value={section.ctaUrl || ""} onChange={(e) => setCta({ ctaUrl: e.target.value })} className={inputCls} placeholder="https://..." />
        </div>
      )}
    </div>
  );

  switch (section.type) {
    case "hero":
      return (
        <div className="space-y-4">
          <div>
            <label className={labelCls}>Título *</label>
            <input type="text" value={section.title || ""} onChange={(e) => set({ title: e.target.value })} className={inputCls} placeholder="Título principal del hero" />
          </div>
          <div>
            <label className={labelCls}>Subtítulo</label>
            <input type="text" value={section.subtitle || ""} onChange={(e) => set({ subtitle: e.target.value })} className={inputCls} placeholder="Frase de apoyo" />
          </div>
          <ImageUploadInput label="Imagen de fondo / portada" value={section.image || ""} onChange={(v) => set({ image: v })} uploadPath="sections" />
          {ctaFields}
        </div>
      );

    case "content":
    case "about":
      return (
        <div className="space-y-4">
          <div>
            <label className={labelCls}>Título de la sección</label>
            <input type="text" value={section.title || ""} onChange={(e) => set({ title: e.target.value })} className={inputCls} placeholder={section.type === "about" ? "Sobre el proyecto" : "Contenido"} />
          </div>
          <div>
            <label className={labelCls}>Texto (separa párrafos con una línea en blanco)</label>
            <textarea value={section.body || ""} onChange={(e) => set({ body: e.target.value })} className={inputCls} rows={8} placeholder={"Párrafo 1...\n\nPárrafo 2..."} />
          </div>
          <ImageUploadInput label="Imagen (opcional)" value={section.image || ""} onChange={(v) => set({ image: v })} uploadPath="sections" />
          {projects && (
            <ProjectImageLinkPicker
              value={section.imageLinkSlug}
              onChange={(slug) => set({ imageLinkSlug: slug || undefined })}
              projects={projects}
              currentSlug={currentSlug}
            />
          )}
        </div>
      );

    case "features":
    case "stats":
    case "testimonials":
    case "faq":
    case "analysis":
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Título de la sección</label>
              <input type="text" value={section.title || ""} onChange={(e) => set({ title: e.target.value })} className={inputCls} placeholder="Ej. ¿Qué incluye?" />
            </div>
            <div>
              <label className={labelCls}>Subtítulo (opcional)</label>
              <input type="text" value={section.subtitle || ""} onChange={(e) => set({ subtitle: e.target.value })} className={inputCls} />
            </div>
          </div>
          {section.type === "analysis" && (
            <>
              <div>
                <label className={labelCls}>Título central del análisis</label>
                <input type="text" value={section.analysisTitle || ""} onChange={(e) => set({ analysisTitle: e.target.value })} className={inputCls} placeholder="Ej. ANÁLISIS General" />
              </div>
              <div>
                <label className={labelCls}>Modo de visualización</label>
                <select
                  value={section.analysisViewMode || "geometric"}
                  onChange={(e) => set({ analysisViewMode: e.target.value as "geometric" | "full" })}
                  className={inputCls}
                >
                  <option value="geometric">Geométrica interactiva (figura central)</option>
                  <option value="full">Vista completa (todas las tarjetas)</option>
                </select>
              </div>
            </>
          )}
          <div>
            <label className={labelCls}>
              {section.type === "faq" ? "Preguntas y respuestas" : section.type === "stats" ? "Métricas (valor + nombre)" : section.type === "testimonials" ? "Testimonios" : section.type === "analysis" ? "Apartados del análisis" : "Items"}
            </label>
            <ItemsEditor
              items={section.items || []}
              onChange={(items) => set({ items })}
              type={section.type}
            />
          </div>
        </div>
      );

    case "gallery":
      return (
        <div className="space-y-4">
          <div>
            <label className={labelCls}>Título de la sección</label>
            <input type="text" value={section.title || ""} onChange={(e) => set({ title: e.target.value })} className={inputCls} placeholder="Galería" />
          </div>
          <GalleryImagesEditor images={section.images || []} onChange={(images) => set({ images })} />
        </div>
      );

    case "cta":
      return (
        <div className="space-y-4">
          <div>
            <label className={labelCls}>Título</label>
            <input type="text" value={section.title || ""} onChange={(e) => set({ title: e.target.value })} className={inputCls} placeholder="¿Listo para empezar?" />
          </div>
          <div>
            <label className={labelCls}>Texto (opcional)</label>
            <textarea value={section.body || ""} onChange={(e) => set({ body: e.target.value })} className={inputCls} rows={3} placeholder="Contáctanos para una cotización..." />
          </div>
          {ctaFields}
        </div>
      );

    case "relatedProjects":
      return (
        <div className="space-y-4">
          <div>
            <label className={labelCls}>Título de la sección</label>
            <input type="text" value={section.title || ""} onChange={(e) => set({ title: e.target.value })} className={inputCls} placeholder="Proyectos relacionados" />
          </div>
          <div>
            <label className={labelCls}>Subtítulo (opcional)</label>
            <input type="text" value={section.subtitle || ""} onChange={(e) => set({ subtitle: e.target.value })} className={inputCls} placeholder="Ej. Mira lo que hemos hecho con este servicio" />
          </div>
          <div>
            <label className={labelCls}>Filtrar por categoría de proyecto (opcional)</label>
            <input type="text" value={section.category || ""} onChange={(e) => set({ category: e.target.value })} className={inputCls} placeholder="Ej. Landing Page — vacío muestra todos los relacionados" />
          </div>
        </div>
      );

    default:
      return null;
  }
}

function GalleryImagesEditor({ images, onChange }: { images: string[]; onChange: (images: string[]) => void }) {
  const [newUrl, setNewUrl] = useState("");

  const addImage = (url: string) => {
    if (url && !images.includes(url)) {
      onChange([...images, url]);
    }
    setNewUrl("");
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input
          type="text"
          value={newUrl}
          onChange={(e) => setNewUrl(e.target.value)}
          className={inputCls}
          placeholder="Pega URL de imagen o sube una nueva"
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addImage(newUrl))}
        />
        <button
          type="button"
          onClick={() => addImage(newUrl)}
          className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg hover:bg-slate-600 text-sm whitespace-nowrap"
        >
          Agregar URL
        </button>
      </div>
      <ImageUploadInput
        label="O sube una imagen"
        value=""
        onChange={(url) => url && addImage(url)}
        uploadPath="gallery"
      />
      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {images.map((img, idx) => (
            <div key={idx} className="relative group">
              <img src={img} alt="" className="w-full h-24 object-cover rounded-lg border border-slate-600" />
              <button
                type="button"
                onClick={() => onChange(images.filter((_, i) => i !== idx))}
                className="absolute top-1 right-1 bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <span className="material-icons-round text-sm">close</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function SectionsEditor({ sections, onChange, onClose, projects, currentSlug }: SectionsEditorProps) {
  const [view, setView] = useState<"list" | "picker" | "form">("list");
  const [editing, setEditing] = useState<PortfolioPageSection | null>(null);
  const [editIndex, setEditIndex] = useState<number | null>(null);

  const visibleCount = sections.filter((s) => s.title || s.body || s.items?.length || s.images?.length || s.type === "hero" || s.type === "relatedProjects").length;

  const move = (index: number, dir: -1 | 1) => {
    const next = [...sections];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  const remove = (index: number) => {
    onChange(sections.filter((_, i) => i !== index));
  };

  const openNew = (type: PortfolioSectionType) => {
    setEditing(emptySection(type));
    setEditIndex(null);
    setView("form");
  };

  const openEdit = (index: number) => {
    setEditing({ ...sections[index] });
    setEditIndex(index);
    setView("form");
  };

  const saveForm = () => {
    if (!editing) return;
    if (editIndex === null) {
      onChange([...sections, editing]);
    } else {
      const next = [...sections];
      next[editIndex] = editing;
      onChange(next);
    }
    setEditing(null);
    setView("list");
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-700">
          <div>
            <h2 className="text-xl font-bold text-white">
              {view === "list" && "Secciones de la página"}
              {view === "picker" && "Elegir tipo de sección"}
              {view === "form" && (editIndex === null ? "Nueva sección" : "Editar sección")}
            </h2>
            {view === "list" && (
              <p className="text-xs text-slate-400 mt-1">
                {sections.length} sección{sections.length !== 1 ? "es" : ""} — se muestran en el orden de la lista
              </p>
            )}
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-lg">
            <span className="material-icons-round text-slate-300">close</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {view === "list" && (
            <div className="space-y-3">
              {sections.length === 0 && (
                <div className="text-center py-10 border border-dashed border-slate-700 rounded-xl">
                  <span className="material-icons-round text-4xl text-slate-600">dashboard_customize</span>
                  <p className="text-sm text-slate-400 mt-2">
                    Aún no hay secciones. Agrega la primera para construir la página.
                  </p>
                </div>
              )}

              {sections.map((section, idx) => {
                const meta = SECTION_TYPES.find((t) => t.type === section.type);
                const preview =
                  section.title ||
                  section.subtitle ||
                  (section.items?.length ? `${section.items.length} items` : "") ||
                  (section.images?.length ? `${section.images.length} imágenes` : "") ||
                  "Sin título";
                return (
                  <div
                    key={section.id}
                    className="flex items-center gap-3 border border-slate-700 rounded-xl p-3 bg-slate-800/40"
                  >
                    <span className="material-icons-round text-slate-400">{meta?.icon || "category"}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-blue-400 uppercase tracking-wide">
                          {meta?.label || section.type}
                        </span>
                      </div>
                      <p className="text-sm text-white truncate">{preview}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => move(idx, -1)} disabled={idx === 0} className="p-1.5 hover:bg-slate-700 rounded-lg disabled:opacity-30" title="Subir">
                        <span className="material-icons-round text-base text-slate-300">arrow_upward</span>
                      </button>
                      <button type="button" onClick={() => move(idx, 1)} disabled={idx === sections.length - 1} className="p-1.5 hover:bg-slate-700 rounded-lg disabled:opacity-30" title="Bajar">
                        <span className="material-icons-round text-base text-slate-300">arrow_downward</span>
                      </button>
                      <button type="button" onClick={() => openEdit(idx)} className="p-1.5 hover:bg-slate-700 rounded-lg" title="Editar">
                        <span className="material-icons-round text-base text-slate-300">edit</span>
                      </button>
                      <button type="button" onClick={() => remove(idx)} className="p-1.5 hover:bg-slate-700 rounded-lg" title="Eliminar">
                        <span className="material-icons-round text-base text-red-400">delete</span>
                      </button>
                    </div>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={() => setView("picker")}
                className="w-full py-3 border border-dashed border-blue-500/50 rounded-xl text-sm font-medium text-blue-400 hover:bg-blue-500/10 transition-colors"
              >
                <span className="material-icons-round text-base align-middle mr-1">add</span>
                Agregar sección
              </button>
            </div>
          )}

          {view === "picker" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {SECTION_TYPES.map((t) => (
                <button
                  key={t.type}
                  type="button"
                  onClick={() => openNew(t.type)}
                  className="text-left border border-slate-700 rounded-xl p-4 hover:border-blue-500 hover:bg-blue-500/5 transition-colors"
                >
                  <div className="flex items-center gap-3 mb-1">
                    <span className="material-icons-round text-blue-400">{t.icon}</span>
                    <span className="font-semibold text-white text-sm">{t.label}</span>
                  </div>
                  <p className="text-xs text-slate-400">{t.description}</p>
                </button>
              ))}
              <button
                type="button"
                onClick={() => setView("list")}
                className="md:col-span-2 text-center text-sm text-slate-400 hover:text-white py-2"
              >
                ← Volver a la lista
              </button>
            </div>
          )}

          {view === "form" && editing && (
            <div className="space-y-5">
              {/* Tipo (solo lectura) */}
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="material-icons-round text-base">
                  {SECTION_TYPES.find((t) => t.type === editing.type)?.icon}
                </span>
                {TYPE_LABELS[editing.type]}
              </div>

              <SectionForm section={editing} onChange={setEditing} projects={projects} currentSlug={currentSlug} />

              <div className="flex justify-between pt-2">
                <button
                  type="button"
                  onClick={() => { setView("list"); setEditing(null); }}
                  className="px-4 py-2 text-sm text-slate-400 hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={saveForm}
                  className="px-5 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
                >
                  {editIndex === null ? "Agregar sección" : "Guardar cambios"}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer hint */}
        {view === "list" && sections.length > 0 && (
          <div className="px-5 py-3 border-t border-slate-700 text-xs text-slate-500">
            {visibleCount} sección{visibleCount !== 1 ? "es" : ""} con contenido — las vacías no se mostrarán
          </div>
        )}
      </div>
    </div>
  );
}
