import { db } from "./firebase";
import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
  Timestamp,
} from "firebase/firestore";
import type {
  Project,
  ProjectFormData,
  PortfolioService,
  PortfolioServiceFormData,
  ProjectSection,
  ProjectSectionFormData,
} from "./portfolio-types";

const COLLECTION = "portfolio";

// ============================================
// PROYECTOS (SITIOS WEB)
// ============================================

export async function obtenerProyectos(): Promise<Project[]> {
  const q = query(
    collection(db, COLLECTION),
    where("type", "==", "project")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })) as Project[];
}

export async function obtenerProyectoById(id: string): Promise<Project | null> {
  const ref = doc(db, COLLECTION, id);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as any) } as Project;
}

export async function obtenerProyectoBySlug(slug: string): Promise<Project | null> {
  const q = query(
    collection(db, COLLECTION),
    where("type", "==", "project"),
    where("slug", "==", slug)
  );
  const snap = await getDocs(q);
  if (snap.empty) return null;
  return { id: snap.docs[0].id, ...(snap.docs[0].data() as any) } as Project;
}

export async function guardarProyecto(data: ProjectFormData, id?: string): Promise<Project> {
  const now = Timestamp.now();
  
  if (id) {
    const ref = doc(db, COLLECTION, id);
    await updateDoc(ref, {
      ...data,
      type: "project",
      updatedAt: now,
    } as any);
    const updated = await getDoc(ref);
    return { id, ...(updated.data() as any) } as Project;
  }

  const ref = await addDoc(collection(db, COLLECTION), {
    ...data,
    type: "project",
    createdAt: now,
    updatedAt: now,
  } as any);

  const snap = await getDoc(ref);
  return { id: ref.id, ...(snap.data() as any) } as Project;
}

export async function eliminarProyecto(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id));
}

// ============================================
// SERVICIOS (LO QUE OFRECES)
// ============================================

export async function obtenerServicios(): Promise<PortfolioService[]> {
  const q = query(
    collection(db, COLLECTION),
    where("type", "==", "service")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })) as PortfolioService[];
}

export async function obtenerServicioById(id: string): Promise<PortfolioService | null> {
  const ref = doc(db, COLLECTION, id);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as any) } as PortfolioService;
}

export async function obtenerServicioBySlug(slug: string): Promise<PortfolioService | null> {
  const q = query(
    collection(db, COLLECTION),
    where("type", "==", "service"),
    where("slug", "==", slug)
  );
  const snap = await getDocs(q);
  if (snap.empty) return null;
  return { id: snap.docs[0].id, ...(snap.docs[0].data() as any) } as PortfolioService;
}

export async function obtenerServiciosPublicados(): Promise<PortfolioService[]> {
  const q = query(
    collection(db, COLLECTION),
    where("type", "==", "service"),
    where("status", "==", "published")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })) as PortfolioService[];
}

export async function guardarServicio(data: PortfolioServiceFormData, id?: string): Promise<PortfolioService> {
  const now = Timestamp.now();
  
  if (id) {
    const ref = doc(db, COLLECTION, id);
    await updateDoc(ref, {
      ...data,
      type: "service",
      updatedAt: now,
    } as any);
    const updated = await getDoc(ref);
    return { id, ...(updated.data() as any) } as PortfolioService;
  }

  const ref = await addDoc(collection(db, COLLECTION), {
    ...data,
    type: "service",
    createdAt: now,
    updatedAt: now,
  } as any);

  const snap = await getDoc(ref);
  return { id: ref.id, ...(snap.data() as any) } as PortfolioService;
}

export async function eliminarServicio(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id));
}

// ============================================
// SECCIONES DE LA PÁGINA DE PROYECTOS
// ============================================

export async function obtenerSecciones(): Promise<ProjectSection[]> {
  const q = query(
    collection(db, COLLECTION),
    where("type", "==", "section")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })) as ProjectSection[];
}

export async function guardarSeccion(data: ProjectSectionFormData, id?: string): Promise<ProjectSection> {
  const now = Timestamp.now();
  
  if (id) {
    const ref = doc(db, COLLECTION, id);
    await updateDoc(ref, {
      ...data,
      type: "section",
      updatedAt: now,
    } as any);
    const updated = await getDoc(ref);
    return { id, ...(updated.data() as any) } as ProjectSection;
  }

  const ref = await addDoc(collection(db, COLLECTION), {
    ...data,
    type: "section",
    createdAt: now,
    updatedAt: now,
  } as any);

  const snap = await getDoc(ref);
  return { id: ref.id, ...(snap.data() as any) } as ProjectSection;
}

export async function eliminarSeccion(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id));
}

// ============================================
// UTILIDADES
// ============================================

export async function generarSlugUnico(title: string, type: "project" | "service"): Promise<string> {
  const baseSlug = title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  // Verificar si ya existe del mismo tipo
  const q = query(
    collection(db, COLLECTION),
    where("slug", "==", baseSlug),
    where("type", "==", type)
  );
  const snap = await getDocs(q);
  
  if (snap.empty) {
    return baseSlug;
  }

  // Si existe, agregar un número
  let counter = 1;
  let newSlug = `${baseSlug}-${counter}`;
  
  while (true) {
    const q2 = query(
      collection(db, COLLECTION),
      where("slug", "==", newSlug),
      where("type", "==", type)
    );
    const snap2 = await getDocs(q2);
    
    if (snap2.empty) {
      return newSlug;
    }
    
    counter++;
    newSlug = `${baseSlug}-${counter}`;
  }
}
