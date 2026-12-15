import { adminDb } from "./firebaseAdmin";
import type { Project, ProjectFormData, PortfolioService, PortfolioServiceFormData } from "./portfolio-types";
import { FieldValue } from "firebase-admin/firestore";
import { serialize } from "./portfolio-db-server";

const COLLECTION = "portfolio";

// ============================================
// PROYECTOS
// ============================================

export async function guardarProyectoServer(data: ProjectFormData, id?: string): Promise<Project> {
  const now = FieldValue.serverTimestamp();

  if (id) {
    const ref = adminDb.collection(COLLECTION).doc(id);
    await ref.update({
      ...data,
      type: "project",
      updatedAt: now,
    });
    const snap = await ref.get();
    return { id: snap.id, ...serialize<Project>(snap.data()!) };
  }

  const ref = await adminDb.collection(COLLECTION).add({
    ...data,
    type: "project",
    createdAt: now,
    updatedAt: now,
  });

  const snap = await ref.get();
  return { id: ref.id, ...serialize<Project>(snap.data()!) };
}

export async function eliminarProyectoServer(id: string): Promise<void> {
  await adminDb.collection(COLLECTION).doc(id).delete();
}

// ============================================
// SERVICIOS
// ============================================

export async function guardarServicioServer(data: PortfolioServiceFormData, id?: string): Promise<PortfolioService> {
  const now = FieldValue.serverTimestamp();

  if (id) {
    const ref = adminDb.collection(COLLECTION).doc(id);
    await ref.update({
      ...data,
      type: "service",
      updatedAt: now,
    });
    const snap = await ref.get();
    return { id: snap.id, ...serialize<PortfolioService>(snap.data()!) };
  }

  const ref = await adminDb.collection(COLLECTION).add({
    ...data,
    type: "service",
    createdAt: now,
    updatedAt: now,
  });

  const snap = await ref.get();
  return { id: ref.id, ...serialize<PortfolioService>(snap.data()!) };
}

export async function eliminarServicioServer(id: string): Promise<void> {
  await adminDb.collection(COLLECTION).doc(id).delete();
}

// ============================================
// UTILIDADES
// ============================================

export async function generarSlugUnicoServer(title: string, type: "project" | "service" | "blog"): Promise<string> {
  const baseSlug = title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  const collection = type === "blog" ? "blogs" : COLLECTION;

  // Verificar si ya existe del mismo tipo
  const snap = await adminDb
    .collection(collection)
    .where("slug", "==", baseSlug)
    .where("type", "==", type)
    .get();

  if (snap.empty) {
    return baseSlug;
  }

  // Si existe, agregar un número
  let counter = 1;
  let newSlug = `${baseSlug}-${counter}`;

  while (true) {
    const snap2 = await adminDb
      .collection(collection)
      .where("slug", "==", newSlug)
      .where("type", "==", type)
      .get();

    if (snap2.empty) {
      return newSlug;
    }

    counter++;
    newSlug = `${baseSlug}-${counter}`;
  }
}
