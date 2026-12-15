import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { deleteBlogServer } from "../../../../../lib/blogs-db-server-actions";

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await deleteBlogServer(params.id);

    // Invalidar caché de la página de blogs
    revalidatePath("/blogs");
    revalidatePath("/blogs/[id]");

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error eliminando blog:", error);
    return NextResponse.json(
      { success: false, error: "Error eliminando blog" },
      { status: 500 }
    );
  }
}
