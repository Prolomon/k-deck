import { NextResponse } from "next/server";
import { DataStore } from "@/lib/data-store";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const event = await DataStore.getEventById(id);

    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    // 1. Serve from stored binary imageBytes if available
    if (event.imageBytes) {
      const buffer = Buffer.from(event.imageBytes);
      const mimeType = event.imageMimeType || "image/jpeg";
      return new NextResponse(buffer, {
        status: 200,
        headers: {
          "Content-Type": mimeType,
          "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
        },
      });
    }

    // 2. Fallback: decode base64 data URI if present on image field
    if (event.image && event.image.startsWith("data:")) {
      const match = event.image.match(/^data:([^;]+);base64,(.+)$/);
      if (match) {
        const mimeType = match[1];
        const buffer = Buffer.from(match[2], "base64");
        return new NextResponse(buffer, {
          status: 200,
          headers: {
            "Content-Type": mimeType,
            "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
          },
        });
      }
    }

    // 3. Fallback redirect to static path or default image
    const fallbackPath = event.image && event.image.startsWith("/") ? event.image : "/images/webinar-pc.jpg";
    return NextResponse.redirect(new URL(fallbackPath, _req.url));
  } catch (error) {
    console.error("Error serving event image:", error);
    return NextResponse.json({ error: "Failed to serve event image" }, { status: 500 });
  }
}
