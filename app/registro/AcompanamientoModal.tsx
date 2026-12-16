"use client";

import React, { useState } from "react";

interface AcompanamientoModalProps {
  onSelect: (
    conAcompanamiento: boolean,
    sesion?: { fecha: string; hora: string; email: string; meetLink?: string | null } | null
  ) => void;
}

export default function AcompanamientoModal({ onSelect }: AcompanamientoModalProps) {
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [agendando, setAgendando] = useState(false);
  const [error, setError] = useState("");

  const handleSoloClick = () => {
    onSelect(false);
  };

  const handleAcompanamientoClick = () => {
    setShowCalendar(true);
  };

  const handleAgendarSesion = async () => {
    if (!selectedDate || !selectedTime) {
      setError("Por favor selecciona una fecha y hora para la sesión");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setError("Ingresa un email válido para que el equipo te contacte");
      return;
    }

    setAgendando(true);
    setError("");

    try {
      const response = await fetch("/api/calendar/create-event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fecha: selectedDate,
          hora: selectedTime,
          email: email.trim(),
          nombre: nombre.trim(),
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        onSelect(true, {
          fecha: selectedDate,
          hora: selectedTime,
          email: email.trim(),
          meetLink: data.meetLink || null,
        });
      } else {
        setError(data.error || "No se pudo agendar la sesión. Intenta de nuevo.");
      }
    } catch (error) {
      console.error("Error agendando sesión:", error);
      setError("Error de conexión. Intenta de nuevo.");
    } finally {
      setAgendando(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center z-[100] p-0 sm:p-4">
      <div className="bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl max-w-2xl w-full max-h-[85vh] sm:max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        {!showCalendar ? (
          <>
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">
                ¿Cómo prefieres crear tu demo?
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Elige la opción que mejor se adapte a tus necesidades
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Opción: Solo */}
              <button
                onClick={handleSoloClick}
                className="group relative p-6 rounded-2xl border-2 border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-500 transition-all hover:shadow-xl"
              >
                <div className="text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
                    🚀
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                    Lo haré solo
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Crearé mi demo de forma autónoma con la guía paso a paso del sistema
                  </p>
                </div>
              </button>

              {/* Opción: Con acompañamiento */}
              <button
                onClick={handleAcompanamientoClick}
                className="group relative p-6 rounded-2xl border-2 border-gray-200 dark:border-gray-700 hover:border-green-500 dark:hover:border-green-500 transition-all hover:shadow-xl"
              >
                <div className="text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
                    👨‍💼
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                    Con acompañamiento
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Agendaré una sesión con el equipo de Nexel para guía personalizada
                  </p>
                </div>
              </button>
            </div>

            <div className="mt-8 text-center">
              <p className="text-xs text-gray-500 dark:text-gray-500">
                Ambas opciones te permitirán crear una demo gratuita
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="text-center mb-8">
              <button
                onClick={() => setShowCalendar(false)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 mb-4 flex items-center gap-2 mx-auto"
              >
                ← Volver
              </button>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">
                Agenda tu sesión
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Selecciona una fecha y hora para tu sesión de acompañamiento
              </p>
            </div>

            <div className="space-y-6">
              {/* Nombre y email para la invitación */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                    Tu nombre
                  </label>
                  <input
                    type="text"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Ej: María Pérez"
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                    Tu email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tu@email.com"
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
              </div>

              {/* Selección de fecha */}
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Fecha
                </label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              {/* Selección de hora */}
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Hora
                </label>
                <select
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="">Selecciona una hora</option>
                  <option value="09:00">09:00</option>
                  <option value="10:00">10:00</option>
                  <option value="11:00">11:00</option>
                  <option value="14:00">14:00</option>
                  <option value="15:00">15:00</option>
                  <option value="16:00">16:00</option>
                  <option value="17:00">17:00</option>
                </select>
              </div>

              {/* Información de la sesión */}
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4">
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  💡 Tu sesión quedará agendada en nuestro calendario. El equipo de Nexel te
                  contactará al email que ingresaste para confirmar los detalles y el enlace
                  de la videollamada.
                </p>
              </div>

              {error && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3 text-sm text-red-700 dark:text-red-300">
                  {error}
                </div>
              )}

              <button
                onClick={handleAgendarSesion}
                disabled={agendando}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-bold py-4 px-6 rounded-xl transition-all transform hover:scale-105 shadow-lg disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
              >
                {agendando ? "Agendando..." : "Agendar sesión y continuar"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
