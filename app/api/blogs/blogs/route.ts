import { NextRequest, NextResponse } from "next/server";
import { getAllBlogsAdminServer } from "../../../../lib/blogs-db-server";

export async function GET(request: NextRequest) {
  try {
    const blogs = await getAllBlogsAdminServer();
    return NextResponse.json({ success: true, blogs });
  } catch (error) {
    console.error("Error obteniendo blogs:", error);
    return NextResponse.json(
      { success: false, error: "Error obteniendo blogs" },
      { status: 500 }
    );
  }
}
