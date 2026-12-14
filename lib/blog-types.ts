import type { Timestamp } from "firebase/firestore";
import type { LandingFieldStyle } from "./landing-types";

export type BlogBlockType = "subtitle" | "paragraph" | "image" | "button";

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
      type: "button";
      label: string;
      action: "whatsapp" | "link";
      whatsappPhone?: string;
      whatsappMessage?: string;
      url?: string;
      style?: BlogFieldStyle;
    };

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
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}
