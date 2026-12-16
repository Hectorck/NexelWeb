import { adminDb } from "@/lib/firebaseAdmin";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    if (!slug) {
      return NextResponse.json({ error: "Slug es requerido" }, { status: 400 });
    }

    // Buscar tienda por slug
    const snapshot = await adminDb
      .collection("tiendas")
      .where("slug", "==", slug)
      .where("publicado", "==", true)
      .limit(1)
      .get();

    if (snapshot.empty) {
      return NextResponse.json({ error: "Demo no encontrada" }, { status: 404 });
    }

    const tiendaDoc = snapshot.docs[0];
    const tienda = {
      id: tiendaDoc.id,
      ...tiendaDoc.data(),
    };

    return NextResponse.json({ tienda });
  } catch (error: any) {
    console.error("Error obteniendo tienda por slug:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
