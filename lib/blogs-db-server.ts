import { adminDb } from "./firebaseAdmin";
import { serialize } from "./portfolio-db-server";
import type { Blog } from "./blog-types";

const COLLECTION = "blogs";

function sortByPosition(blogs: Blog[]): Blog[] {
  return blogs.sort((a, b) => (a.position ?? 999) - (b.position ?? 999));
}

export async function getPublishedBlogsServer(): Promise<Blog[]> {
  const snap = await adminDb
    .collection(COLLECTION)
    .where("type", "==", "blog")
    .where("status", "==", "published")
    .get();
  const blogs = snap.docs.map((d) => ({
    ...serialize<Blog>(d.data()),
    id: d.id,
  }));
  return sortByPosition(blogs);
}

export async function getBlogBySlugServer(slug: string): Promise<Blog | null> {
  const snap = await adminDb
    .collection(COLLECTION)
    .where("type", "==", "blog")
    .where("slug", "==", slug)
    .limit(1)
    .get();
  if (snap.empty) return null;
  const d = snap.docs[0];
  const data = d.data();
  if (data.status !== "published") return null;
  return { ...serialize<Blog>(data), id: d.id };
}

export async function getBlogByIdServer(id: string): Promise<Blog | null> {
  const snap = await adminDb.collection(COLLECTION).doc(id).get();
  if (!snap.exists) return null;
  const data = snap.data()!;
  if (data.type !== "blog" || data.status !== "published") return null;
  return { ...serialize<Blog>(data), id: snap.id };
}

export async function getPublishedBlogSlugsServer(): Promise<string[]> {
  const snap = await adminDb
    .collection(COLLECTION)
    .where("type", "==", "blog")
    .where("status", "==", "published")
    .get();
  return snap.docs
    .map((d) => d.data().slug as string | undefined)
    .filter((s): s is string => Boolean(s));
}

export async function getAllBlogsAdminServer(): Promise<Blog[]> {
  const snap = await adminDb
    .collection(COLLECTION)
    .where("type", "==", "blog")
    .get();
  const blogs = snap.docs.map((d) => ({
    ...serialize<Blog>(d.data()),
    id: d.id,
  }));
  return sortByPosition(blogs);
}
