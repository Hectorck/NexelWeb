"use client";

import React, { useState, useEffect } from "react";
import { PortfolioService, PortfolioServiceFormData } from "../../../lib/portfolio-types";
import { generarSlugUnico } from "../../../lib/portfolio-db";
import ImageUploadInput from "./ImageUploadInput";
import SectionsEditor from "./SectionsEditor";

interface ServiceModalProps {
  show: boolean;
  initialData?: PortfolioService | null;
  onClose: () => void;
  onSave: (data: PortfolioServiceFormData) => Promise<void>;
}

const categories = [
  "Desarrollo web",
  "Tiendas virtuales",
  "Landing pages",
  "Sistemas web",
  "Mantenimiento",
  "Consultoría",
  "Otro",
];

const ServiceModal: React.FC<ServiceModalProps> = ({
  show,
  initialData,
  onClose,
  onSave,
}) => {
  const [loading, setLoading] = useState(false);
  const [showSectionsEditor, setShowSectionsEditor] = useState(false);
  const [formData, setFormData] = useState<PortfolioServiceFormData>({
    title: "",
    slug: "",
    description: "",
    icon: "code",
    coverImage: "",
    price: "",
    category: "Desarrollo web",
    featured: false,
    status: "draft",
    hasContent: false,
    sections: [],
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        hasContent: false,
        sections: [],
        ...(initialData as any),
      });
    } else {
      setFormData({
        title: "",
        slug: "",
        description: "",
        icon: "code",
        coverImage: "",
        price: "",
        category: "Desarrollo web",
        featured: false,
        status: "draft",
        hasContent: false,
        sections: [],
      });
    }
  }, [initialData, show]);

  const handleTitleChange = async (value: string) => {
    setFormData({ ...formData, title: value });
    if (!initialData) {
      const slug = await generarSlugUnico(value, "service");
      setFormData(prev => ({ ...prev, slug }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      let dataToSave = { ...formData };
      if (!dataToSave.slug || dataToSave.slug.trim() === "") {
        const slug = await generarSlugUnico(dataToSave.title, "service");
        dataToSave = { ...dataToSave, slug };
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
            {initialData ? "Editar Servicio" : "Nuevo Servicio"}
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
                  Actívalo para crear una página de detalle propia con secciones (hero, precios, FAQ, proyectos relacionados, etc.)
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
              Título del servicio *
            </label>
            <input
              type="text"
              value={formData.title}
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
              Icono (Material Icons)
            </label>
            <input
              type="text"
              value={formData.icon}
              onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
              className="w-full px-4 py-2 border border-slate-600 bg-slate-800 text-white rounded-lg focus:border-blue-500 focus:outline-none"
              placeholder="Ej. code, web, shopping_cart..."
            />
          </div>

          <div>
            <ImageUploadInput
              label="Imagen del servicio (opcional)"
              value={formData.coverImage || ""}
              onChange={(value) => setFormData({ ...formData, coverImage: value })}
              uploadPath="services"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-slate-300">
              Precio (opcional)
            </label>
            <input
              type="text"
              value={formData.price || ""}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              className="w-full px-4 py-2 border border-slate-600 bg-slate-800 text-white rounded-lg focus:border-blue-500 focus:outline-none"
              placeholder="Ej. Desde $500"
            />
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
                <option value="draft">Borrador</option>
                <option value="published">Publicado</option>
              </select>
            </div>

            <div className="flex items-center gap-2 pt-6">
              <input
                type="checkbox"
                id="featured"
                checked={formData.featured}
                onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                className="w-4 h-4"
              />
              <label htmlFor="featured" className="text-sm font-medium text-slate-300">
                Destacado
              </label>
            </div>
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
        />
      )}
    </div>
  );
};

export default ServiceModal;
