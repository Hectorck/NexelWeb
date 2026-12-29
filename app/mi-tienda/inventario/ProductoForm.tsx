"use client";
import React, { useState, useRef } from "react";
import { uploadImageAndGetUrl } from "@/lib/upload-image";
import { comprimirImagen } from "@/lib/comprimir-imagen";
import { obtenerCategoriasUsuario } from "@/lib/categorias-db";
import { obtenerProductosUsuario, obtenerTiendasUsuario } from "@/lib/firebaseService";
import { useEffect } from "react";
import { obtenerMarcasUsuario } from "@/lib/marcas-db";
import { obtenerMonedasActivas } from "@/lib/monedas-db";

import { useAuth } from "@/lib/AuthContext";
import { useTheme } from "@/lib/ThemeContext";
import { useTiendaContext } from "@/lib/TiendaContext";

// Componente de formulario para crear/modificar productos
type Producto = {
  nombre: string;
  sku?: string;
  stock: number;
  precio: string;
  descuento?: number;
  categoria: string;
  subcategoria: string;
  subsubcategoria?: string;
  marca?: string;
  imagenes: (string | File)[];
  descripcion: string;
  caracteristicas: string[];
};

type ProductoFormProps = {
  initialData?: Producto | null;
  onSave?: (data: Producto) => void;
};

export default function ProductoForm({ initialData = null, onSave, onCancel }: ProductoFormProps) {
    // Estado de carga para el submit
    const [loading, setLoading] = useState(false);
    const { usuario } = useAuth();
    const { currentColors } = useTheme();
    const { tienda } = useTiendaContext();
    const [tiendaActual, setTiendaActual] = useState<any>(null);
    const [tiendas, setTiendas] = useState<any[]>([]);

    // Cargar tiendas del usuario
    useEffect(() => {
      if (usuario?.uid) {
        obtenerTiendasUsuario(usuario.uid).then((tiendasData) => {
          setTiendas(tiendasData);
          if (tiendasData.length > 0) {
            setTiendaActual(tiendasData[0]);
          }
        });
      }
    }, [usuario?.uid]);
  // Si initialData existe, es edición, si no, es creación
  const isEdit = !!initialData;
  const [nombre, setNombre] = useState<string>(initialData?.nombre || "");
  const [sku, setSku] = useState<string>(initialData?.sku || "");
  const [stock, setStock] = useState<number>(initialData?.stock || 0);
  const [precio, setPrecio] = useState<string>(initialData?.precio || "");
  const [descuento, setDescuento] = useState<string>(
    initialData?.descuento !== undefined && initialData?.descuento !== null
      ? String(initialData.descuento)
      : ""
  );
  const [categoria, setCategoria] = useState<string>(initialData?.categoria || "");
  const [subcategoria, setSubcategoria] = useState<string>(initialData?.subcategoria || "");
  const [subsubcategoria, setSubsubcategoria] = useState<string>(initialData?.subsubcategoria || "");
  const [imagenes, setImagenes] = useState<(string | File)[]>(initialData?.imagenes || []);
  const [descripcion, setDescripcion] = useState<string>(initialData?.descripcion || "");
  const [caracteristicas, setCaracteristicas] = useState<string[]>(initialData?.caracteristicas || [""]);
  const [imagenesInput, setImagenesInput] = useState<File[]>([]);
  const [marca, setMarca] = useState<string>(initialData?.marca || "");
  const [marcas, setMarcas] = useState<any[]>([]);
  const [categoryPathChanged, setCategoryPathChanged] = useState(false);
  const [draggedImageIdx, setDraggedImageIdx] = useState<number | null>(null);
  const [monedas, setMonedas] = useState<any[]>([]);
  const [monedaId, setMonedaId] = useState<string>(initialData?.monedaId || "");
  // Caché de productos para generación de SKU (evita releer Firestore en cada cambio de categoría)
  const productosCacheRef = useRef<any[] | null>(null);
  // URLs de preview de imágenes nuevas, creadas una sola vez por File
  const previewCacheRef = useRef(new Map<File, string>());

  useEffect(() => {
    return () => {
      previewCacheRef.current.forEach((url) => URL.revokeObjectURL(url));
      previewCacheRef.current.clear();
    };
  }, []);

  function getPreviewUrl(file: File): string {
    let url = previewCacheRef.current.get(file);
    if (!url) {
      url = URL.createObjectURL(file);
      previewCacheRef.current.set(file, url);
    }
    return url;
  }

  useEffect(() => {
    if (!usuario?.uid) return;
    console.log("🏷️ Cargando marcas para usuario:", usuario.uid);
    obtenerMarcasUsuario(usuario.uid).then(marcasData => {
      console.log("🏷️ Marcas cargadas:", marcasData);
      setMarcas(marcasData);
    }).catch(err => {
      console.error("❌ Error cargando marcas:", err);
    });
  }, [usuario?.uid]);

  // Cargar monedas activas
  useEffect(() => {
    obtenerMonedasActivas().then(setMonedas).catch(() => setMonedas([]));
  }, []);

  // Establecer moneda por defecto basada en la tienda si no hay moneda seleccionada
  useEffect(() => {
    if (!monedaId && tiendaActual?.paisId && !isEdit) {
      setMonedaId(tiendaActual.paisId);
    }
  }, [tiendaActual?.paisId, monedaId, isEdit]);
  //

  // Categorías dinámicas desde Firestore
  const [categoriasDb, setCategoriasDb] = useState<any[]>([]);
  useEffect(() => {
    if (!usuario?.uid || !tiendaActual?.id) return;
    obtenerCategoriasUsuario(usuario.uid, tiendaActual.id).then(setCategoriasDb);
  }, [usuario?.uid, tiendaActual?.id]);

  // Selectores dependientes dinámicos
  const categorias = categoriasDb.map((cat: any) => ({
    value: cat.id,
    label: cat.nombre,
    subcategorias: cat.subcategorias || []
  }));
  const subcategoriasOptions = categorias.find(c => c.value === categoria)?.subcategorias || [];
  const subcategoriaRequired = subcategoriasOptions.length > 0;
  const subsubcategoriasOptions = subcategoriasOptions.find(s => s.id === subcategoria)?.subcategorias || [];
  const subsubcategoriaRequired = subsubcategoriasOptions.length > 0;

  // Manejo de imágenes (por URL o archivo)
  function handleAddImagen(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    setImagenes([...imagenes, ...files]); // Guardar File directamente
    setImagenesInput([]); // limpiar input
  }
  function handleRemoveImagen(idx: number) {
    const img = imagenes[idx];
    if (img instanceof File) {
      const url = previewCacheRef.current.get(img);
      if (url) {
        URL.revokeObjectURL(url);
        previewCacheRef.current.delete(img);
      }
    }
    setImagenes(imagenes.filter((_, i) => i !== idx));
  }

  // ── Manejo de drag & drop para reordenar imágenes ──
  function handleImagenDragStart(idx: number) {
    setDraggedImageIdx(idx);
  }

  function handleImagenDragOver(e: React.DragEvent) {
    e.preventDefault();
  }

  function handleImagenDrop(dropIdx: number) {
    if (draggedImageIdx === null || draggedImageIdx === dropIdx) {
      setDraggedImageIdx(null);
      return;
    }
    const newImagenes = [...imagenes];
    const [draggedImg] = newImagenes.splice(draggedImageIdx, 1);
    newImagenes.splice(dropIdx, 0, draggedImg);
    setImagenes(newImagenes);
    setDraggedImageIdx(null);
  }

  // Manejo de características
  function handleCaracteristicaChange(idx: number, val: string) {
    setCaracteristicas(caracteristicas.map((c, i) => i === idx ? val : c));
  }
  function handleAddCaracteristica() {
    setCaracteristicas([...caracteristicas, ""]);
  }
  function handleRemoveCaracteristica(idx: number) {
    setCaracteristicas(caracteristicas.filter((_, i) => i !== idx));
  }

  // Selectores dependientes
  const subcategorias = categorias.find(c => c.value === categoria)?.subcategorias || [];
  const subsubcategorias = subcategorias.find(s => s.value === subcategoria)?.subsubcategorias || [];

  // Generación automática de SKU basada en la última categoría seleccionada
  const generateAutomaticSku = async (): Promise<string | undefined> => {
    try {
      if (!usuario?.uid) {
        console.error("Usuario no autenticado");
        return undefined;
      }
      if (!productosCacheRef.current) {
        productosCacheRef.current = await obtenerProductosUsuario(usuario.uid);
      }
      const todos = productosCacheRef.current;

      // Determinar el id de la última categoría seleccionada
      const finalCategoriaId = subsubcategoria || subcategoria || categoria;
      if (!finalCategoriaId) return undefined;

      // Determinar el nombre legible de esa última categoría
      let finalCategoriaNombre = "GEN";
      if (subsubcategoria) {
        const catRoot = categoriasDb.find((c: any) => c.id === categoria);
        const subcat = catRoot?.subcategorias?.find((s: any) => s.id === subcategoria);
        const subsub = subcat?.subcategorias?.find((ss: any) => ss.id === subsubcategoria);
        finalCategoriaNombre = subsub?.nombre || subcat?.nombre || catRoot?.nombre || "GEN";
      } else if (subcategoria) {
        const catRoot = categoriasDb.find((c: any) => c.id === categoria);
        const subcat = catRoot?.subcategorias?.find((s: any) => s.id === subcategoria);
        finalCategoriaNombre = subcat?.nombre || catRoot?.nombre || "GEN";
      } else if (categoria) {
        const catRoot = categoriasDb.find((c: any) => c.id === categoria);
        finalCategoriaNombre = catRoot?.nombre || "GEN";
      }

      // Prefijo: primeros caracteres limpios del nombre de categoría final
      const prefixBase = finalCategoriaNombre
        .replace(/[^A-Za-z0-9]/g, "")
        .toUpperCase()
        .slice(0, 3) || "GEN";

      // Productos de la misma categoría final (usando última categoría no vacía)
      const mismosCategoria = todos.filter((p: any) => {
        const pFinalId = p.subsubcategoria || p.subcategoria || p.categoria;
        return pFinalId === finalCategoriaId;
      });

      // Buscar el mayor correlativo usado en SKUs de esta categoría
      let maxSeq = 0;
      for (const p of mismosCategoria) {
        if (typeof p.sku === "string") {
          const m = p.sku.match(/(\d+)$/);
          if (m) {
            const n = parseInt(m[1], 10);
            if (n > maxSeq) maxSeq = n;
          }
        }
      }

      // Probar siguiente secuencia hasta encontrar uno libre globalmente
      let nextSeq = maxSeq + 1;
      let candidateSku = "";
      // Pequeño límite de seguridad para evitar bucles infinitos
      for (let i = 0; i < 1000; i++) {
        const num = String(nextSeq).padStart(3, "0");
        candidateSku = `${prefixBase}-${num}`;
        const existe = todos.some((p: any) => p.sku === candidateSku);
        if (!existe) break;
        nextSeq++;
      }

      return candidateSku;
    } catch (err) {
      console.error("Error generando SKU automático", err);
      return undefined;
    }
  };

  // Cuando se selecciona categoría/subcategoría, generar SKU si es creación y aún no hay uno
  useEffect(() => {
    // Esperar siempre al último nivel disponible:
    // - Si hay subcategorías y aún no se eligió una, no generar.
    // - Si hay subsubcategorías y aún no se eligió una, tampoco generar.
    const hasSubcats = subcategoriasOptions.length > 0;
    const hasSubsubcats = subsubcategoriasOptions.length > 0;

    if (!categoria) return;
    if (hasSubcats && !subcategoria) return;
    if (hasSubsubcats && !subsubcategoria) return;

    // En edición, solo actualizar si el admin cambió el path de categoría
    if (isEdit && !categoryPathChanged) return;

    generateAutomaticSku().then((nuevo) => {
      if (nuevo) setSku(nuevo);
    });
  }, [
    categoria,
    subcategoria,
    subsubcategoria,
    subcategoriasOptions.length,
    subsubcategoriasOptions.length,
    isEdit,
    categoryPathChanged,
  ]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return; // Previene doble submit
    setLoading(true);
    try {
      // Procesar imágenes: subir archivos a Storage y dejar URLs directas
      const imagenesProcesadas = await Promise.all(imagenes.map(async (img: string | File, idx: number) => {
        if (typeof img === "string") {
          // Si es URL (http/https), dejarla igual
          if (img.startsWith("http")) return img;
          // Si es blob, ignorar (no debería ocurrir)
          return null;
        } else if (img instanceof File) {
          // Comprimir en cliente y subir a Storage
          const imgComprimida = await comprimirImagen(img);
          const ext = imgComprimida.name.split('.').pop();
          const nombreArchivo = `${nombre.replace(/\s+/g, "_")}_${Date.now()}_${idx}.${ext}`;
          const path = `productos/${usuario?.uid || 'default'}/${nombreArchivo}`;
          try {
            const url = await uploadImageAndGetUrl(imgComprimida, path);
            return url;
          } catch (err: any) {
            alert("Error subiendo imagen: " + (err?.message || err));
            return null;
          }
        }
        return null;
      }));
      // Filtrar nulos/blobs
      const imagenesFinal = imagenesProcesadas.filter((x): x is string => Boolean(x));
      // Generar SKU automático para nuevas creaciones (no sobrescribir en edición)
      let finalSku = sku?.trim();
      if (!isEdit && !finalSku) {
        const generado = await generateAutomaticSku();
        if (generado) {
          finalSku = generado;
        }
      }

      if (finalSku) {
        setSku(finalSku);
      }

      onSave && onSave({
        nombre,
        sku: finalSku,
        stock,
        precio: Number(precio) || 0,
        descuento: descuento !== "" ? Number(descuento) : undefined,
        categoria,
        subcategoria: subcategoriaRequired ? subcategoria : "",
        subsubcategoria: subsubcategoriaRequired ? subsubcategoria : "",
        marca,
        imagenes: imagenesFinal,
        descripcion: descripcion.trim() || undefined,
        caracteristicas,
        monedaId: monedaId || undefined,
      });

      // Resetear campos solo si es creación (no edición)
      if (!isEdit) {
        setNombre("");
        setSku("");
        setStock(0);
        setPrecio("");
        setDescuento("");
        setCategoria("");
        setSubcategoria("");
        setSubsubcategoria("");
        setMarca("");
        setImagenes([]);
        setDescripcion("");
        setCaracteristicas([""]);
        setCategoryPathChanged(false);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="grid grid-cols-1 md:grid-cols-2 gap-8" onSubmit={handleSubmit}>
      {/* errorMsg UI removido */}
      {/* Columna izquierda: datos principales */}
      <div 
        className="flex flex-col gap-5 rounded-2xl p-5 border"
        style={{
          backgroundColor: currentColors?.bgSecondary || '#faf5ff',
          borderColor: currentColors?.borderColor || '#d8b4fe'
        }}
      >
        <label className="font-bold flex flex-col gap-1" style={{ color: currentColors?.textPrimary || '#6b21a8' }}>
          <span className="mb-1 flex items-center gap-2">
            <span 
              className="w-2 h-2 rounded-full inline-block"
              style={{ backgroundColor: currentColors?.accentColor || '#7c3aed' }}
            ></span> 
            Nombre
          </span>
          <input 
            className="rounded-lg px-3 py-2 text-lg font-semibold"
            style={{
              backgroundColor: currentColors?.bgPrimary || '#ffffff',
              borderColor: currentColors?.borderColor || '#d8b4fe',
              color: currentColors?.textPrimary || '#1e293b'
            }}
            value={nombre} 
            onChange={e => setNombre(e.target.value)} 
            required 
          />
        </label>
        <label className="font-bold flex flex-col gap-1" style={{ color: currentColors?.textPrimary || '#6b21a8' }}>
          <span className="mb-1 flex items-center gap-2">
            <span 
              className="w-2 h-2 rounded-full inline-block"
              style={{ backgroundColor: currentColors?.textSecondary || '#64748b' }}
            ></span> 
            SKU (código interno)
          </span>
          <input
            className="rounded-lg px-3 py-2 text-base font-medium"
            style={{
              backgroundColor: currentColors?.bgPrimary || '#ffffff',
              borderColor: currentColors?.borderColor || '#cbd5e1',
              color: currentColors?.textPrimary || '#1e293b'
            }}
            type="text"
            value={sku}
            readOnly
            placeholder={isEdit ? "SKU asignado" : "Se generará automáticamente"}
          />
        </label>
        <label className="font-bold flex flex-col gap-1" style={{ color: currentColors?.textPrimary || '#6b21a8' }}>
          <span className="mb-1 flex items-center gap-2">
            <span 
              className="w-2 h-2 rounded-full inline-block"
              style={{ backgroundColor: '#16a34a' }}
            ></span> 
            Stock
          </span>
          <input 
            className="rounded-lg px-3 py-2 text-lg font-semibold"
            style={{
              backgroundColor: currentColors?.bgPrimary || '#ffffff',
              borderColor: currentColors?.borderColor || '#86efac',
              color: currentColors?.textPrimary || '#1e293b'
            }}
            type="number" 
            min="0" 
            value={stock} 
            onChange={e => setStock(Number(e.target.value))} 
            required 
          />
        </label>
        <label className="font-bold flex flex-col gap-1" style={{ color: currentColors?.textPrimary || '#6b21a8' }}>
          <span className="mb-1 flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full inline-block"
              style={{ backgroundColor: '#eab308' }}
            ></span>
            Precio
          </span>
          <div className="flex gap-2">
            <input
              className="rounded-lg px-3 py-2 text-lg font-semibold flex-1"
              style={{
                backgroundColor: currentColors?.bgPrimary || '#ffffff',
                borderColor: currentColors?.borderColor || '#fde047',
                color: currentColors?.textPrimary || '#1e293b'
              }}
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={precio}
              onChange={e => setPrecio(e.target.value)}
              required
            />
            <select
              className="rounded-lg px-3 py-2 text-lg font-semibold"
              style={{
                backgroundColor: currentColors?.bgPrimary || '#ffffff',
                borderColor: currentColors?.borderColor || '#fde047',
                color: currentColors?.textPrimary || '#1e293b'
              }}
              value={monedaId}
              onChange={e => setMonedaId(e.target.value)}
            >
              <option value="">Moneda...</option>
              {monedas.map(m => (
                <option key={m.id} value={m.id}>{m.simbolo} {m.codigoMoneda}</option>
              ))}
            </select>
          </div>
          <span
            className="text-xs font-normal mt-1"
            style={{ color: currentColors?.textSecondary || '#6b7280' }}
          >
            Selecciona la moneda del producto (opcional, usa la de la tienda por defecto)
          </span>
        </label>
        <label className="font-bold flex flex-col gap-1" style={{ color: currentColors?.textPrimary || '#6b21a8' }}>
          <span className="mb-1 flex items-center gap-2">
            <span 
              className="w-2 h-2 rounded-full inline-block"
              style={{ backgroundColor: '#ef4444' }}
            ></span> 
            Descuento (%)
          </span>
          <input
            className="rounded-lg px-3 py-2 text-lg font-semibold"
            style={{
              backgroundColor: currentColors?.bgPrimary || '#ffffff',
              borderColor: currentColors?.borderColor || '#fca5a5',
              color: currentColors?.textPrimary || '#1e293b'
            }}
            type="number"
            min="0"
            max="100"
            value={descuento}
            onChange={e => {
              const val = e.target.value;
              if (val === "") {
                setDescuento("");
              } else {
                const num = Number(val);
                if (!isNaN(num) && num >= 0 && num <= 100) {
                  setDescuento(val);
                }
              }
            }}
            placeholder="Opcional"
          />
          <span 
            className="text-xs font-normal mt-1"
            style={{ color: currentColors?.textSecondary || '#6b7280' }}
          >
            Si se indica, se aplicará sobre el precio base.
          </span>
        </label>
        <label className="font-bold flex flex-col gap-1" style={{ color: currentColors?.textPrimary || '#6b21a8' }}>
          <span className="mb-1 flex items-center gap-2">
            <span 
              className="w-2 h-2 rounded-full inline-block"
              style={{ backgroundColor: '#16a34a' }}
            ></span> 
            Marca (opcional)
          </span>
          <select 
            className="rounded-lg px-3 py-2 text-lg font-semibold"
            style={{
              backgroundColor: currentColors?.bgPrimary || '#ffffff',
              borderColor: currentColors?.borderColor || '#86efac',
              color: currentColors?.textPrimary || '#1e293b'
            }}
            value={marca} 
            onChange={e => setMarca(e.target.value)}
          >
            <option value="">Sin marca</option>
            {marcas.map(m => <option key={m.id} value={m.nombre}>{m.nombre}</option>)}
          </select>
        </label>
        <label className="font-bold text-purple-800 dark:text-purple-200 flex flex-col gap-1">
          <span className="mb-1 flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-blue-600 inline-block"></span> Categoría</span>
          <select
            className="input bg-white/80 border-2 border-blue-300 focus:border-blue-600 rounded-lg px-3 py-2 text-lg font-semibold text-slate-800 dark:text-slate-900"
            value={categoria}
            onChange={e => {
              setCategoria(e.target.value);
              setSubcategoria("");
              setSubsubcategoria("");
              setCategoryPathChanged(true);
              setSku("");
            }}
            required
          >
            <option value="">Selecciona</option>
            {categorias.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </label>
        {subcategoriasOptions.length > 0 && (
          <label className="font-bold text-purple-800 dark:text-purple-200 flex flex-col gap-1">
            <span className="mb-1 flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-cyan-600 inline-block"></span> Subcategoría</span>
            <select
              className="input bg-white/80 border-2 border-cyan-300 focus:border-cyan-600 rounded-lg px-3 py-2 text-lg font-semibold text-slate-800 dark:text-slate-900"
              value={subcategoria}
              onChange={e => {
                setSubcategoria(e.target.value);
                setSubsubcategoria("");
                setCategoryPathChanged(true);
                setSku("");
              }}
              required={subcategoriaRequired}
            >
              <option value="">Selecciona</option>
              {subcategoriasOptions.map(s => <option key={s.id} value={s.id}>{s.nombre}</option>)}
            </select>
          </label>
        )}
        {subsubcategoriasOptions.length > 0 && (
          <label className="font-bold text-purple-800 dark:text-purple-200 flex flex-col gap-1">
            <span className="mb-1 flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-pink-600 inline-block"></span> Subsubcategoría</span>
            <select
              className="input bg-white/80 border-2 border-pink-300 focus:border-pink-600 rounded-lg px-3 py-2 text-lg font-semibold text-slate-800 dark:text-slate-900"
              value={subsubcategoria}
              onChange={e => {
                setSubsubcategoria(e.target.value);
                setCategoryPathChanged(true);
                setSku("");
              }}
              required={subsubcategoriaRequired}
            >
              <option value="">Selecciona</option>
              {subsubcategoriasOptions.map(ss => <option key={ss.id} value={ss.id}>{ss.nombre}</option>)}
            </select>
          </label>
        )}
        <label className="font-bold text-purple-800 dark:text-purple-200 flex flex-col gap-1">
          <span className="mb-1 flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-purple-400 inline-block"></span> Descripción (opcional)</span>
          <textarea className="input bg-white/80 border-2 border-purple-200 focus:border-purple-400 rounded-lg px-3 py-2 text-base text-slate-800 dark:text-slate-900 min-h-15" value={descripcion} onChange={e => setDescripcion(e.target.value)} />
        </label>
      </div>
      {/* Columna derecha: imágenes y características */}
      <div className="flex flex-col gap-5 bg-slate-50/60 dark:bg-slate-800/40 rounded-2xl p-5 border border-slate-200 dark:border-slate-700">
        <label className="font-bold text-blue-900 dark:text-blue-200 flex flex-col gap-1">
          <span className="mb-1 flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-blue-400 inline-block"></span> Imágenes</span>
          <input type="file" multiple accept="image/*" onChange={handleAddImagen} className="file:bg-blue-600 file:text-white file:rounded-lg file:px-4 file:py-2 file:font-bold file:mr-4 border-2 border-blue-200 focus:border-blue-400 rounded-lg px-3 py-2 bg-white/80" />
        </label>
        {imagenes.map((img, idx) => {
          const url = typeof img === "string" ? img : (img instanceof File ? getPreviewUrl(img) : "");
          const nombre = img instanceof File ? img.name : "Imagen existente";
          return (
            <div
              key={idx}
              draggable
              onDragStart={() => handleImagenDragStart(idx)}
              onDragOver={handleImagenDragOver}
              onDrop={() => handleImagenDrop(idx)}
              className={`flex items-center gap-2 bg-blue-50/60 dark:bg-blue-900/20 rounded-lg p-2 border border-blue-100 dark:border-blue-800 cursor-move transition-opacity ${draggedImageIdx === idx ? "opacity-50" : ""}`}
            >
              {url && (url.startsWith("http") || url.startsWith("blob:")) ? (
                <img src={url} alt="img" className="w-16 h-16 object-cover rounded shadow border-2 border-blue-200" />
              ) : null}
              <span className="flex-1 min-w-0 text-sm text-slate-600 dark:text-slate-300 truncate px-1" title={nombre}>
                {nombre}
              </span>
              <button type="button" className="text-red-600 font-bold hover:text-red-800 transition flex-shrink-0" onClick={() => handleRemoveImagen(idx)}>Eliminar</button>
            </div>
          );
        })}
        <label className="font-bold text-green-900 dark:text-green-200 flex flex-col gap-1 mt-2">
          <span className="mb-1 flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-green-400 inline-block"></span> Características</span>
        </label>
        {caracteristicas.map((c, idx) => (
          <div key={idx} className="flex flex-col mb-2 bg-green-50/60 dark:bg-green-900/20 rounded-lg p-2 border border-green-100 dark:border-green-800">
            <textarea
              className="input w-full bg-white/80 border-2 border-green-200 focus:border-green-400 rounded-lg px-4 py-3 text-base text-slate-800 dark:text-slate-900 resize-y min-h-[4.5rem] max-h-56 text-lg font-medium"
              value={c}
              onChange={e => handleCaracteristicaChange(idx, e.target.value)}
              placeholder="Característica"
              rows={3}
              style={{overflow: 'auto'}}
            />
            <button type="button" className="mt-2 w-fit bg-red-100 hover:bg-red-200 text-red-700 font-bold py-1 px-4 rounded transition self-end" onClick={() => handleRemoveCaracteristica(idx)}>Eliminar</button>
          </div>
        ))}
        <button type="button" className="text-green-700 underline font-semibold hover:text-green-900 transition" onClick={handleAddCaracteristica}>Agregar característica</button>
        <div className="flex gap-4 mt-8">
          <button
            type="submit"
            className={
              `bg-linear-to-r from-purple-700 via-purple-500 to-purple-700 hover:from-purple-800 hover:to-purple-900 text-white font-bold py-3 px-8 rounded-xl shadow-lg text-lg transition-all duration-200 flex items-center justify-center gap-2 ${loading ? 'opacity-60 cursor-not-allowed' : ''}`
            }
            disabled={loading}
          >
            {loading && (
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
              </svg>
            )}
            {isEdit ? "Actualizar" : loading ? "Creando..." : "Crear"}
          </button>
          <button type="button" className="bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold py-3 px-8 rounded-xl shadow-lg text-lg transition-all duration-200" onClick={onCancel}>Cancelar</button>
        </div>
      </div>
    </form>
  );
}
