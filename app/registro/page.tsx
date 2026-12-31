"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { registrarUsuario } from "@/lib/firebaseService";
import { FirebaseError } from "firebase/app";
import { UserRole } from "@/lib/types";
import AcompanamientoModal from "./AcompanamientoModal";

type RolInvitado = Extract<UserRole, "pre-cliente" | "cliente">;

export default function RegistroPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [userRole, setUserRole] = useState<RolInvitado | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showAcompanamientoModal, setShowAcompanamientoModal] = useState(true);
  const [conAcompanamiento, setConAcompanamiento] = useState<boolean | null>(null);
  const [sesionAgendada, setSesionAgendada] = useState<{ fecha: string; hora: string } | null>(null);
  const [mostrarToastSesion, setMostrarToastSesion] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    if (name === "email") {
      setUserRole(null);
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const resolverRolInvitado = async (email: string): Promise<RolInvitado> => {
    // SIN RESTRICCIÓN: Cualquier persona puede registrarse como pre-cliente
    return "pre-cliente";
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (formData.password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Las contraseñas no coinciden");
      return;
    }

    setLoading(true);
    try {
      const role = await resolverRolInvitado(formData.email);
      setUserRole(role);

      // Usar la parte del email como nombre para el perfil
      const nombreDesdeEmail = formData.email.split("@")[0] || "";

      // Timeout de seguridad: si la conexión es muy lenta, el registro
      // de Firestore puede tardar demasiado y dejar el botón cargando
      await Promise.race([
        registrarUsuario(
          formData.email,
          formData.password,
          nombreDesdeEmail,
          "",
          role
        ),
        new Promise<never>((_, reject) =>
          setTimeout(
            () => reject(new Error("La conexión está tardando demasiado. Verifica tu internet e intenta de nuevo.")),
            30000
          )
        ),
      ]);

      // Guardar información de acompañamiento si se seleccionó
      if (conAcompanamiento && sesionAgendada) {
        // Aquí se guardaría la información de la sesión agendada
        // Por ahora, simplemente redirigimos
      }

      if (role === "pre-cliente") {
        router.push("/mi-tienda");
      } else {
        router.push("/cliente/dashboard");
      }
    } catch (err) {
      const firebaseError = err as FirebaseError;
      if (firebaseError.code === "auth/email-already-in-use") {
        setError("Este email ya está registrado");
      } else if (firebaseError.code === "auth/weak-password") {
        setError("La contraseña es muy débil");
      } else {
        setError(firebaseError.message || "Error al registrar usuario");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAcompanamientoSelect = (
    conAcompanamiento: boolean,
    sesion?: { fecha: string; hora: string; email: string; meetLink?: string | null } | null
  ) => {
    setConAcompanamiento(conAcompanamiento);
    if (conAcompanamiento && sesion) {
      setSesionAgendada(sesion);
      setMostrarToastSesion(true);
      setTimeout(() => setMostrarToastSesion(false), 8000);
    }
    setShowAcompanamientoModal(false);
  };

  const fechaLegible = sesionAgendada
    ? new Date(`${sesionAgendada.fecha}T12:00:00`).toLocaleDateString("es-EC", {
        weekday: "long",
        day: "numeric",
        month: "long",
      })
    : "";

  return (
    <>
      {showAcompanamientoModal && (
        <AcompanamientoModal onSelect={handleAcompanamientoSelect} />
      )}

      {/* Toast flotante: reunión agendada */}
      {mostrarToastSesion && sesionAgendada && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[1200] w-[calc(100%-2rem)] max-w-sm animate-bounce">
          <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-2xl shadow-2xl shadow-green-500/40 px-5 py-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-xl flex-shrink-0">
              ✓
            </div>
            <div className="min-w-0">
              <p className="font-bold text-sm leading-tight">¡Reunión agendada!</p>
              <p className="text-xs text-green-50 leading-snug mt-0.5">
                Para las <strong>{sesionAgendada.hora}</strong> del día{" "}
                <strong className="capitalize">{fechaLegible}</strong>
              </p>
            </div>
            <button
              onClick={() => setMostrarToastSesion(false)}
              className="ml-auto text-white/70 hover:text-white text-lg leading-none px-1 flex-shrink-0"
              aria-label="Cerrar"
            >
              ×
            </button>
          </div>
        </div>
      )}

      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-green-600 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>
          <div
            className="absolute -bottom-40 -left-40 w-96 h-96 bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"
            style={{ animationDelay: "2s" }}
          ></div>
          <div
            className="absolute top-1/2 left-1/2 w-96 h-96 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"
            style={{ animationDelay: "4s" }}
          ></div>
        </div>

        <div className="w-full max-w-md md:max-w-5xl relative z-10">
          <div className="grid md:grid-cols-2 gap-12 items-start md:items-center justify-items-center md:justify-items-start">
            <div className="hidden md:block text-white space-y-8 animate-fade-in">
              <div className="space-y-4">
                <h1 className="text-6xl font-black bg-gradient-to-r from-green-300 via-cyan-300 to-green-300 bg-clip-text text-transparent leading-tight">
                  Crea tu Demo
                </h1>
                <p className="text-xl text-slate-300 leading-relaxed">
                  Gratis y sin restricciones. En 5 simples pasos tendrás tu demo lista
                </p>
              </div>

              <div className="space-y-5 pt-4">
                <div className="flex gap-4 group cursor-pointer">
                  <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center text-xl font-bold transform group-hover:scale-110 transition-transform">
                    01
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Registra tu negocio</h3>
                    <p className="text-slate-400">
                      Crea tu cuenta y proporciona la información básica
                    </p>
                  </div>
                </div>

                <div className="flex gap-4 group cursor-pointer">
                  <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center text-xl font-bold transform group-hover:scale-110 transition-transform">
                    02
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Añade tus productos</h3>
                    <p className="text-slate-400">
                      Incorpora fotografías, nombres, precios y descripciones
                    </p>
                  </div>
                </div>

                <div className="flex gap-4 group cursor-pointer">
                  <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-xl font-bold transform group-hover:scale-110 transition-transform">
                    03
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Personaliza tu diseño</h3>
                    <p className="text-slate-400">
                      Elige colores, estilos y preferencias visuales
                    </p>
                  </div>
                </div>

                <div className="flex gap-4 group cursor-pointer">
                  <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-xl font-bold transform group-hover:scale-110 transition-transform">
                    04
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Genera tu demo</h3>
                    <p className="text-slate-400">
                      Visualiza tu tienda virtual en cuestión de minutos
                    </p>
                  </div>
                </div>

                <div className="flex gap-4 group cursor-pointer">
                  <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center text-xl font-bold transform group-hover:scale-110 transition-transform">
                    05
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Comparte tu resultado</h3>
                    <p className="text-slate-400">
                      Obtén un enlace público y comparte tu demo
                    </p>
                  </div>
                </div>
              </div>

              {conAcompanamiento !== null && (
                <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/50 rounded-xl p-5 backdrop-blur mt-8">
                  <p className="text-green-300 font-bold mb-1">
                    {conAcompanamiento ? "✓ Sesión agendada" : "✓ Modo independiente"}
                  </p>
                  <p className="text-sm text-green-200">
                    {conAcompanamiento
                      ? "Agendaste una sesión de acompañamiento con el equipo de Nexel"
                      : "Crearás tu demo de forma autónoma"}
                  </p>
                </div>
              )}
            </div>

            <div className="w-full max-w-md mx-auto animate-slide-up">
              <div className="bg-gradient-to-br from-slate-800/50 to-blue-900/50 backdrop-blur-2xl rounded-3xl shadow-2xl py-6 px-4 border border-white/15 relative overflow-hidden">
                <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-green-500/0 via-cyan-500/5 to-green-500/0 pointer-events-none"></div>

                <div className="relative z-10">
                  <div className="mb-10">
                    <h2 className="text-3xl font-black text-white">Crear Cuenta</h2>
                  </div>

                  <form
                    onSubmit={handleSubmit}
                    className="space-y-4"
                    data-webmcp-form="register"
                    data-webmcp-purpose="Registro de nuevo usuario en la plataforma Nexelworks"
                    data-webmcp-action="create_account"
                  >
                    <div>
                      <label className="block text-sm font-semibold text-slate-200 mb-1">
                        Correo Electrónico
                      </label>
                      <div className="relative group">
                        <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-green-500/20 to-cyan-500/20 blur opacity-0 group-focus-within:opacity-100 transition-opacity"></div>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="tu@email.com"
                          required
                          data-webmcp-field="email"
                          data-webmcp-label="Correo electrónico"
                          data-webmcp-type="email"
                          data-webmcp-required="true"
                          className="relative w-full px-6 py-5 bg-slate-900/50 border border-white/20 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all backdrop-blur text-base"
                        />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 text-xl">
                          ✉️
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-200 mb-3">
                        Contraseña
                      </label>
                      <div className="relative group">
                        <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-500/20 to-cyan-500/20 blur opacity-0 group-focus-within:opacity-100 transition-opacity"></div>
                        <input
                          type={showPassword ? "text" : "password"}
                          name="password"
                          value={formData.password}
                          onChange={handleChange}
                          placeholder="Mínimo 6 caracteres"
                          required
                          data-webmcp-field="password"
                          data-webmcp-label="Contraseña"
                          data-webmcp-type="password"
                          data-webmcp-required="true"
                          data-webmcp-sensitive="true"
                          data-webmcp-min-length="6"
                          className="relative w-full px-6 py-5 bg-slate-900/50 border border-white/20 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all backdrop-blur text-base"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition text-xl"
                        >
                          {showPassword ? "👁️" : "👁️‍🗨️"}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-200 mb-3">
                        Confirmar Contraseña
                      </label>
                      <div className="relative group">
                        <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-500/20 to-cyan-500/20 blur opacity-0 group-focus-within:opacity-100 transition-opacity"></div>
                        <input
                          type={showPassword ? "text" : "password"}
                          name="confirmPassword"
                          value={formData.confirmPassword}
                          onChange={handleChange}
                          placeholder="Confirma tu contraseña"
                          required
                          data-webmcp-field="confirmPassword"
                          data-webmcp-label="Confirmar contraseña"
                          data-webmcp-type="password"
                          data-webmcp-required="true"
                          data-webmcp-sensitive="true"
                          data-webmcp-validation="match:password"
                          className="relative w-full px-6 py-5 bg-slate-900/50 border border-white/20 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all backdrop-blur text-base"
                        />
                      </div>
                    </div>

                    {error && (
                      <div className="bg-red-500/20 border border-red-500/50 text-red-200 px-6 py-4 rounded-xl text-sm font-medium backdrop-blur">
                        {error}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 disabled:from-slate-500 disabled:to-slate-500 text-white font-bold py-5 px-6 rounded-xl transition-all duration-300 transform hover:scale-105 hover:shadow-xl shadow-lg disabled:shadow-none text-base"
                    >
                      {loading ? (
                        <span className="flex items-center justify-center gap-2">
                          <span className="animate-spin">⏳</span> Creando...
                        </span>
                      ) : (
                        "Crear Cuenta"
                      )}
                    </button>
                  </form>

                  <div className="mt-10 pt-8 border-t border-white/10">
                    <p className="text-center text-slate-400 text-sm">
                      ¿Ya tienes cuenta?{" "}
                      <Link
                        href="/login"
                        className="font-bold text-cyan-400 hover:text-cyan-300 transition"
                      >
                        Inicia sesión
                      </Link>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
