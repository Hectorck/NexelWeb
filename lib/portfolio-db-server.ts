import { adminDb } from "./firebaseAdmin";
import type {
  Project,
  PortfolioService,
} from "./portfolio-types";

const COLLECTION = "portfolio";

// Convierte documentos de Firestore a objetos planos serializables
// (los Timestamp del Admin SDK no son serializables para RSC/props).
export function serialize<T>(data: FirebaseFirestore.DocumentData): T {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    if (
      value &&
      typeof value === "object" &&
      typeof (value as { toDate?: unknown }).toDate === "function"
    ) {
      out[key] = (value as FirebaseFirestore.Timestamp).toDate().toISOString();
    } else {
      out[key] = value;
    }
  }
  return out as T;
}

// ============================================
// PROYECTOS
// ============================================

export async function getProyectosServer(): Promise<Project[]> {
  const snap = await adminDb
    .collection(COLLECTION)
    .where("type", "==", "project")
    .get();
  return snap.docs.map((d) => ({ ...serialize<Project>(d.data()), id: d.id }));
}

export async function getAllProyectosServer(): Promise<Project[]> {
  const snap = await adminDb
    .collection(COLLECTION)
    .where("type", "==", "project")
    .get();
  return snap.docs.map((d) => ({ ...serialize<Project>(d.data()), id: d.id }));
}

export async function getProyectoBySlugServer(slug: string): Promise<Project | null> {
  const snap = await adminDb
    .collection(COLLECTION)
    .where("type", "==", "project")
    .where("slug", "==", slug)
    .limit(1)
    .get();
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { ...serialize<Project>(d.data()), id: d.id };
}

// ============================================
// SERVICIOS
// ============================================

export async function getServiciosPublicadosServer(): Promise<PortfolioService[]> {
  const snap = await adminDb
    .collection(COLLECTION)
    .where("type", "==", "service")
    .where("status", "==", "published")
    .get();
  return snap.docs.map((d) => ({ ...serialize<PortfolioService>(d.data()), id: d.id }));
}

export async function getAllServiciosServer(): Promise<PortfolioService[]> {
  const snap = await adminDb
    .collection(COLLECTION)
    .where("type", "==", "service")
    .get();
  return snap.docs.map((d) => ({ ...serialize<PortfolioService>(d.data()), id: d.id }));
}

export async function getServicioBySlugServer(slug: string): Promise<PortfolioService | null> {
  const snap = await adminDb
    .collection(COLLECTION)
    .where("type", "==", "service")
    .where("slug", "==", slug)
    .limit(1)
    .get();
  if (snap.empty) return null;
  const d = snap.docs[0];
  const data = d.data();
  if (data.status !== "published") return null;
  return { ...serialize<PortfolioService>(data), id: d.id };
}

// ============================================
// SLUGS (sitemap / generateStaticParams)
// ============================================

export async function getPortfolioSlugsServer(): Promise<{
  projects: string[];
  services: string[];
}> {
  const [projectsSnap, servicesSnap] = await Promise.all([
    adminDb.collection(COLLECTION).where("type", "==", "project").get(),
    adminDb
      .collection(COLLECTION)
      .where("type", "==", "service")
      .where("status", "==", "published")
      .get(),
  ]);
  return {
    projects: projectsSnap.docs
      .map((d) => d.data().slug as string | undefined)
      .filter((s): s is string => Boolean(s)),
    services: servicesSnap.docs
      .map((d) => d.data().slug as string | undefined)
      .filter((s): s is string => Boolean(s)),
  };
}
