import { NextResponse } from "next/server";
import { DataStore } from "@/lib/data-store";
import { getAuthenticatedAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized. Admin access required." }, { status: 401 });
    }

    const { id } = await params;
    const consultation = await DataStore.getConsultationById(id);
    if (!consultation) {
      return NextResponse.json({ error: "Consultation request not found" }, { status: 404 });
    }

    return NextResponse.json(consultation);
  } catch (error: any) {
    console.error("[api/consultations/[id]] Error fetching consultation:", error);
    return NextResponse.json({ error: "Failed to fetch consultation" }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized. Admin access required." }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const { name, email, phone, service, message, status } = body;

    const updatePayload: Partial<{
      name: string;
      email: string;
      phone: string;
      service: string;
      message: string;
      status: string;
    }> = {};

    if (typeof name === "string") updatePayload.name = name.trim();
    if (typeof email === "string") updatePayload.email = email.trim();
    if (typeof phone === "string") updatePayload.phone = phone.trim();
    if (typeof service === "string") updatePayload.service = service.trim();
    if (typeof message === "string") updatePayload.message = message.trim();
    if (typeof status === "string") updatePayload.status = status;

    if (Object.keys(updatePayload).length === 0) {
      return NextResponse.json({ error: "At least one field to update is required." }, { status: 400 });
    }

    const updated = await DataStore.updateConsultation(id, updatePayload);
    if (!updated) {
      return NextResponse.json({ error: "Consultation request not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, consultation: updated });
  } catch (error: any) {
    console.error("[api/consultations/[id]] Error updating status:", error);
    return NextResponse.json({ error: "Failed to update consultation status" }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized. Admin access required." }, { status: 401 });
    }

    const { id } = await params;
    const deleted = await DataStore.deleteConsultation(id);
    if (!deleted) {
      return NextResponse.json({ error: "Consultation request not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "Consultation deleted successfully." });
  } catch (error: any) {
    console.error("[api/consultations/[id]] Error deleting consultation:", error);
    return NextResponse.json({ error: "Failed to delete consultation" }, { status: 500 });
  }
}
