"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/AuthContext";
import {
  obtenerMonedas,
  crearMoneda,
  actualizarMoneda,
  eliminarMoneda,
  inicializarMonedas,
} from "@/lib/monedas-db";
import { Currency } from "@/lib/types";

export default function ConfigPaises() {
  const router = useRouter();
  const { usuario, loading } = useAuth();
  const [monedas, setMonedas] = useState<(Currency & { id: string })[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editData, setEditData] = useState<(Currency & { id: string }) | null>(null);
  const [form, setForm] = useState({
    pais: "",
    codigoISO: "",
    moneda: "",
    simbolo: "",
    codigoMoneda: "",
    activo: true,
  });
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (loading) return;
    if (usuario?.role !== "admin") {
      router.push("/");
      return;
    }
    cargarMonedas();
  }, [loading, usuario, router]);

  const cargarMonedas = async () => {
    setLoadingData(true);
    try {
      const data = await obtenerMonedas();
      setMonedas(data);
    } catch (error) {
      console.error("Error cargando monedas:", error);
      setMessage("Error al cargar monedas");
    } finally {
      setLoadingData(false);
    }
  };

  const handleInicializar = async () => {
    if (!confirm("¿Estás seguro de inicializar las monedas por defecto? Esto no borrará las monedas existentes.")) {
      return;
    }
    try {
      await inicializarMonedas();
      setMessage("✓ Monedas inicializadas correctamente");
      await cargarMonedas();
    } catch (error) {
      setMessage("✗ Error al inicializar monedas");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    try {
      if (editData) {
        await actualizarMoneda(editData.id, form);
        setMessage("✓ Moneda actualizada correctamente");
      } else {
        await crearMoneda(form);
        setMessage("✓ Moneda creada correctamente");
      }
      setShowForm(false);
      setEditData(null);
      setForm({
        pais: "",
        codigoISO: "",
        moneda: "",
        simbolo: "",
        codigoMoneda: "",
        activo: true,
      });
      await cargarMonedas();
    } catch (error: any) {
      setMessage("✗ Error: " + error.message);
    }
  };

  const handleEdit = (moneda: Currency & { id: string }) => {
    setEditData(moneda);
    setForm({
      pais: moneda.pais,
      codigoISO: moneda.codigoISO,
      moneda: moneda.moneda,
      simbolo: moneda.simbolo,
      codigoMoneda: moneda.codigoMoneda,
      activo: moneda.activo,
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("¿Estás seguro de eliminar esta moneda?")) {
      return;
    }
    try {
      await eliminarMoneda(id);
      setMessage("✓ Moneda eliminada correctamente");
      await cargarMonedas();
    } catch (error) {
      setMessage("✗ Error al eliminar moneda");
    }
  };

  const handleToggleActivo = async (id: string, activo: boolean) => {
    try {
      await actualizarMoneda(id, { activo });
      await cargarMonedas();
    } catch (error) {
      setMessage("✗ Error al actualizar estado");
    }
  };

  if (loading || !usuario) {
    return <div className="flex items-center justify-center h-screen">Cargando...</div>;
  }

  return (
    <div className="p-6 md:p-10">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-black text-white">Configurar Monedas</h1>
        <p className="text-slate-400 text-sm mt-1">
          Gestiona las monedas disponibles para las demos por país
        </p>
      </div>

      {/* Contenido */}
      <div className="max-w-7xl">
        <div className="bg-gradient-to-br from-slate-800/50 to-blue-900/50 backdrop-blur-xl rounded-2xl border border-white/10 p-8 shadow-2xl">
          {/* Acciones */}
          <div className="flex flex-wrap gap-3 mb-6">
            <button
              onClick={() => {
                setShowForm(true);
                setEditData(null);
                setForm({
                  pais: "",
                  codigoISO: "",
                  moneda: "",
                  simbolo: "",
                  codigoMoneda: "",
                  activo: true,
                });
              }}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors"
            >
              + Nueva Moneda
            </button>
            <button
              onClick={handleInicializar}
              className="px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-white font-medium transition-colors"
            >
              🔄 Inicializar Monedas por Defecto
            </button>
          </div>

          {/* Formulario */}
          {showForm && (
            <div className="mb-6 p-6 rounded-xl border border-white/10 bg-white/5">
              <h2 className="text-xl font-bold text-white mb-4">
                {editData ? "Editar Moneda" : "Nueva Moneda"}
              </h2>
              <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">País</label>
                  <input
                    type="text"
                    value={form.pais}
                    onChange={(e) => setForm({ ...form, pais: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-700 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Código ISO (ej: CO, ES, MX)</label>
                  <input
                    type="text"
                    value={form.codigoISO}
                    onChange={(e) => setForm({ ...form, codigoISO: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-700 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    maxLength={2}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Nombre de Moneda</label>
                  <input
                    type="text"
                    value={form.moneda}
                    onChange={(e) => setForm({ ...form, moneda: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-700 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Símbolo (ej: $, €, £)</label>
                  <input
                    type="text"
                    value={form.simbolo}
                    onChange={(e) => setForm({ ...form, simbolo: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-700 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    maxLength={3}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Código Moneda ISO (ej: COP, EUR, USD)</label>
                  <input
                    type="text"
                    value={form.codigoMoneda}
                    onChange={(e) => setForm({ ...form, codigoMoneda: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-700 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    maxLength={3}
                    required
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="activo"
                    checked={form.activo}
                    onChange={(e) => setForm({ ...form, activo: e.target.checked })}
                    className="w-4 h-4 rounded bg-slate-700 border-white/10 text-blue-500 focus:ring-2 focus:ring-blue-500"
                  />
                  <label htmlFor="activo" className="text-sm font-medium text-slate-300">
                    Activo (disponible para selección)
                  </label>
                </div>
                <div className="md:col-span-2 flex gap-2">
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors"
                  >
                    {editData ? "Actualizar" : "Crear"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowForm(false);
                      setEditData(null);
                    }}
                    className="px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-white font-medium transition-colors"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Mensaje */}
          {message && (
            <div
              className={`mb-4 p-3 rounded-lg text-center ${
                message.startsWith("✓") ? "bg-green-500/20 text-green-300" : "bg-red-500/20 text-red-300"
              }`}
            >
              {message}
            </div>
          )}

          {/* Tabla de monedas */}
          {loadingData ? (
            <p className="text-slate-400 text-center py-8">Cargando monedas...</p>
          ) : monedas.length === 0 ? (
            <p className="text-slate-400 text-center py-8">No hay monedas configuradas</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-4 px-4 text-slate-300 font-semibold">País</th>
                    <th className="text-left py-4 px-4 text-slate-300 font-semibold">Código ISO</th>
                    <th className="text-left py-4 px-4 text-slate-300 font-semibold">Moneda</th>
                    <th className="text-left py-4 px-4 text-slate-300 font-semibold">Símbolo</th>
                    <th className="text-left py-4 px-4 text-slate-300 font-semibold">Código</th>
                    <th className="text-center py-4 px-4 text-slate-300 font-semibold">Estado</th>
                    <th className="text-center py-4 px-4 text-slate-300 font-semibold">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {monedas.map((moneda) => (
                    <tr
                      key={moneda.id}
                      className="border-b border-white/5 hover:bg-white/5 transition-colors duration-200"
                    >
                      <td className="py-4 px-4 text-white">{moneda.pais}</td>
                      <td className="py-4 px-4 text-slate-200">{moneda.codigoISO}</td>
                      <td className="py-4 px-4 text-slate-200">{moneda.moneda}</td>
                      <td className="py-4 px-4 text-slate-200 font-bold">{moneda.simbolo}</td>
                      <td className="py-4 px-4 text-slate-200">{moneda.codigoMoneda}</td>
                      <td className="py-4 px-4 text-center">
                        <button
                          onClick={() => handleToggleActivo(moneda.id, !moneda.activo)}
                          className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                            moneda.activo
                              ? "bg-green-500/20 text-green-300 border border-green-500/30"
                              : "bg-red-500/20 text-red-300 border border-red-500/30"
                          }`}
                        >
                          {moneda.activo ? "✓ Activo" : "✗ Inactivo"}
                        </button>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => handleEdit(moneda)}
                            className="px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors"
                          >
                            Editar
                          </button>
                          <button
                            onClick={() => handleDelete(moneda.id)}
                            className="px-3 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium transition-colors"
                          >
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
