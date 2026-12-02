import { NextResponse } from "next/server";
import { DataStore, serializeEventForClient } from "@/lib/data-store";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { normalizeAttendSectionType, parseAttendItems } from "@/lib/event-attend";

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
    return NextResponse.json(serializeEventForClient(event));
  } catch (error) {
    console.error("Error fetching event:", error);
    return NextResponse.json({ error: "Failed to fetch event" }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();

    const updateData: Parameters<typeof DataStore.updateEvent>[1] = {
      title: body.title,
      description: body.description,
      content: body.content,
      category: body.category,
      date: body.date,
      time: body.time,
      location: body.location,
      webinarLink: body.webinarLink,
      isFree: body.isFree,
      amount: body.isFree ? 0 : Number(body.amount || 0),
      isPast: body.isPast,
      whatsappGroupLink: body.whatsappGroupLink,
      ...(body.attendSectionType !== undefined
        ? { attendSectionType: normalizeAttendSectionType(body.attendSectionType) }
        : {}),
      ...(body.attendItems !== undefined
        ? { attendItems: parseAttendItems(body.attendItems) }
        : {}),
    };

    // Only update image/imageBytes when a new image or static asset path is supplied
    // (skip overwriting stored binary bytes if the client echoed back /api/events/[id]/image)
    if (typeof body.image === "string" && !body.image.startsWith("/api/events/")) {
      updateData.image = body.image;
      if (body.image.startsWith("data:")) {
        const match = body.image.match(/^data:([^;]+);base64,(.+)$/);
        if (match) {
          updateData.imageMimeType = match[1];
          updateData.imageBytes = Buffer.from(match[2], "base64");
        }
      } else {
        updateData.imageBytes = null;
      }
    }

    const updated = await DataStore.updateEvent(id, updateData);

    if (!updated) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: "Event updated successfully",
      event: serializeEventForClient(updated),
    });
  } catch (error) {
    console.error("Error updating event:", error);
    return NextResponse.json({ error: "Failed to update event" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    await DataStore.deleteEvent(id);
    return NextResponse.json({ success: true, message: "Event deleted successfully" });
  } catch (error) {
    console.error("Error deleting event:", error);
    return NextResponse.json({ error: "Failed to delete event" }, { status: 500 });
  }
}
