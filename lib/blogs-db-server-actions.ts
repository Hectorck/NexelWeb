import { adminDb } from "./firebaseAdmin";
import type { Blog } from "./blog-types";
import { FieldValue } from "firebase-admin/firestore";
import { serialize } from "./portfolio-db-server";

const COLLECTION = "blogs";

export async function saveBlogServer(data: Partial<Blog> & { id?: string }): Promise<Blog> {
  const now = FieldValue.serverTimestamp();

  if (data.id) {
    const { id, ...rest } = data;
    const ref = adminDb.collection(COLLECTION).doc(id);
    await ref.update({
      type: "blog",
      ...rest,
      updatedAt: now,
    });
    const snap = await ref.get();
    return { id: snap.id, ...serialize<Blog>(snap.data()!) };
  }

  const ref = await adminDb.collection(COLLECTION).add({
    type: "blog",
    slug: data.slug || "",
    title: data.title || "",
    description: data.description || "",
    blocks: data.blocks || [],
    featured: data.featured || false,
    author: data.author || "",
    status: data.status || "draft",
    usuarioId: data.usuarioId || null,
    createdAt: now,
    updatedAt: now,
  });

  const snap = await ref.get();
  return { id: ref.id, ...serialize<Blog>(snap.data()!) };
}

export async function deleteBlogServer(id: string): Promise<void> {
  await adminDb.collection(COLLECTION).doc(id).delete();
}

export async function setFeaturedBlogServer(blogId: string): Promise<void> {
  const snap = await adminDb.collection(COLLECTION).get();
  const batch = adminDb.batch();
  snap.docs.forEach((d) => {
    batch.update(d.ref, { featured: d.id === blogId });
  });
  await batch.commit();
}

export async function removeFeaturedBlogServer(): Promise<void> {
  const snap = await adminDb.collection(COLLECTION).get();
  const batch = adminDb.batch();
  snap.docs.forEach((d) => {
    batch.update(d.ref, { featured: false });
  });
  await batch.commit();
}

export async function updateBlogPositionsServer(blogIds: string[]): Promise<void> {
  const batch = adminDb.batch();
  blogIds.forEach((id, index) => {
    const ref = adminDb.collection(COLLECTION).doc(id);
    batch.update(ref, { position: index });
  });
  await batch.commit();
}

export async function generarSlugUnicoBlogServer(title: string): Promise<string> {
  const baseSlug = title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  // Verificar si ya existe
  const snap = await adminDb
    .collection(COLLECTION)
    .where("slug", "==", baseSlug)
    .where("type", "==", "blog")
    .get();

  if (snap.empty) {
    return baseSlug;
  }

  // Si existe, agregar un número
  let counter = 1;
  let newSlug = `${baseSlug}-${counter}`;

  while (true) {
    const snap2 = await adminDb
      .collection(COLLECTION)
      .where("slug", "==", newSlug)
      .where("type", "==", "blog")
      .get();

    if (snap2.empty) {
      return newSlug;
    }

    counter++;
    newSlug = `${baseSlug}-${counter}`;
  }
}
