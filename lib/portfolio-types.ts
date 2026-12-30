import type { Timestamp } from "firebase/firestore";

// ============================================
// SECCIONES DE PÁGINAS DE PROYECTOS/SERVICIOS
// ============================================

export type PortfolioSectionType =
  | "hero"
  | "content"
  | "features"
  | "about"
  | "gallery"
  | "stats"
  | "testimonials"
  | "faq"
  | "cta"
  | "relatedProjects"
  | "analysis";

export interface PortfolioSectionItem {
  id: string;
  title: string; // Título del item (feature, valor de stat, nombre, pregunta)
  description: string; // Descripción / label / rol / respuesta
  icon?: string; // Nombre de Material Icon
  image?: string; // Avatar o imagen del item
  quote?: string; // Texto del testimonio
  color?: string; // Color para el punto en análisis (hex: #ff0000)
}

export interface AnalysisConfig {
  title: string; // Título del análisis central (ej: "ANÁLISIS General")
  viewMode: "geometric" | "full"; // Modo de visualización
}

export interface PortfolioPageSection {
  id: string;
  type: PortfolioSectionType;
  title?: string; // Encabezado de la sección
  subtitle?: string; // Subtítulo (hero, secciones)
  body?: string; // Párrafos separados por línea en blanco (content, about, cta)
  image?: string; // Imagen principal (hero, about)
  imageAlt?: string;
  imageLinkSlug?: string; // Slug de proyecto al que enlaza la imagen (content, about)
  items?: PortfolioSectionItem[]; // features, stats, testimonials, faq, analysis
  images?: string[]; // gallery
  ctaLabel?: string;
  ctaUrl?: string;
  ctaWhatsapp?: boolean;
  ctaWhatsappMessage?: string;
  category?: string; // Filtro de categoría para relatedProjects
  analysisTitle?: string; // Título central del análisis (para type: "analysis")
  analysisViewMode?: "geometric" | "full"; // Modo de visualización (para type: "analysis")
}

// ============================================
// PROYECTOS (SITIOS WEB CREADOS)
// ============================================

export interface Project {
  id: string;
  type: "project";
  name: string;
  slug: string;
  description: string;
  url: string;
  coverImage: string;
  coverImageMobile?: string; // Versión vertical de la portada para móvil (opcional, fallback a coverImage)
  coverLinkSlug?: string; // Slug de proyecto al que enlaza la portada
  category: string; // E-commerce, MarketPlace, Landing Page, Corporate, etc.
  tags: string[]; // Tecnologías: Next.js, React, Firebase, etc.
  status: "production" | "development" | "maintenance";
  year: string;
  client?: string;
  featured: boolean;
  hasContent: boolean; // Si tiene página de detalle con secciones
  sections: PortfolioPageSection[];
  relatedServiceSlug?: string; // Servicio al que pertenece este proyecto
  position?: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ProjectFormData {
  name: string;
  slug: string;
  description: string;
  url: string;
  coverImage: string;
  coverImageMobile?: string;
  coverLinkSlug?: string;
  category: string;
  tags: string[];
  status: "production" | "development" | "maintenance";
  year: string;
  client?: string;
  featured: boolean;
  hasContent: boolean;
  sections: PortfolioPageSection[];
  relatedServiceSlug?: string;
}

// ============================================
// SERVICIOS (LO QUE OFRECES)
// ============================================

export interface PortfolioService {
  id: string;
  type: "service";
  title: string;
  slug: string;
  description: string;
  icon: string;
  coverImage?: string; // Imagen opcional del servicio
  price?: string;
  category: string; // Desarrollo web, Tiendas virtuales, Landing pages, etc.
  featured: boolean;
  status: "published" | "draft";
  hasContent: boolean; // Si tiene página de detalle con secciones
  sections: PortfolioPageSection[];
  position?: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface PortfolioServiceFormData {
  title: string;
  slug: string;
  description: string;
  icon: string;
  coverImage?: string;
  price?: string;
  category: string;
  featured: boolean;
  status: "published" | "draft";
  hasContent: boolean;
  sections: PortfolioPageSection[];
}

// ============================================
// SECCIONES DE LA PÁGINA DE PROYECTOS
// ============================================

export interface ProjectSection {
  id: string;
  type: "section";
  title: string;
  description: string;
  visible: boolean;
  position: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ProjectSectionFormData {
  title: string;
  description: string;
  visible: boolean;
  position: number;
}

// ============================================
// TIPO UNIFICADO PARA CONTENIDO DEL PORTAFOLIO
// ============================================

export type PortfolioContent = Project | PortfolioService | ProjectSection;
