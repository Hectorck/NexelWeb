import { cache } from "react";
import { adminDb } from "@/lib/firebaseAdmin";

// Helper server-side para obtener una tienda demo por slug.
// cache() deduplica la lectura de Firestore dentro del mismo request
// (generateMetadata + layout/page la comparten).
// Usado por generateMetadata y opengraph-image (ambos server-only).
export const obtenerTiendaPorSlugAdmin = cache(async (slug: string) => {
  const snapshot = await adminDb
    .collection("tiendas")
    .where("slug", "==", slug)
    .where("publicado", "==", true)
    .limit(1)
    .get();

  if (snapshot.empty) return null;
  return { id: snapshot.docs[0].id, ...snapshot.docs[0].data() };
});

// Productos de una tienda demo (por ownerId de la tienda).
export async function obtenerProductosDeTiendaAdmin(ownerId: string) {
  const snapshot = await adminDb
    .collection("productos")
    .where("usuarioId", "==", ownerId)
    .get();

  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}
