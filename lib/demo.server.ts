import { adminDb } from "@/lib/firebaseAdmin";

// Helper server-side para obtener una tienda demo por slug.
// Usado por generateMetadata y opengraph-image (ambos server-only).
export async function obtenerTiendaPorSlugAdmin(slug: string) {
  const snapshot = await adminDb
    .collection("tiendas")
    .where("slug", "==", slug)
    .where("publicado", "==", true)
    .limit(1)
    .get();

  if (snapshot.empty) return null;
  return { id: snapshot.docs[0].id, ...snapshot.docs[0].data() };
}
