"use client";
import React, { useState, useEffect } from "react";
import type { Project, PortfolioService } from "../../../lib/portfolio-types";
import {
  obtenerProyectos,
  obtenerServicios,
} from "../../../lib/portfolio-db";
import ProjectModal from "./ProjectModal";
import ServiceModal from "./ServiceModal";

export default function AdminInventario() {
  const [showForm, setShowForm] = useState(false);
  const [editData, setEditData] = useState<Project | PortfolioService | null>(null);
  const [contentType, setContentType] = useState<"project" | "service">("project");
  const [proyectos, setProyectos] = useState<Project[]>([]);
  const [servicios, setServicios] = useState<PortfolioService[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [vista, setVista] = useState<"proyectos" | "servicios" | "secciones">("proyectos");

  // 📊 Resumen
  const resumen = React.useMemo(() => {
    return {
      proyectos: proyectos.length,
      servicios: servicios.length,
      total: proyectos.length + servicios.length,
    };
  }, [proyectos, servicios]);

  // 🔄 Cargar contenidos
  useEffect(() => {
    async function fetchContenidos() {
      setLoading(true);
      const [projs, servs] = await Promise.all([
        obtenerProyectos(),
        obtenerServicios()
      ]);
      setProyectos(projs);
      setServicios(servs);
      setLoading(false);
    }

    fetchContenidos();
  }, []);

  const contenidosActuales = vista === "proyectos" ? proyectos : servicios;

  const contenidosFiltrados = contenidosActuales
    .filter((c) => {
      const texto = search.trim().toLowerCase();
      const titulo = vista === "proyectos"
        ? (c as Project).name?.toLowerCase() || ""
        : (c as PortfolioService).title?.toLowerCase() || "";
      const desc = vista === "proyectos"
        ? (c as Project).description?.toLowerCase() || ""
        : (c as PortfolioService).description?.toLowerCase() || "";
      if (texto && !titulo.includes(texto) && !desc.includes(texto)) return false;
      return true;
    })
    .sort((a, b) => {
      const getTime = (date: any) => {
        if (!date) return 0;
        if (typeof date === 'string') return new Date(date).getTime();
        if (typeof date === 'object' && date && 'toMillis' in date && typeof date.toMillis === 'function') {
          return date.toMillis();
        }
        return 0;
      };
      return getTime(a.createdAt) - getTime(b.createdAt);
    });

  return (
    <div className="p-6 md:p-10">
      <div className="flex-1 w-full">
        {/* NAV ADMIN */}
        <div className="flex gap-2 mb-6">
          <button
            className={`flex-1 py-3 rounded-xl font-bold border-2 transition-all ${
              vista === "proyectos"
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-slate-800 text-slate-300 border-slate-600 hover:bg-slate-700"
            }`}
            onClick={() => setVista("proyectos")}
          >
            Proyectos
          </button>

          <button
            className={`flex-1 py-3 rounded-xl font-bold border-2 transition-all ${
              vista === "servicios"
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-slate-800 text-slate-300 border-slate-600 hover:bg-slate-700"
            }`}
            onClick={() => setVista("servicios")}
          >
            Servicios
          </button>

          <button
            className={`flex-1 py-3 rounded-xl font-bold border-2 transition-all ${
              vista === "secciones"
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-slate-800 text-slate-300 border-slate-600 hover:bg-slate-700"
            }`}
            onClick={() => setVista("secciones")}
          >
            Secciones
          </button>
        </div>

        {/* ================== VISTA PROYECTOS / SERVICIOS ================== */}
        {vista === "secciones" ? (
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 text-center">
            <h3 className="text-xl font-bold mb-4 text-slate-700 dark:text-slate-200">
              Gestión de Secciones
            </h3>
            <p className="text-slate-500 dark:text-slate-400 mb-6">
              Aquí podrás crear secciones personalizadas para la página de proyectos (ej. "Nuestros mejores trabajos", "Casos de éxito", etc.)
            </p>
            <p className="text-sm text-slate-400 dark:text-slate-500">
              Próximamente...
            </p>
          </div>
        ) : (
          <>
            {/* RESUMEN */}
            <div className="flex gap-8 items-center mb-4 text-base text-slate-700 dark:text-slate-200">
              <div>Proyectos: <b>{resumen.proyectos}</b></div>
              <div>Servicios: <b>{resumen.servicios}</b></div>
              <div>Total: <b>{resumen.total}</b></div>
            </div>

            {/* BARRA DE FILTROS PRINCIPAL */}
            <div className="flex items-center gap-3 mb-4 flex-wrap text-slate-700 dark:text-slate-200">
              <div className="flex-1 min-w-55">
                <div className="relative">
                  <span className="material-icons-round absolute left-3 top-1/2 -translate-y-1/2 text-lg text-slate-500 dark:text-slate-400">search</span>
                  <input
                    type="text"
                    placeholder={`Buscar ${vista === "proyectos" ? "proyecto" : "servicio"}...`}
                    className="pl-10 pr-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 w-full"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                </div>
              </div>

              <div className="ml-auto flex items-center gap-2">
                <button
                  className="px-4 py-2 rounded-full bg-rose-600 text-white hover:bg-rose-700 transition-colors"
                  onClick={() => {
                    setContentType(vista === "proyectos" ? "project" : "service");
                    setShowForm(true);
                  }}
                >
                  Registrar {vista === "proyectos" ? "proyecto" : "servicio"}
                </button>
              </div>
            </div>

            {/* LISTA DE CONTENIDOS */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow border border-slate-200 dark:border-slate-700 overflow-hidden">
              <div className="max-h-[65vh] overflow-auto">
                {loading ? (
                  <div className="p-6 text-center text-slate-700 dark:text-slate-200">Cargando...</div>
                ) : contenidosFiltrados.length === 0 ? (
                  <div className="p-6 text-center text-slate-700 dark:text-slate-200">
                    No hay {vista === "proyectos" ? "proyectos" : "servicios"}
                  </div>
                ) : (
                  <table className="w-full min-w-245 table-fixed">
                    <thead className="bg-slate-50 dark:bg-slate-700 text-slate-700 dark:text-slate-200 border-b border-slate-200 dark:border-slate-600">
                      <tr>
                        <th className="text-left font-semibold px-6 py-4 w-[50%]">
                          {vista === "proyectos" ? "Proyecto" : "Servicio"}
                        </th>
                        <th className="text-left font-semibold px-4 py-4 w-[15%]">Estado</th>
                        <th className="text-left font-semibold px-4 py-4 w-[20%]">Fecha</th>
                        <th className="text-left font-semibold px-4 py-4 w-[15%]">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {contenidosFiltrados.map((c) => {
                        const thumb = vista === "proyectos"
                          ? (c as Project).coverImage || "/no-image.png"
                          : "/no-image.png";
                        const fecha = (() => {
                          if (!c.createdAt) return "-";
                          if (typeof c.createdAt === 'string') {
                            return new Date(c.createdAt).toLocaleDateString();
                          }
                          if (typeof c.createdAt === 'object' && c.createdAt && 'toMillis' in c.createdAt && typeof c.createdAt.toMillis === 'function') {
                            return new Date(c.createdAt.toMillis()).toLocaleDateString();
                          }
                          return "-";
                        })();
                        const estado = vista === "proyectos"
                          ? (c as Project).status === "production" ? "En producción" 
                          : (c as Project).status === "development" ? "En desarrollo" : "Mantenimiento"
                          : (c as PortfolioService).status === "published" ? "Publicado" : "Borrador";
                        const estadoColor = vista === "proyectos"
                          ? (c as Project).status === "production" ? "text-green-600 dark:text-green-400" 
                          : (c as Project).status === "development" ? "text-blue-600 dark:text-blue-400" : "text-yellow-600 dark:text-yellow-400"
                          : (c as PortfolioService).status === "published" ? "text-green-600 dark:text-green-400" : "text-yellow-600 dark:text-yellow-400";

                        return (
                          <tr key={c.id} className="border-b border-slate-200 dark:border-slate-700 last:border-b-0 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors align-middle">
                            <td className="px-6 py-3">
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="w-12 h-12 bg-gray-50 dark:bg-slate-700 rounded-lg overflow-hidden flex items-center justify-center shrink-0 border border-slate-200 dark:border-slate-600">
                                  {vista === "proyectos" ? (
                                    <img src={thumb} alt={(c as Project).name} className="object-cover w-full h-full" />
                                  ) : (
                                    <span className="material-icons-round text-2xl text-slate-400">
                                      {(c as PortfolioService).icon || "services"}
                                    </span>
                                  )}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                                    {vista === "proyectos" ? (c as Project).name : (c as PortfolioService).title}
                                  </div>
                                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                    Slug: {vista === "proyectos" ? (c as Project).slug : (c as PortfolioService).slug}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-slate-800 dark:text-slate-200 whitespace-nowrap">
                              <span className={`font-medium ${estadoColor}`}>{estado}</span>
                            </td>
                            <td className="px-4 py-3 text-slate-800 dark:text-slate-200 whitespace-nowrap">{fecha}</td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2 text-xs whitespace-nowrap">
                                <button
                                  className="text-rose-600 dark:text-rose-400 font-medium hover:text-rose-700 dark:hover:text-rose-300"
                                  onClick={() => {
                                    setEditData(c);
                                    setContentType(vista === "proyectos" ? "project" : "service");
                                    setShowForm(true);
                                  }}
                                >
                                  Editar
                                </button>
                                <span className="text-slate-300 dark:text-slate-600">|</span>
                                <button
                                  className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                                  onClick={async () => {
                                    if (confirm(`¿Eliminar este ${vista === "proyectos" ? "proyecto" : "servicio"}?`)) {
                                      if (vista === "proyectos") {
                                        const res = await fetch(`/api/portfolio/project/${c.id}`, {
                                          method: "DELETE",
                                        });
                                        if (!res.ok) throw new Error("Error eliminando proyecto");
                                      } else {
                                        const res = await fetch(`/api/portfolio/service/${c.id}`, {
                                          method: "DELETE",
                                        });
                                        if (!res.ok) throw new Error("Error eliminando servicio");
                                      }
                                      const [projs, servs] = await Promise.all([
                                        obtenerProyectos(),
                                        obtenerServicios()
                                      ]);
                                      setProyectos(projs);
                                      setServicios(servs);
                                    }
                                  }}
                                >
                                  Eliminar
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </>
        )}

        {/* MODAL PROYECTO */}
        <ProjectModal
          show={showForm && contentType === "project"}
          initialData={editData as Project | null}
          onClose={() => {
            setShowForm(false);
            setEditData(null);
          }}
          onSave={async (data) => {
            const id = editData ? editData.id : undefined;
            const res = await fetch("/api/portfolio/project", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ ...data, id }),
            });
            if (!res.ok) throw new Error("Error guardando proyecto");
            const [projs, servs] = await Promise.all([
              obtenerProyectos(),
              obtenerServicios()
            ]);
            setProyectos(projs);
            setServicios(servs);
            setShowForm(false);
            setEditData(null);
          }}
        />

        {/* MODAL SERVICIO */}
        <ServiceModal
          show={showForm && contentType === "service"}
          initialData={editData as PortfolioService | null}
          onClose={() => {
            setShowForm(false);
            setEditData(null);
          }}
          onSave={async (data) => {
            const id = editData ? editData.id : undefined;
            const res = await fetch("/api/portfolio/service", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ ...data, id }),
            });
            if (!res.ok) throw new Error("Error guardando servicio");
            const [projs, servs] = await Promise.all([
              obtenerProyectos(),
              obtenerServicios()
            ]);
            setProyectos(projs);
            setServicios(servs);
            setShowForm(false);
            setEditData(null);
          }}
        />

      </div>
    </div>
  );
}
