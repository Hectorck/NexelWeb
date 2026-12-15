import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { setFeaturedBlogServer, removeFeaturedBlogServer } from "../../../../lib/blogs-db-server-actions";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as { action: "set" | "remove", blogId?: string };

    if (body.action === "set" && body.blogId) {
      await setFeaturedBlogServer(body.blogId);
    } else if (body.action === "remove") {
      await removeFeaturedBlogServer();
    } else {
      return NextResponse.json(
        { success: false, error: "Parámetros inválidos" },
        { status: 400 }
      );
    }

    // Invalidar caché en un bloque separado para no afectar la respuesta
    try {
      revalidatePath("/blogs");
      revalidatePath("/blogs/[id]");
    } catch (revalidateError) {
      console.error("Error invalidando caché (no crítico):", revalidateError);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error actualizando destacado:", error);
    return NextResponse.json(
      { success: false, error: "Error actualizando destacado" },
      { status: 500 }
    );
  }
}
