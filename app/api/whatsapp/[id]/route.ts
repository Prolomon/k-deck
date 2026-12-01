import { NextResponse } from "next/server";
import { DataStore } from "@/lib/data-store";
import { getAuthenticatedAdmin } from "@/lib/auth";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const group = await DataStore.getWhatsAppGroupById(id);
    if (!group) {
      return NextResponse.json(
        { error: "WhatsApp group configuration not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(group);
  } catch (error) {
    console.error("Error fetching WhatsApp group:", error);
    return NextResponse.json(
      { error: "Failed to fetch WhatsApp group" },
      { status: 500 }
    );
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
    const { name, atsLevel, inviteUrl, description, isActive } = body;

    if (!name || !atsLevel || !inviteUrl) {
      return NextResponse.json(
        { error: "Group name, ATS level, and invite URL are required" },
        { status: 400 }
      );
    }

    const updated = await DataStore.updateWhatsAppGroup(id, {
      name,
      atsLevel,
      inviteUrl,
      description: description || null,
      ...(typeof isActive === "boolean" ? { isActive } : {}),
    });

    if (!updated) {
      return NextResponse.json(
        { error: "WhatsApp group configuration not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "WhatsApp group configuration updated successfully",
      group: updated,
    });
  } catch (error) {
    console.error("Error updating WhatsApp group:", error);
    return NextResponse.json(
      { error: "Failed to update WhatsApp group" },
      { status: 500 }
    );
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
    await DataStore.deleteWhatsAppGroup(id);
    return NextResponse.json({ success: true, message: "WhatsApp group configuration deleted" });
  } catch (error) {
    console.error("Error deleting WhatsApp group:", error);
    return NextResponse.json(
      { error: "Failed to delete WhatsApp group" },
      { status: 500 }
    );
  }
}
