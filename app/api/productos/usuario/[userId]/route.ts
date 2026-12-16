import { adminDb } from "@/lib/firebaseAdmin";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const { userId } = await params;

    if (!userId) {
      return NextResponse.json({ error: "UserId es requerido" }, { status: 400 });
    }

    // Buscar productos por usuarioId
    const snapshot = await adminDb
      .collection("productos")
      .where("usuarioId", "==", userId)
      .get();

    const productos = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    return NextResponse.json({ productos });
  } catch (error: any) {
    console.error("Error obteniendo productos por usuario:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
