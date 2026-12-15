import { NextRequest, NextResponse } from "next/server";
import { deleteBlogServer } from "../../../../../lib/blogs-db-server-actions";
import { revalidatePath } from "next/cache";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    console.log("Eliminando blog:", id);
    await deleteBlogServer(id);
    console.log("Blog eliminado exitosamente");

    // Invalidar caché en un bloque separado para no afectar la respuesta
    try {
      revalidatePath("/blogs");
      revalidatePath("/blogs/[id]");
      console.log("Caché invalidada");
    } catch (revalidateError) {
      console.error("Error invalidando caché (no crítico):", revalidateError);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error eliminando blog:", error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Error eliminando blog" },
      { status: 500 }
    );
  }
}
