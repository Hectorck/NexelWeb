"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "@/lib/ThemeContext";
import { useAuth } from "@/lib/AuthContext";
import { usePasos } from "@/lib/PasosContext";
import { obtenerTiendasUsuario, actualizarTienda } from "@/lib/firebaseService";
import { obtenerProductosUsuario } from "@/lib/firebaseService";

export default function PasoPublicar() {
  const router = useRouter();
  const { currentColors } = useTheme();
  const { usuario } = useAuth();
  const { pasosCompletados, marcarPasoCompletado, loading: pasosLoading } = usePasos();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [tienda, setTienda] = useState<any>(null);
  const [productos, setProductos] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [publicado, setPublicado] = useState(false);

  useEffect(() => {
    if (usuario) {
      cargarDatos();
    }
  }, [usuario]);

  const cargarDatos = async () => {
    if (!usuario) return;
    try {
      const [tiendasData, productosData] = await Promise.all([
        obtenerTiendasUsuario(usuario.uid),
        obtenerProductosUsuario(usuario.uid),
      ]);

      if (tiendasData && tiendasData.length > 0) {
        setTienda(tiendasData[0]);
        setPublicado(tiendasData[0].publicado || false);
      }

      setProductos(productosData || []);
    } catch (error) {
      console.error("Error cargando datos:", error);
    }
  };

  const handlePublicar = async () => {
    if (!tienda) return;

    setLoading(true);
    try {
      await actualizarTienda(tienda.id, { publicado: true });
      setPublicado(true);
      setShowModal(true);
      setMessage("✓ Demo publicada correctamente");
      setTimeout(() => setMessage(""), 3000);

      // Marcar paso como completado
      await marcarPasoCompletado("publicar", router);
    } catch (error) {
      setMessage("✗ Error al publicar demo");
      setTimeout(() => setMessage(""), 3000);
    } finally {
      setLoading(false);
    }
  };

  const allStepsCompleted = pasosCompletados.length === 5;

  if (!tienda || pasosLoading) {
    return (
      <div className="flex items-center justify-center h-screen" style={{ backgroundColor: currentColors?.bgPrimary }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p style={{ color: currentColors?.textSecondary }}>Cargando...</p>
        </div>
      </div>
    );
  }

  const demoUrl = `${window.location.origin}/demo/${tienda.slug}`;

  return (
    <div style={{ backgroundColor: currentColors?.bgPrimary, color: currentColors?.textPrimary }} className="min-h-screen p-4 lg:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl lg:text-3xl font-bold mb-2">Paso 5: Publicar</h1>
          <p style={{ color: currentColors?.textSecondary }}>
            Publica tu demo para que sea visible públicamente
          </p>
        </div>

        {/* Message */}
        {message && (
          <div className={`mb-6 p-4 rounded-lg text-center font-medium ${
            message.startsWith('✓') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
            {message}
          </div>
        )}

        {/* Resumen */}
        <div
          className="p-6 rounded-xl mb-8"
          style={{ backgroundColor: currentColors?.bgSecondary, borderColor: currentColors?.borderColor }}
        >
          <h2 className="text-xl font-bold mb-4">Resumen de tu demo</h2>

          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 rounded-lg" style={{ backgroundColor: currentColors?.bgPrimary }}>
              <span style={{ color: currentColors?.textSecondary }}>Nombre</span>
              <span className="font-semibold">{tienda.nombre}</span>
            </div>

            <div className="flex justify-between items-center p-3 rounded-lg" style={{ backgroundColor: currentColors?.bgPrimary }}>
              <span style={{ color: currentColors?.textSecondary }}>Descripción</span>
              <span className="font-semibold">{tienda.descripcion || "Sin descripción"}</span>
            </div>

            <div className="flex justify-between items-center p-3 rounded-lg" style={{ backgroundColor: currentColors?.bgPrimary }}>
              <span style={{ color: currentColors?.textSecondary }}>Teléfono</span>
              <span className="font-semibold">{tienda.telefono}</span>
            </div>

            <div className="flex justify-between items-center p-3 rounded-lg" style={{ backgroundColor: currentColors?.bgPrimary }}>
              <span style={{ color: currentColors?.textSecondary }}>Productos</span>
              <span className="font-semibold">{productos.length}</span>
            </div>

            <div className="flex justify-between items-center p-3 rounded-lg" style={{ backgroundColor: currentColors?.bgPrimary }}>
              <span style={{ color: currentColors?.textSecondary }}>Slug</span>
              <span className="font-semibold">{tienda.slug}</span>
            </div>

            <div className="flex justify-between items-center p-3 rounded-lg" style={{ backgroundColor: currentColors?.bgPrimary }}>
              <span style={{ color: currentColors?.textSecondary }}>Estado</span>
              <span className={`font-semibold ${publicado ? 'text-green-500' : 'text-yellow-500'}`}>
                {publicado ? "✓ Publicada" : "⏳ Borrador"}
              </span>
            </div>
          </div>
        </div>

        {/* Pasos completados */}
        <div
          className="p-6 rounded-xl mb-8"
          style={{ backgroundColor: currentColors?.bgSecondary, borderColor: currentColors?.borderColor }}
        >
          <h2 className="text-xl font-bold mb-4">Progreso</h2>
          <div className="space-y-2">
            {["configuracion", "productos", "diseno", "vistaPrevia", "publicar"].map((paso, index) => {
              const completed = pasosCompletados.includes(paso as any);
              return (
                <div key={paso} className="flex items-center gap-3">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    completed ? 'bg-green-500 text-white' : 'bg-gray-300 dark:bg-gray-600 text-gray-500'
                  }`}>
                    {completed ? "✓" : index + 1}
                  </div>
                  <span className="capitalize">{paso}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Botón publicar */}
        {!publicado ? (
          <button
            onClick={handlePublicar}
            disabled={loading}
            className="fixed left-4 right-4 bottom-20 z-40 py-4 rounded-xl font-bold hover:opacity-90 transition-all disabled:opacity-50 lg:static lg:w-full"
            style={{
              backgroundColor: currentColors?.buttonBg,
              color: currentColors?.buttonText
            }}
          >
            {loading ? "Publicando..." : "🚀 Publicar Demo"}
          </button>
        ) : (
          <button
            onClick={() => setShowModal(true)}
            className="fixed left-4 right-4 bottom-20 z-40 py-4 rounded-xl font-bold hover:opacity-90 transition-all lg:static lg:w-full"
            style={{
              backgroundColor: currentColors?.buttonBg,
              color: currentColors?.buttonText
            }}
          >
            Ver Demo Pública
          </button>
        )}

        {/* Modal de publicación */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
            <div
              className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-8 shadow-2xl"
              style={{ backgroundColor: currentColors?.bgSecondary }}
            >
              <div className="text-center">
                <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-green-500 flex items-center justify-center text-4xl">
                  🎉
                </div>
                <h2 className="text-2xl font-bold mb-2" style={{ color: currentColors?.textPrimary }}>
                  ¡Tu demo está publicada!
                </h2>
                <p className="mb-6" style={{ color: currentColors?.textSecondary }}>
                  Tu demo ahora es visible públicamente en el siguiente enlace:
                </p>

                <div
                  className="p-4 rounded-xl mb-4 break-all"
                  style={{ backgroundColor: currentColors?.bgPrimary, borderColor: currentColors?.borderColor }}
                >
                  <a
                    href={demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-500 hover:underline font-semibold"
                  >
                    {demoUrl}
                  </a>
                </div>

                {/* QR para compartir en persona */}
                <div className="flex justify-center mb-4">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(demoUrl)}`}
                    alt="QR de tu demo"
                    className="rounded-lg border p-1"
                    style={{ borderColor: currentColors?.borderColor, backgroundColor: "#ffffff" }}
                  />
                </div>
                <p className="text-xs mb-6 opacity-60">Escanea el QR para ver tu demo</p>

                {/* Botones de compartir */}
                <div className="flex gap-3 mb-6">
                  <button
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(demoUrl);
                        setMessage("✓ Enlace copiado");
                        setTimeout(() => setMessage(""), 2000);
                      } catch {
                        window.prompt("Copia el enlace:", demoUrl);
                      }
                    }}
                    className="flex-1 py-2.5 rounded-xl font-semibold text-sm border hover:opacity-80 transition"
                    style={{ borderColor: currentColors?.borderColor, color: currentColors?.textPrimary }}
                  >
                    📋 Copiar enlace
                  </button>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(`Mira mi demo de tienda: ${demoUrl}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-2.5 rounded-xl font-semibold text-sm bg-green-500 text-white text-center hover:opacity-90 transition"
                  >
                    📱 WhatsApp
                  </a>
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={() => window.open(demoUrl, "_blank")}
                    className="flex-1 py-3 rounded-xl font-bold bg-blue-500 text-white hover:opacity-90 transition-all"
                  >
                    Abrir Demo
                  </button>
                  <button
                    onClick={() => setShowModal(false)}
                    className="flex-1 py-3 rounded-xl font-bold hover:opacity-90 transition-all"
                    style={{
                      backgroundColor: currentColors?.bgPrimary,
                      color: currentColors?.textPrimary,
                      borderColor: currentColors?.borderColor
                    }}
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
