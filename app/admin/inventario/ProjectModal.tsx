"use client";

import React, { useState, useEffect } from "react";
import { Project, ProjectFormData, PortfolioService } from "../../../lib/portfolio-types";
import ImageUploadInput from "./ImageUploadInput";
import SectionsEditor from "./SectionsEditor";

interface ProjectModalProps {
  show: boolean;
  initialData?: Project | null;
  onClose: () => void;
  onSave: (data: ProjectFormData) => Promise<void>;
}

const categories = [
  "E-commerce",
  "MarketPlace",
  "Landing Page",
  "Corporate",
  "Blog",
  "SaaS",
  "Portfolio",
  "Otro",
];

const statuses = [
  { value: "production", label: "En producción" },
  { value: "development", label: "En desarrollo" },
  { value: "maintenance", label: "En mantenimiento" },
];

const ProjectModal: React.FC<ProjectModalProps> = ({
  show,
  initialData,
  onClose,
  onSave,
}) => {
  const [loading, setLoading] = useState(false);
  const [showSectionsEditor, setShowSectionsEditor] = useState(false);
  const [services, setServices] = useState<PortfolioService[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [formData, setFormData] = useState<ProjectFormData>({
    name: "",
    slug: "",
    description: "",
    url: "",
    coverImage: "",
    coverImageMobile: "",
    category: "E-commerce",
    tags: [],
    status: "production",
    year: new Date().getFullYear().toString(),
    client: "",
    featured: false,
    hasContent: false,
    sections: [],
    relatedServiceSlug: "",
  });

  const [tagInput, setTagInput] = useState("");

  useEffect(() => {
    fetch("/api/portfolio/services")
      .then(res => res.json())
      .then(data => setServices(data.servicios || []))
      .catch(() => setServices([]));
    fetch("/api/portfolio/projects")
      .then(res => res.json())
      .then(data => setProjects(data.proyectos || []))
      .catch(() => setProjects([]));
  }, []);

  useEffect(() => {
    if (initialData) {
      setFormData({
        hasContent: false,
        sections: [],
        relatedServiceSlug: "",
        ...(initialData as any),
      });
    } else {
      setFormData({
        name: "",
        slug: "",
        description: "",
        url: "",
        coverImage: "",
        coverImageMobile: "",
        category: "E-commerce",
        tags: [],
        status: "production",
        year: new Date().getFullYear().toString(),
        client: "",
        featured: false,
        hasContent: false,
        sections: [],
        relatedServiceSlug: "",
      });
    }
  }, [initialData, show]);

  const handleTitleChange = async (value: string) => {
    setFormData({ ...formData, name: value });
    if (!initialData) {
      try {
        const res = await fetch("/api/portfolio/generate-slug", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: value, type: "project" }),
        });
        const data = await res.json();
        if (data.success && data.slug) {
          setFormData(prev => ({ ...prev, slug: data.slug }));
        }
      } catch (error) {
        console.error("Error generando slug:", error);
      }
    }
  };

  const addTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData({ ...formData, tags: [...formData.tags, tagInput.trim()] });
      setTagInput("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData({ ...formData, tags: formData.tags.filter(t => t !== tagToRemove) });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      let dataToSave = { ...formData };
      if (!dataToSave.slug || dataToSave.slug.trim() === "") {
        try {
          const res = await fetch("/api/portfolio/generate-slug", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title: dataToSave.name, type: "project" }),
          });
          const data = await res.json();
          if (data.success && data.slug) {
            dataToSave = { ...dataToSave, slug: data.slug };
          }
        } catch (error) {
          console.error("Error generando slug:", error);
        }
      }
      await onSave(dataToSave);
    } finally {
      setLoading(false);
    }
  };

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-700">
          <h2 className="text-2xl font-bold text-white">
            {initialData ? "Editar Proyecto" : "Nuevo Proyecto"}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-800 rounded-lg"
          >
            <span className="material-icons-round text-slate-300">close</span>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* Tiene contenido */}
          <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-white">Tiene contenido</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Actívalo para crear una página de detalle propia con secciones (hero, galería, FAQ, etc.)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, hasContent: !formData.hasContent })}
                className={`relative w-12 h-6 rounded-full transition-colors flex-shrink-0 ${
                  formData.hasContent ? "bg-blue-600" : "bg-slate-600"
                }`}
              >
                <span
                  className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${
                    formData.hasContent ? "left-7" : "left-1"
                  }`}
                />
              </button>
            </div>
            {formData.hasContent && (
              <button
                type="button"
                onClick={() => setShowSectionsEditor(true)}
                className="mt-3 w-full flex items-center justify-between px-4 py-2.5 bg-slate-700/60 border border-slate-600 rounded-lg hover:border-blue-500 transition-colors"
              >
                <span className="text-sm text-slate-200 flex items-center gap-2">
                  <span className="material-icons-round text-base text-blue-400">dashboard_customize</span>
                  Gestionar secciones
                </span>
                <span className="text-xs text-slate-400">
                  {formData.sections?.length || 0} sección{(formData.sections?.length || 0) !== 1 ? "es" : ""}
                </span>
              </button>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-slate-300">
              Nombre del proyecto *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => handleTitleChange(e.target.value)}
              className="w-full px-4 py-2 border border-slate-600 bg-slate-800 text-white rounded-lg focus:border-blue-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-slate-300">
              Slug *
            </label>
            <input
              type="text"
              value={formData.slug}
              onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
              className="w-full px-4 py-2 border border-slate-600 bg-slate-800 text-white rounded-lg focus:border-blue-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-slate-300">
              Descripción *
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-2 border border-slate-600 bg-slate-800 text-white rounded-lg h-24 focus:border-blue-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-slate-300">
              URL del sitio *
            </label>
            <input
              type="url"
              value={formData.url}
              onChange={(e) => setFormData({ ...formData, url: e.target.value })}
              className="w-full px-4 py-2 border border-slate-600 bg-slate-800 text-white rounded-lg focus:border-blue-500 focus:outline-none"
              placeholder="https://..."
              required
            />
          </div>

          <div>
            <ImageUploadInput
              label="Imagen de portada"
              value={formData.coverImage}
              onChange={(value) => setFormData({ ...formData, coverImage: value })}
              required
              uploadPath="projects"
            />
            <div className="mt-3">
              <ImageUploadInput
                label="Imagen de portada móvil (opcional)"
                value={formData.coverImageMobile || ""}
                onChange={(value) => setFormData({ ...formData, coverImageMobile: value })}
                uploadPath="projects"
              />
              <p className="text-xs text-slate-500 mt-1">
                Versión vertical/completa para ver en celulares. Si no la subes, se usa la imagen de portada original.
              </p>
            </div>
            {projects.length > 1 && (
              <div className="mt-3">
                <label className="block text-sm font-medium mb-2 text-slate-300">
                  Enlazar portada a otro proyecto (opcional)
                </label>
                <select
                  value={formData.coverLinkSlug || ""}
                  onChange={(e) => setFormData({ ...formData, coverLinkSlug: e.target.value || undefined })}
                  className="w-full px-4 py-2 border border-slate-600 bg-slate-800 text-white rounded-lg focus:border-blue-500 focus:outline-none"
                >
                  <option value="">Ninguno</option>
                  {projects
                    .filter((p) => p.slug && p.slug !== formData.slug)
                    .map((p) => (
                      <option key={p.id} value={p.slug}>{p.name}</option>
                    ))}
                </select>
                <p className="text-xs text-slate-500 mt-1">
                  Al hacer clic en la imagen de portada, el visitante irá a la página de ese proyecto.
                </p>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-slate-300">
              Categoría
            </label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-4 py-2 border border-slate-600 bg-slate-800 text-white rounded-lg focus:border-blue-500 focus:outline-none"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-slate-300">
              Tecnologías (tags)
            </label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addTag())}
                className="flex-1 px-4 py-2 border border-slate-600 bg-slate-800 text-white rounded-lg focus:border-blue-500 focus:outline-none"
                placeholder="Ej. Next.js, React..."
              />
              <button
                type="button"
                onClick={addTag}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Agregar
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-3 py-1 bg-slate-700 text-slate-300 rounded-full text-sm"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    className="hover:text-red-400"
                  >
                    <span className="material-icons-round text-sm">close</span>
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2 text-slate-300">
                Estado
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                className="w-full px-4 py-2 border border-slate-600 bg-slate-800 text-white rounded-lg focus:border-blue-500 focus:outline-none"
              >
                {statuses.map((status) => (
                  <option key={status.value} value={status.value}>{status.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-slate-300">
                Año
              </label>
              <input
                type="text"
                value={formData.year}
                onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                className="w-full px-4 py-2 border border-slate-600 bg-slate-800 text-white rounded-lg focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-slate-300">
              Cliente (opcional)
            </label>
            <input
              type="text"
              value={formData.client || ""}
              onChange={(e) => setFormData({ ...formData, client: e.target.value })}
              className="w-full px-4 py-2 border border-slate-600 bg-slate-800 text-white rounded-lg focus:border-blue-500 focus:outline-none"
            />
          </div>

          {services.length > 0 && (
            <div>
              <label className="block text-sm font-medium mb-2 text-slate-300">
                Servicio relacionado (opcional)
              </label>
              <select
                value={formData.relatedServiceSlug || ""}
                onChange={(e) => setFormData({ ...formData, relatedServiceSlug: e.target.value })}
                className="w-full px-4 py-2 border border-slate-600 bg-slate-800 text-white rounded-lg focus:border-blue-500 focus:outline-none"
              >
                <option value="">Ninguno</option>
                {services.map((s) => (
                  <option key={s.id} value={s.slug}>{s.title}</option>
                ))}
              </select>
              <p className="text-xs text-slate-500 mt-1">
                Si lo seleccionas, este proyecto puede aparecer en la sección "Proyectos relacionados" del servicio.
              </p>
            </div>
          )}

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="featured"
              checked={formData.featured}
              onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
              className="w-4 h-4"
            />
            <label htmlFor="featured" className="text-sm font-medium text-slate-300">
              Proyecto destacado
            </label>
          </div>
        </form>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 border-t border-slate-700">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-slate-600 rounded-lg hover:bg-slate-800"
          >
            Cancelar
          </button>
          <button
            type="submit"
            onClick={handleSubmit}
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Guardando..." : "Guardar"}
          </button>
        </div>
      </div>

      {showSectionsEditor && (
        <SectionsEditor
          sections={formData.sections || []}
          onChange={(sections) => setFormData({ ...formData, sections })}
          onClose={() => setShowSectionsEditor(false)}
          projects={projects.map((p) => ({ slug: p.slug, name: p.name }))}
          currentSlug={formData.slug}
        />
      )}
    </div>
  );
};

export default ProjectModal;
