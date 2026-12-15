import { NextRequest, NextResponse } from "next/server";
import { updateBlogPositionsServer } from "../../../../lib/blogs-db-server-actions";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as { blogIds: string[] };
    await updateBlogPositionsServer(body.blogIds);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error actualizando posiciones:", error);
    return NextResponse.json(
      { success: false, error: "Error actualizando posiciones" },
      { status: 500 }
    );
  }
}
