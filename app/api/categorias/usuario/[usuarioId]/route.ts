import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firebaseAdmin";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ usuarioId: string }> }
) {
  try {
    const { usuarioId } = await params;
    const { searchParams } = new URL(request.url);
    const tiendaId = searchParams.get("tiendaId");

    if (!usuarioId) {
      return NextResponse.json(
        { error: "usuarioId es requerido" },
        { status: 400 }
      );
    }

    // Obtener categorías del usuario
    const categoriasSnapshot = await adminDb
      .collection("categorias")
      .where("usuarioId", "==", usuarioId)
      .get();

    let categorias = categoriasSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    // Filtrar por tiendaId si se especifica.
    // Se incluyen también las categorías sin tiendaId (datos antiguos o
    // creadas antes de que la tienda existiera), ya que un pre-cliente
    // solo tiene una demo.
    if (tiendaId) {
      categorias = categorias.filter(
        (cat: any) => cat.tiendaId === tiendaId || !cat.tiendaId
      );
    }

    // Ordenar por campo orden
    categorias.sort((a: any, b: any) => (a.orden ?? 999) - (b.orden ?? 999));

    return NextResponse.json({ categorias });
  } catch (error: any) {
    console.error("Error obteniendo categorías:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
