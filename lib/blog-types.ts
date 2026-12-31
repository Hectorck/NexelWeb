import type { Timestamp } from "firebase/firestore";
import type { LandingFieldStyle } from "./landing-types";

export type BlogBlockType = "subtitle" | "paragraph" | "image" | "video" | "button" | "table";

export type BlogFieldStyle = LandingFieldStyle;

export type BlogBlock =
  | {
      id: string;
      type: "subtitle";
      text: string;
      level?: 1 | 2 | 3 | 4; // Nivel de encabezado SEO (h1-h4)
      style?: BlogFieldStyle;
    }
  | {
      id: string;
      type: "paragraph";
      text: string;
      style?: BlogFieldStyle;
    }
  | {
      id: string;
      type: "image";
      url: string;
      alt?: string;
      caption?: string;
      style?: BlogFieldStyle;
      productId?: string;
      productSlug?: string;
      productNombre?: string;
      projectId?: string;
      projectSlug?: string;
      projectNombre?: string;
    }
  | {
      id: string;
      type: "video";
      url: string; // Versión laptop/desktop
      mobileUrl?: string; // Versión teléfono (solo si composite)
      composite?: boolean; // true = tiene versiones laptop y teléfono
      caption?: string;
      poster?: string; // Miniatura opcional del video
      style?: BlogFieldStyle;
    }
  | {
      id: string;
      type: "button";
      label: string;
      action: "whatsapp" | "link";
      whatsappPhone?: string;
      whatsappMessage?: string;
      url?: string;
      style?: BlogFieldStyle;
    }
  | {
      id: string;
      type: "table";
      headers: string[]; // Nombres de las columnas
      rows: string[][]; // Datos de cada fila (array de arrays)
      style?: BlogFieldStyle; // Estilos generales de la tabla
      headerStyle?: BlogFieldStyle; // Estilos específicos para los encabezados
      cellStyle?: BlogFieldStyle; // Estilos específicos para las celdas de datos
      showBorders?: boolean; // Mostrar o no bordes
      backgroundColor?: string; // Color de fondo de la tabla
      borderColor?: string; // Color de los bordes
      borderWidth?: string; // Grosor de los bordes (ej: "1px", "2px")
      isComparative?: boolean; // Modo comparativa: primera columna = apartados, columnas restantes = mecanismos
      firstColumnLabel?: string; // Nombre personalizado de la primera columna en modo comparativa
      rowLabels?: string[]; // Etiquetas de la primera columna en modo comparativa
    };

export type BlogCategory = "tutoriales" | "casos-de-exito" | "novedades" | "tips-consejos";

export const BLOG_CATEGORIES: { id: BlogCategory; label: string; icon: string; description: string }[] = [
  { id: "tutoriales", label: "Tutoriales", icon: "school", description: "Guías paso a paso para aprender" },
  { id: "casos-de-exito", label: "Casos de Éxito", icon: "star", description: "Historias de clientes reales" },
  { id: "novedades", label: "Novedades", icon: "campaign", description: "Noticias y actualizaciones" },
  { id: "tips-consejos", label: "Tips y Consejos", icon: "lightbulb", description: "Recomendaciones y mejores prácticas" },
];

export interface Blog {
  id: string;
  type: "blog"; // Campo para diferenciar blogs de otros contenidos
  slug: string;
  title: string;
  description: string;
  blocks: BlogBlock[];
  featured?: boolean;
  author?: string; // Nombre del autor (E-E-A-T / SEO)
  status: "draft" | "published";
  position?: number;
  usuarioId?: string; // ID del usuario pre-cliente que creó el blog
  category?: BlogCategory; // Categoría del blog
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  // SEO fields
  seoTitle?: string; // Meta title personalizado
  seoDescription?: string; // Meta description personalizada
  seoKeywords?: string; // Keyword principal
  seoSecondaryKeywords?: string[]; // Keywords secundarias
}
