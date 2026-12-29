"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "@/lib/ThemeContext";
import { useAuth } from "@/lib/AuthContext";
import { usePasos } from "@/lib/PasosContext";
import { obtenerTiendasUsuario, actualizarTienda } from "@/lib/firebaseService";
import { db, storage } from "@/lib/firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import MapaUbicacion from "./MapaUbicacion";
import { obtenerMonedasActivas } from "@/lib/monedas-db";

const crearSlug = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // "Café Ñandú" -> "Cafe Nandu"
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

async function slugLibre(base: string, tiendaId: string) {
  for (let n = 1; n <= 20; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    const res = await getDocs(query(collection(db, "tiendas"), where("slug", "==", slug)));
    if (res.docs.every((d) => d.id === tiendaId)) return slug;
  }
  return `${base}-${Date.now()}`;
}

/* Acepta 099 123 4567 o +593 99 123 4567 y devuelve +593991234567 */
const normalizarTelefono = (valor: string) => {
  const limpio = valor.replace(/[\s()-]/g, "");
  if (/^09\d{8}$/.test(limpio)) return `+593${limpio.slice(1)}`;
  return /^\+\d{8,15}$/.test(limpio) ? limpio : null;
};

export default function PasoConfiguracion() {
  const router = useRouter();
  const { currentColors } = useTheme();
  const { usuario } = useAuth();
  const { marcarPasoCompletado, loading: pasosLoading } = usePasos();

  const [tienda, setTienda] = useState<any>(null);
  const [form, setForm] = useState({ nombre: "", descripcion: "", telefono: "", logoTexto: "", horario: "" });
  const [redes, setRedes] = useState({ instagram: "", facebook: "", tiktok: "" });
  const [ubicacion, setUbicacion] = useState<{ lat?: number; lng?: number; direccion: string }>({ direccion: "" });
  const [slugManual, setSlugManual] = useState("");
  const [slugEstado, setSlugEstado] = useState<"idle" | "revisando" | "libre" | "ocupado">("idle");
  const slugTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [logoUrl, setLogoUrl] = useState("");
  const [logoType, setLogoType] = useState<"imagen" | "texto">("imagen");
  const [subiendo, setSubiendo] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [monedas, setMonedas] = useState<any[]>([]);
  const [paisId, setPaisId] = useState("");

  useEffect(() => {
    if (!usuario) return;
    obtenerTiendasUsuario(usuario.uid)
      .then((tiendas) => {
        const t: any = tiendas?.[0];
        if (!t) return setError("No encontramos tu tienda. Recarga la página.");
        setTienda(t);
        setForm({
          nombre: t.nombre || "",
          descripcion: t.descripcion || "",
          telefono: t.telefono || "",
          logoTexto: t.logoTexto || "",
          horario: t.horario || "",
        });
        setRedes({
          instagram: t.redesSociales?.instagram || "",
          facebook: t.redesSociales?.facebook || "",
          tiktok: t.redesSociales?.tiktok || "",
        });
        setUbicacion({
          lat: t.ubicacion?.lat,
          lng: t.ubicacion?.lng,
          direccion: t.ubicacion?.direccion || "",
        });
        setSlugManual(t.slug || "");
        setLogoUrl(t.logo || "");
        setLogoType(!t.logo && t.logoTexto ? "texto" : "imagen");
        setPaisId(t.paisId || "");
      })
      .catch(() => setError("No pudimos cargar tu tienda. Recarga la página."));
  }, [usuario]);

  // Cargar monedas activas
  useEffect(() => {
    obtenerMonedasActivas().then(setMonedas).catch(() => setMonedas([]));
  }, []);

  const cambiar = (campo: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [campo]: e.target.value }));

  // Verificar disponibilidad del slug mientras el usuario escribe (con debounce)
  const revisarSlug = (valor: string) => {
    setSlugManual(valor);
    setSlugEstado("idle");
    if (slugTimeout.current) clearTimeout(slugTimeout.current);
    const limpio = crearSlug(valor);
    if (!limpio || limpio === tienda?.slug) {
      setSlugEstado(limpio ? "libre" : "idle");
      return;
    }
    slugTimeout.current = setTimeout(async () => {
      setSlugEstado("revisando");
      try {
        const res = await getDocs(query(collection(db, "tiendas"), where("slug", "==", limpio)));
        const ocupado = res.docs.some((d) => d.id !== tienda?.id);
        setSlugEstado(ocupado ? "ocupado" : "libre");
      } catch {
        setSlugEstado("idle");
      }
    }, 500);
  };

  // El logo se sube apenas se elige
  const subirLogo = async (file?: File) => {
    if (!file || !usuario) return;
    if (!file.type.startsWith("image/")) return setError("Elige un archivo de imagen.");
    if (file.size > 5 * 1024 * 1024) return setError("La imagen debe pesar menos de 5 MB.");
    setError("");
    setSubiendo(true);
    try {
      const destino = ref(storage, `logos/${usuario.uid}/${Date.now()}_${file.name}`);
      await uploadBytes(destino, file);
      setLogoUrl(await getDownloadURL(destino));
    } catch {
      setError("No se subió el logo. Inténtalo otra vez.");
    } finally {
      setSubiendo(false);
    }
  };

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    const nombre = form.nombre.trim();
    const base = crearSlug(nombre);
    const telefono = normalizarTelefono(form.telefono);
    if (!base) return setError("Escribe un nombre con letras o números.");
    if (!telefono) return setError("Revisa el teléfono. Ejemplo: 099 123 4567.");
    if (logoType === "texto" && !form.logoTexto.trim()) return setError("Escribe el texto de tu logo.");

    setError("");
    setGuardando(true);
    try {
      // Slug: usar el manual si es válido y está libre; si no, autogenerar
      const slugLimpio = crearSlug(slugManual);
      let slug: string;
      if (slugLimpio && slugLimpio !== tienda.slug && slugEstado !== "ocupado") {
        // Verificación final por si cambió desde la última revisión
        const res = await getDocs(query(collection(db, "tiendas"), where("slug", "==", slugLimpio)));
        const ocupado = res.docs.some((d) => d.id !== tienda.id);
        if (ocupado) {
          slug = await slugLibre(base, tienda.id);
        } else {
          slug = slugLimpio;
        }
      } else if (slugLimpio && slugLimpio === tienda.slug) {
        slug = tienda.slug;
      } else {
        // Una demo publicada conserva su enlace
        const conservar = tienda.slug && (tienda.publicado || tienda.nombre === nombre);
        slug = conservar ? tienda.slug : await slugLibre(base, tienda.id);
      }

      await actualizarTienda(tienda.id, {
        nombre,
        descripcion: form.descripcion.trim(),
        telefono,
        logo: logoType === "imagen" ? logoUrl || null : null,
        logoTexto: logoType === "texto" ? form.logoTexto.trim() : null,
        slug,
        horario: form.horario.trim() || null,
        paisId: paisId || null,
        ubicacion: ubicacion.lat && ubicacion.lng
          ? { lat: ubicacion.lat, lng: ubicacion.lng, direccion: ubicacion.direccion.trim() || undefined }
          : null,
        redesSociales: {
          ...(redes.instagram.trim() ? { instagram: redes.instagram.trim() } : {}),
          ...(redes.facebook.trim() ? { facebook: redes.facebook.trim() } : {}),
          ...(redes.tiktok.trim() ? { tiktok: redes.tiktok.trim() } : {}),
        },
      } as any);
      await marcarPasoCompletado("configuracion", router);
    } catch (err) {
      console.error(err);
      setError("No se guardó. Revisa tu conexión e inténtalo otra vez.");
    } finally {
      setGuardando(false);
    }
  };

  if (!tienda || pasosLoading) {
    return <p className="p-10 text-center">{error || "Cargando..."}</p>;
  }

  const campo = {
    backgroundColor: currentColors?.bgSecondary,
    borderColor: currentColors?.borderColor,
    color: currentColors?.textPrimary,
  };
  const clase = "mt-2 w-full px-4 py-3 border rounded-xl font-normal focus:outline-none focus:ring-2 focus:ring-blue-500";
  const slugVista = tienda.publicado && tienda.slug
    ? tienda.slug
    : (crearSlug(slugManual) || crearSlug(form.nombre) || "tu-tienda");
  const slugFeedback = {
    idle: null,
    revisando: "Verificando disponibilidad...",
    libre: "✓ Este enlace está disponible",
    ocupado: "✗ Este enlace ya está en uso, se generará uno similar",
  }[slugEstado];

  return (
    <div style={{ backgroundColor: currentColors?.bgPrimary, color: currentColors?.textPrimary }} className="min-h-screen p-4 lg:p-8">
      <form onSubmit={guardar} noValidate className="max-w-2xl mx-auto space-y-5">
        <header>
          <div className="flex gap-1 mb-4" role="img" aria-label="Paso 1 de 5">
            {[1, 2, 3, 4, 5].map((n) => (
              <span key={n} className={`h-1.5 flex-1 rounded-full ${n === 1 ? "bg-blue-600" : "bg-gray-400/30"}`} />
            ))}
          </div>
          <h1 className="text-2xl lg:text-3xl font-bold">Paso 1: Tu negocio</h1>
          <p style={{ color: currentColors?.textSecondary }}>Así se presentará tu tienda a los clientes.</p>
        </header>

        {/* Vista en vivo del encabezado */}
        <div className="rounded-2xl border p-5 text-center" style={campo} aria-hidden>
          {logoType === "imagen" && logoUrl ? (
            <img src={logoUrl} alt="" className="h-14 mx-auto" />
          ) : (
            <p className="text-2xl font-black">
              {(logoType === "texto" && form.logoTexto) || form.nombre || "Tu tienda"}
            </p>
          )}
          <p className="text-sm opacity-70 mt-1">{form.descripcion || "Tu descripción aparecerá aquí"}</p>
          <p className="text-xs opacity-60 mt-3 break-all">/demo/{slugVista}</p>
        </div>

        <label className="block text-sm font-semibold">
          Nombre de la tienda
          <input value={form.nombre} onChange={cambiar("nombre")} maxLength={50} placeholder="Ej: Café Ñandú" style={campo} className={clase} />
        </label>

        <label className="block text-sm font-semibold">
          Dirección de tu página
          <div className="mt-2 flex items-center rounded-xl border overflow-hidden" style={campo}>
            <span className="pl-4 pr-1 text-sm opacity-60 whitespace-nowrap">/demo/</span>
            <input
              value={slugManual}
              onChange={(e) => revisarSlug(e.target.value)}
              maxLength={60}
              placeholder={crearSlug(form.nombre) || "tu-tienda"}
              className="flex-1 py-3 pr-4 bg-transparent font-normal focus:outline-none"
            />
          </div>
          {slugFeedback && (
            <span className={`block text-xs font-normal mt-1 ${slugEstado === "ocupado" ? "text-amber-600" : slugEstado === "libre" ? "text-green-600" : "opacity-60"}`}>
              {slugFeedback}
            </span>
          )}
        </label>

        <label className="block text-sm font-semibold">
          Descripción (opcional)
          <textarea value={form.descripcion} onChange={cambiar("descripcion")} maxLength={160} rows={3} placeholder="Qué vendes y para quién" style={campo} className={clase} />
          <span className="block text-right text-xs font-normal opacity-60">{form.descripcion.length}/160</span>
        </label>

        <label className="block text-sm font-semibold">
          Seleccionar País
          <select
            value={paisId}
            onChange={(e) => setPaisId(e.target.value)}
            style={campo}
            className={clase}
          >
            <option value="">Selecciona un país...</option>
            {monedas.map((moneda) => (
              <option key={moneda.id} value={moneda.id}>
                {moneda.pais} - {moneda.moneda} ({moneda.simbolo})
              </option>
            ))}
          </select>
          <span className="block text-xs font-normal opacity-60 mt-1">
            Esto definirá la moneda por defecto para tus productos
          </span>
        </label>

        <label className="block text-sm font-semibold">
          WhatsApp de la tienda
          <input type="tel" inputMode="tel" value={form.telefono} onChange={cambiar("telefono")} placeholder="099 123 4567" style={campo} className={clase} />
        </label>

        <label className="block text-sm font-semibold">
          Horario de atención (opcional)
          <input value={form.horario} onChange={cambiar("horario")} maxLength={80} placeholder="Ej: Lunes a sábado, 9:00 - 18:00" style={campo} className={clase} />
        </label>

        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold">Ubicación del negocio (opcional)</legend>
          <MapaUbicacion
            lat={ubicacion.lat || 0}
            lng={ubicacion.lng || 0}
            onChange={(lat, lng) => setUbicacion((u) => ({ ...u, lat, lng }))}
          />
          <input
            value={ubicacion.direccion}
            onChange={(e) => setUbicacion((u) => ({ ...u, direccion: e.target.value }))}
            maxLength={120}
            placeholder="Dirección: Av. Amazonas y José de la Cuadra, Quito"
            style={campo}
            className={clase}
          />
        </fieldset>

        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold">Redes sociales (opcional)</legend>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {([
              ["instagram", "Instagram", "@tunegocio"],
              ["facebook", "Facebook", "facebook.com/tunegocio"],
              ["tiktok", "TikTok", "@tunegocio"],
            ] as const).map(([campoRed, label, placeholder]) => (
              <label key={campoRed} className="block text-xs font-semibold">
                {label}
                <input
                  value={redes[campoRed]}
                  onChange={(e) => setRedes((r) => ({ ...r, [campoRed]: e.target.value }))}
                  maxLength={80}
                  placeholder={placeholder}
                  style={campo}
                  className="mt-1 w-full px-3 py-2.5 border rounded-xl font-normal focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold mb-2">Logo</legend>
          <div className="flex gap-2">
            {(["imagen", "texto"] as const).map((t) => (
              <button key={t} type="button" aria-pressed={logoType === t} onClick={() => setLogoType(t)}
                className={`px-4 py-2 rounded-lg border font-medium ${logoType === t ? "bg-blue-600 border-blue-600 text-white" : "border-current opacity-70"}`}>
                {t === "imagen" ? "Imagen" : "Texto"}
              </button>
            ))}
          </div>
          {logoType === "imagen" ? (
            <>
              <label className="block cursor-pointer rounded-xl border-2 border-dashed p-5 text-center focus-within:ring-2 focus-within:ring-blue-500" style={campo}>
                {subiendo ? "Subiendo..." : logoUrl ? "Cambiar imagen" : "Elegir imagen (máximo 5 MB)"}
                <input type="file" accept="image/*" className="sr-only" disabled={subiendo}
                  onChange={(e) => { subirLogo(e.target.files?.[0]); e.target.value = ""; }} />
              </label>
              {logoUrl && (
                <div className="flex items-center gap-3">
                  <img
                    src={logoUrl}
                    alt="Vista previa del logo"
                    className="h-16 w-16 object-contain rounded-xl border bg-white p-1"
                    style={{ borderColor: currentColors?.borderColor }}
                  />
                  <button type="button" className="text-sm underline" onClick={() => setLogoUrl("")}>Quitar logo</button>
                </div>
              )}
            </>
          ) : (
            <input aria-label="Texto del logo" value={form.logoTexto} onChange={cambiar("logoTexto")} maxLength={24} placeholder="MI TIENDA" style={campo} className={clase} />
          )}
        </fieldset>

        {error && <p role="alert" className="rounded-lg bg-red-100 text-red-800 p-3 text-center">{error}</p>}

        <button type="submit" disabled={guardando || subiendo}
          style={{ backgroundColor: currentColors?.buttonBg, color: currentColors?.buttonText }}
          className="fixed left-4 right-4 bottom-20 z-40 py-4 rounded-xl font-bold disabled:opacity-50 lg:static lg:w-full">
          {guardando ? "Guardando..." : "Guardar y continuar"}
        </button>
      </form>
    </div>
  );
}