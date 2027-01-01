// Tipos de usuario
export type UserRole = "admin" | "cliente" | "pre-cliente";
export type StoreStatus = "activa" | "pausada" | "eliminada";

// Tipos para el sistema de monedas por país
export interface Currency {
  id: string;
  pais: string; // Nombre del país (ej: "Colombia")
  codigoISO: string; // Código ISO del país (ej: "CO")
  moneda: string; // Nombre de la moneda (ej: "Peso Colombiano")
  simbolo: string; // Símbolo de la moneda (ej: "$", "€", "COP")
  codigoMoneda: string; // Código de moneda ISO 4217 (ej: "COP", "EUR", "USD")
  activo: boolean; // Indica si está disponible para selección
  fechaCreacion: Date;
}

export interface Usuario {
  uid: string;
  email: string;
  emailNormalizado?: string;
  nombre: string;
  apellido: string;
  role: UserRole;
  estado: "activo" | "inactivo";
  fechaRegistro: Date;
  fechaActualizacion: Date;
  telefono?: string;
  empresa?: string;
  avatar?: string;
}

export interface PreCliente {
  uid?: string;
  email: string;
  emailNormalizado?: string;
  nombre: string;
  apellido: string;
  empresa?: string;
  telefono?: string;
  estado: "pendiente" | "aprobado" | "rechazado" | "convertido";
  fechaInvitacion: Date;
  fechaRegistro?: Date;
  notas?: string;
  tiendaId?: string; // Se asigna después de registrarse
  // Nuevos campos para el sistema de demos
  requiereAcompanamiento?: boolean;
  fechaSesionAgendada?: Date;
  linkSesionMeet?: string;
}

export interface Cliente {
  uid: string;
  email: string;
  emailNormalizado?: string;
  nombre: string;
  apellido: string;
  empresa: string;
  telefono: string;
  plan: "basico" | "profesional" | "empresarial";
  tiendas: string[]; // Array de tiendaIds
  estado: "activo" | "inactivo" | "suspendido";
  fechaRegistro: Date;
  fechaPago?: Date;
  avatar?: string;
  sitioWeb?: string;
}

export interface Tienda {
  id: string;
  ownerId: string; // uid del usuario
  nombre: string;
  descripcion: string;
  logo?: string;
  logoTexto?: string; // Texto alternativo para el logo
  slug?: string; // Slug para URL pública /demo/[slug]
  dominio?: string; // ej: mitienda.nexel.com
  estado: StoreStatus;
  plan: "demo" | "basico" | "profesional" | "empresarial";
  limites: TiendaLimites;
  productos: number; // cantidad actual
  fechaCreacion: Date;
  fechaActualizacion: Date;
  telefono?: string; // Teléfono único para toda la tienda
  publicado?: boolean; // Indica si la demo está publicada
  paisId?: string; // ID de la moneda/país seleccionado para la tienda
  tema?: {
    colorPrimario: string;
    colorSecundario: string;
  };
  diseño?: TiendaDiseño;
  vistaPrevia?: VistaPreviaConfig;
  pasosCompletados?: PasoDemo[]; // Pasos completados del flujo de demo
  redesSociales?: {
    facebook?: string;
    instagram?: string;
    twitter?: string;
    linkedin?: string;
    youtube?: string;
    tiktok?: string;
    whatsapp?: string;
    email?: string;
    website?: string;
  };
  horario?: string; // Horario de atención en texto libre
  ubicacion?: {
    lat: number;
    lng: number;
    direccion?: string;
  };
  ordenProductos?: string[]; // IDs de productos en el orden elegido para la demo
}

export type PasoDemo = "configuracion" | "productos" | "diseno" | "vistaPrevia" | "publicar";

export interface TiendaDiseño {
  colorHeaderFondo?: string;
  colorHeaderTexto?: string;
  colorFondo?: string;
  colorTexto?: string;
  colorProductoCard?: string;
  colorFooterFondo?: string;
  colorFooterTexto?: string;
  filtrosHabilitados: {
    busquedaNombre: boolean;
    filtroPrecio: boolean;
    filtroCategorias: boolean;
    filtroOrden: boolean;
  };
}

export interface VistaPreviaConfig {
  dispositivo: "movil" | "laptop";
  movil: {
    ordenComponentes: ("inicio" | "categorias" | "busqueda" | "cart")[];
  };
  laptop: {
    productosPorFila: number;
    ordenNavbar: ("logo" | "opciones" | "busqueda-cart")[];
  };
}

export interface TiendaLimites {
  maxProductos: number;
  maxImagenes: number;
  maxCategorias: number;
  maxOrdenes: number;
  tieneCheckout: boolean;
  tieneEmail: boolean;
  tieneAnalytics: boolean;
}

export interface Producto {
  id: string;
  tiendaId: string;
  nombre: string;
  descripcion: string;
  precio: number;
  costo?: number;
  stock: number;
  imagenes: string[];
  categoria: string;
  marca?: string;
  sku?: string;
  estado: "activo" | "inactivo";
  fechaCreacion: Date;
  monedaId?: string; // ID de la moneda seleccionada para este producto (opcional, usa la de la tienda por defecto)
}

export interface Categoria {
  id: string;
  tiendaId: string;
  nombre: string;
  descripcion?: string;
  icono?: string;
  orden: number;
}

export interface Orden {
  id: string;
  tiendaId: string;
  clienteEmail: string;
  items: OrdenItem[];
  total: number;
  estado: "pendiente" | "confirmada" | "enviada" | "entregada" | "cancelada";
  fechaCreacion: Date;
  fechaActualizacion: Date;
}

export interface OrdenItem {
  productoId: string;
  nombre: string;
  cantidad: number;
  precio: number;
  subtotal: number;
}
