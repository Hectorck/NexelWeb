"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/AuthContext";
import {
  obtenerPreCientes,
  actualizarPreCliente,
  obtenerClientes,
  crearPreCliente,
  cerrarSesion,
  cambiarRolUsuario,
  obtenerUsuario,
  obtenerTodasLasTiendas,
  obtenerProductosUsuario,
} from "@/lib/firebaseService";
import { obtenerCategoriasUsuario } from "@/lib/categorias-db";
import { PreCliente, Cliente } from "@/lib/types";

type DemoItem = {
  tienda: any;
  owner: any;
  productos: number;
  categorias: number;
};

const contarCategorias = (cats: any[]): number =>
  cats.reduce((acc, c) => acc + 1 + contarCategorias(c.subcategorias || []), 0);

// Firestore devuelve Timestamp {seconds, nanoseconds}, no Date
const aFechaMs = (f: any): number => {
  if (!f) return 0;
  if (typeof f.toDate === "function") return f.toDate().getTime();
  if (f instanceof Date) return f.getTime();
  if (typeof f === "number") return f;
  const t = new Date(f).getTime();
  return isNaN(t) ? 0 : t;
};

export default function AdminDashboard() {
  const router = useRouter();
  const { usuario, loading } = useAuth();
  const [activeTab, setActiveTab] = useState<"pre-clientes" | "clientes" | "invitar" | "demos">(
    "pre-clientes"
  );
  const [demos, setDemos] = useState<DemoItem[]>([]);
  const [demosLoading, setDemosLoading] = useState(false);
  const [demoAbierta, setDemoAbierta] = useState<string | null>(null);
  const [preClientes, setPreClientes] = useState<(PreCliente & { id: string })[]>([]);
  const [clientes, setClientes] = useState<(Cliente & { rol?: string })[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [email, setEmail] = useState("");
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [message, setMessage] = useState("");
  const [rolDropdownOpen, setRolDropdownOpen] = useState<string | null>(null);

  useEffect(() => {
    if (loading) return;
    if (usuario?.role !== "admin") {
      router.push("/");
      return;
    }

    cargarDatos();
  }, [loading, usuario, router]);

  const cargarDatos = async () => {
    setLoadingData(true);
    try {
      const preClientesData = await obtenerPreCientes();
      const clientesData = await obtenerClientes();
      
      // Cargar el rol de cada cliente
      const clientesConRol = await Promise.all(
        clientesData.map(async (cliente) => {
          const usuario = await obtenerUsuario(cliente.uid);
          return {
            ...cliente,
            rol: usuario?.role || "cliente",
          };
        })
      );
      
      setPreClientes(preClientesData);
      setClientes(clientesConRol);
    } catch (error) {
      console.error("Error cargando datos:", error);
    } finally {
      setLoadingData(false);
    }
  };

  const cargarDemos = async () => {
    setDemosLoading(true);
    try {
      const tiendas = await obtenerTodasLasTiendas();
      const items = await Promise.all(
        tiendas.map(async (tienda) => {
          const [owner, prods, cats] = await Promise.all([
            obtenerUsuario(tienda.ownerId).catch(() => null),
            obtenerProductosUsuario(tienda.ownerId).catch(() => []),
            obtenerCategoriasUsuario(tienda.ownerId, tienda.id).catch(() => []),
          ]);
          return {
            tienda,
            owner,
            productos: prods?.length ?? 0,
            categorias: contarCategorias(cats || []),
          };
        })
      );
      items.sort((a, b) => aFechaMs(b.tienda.fechaCreacion) - aFechaMs(a.tienda.fechaCreacion));
      setDemos(items);
    } catch (error) {
      console.error("Error cargando demos:", error);
    } finally {
      setDemosLoading(false);
    }
  };

  const handleTabChange = (tab: typeof activeTab) => {
    setActiveTab(tab);
    if (tab === "demos" && demos.length === 0 && !demosLoading) {
      cargarDemos();
    }
  };

  const urlDemo = (slug?: string) =>
    slug ? `${typeof window !== "undefined" ? window.location.origin : ""}/demo/${slug}` : null;

  const handleInvitar = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");

    try {
      await crearPreCliente({
        uid: "",
        email,
        nombre,
        apellido,
        estado: "aprobado",
      });
      setMessage("✓ Invitación enviada exitosamente");
      setEmail("");
      setNombre("");
      setApellido("");
      setTimeout(() => cargarDatos(), 1000);
    } catch (error: any) {
      setMessage("✗ Error al invitar: " + error.message);
    }
  };

  const handleCambiarEstado = async (
    id: string,
    nuevoEstado: "aprobado" | "rechazado" | "convertido"
  ) => {
    try {
      await actualizarPreCliente(id, { estado: nuevoEstado });
      await cargarDatos();
    } catch (error) {
      console.error("Error actualizando estado:", error);
    }
  };

  const handleCambiarRol = async (uid: string, nuevoRol: "cliente" | "pre-cliente") => {
    try {
      await cambiarRolUsuario(uid, nuevoRol);
      await cargarDatos();
      setRolDropdownOpen(null);
    } catch (error) {
      console.error("Error cambiando rol:", error);
    }
  };

  const handleLogout = async () => {
    await cerrarSesion();
    router.push("/");
  };

  if (loading || !usuario) {
    return <div className="flex items-center justify-center h-screen">Cargando...</div>;
  }

  return (
    <div className="p-6 md:p-10">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-black text-white">
          Admin Dashboard
        </h1>
        <p className="text-slate-400 text-sm mt-1">Gestiona clientes y pre-clientes de Nexel</p>
      </div>

      {/* Contenido */}
      <div className="max-w-7xl">
        {/* Tabs */}
        <div className="flex gap-3 mb-8 border-b border-white/10">
          {(["pre-clientes", "clientes", "demos", "invitar"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => handleTabChange(tab)}
              className={`px-6 py-3 font-semibold transition-all duration-200 border-b-2 ${
                activeTab === tab
                  ? "border-cyan-500 text-cyan-300 bg-cyan-500/10 rounded-t-lg"
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              {tab === "pre-clientes"
                ? "👥 Pre-clientes"
                : tab === "clientes"
                ? "💼 Clientes"
                : tab === "demos"
                ? "🖥️ Demos"
                : "✉️ Invitar Usuario"}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="bg-gradient-to-br from-slate-800/50 to-blue-900/50 backdrop-blur-xl rounded-2xl border border-white/10 p-8 shadow-2xl">
          {/* PRE-CLIENTES */}
          {activeTab === "pre-clientes" && (
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">Pre-clientes</h2>
              {loadingData ? (
                <p className="text-slate-400">Cargando...</p>
              ) : preClientes.length === 0 ? (
                <p className="text-slate-400 text-center py-8">No hay pre-clientes</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-white/10">
                        <th className="text-left py-4 px-4 text-slate-300 font-semibold">Email</th>
                        <th className="text-left py-4 px-4 text-slate-300 font-semibold">Nombre</th>
                        <th className="text-left py-4 px-4 text-slate-300 font-semibold">Estado</th>
                        <th className="text-center py-4 px-4 text-slate-300 font-semibold">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {preClientes.map((pc) => (
                        <tr
                          key={pc.id}
                          className="border-b border-white/5 hover:bg-white/5 transition-colors duration-200"
                        >
                          <td className="py-4 px-4 text-white">{pc.email}</td>
                          <td className="py-4 px-4 text-slate-200">
                            {pc.nombre} {pc.apellido}
                          </td>
                          <td className="py-4 px-4">
                            <span
                              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold transition-all ${
                                pc.estado === "aprobado"
                                  ? "bg-green-500/20 text-green-300 border border-green-500/30"
                                  : pc.estado === "rechazado"
                                  ? "bg-red-500/20 text-red-300 border border-red-500/30"
                                  : pc.estado === "convertido"
                                  ? "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                                  : "bg-yellow-500/20 text-yellow-300 border border-yellow-500/30"
                              }`}
                            >
                              {pc.estado === "aprobado" && "✓"}
                              {pc.estado === "rechazado" && "✗"}
                              {pc.estado === "convertido" && "→"}
                              {pc.estado === "pendiente" && "⏳"}
                              {" " + pc.estado}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex justify-center gap-2">
                              {pc.estado !== "convertido" && pc.estado !== "rechazado" && (
                                <>
                                  <button
                                    onClick={() =>
                                      handleCambiarEstado(pc.id, "aprobado")
                                    }
                                    className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg text-sm font-medium transition-all duration-200"
                                  >
                                    Aprobar
                                  </button>
                                  <button
                                    onClick={() =>
                                      handleCambiarEstado(pc.id, "rechazado")
                                    }
                                    className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-lg text-sm font-medium transition-all duration-200"
                                  >
                                    Rechazar
                                  </button>
                                  <button
                                    onClick={() =>
                                      handleCambiarEstado(pc.id, "convertido")
                                    }
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-lg text-sm font-medium transition-all duration-200"
                                  >
                                    Convertir
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* CLIENTES */}
          {activeTab === "clientes" && (
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">Clientes</h2>
              {loadingData ? (
                <p className="text-slate-400">Cargando...</p>
              ) : clientes.length === 0 ? (
                <p className="text-slate-400 text-center py-8">No hay clientes</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-white/10">
                        <th className="text-left py-4 px-4 text-slate-300 font-semibold">Email</th>
                        <th className="text-left py-4 px-4 text-slate-300 font-semibold">Nombre</th>
                        <th className="text-left py-4 px-4 text-slate-300 font-semibold">Empresa</th>
                        <th className="text-left py-4 px-4 text-slate-300 font-semibold">Plan</th>
                        <th className="text-center py-4 px-4 text-slate-300 font-semibold">Tiendas</th>
                        <th className="text-center py-4 px-4 text-slate-300 font-semibold">Rol</th>
                      </tr>
                    </thead>
                    <tbody>
                      {clientes.map((cliente) => (
                        <tr
                          key={cliente.uid}
                          className="border-b border-white/5 hover:bg-white/5 transition-colors duration-200"
                        >
                          <td className="py-4 px-4 text-white">{cliente.email}</td>
                          <td className="py-4 px-4 text-slate-200">
                            {cliente.nombre} {cliente.apellido}
                          </td>
                          <td className="py-4 px-4 text-slate-200">{cliente.empresa}</td>
                          <td className="py-4 px-4">
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                              💎 {cliente.plan}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-center">
                            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-cyan-500/20 text-cyan-300 font-bold">
                              {cliente.tiendas.length}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-center">
                            <div className="relative inline-block">
                              <button
                                onClick={() =>
                                  setRolDropdownOpen(
                                    rolDropdownOpen === cliente.uid ? null : cliente.uid
                                  )
                                }
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-slate-700 to-slate-600 hover:from-slate-600 hover:to-slate-500 text-white font-medium text-sm transition-all duration-200 border border-white/10"
                              >
                                {cliente.rol === "cliente" ? "👤 Cliente" : "⏳ Pre-cliente"}
                                <svg
                                  className={`w-4 h-4 transition-transform ${
                                    rolDropdownOpen === cliente.uid ? "rotate-180" : ""
                                  }`}
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M19 14l-7 7m0 0l-7-7m7 7V3"
                                  />
                                </svg>
                              </button>

                              {rolDropdownOpen === cliente.uid && (
                                <div className="absolute top-full mt-2 right-0 bg-slate-800 border border-white/10 rounded-lg shadow-xl z-50 min-w-max">
                                  <button
                                    onClick={() => handleCambiarRol(cliente.uid, "cliente")}
                                    className="w-full text-left px-4 py-3 text-white hover:bg-cyan-600/50 transition-colors border-b border-white/5 font-medium flex items-center gap-2"
                                  >
                                    👤 Cliente
                                  </button>
                                  <button
                                    onClick={() =>
                                      handleCambiarRol(cliente.uid, "pre-cliente")
                                    }
                                    className="w-full text-left px-4 py-3 text-white hover:bg-cyan-600/50 transition-colors font-medium flex items-center gap-2"
                                  >
                                    ⏳ Pre-cliente
                                  </button>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* DEMOS */}
          {activeTab === "demos" && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-white">Demos creadas</h2>
                  <p className="text-slate-400 text-sm mt-1">
                    Negocios que crearon su demo — candidatos para crear su web
                  </p>
                </div>
                <button
                  onClick={cargarDemos}
                  disabled={demosLoading}
                  className="px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium transition-colors disabled:opacity-50"
                >
                  {demosLoading ? "Cargando..." : "↻ Actualizar"}
                </button>
              </div>

              {demosLoading && demos.length === 0 ? (
                <p className="text-slate-400 text-center py-8">Cargando demos...</p>
              ) : demos.length === 0 ? (
                <p className="text-slate-400 text-center py-8">No hay demos creadas todavía</p>
              ) : (
                <div className="space-y-4">
                  {demos.map((item) => {
                    const { tienda, owner } = item;
                    const demoUrl = urlDemo(tienda.slug);
                    const abierta = demoAbierta === tienda.id;
                    const fechaMs = aFechaMs(tienda.fechaCreacion);
                    const fecha = fechaMs
                      ? new Date(fechaMs).toLocaleDateString("es-EC", {
                          day: "numeric", month: "short", year: "numeric",
                        })
                      : "—";
                    return (
                      <div
                        key={tienda.id}
                        className="rounded-xl border border-white/10 bg-white/5 overflow-hidden"
                      >
                        <button
                          onClick={() => setDemoAbierta(abierta ? null : tienda.id)}
                          className="w-full flex items-center gap-4 p-4 text-left hover:bg-white/5 transition-colors"
                        >
                          {tienda.logo ? (
                            <img src={tienda.logo} alt="" className="w-12 h-12 rounded-lg object-contain bg-white flex-shrink-0" />
                          ) : (
                            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-xl flex-shrink-0">
                              🏪
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-white truncate">{tienda.nombre || "Sin nombre"}</p>
                            <p className="text-xs text-slate-400 truncate">
                              {tienda.slug ? `/demo/${tienda.slug}` : "sin slug"}
                              <span className="md:hidden"> · {fecha}</span>
                              {owner?.email ? ` · ${owner.email}` : ""}
                            </p>
                          </div>
                          <div className="hidden md:flex flex-col items-end flex-shrink-0">
                            <span className="text-xs font-semibold text-slate-300">{fecha}</span>
                            <span className="text-[10px] text-slate-500">creada</span>
                          </div>
                          <div className="hidden sm:flex items-center gap-2 flex-shrink-0">
                            <span className="px-2 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                              👁 {tienda.visitas ?? 0}
                            </span>
                            <span className="px-2 py-1 rounded-full text-xs font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                              📦 {item.productos}
                            </span>
                            <span className="px-2 py-1 rounded-full text-xs font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                              🗂️ {item.categorias}
                            </span>
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-bold border ${
                                tienda.publicado
                                  ? "bg-green-500/20 text-green-300 border-green-500/30"
                                  : "bg-yellow-500/20 text-yellow-300 border-yellow-500/30"
                              }`}
                            >
                              {tienda.publicado ? "Publicada" : "Borrador"}
                            </span>
                          </div>
                          <span className="text-slate-400 text-xs flex-shrink-0">
                            {abierta ? "▲" : "▼"}
                          </span>
                        </button>

                        {abierta && (
                          <div className="border-t border-white/10 p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2 text-sm">
                              {tienda.descripcion && (
                                <p className="text-slate-300">{tienda.descripcion}</p>
                              )}
                              <div className="text-slate-400 space-y-1">
                                <p><span className="text-slate-500">Dueño:</span> {owner ? `${owner.nombre || ""} ${owner.apellido || ""}`.trim() || owner.email : "—"}</p>
                                <p>
                                  <span className="text-slate-500">Email:</span>{" "}
                                  {owner?.email ? (
                                    <a href={`mailto:${owner.email}`} className="text-cyan-300 hover:underline">{owner.email}</a>
                                  ) : "—"}
                                </p>
                                <p>
                                  <span className="text-slate-500">Teléfono tienda:</span>{" "}
                                  {tienda.telefono ? (
                                    <a
                                      href={`https://wa.me/${String(tienda.telefono).replace(/\D/g, "")}`}
                                      target="_blank" rel="noreferrer"
                                      className="text-green-300 hover:underline"
                                    >
                                      {tienda.telefono}
                                    </a>
                                  ) : "—"}
                                </p>
                                {tienda.ubicacion?.direccion && (
                                  <p><span className="text-slate-500">Dirección:</span> {tienda.ubicacion.direccion}</p>
                                )}
                                <p>
                                  <span className="text-slate-500">Visitas:</span>{" "}
                                  <span className="text-amber-300 font-semibold">{tienda.visitas ?? 0}</span>
                                  {aFechaMs(tienda.ultimaVisita) > 0 && (
                                    <span className="text-slate-500">
                                      {" "}· última: {new Date(aFechaMs(tienda.ultimaVisita)).toLocaleDateString("es-EC", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                                    </span>
                                  )}
                                </p>
                              </div>
                            </div>
                            <div className="flex flex-col gap-2">
                              {demoUrl && (
                                <a
                                  href={demoUrl}
                                  target="_blank" rel="noreferrer"
                                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white font-semibold text-sm transition-all"
                                >
                                  🖥️ Ver demo
                                </a>
                              )}
                              <button
                                onClick={() => {
                                  if (demoUrl) navigator.clipboard.writeText(demoUrl);
                                }}
                                disabled={!demoUrl}
                                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-white font-semibold text-sm transition-colors disabled:opacity-40"
                              >
                                🔗 Copiar enlace
                              </button>
                              {owner?.email && (
                                <a
                                  href={`mailto:${owner.email}?subject=${encodeURIComponent(`Tu página web — ${tienda.nombre || "tu negocio"}`)}`}
                                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-green-600 hover:bg-green-700 text-white font-semibold text-sm transition-colors"
                                >
                                  ✉️ Contactar por email
                                </a>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* INVITAR */}
          {activeTab === "invitar" && (
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Invitar nuevo usuario</h2>
              <p className="text-slate-400 mb-6">Crea una nueva invitación para un pre-cliente</p>
              {message && (
                <div
                  className={`mb-6 p-4 rounded-lg border backdrop-blur ${
                    message.startsWith("✓")
                      ? "bg-green-500/20 border-green-500/30 text-green-300"
                      : "bg-red-500/20 border-red-500/30 text-red-300"
                  }`}
                >
                  {message}
                </div>
              )}
              <form onSubmit={handleInvitar} className="max-w-md space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-200 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="usuario@example.com"
                    className="w-full px-4 py-3 bg-slate-900/50 border border-white/20 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all backdrop-blur"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-200 mb-2">
                      Nombre
                    </label>
                    <input
                      type="text"
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      required
                      placeholder="Juan"
                      className="w-full px-4 py-3 bg-slate-900/50 border border-white/20 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all backdrop-blur"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-200 mb-2">
                      Apellido
                    </label>
                    <input
                      type="text"
                      value={apellido}
                      onChange={(e) => setApellido(e.target.value)}
                      required
                      placeholder="Pérez"
                      className="w-full px-4 py-3 bg-slate-900/50 border border-white/20 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all backdrop-blur"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white font-bold py-3 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  ✉️ Enviar Invitación
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
