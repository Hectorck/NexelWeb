import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { saveBlogServer } from "../../../../lib/blogs-db-server-actions";
import type { Blog } from "../../../../lib/blog-types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as Partial<Blog> & { id?: string };
    console.log("Guardando blog:", body);

    // Generar slug automáticamente si no está presente
    if (!body.slug || body.slug.trim() === "") {
      if (body.title) {
        body.slug = await generarSlugUnicoBlogServer(body.title);
      } else {
        return NextResponse.json(
          { success: false, error: "El blog debe tener un título para generar el slug" },
          { status: 400 }
        );
      }
    }

    const saved = await saveBlogServer(body);
    console.log("Blog guardado:", saved);

    // Invalidar caché en un bloque separado para no afectar la respuesta
    try {
      revalidatePath("/blogs");
      revalidatePath("/blogs/[id]");
    } catch (revalidateError) {
      console.error("Error invalidando caché (no crítico):", revalidateError);
    }

    return NextResponse.json({ success: true, blog: saved });
  } catch (error) {
    console.error("Error guardando blog:", error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Error guardando blog" },
      { status: 500 }
    );
  }
}
