"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeftIcon,
  ArrowPathIcon,
  TrashIcon,
  PencilSquareIcon,
  EnvelopeIcon,
  PhoneIcon,
  ChatBubbleBottomCenterTextIcon,
} from "@heroicons/react/24/outline";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ConfirmDeleteModal,
  NotificationBanner,
  useAdminNotification,
} from "@/components/admin/admin-feedback";

interface ConsultationItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  service: string;
  message: string;
  status: "PENDING" | "CONTACTED" | "RESOLVED" | string;
  createdAt: string;
  updatedAt?: string;
}

export default function ConsultationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [inquiry, setInquiry] = useState<ConsultationItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const { notification, showSuccess, showError, showWarn, clearNotification } =
    useAdminNotification();

  useEffect(() => {
    const fetchInquiry = async () => {
      try {
        const res = await fetch(`/api/consultations/${id}`);
        if (!res.ok) throw new Error("Consultation inquiry not found");
        const data: ConsultationItem = await res.json();
        setInquiry(data);
      } catch (err) {
        console.error(err);
        showError("Unable to load consultation details.");
      } finally {
        setLoading(false);
      }
    };

    fetchInquiry();
  }, [id]);

  const handleStatusChange = async (newStatus: string) => {
    if (!inquiry) return;
    try {
      const res = await fetch(`/api/consultations/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) throw new Error("Failed to update status");
      setInquiry({ ...inquiry, status: newStatus });
      showSuccess(`Inquiry marked as ${newStatus}.`);
    } catch (err) {
      console.error(err);
      showError("Unable to update inquiry status.");
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/consultations/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete consultation");
      showWarn(`Consultation inquiry from "${inquiry?.name}" deleted.`);
      setTimeout(() => {
        router.push("/admin/consultations");
      }, 800);
    } catch (err: unknown) {
      const error = err as Error;
      showError(error.message || "Failed to delete consultation inquiry");
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-neutral-400 flex items-center justify-center gap-2 text-sm">
        <ArrowPathIcon className="w-5 h-5 animate-spin text-blue-400" />
        <span>Loading consultation inquiry...</span>
      </div>
    );
  }

  if (!inquiry) {
    return (
      <div className="py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-white">Consultation Inquiry Not Found</h2>
        <p className="text-neutral-400 text-xs">The requested inquiry does not exist or was deleted.</p>
        <Link href="/admin/consultations" className="text-xs text-blue-400 underline">
          &larr; Back to Consultation Inquiries
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <NotificationBanner notification={notification} onClose={clearNotification} />

      <ConfirmDeleteModal
        isOpen={showDeleteModal}
        title="Delete Consultation Inquiry"
        itemName={`${inquiry.name} (${inquiry.service})`}
        description={`Are you sure you want to delete the consultation request from "${inquiry.name}"? This action cannot be undone.`}
        isDeleting={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteModal(false)}
      />

      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Link
          href="/admin/consultations"
          className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-400 hover:text-white transition-colors"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          <span>Back to Consultation Inquiries</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={`/admin/consultations/${id}/edit`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-500 text-xs font-semibold transition-colors shadow-md shadow-blue-600/20"
          >
            <PencilSquareIcon className="w-4 h-4" />
            <span>Edit Inquiry</span>
          </Link>

          <Button
            variant="destructive"
            size="sm"
            onClick={() => setShowDeleteModal(true)}
            className="bg-rose-950/70 border border-rose-800/80 text-rose-300 hover:bg-rose-900 cursor-pointer h-9 px-3.5"
          >
            <TrashIcon className="w-4 h-4 mr-1.5" />
            <span>Delete</span>
          </Button>
        </div>
      </div>

      {/* Header Card */}
      <div className="bg-neutral-950 p-6 sm:p-8 rounded-3xl border border-neutral-800/90 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider ${
                inquiry.status === "PENDING"
                  ? "bg-amber-950/70 border-amber-800 text-amber-300"
                  : inquiry.status === "CONTACTED"
                  ? "bg-blue-950/70 border-blue-800 text-blue-300"
                  : "bg-emerald-950/70 border-emerald-800 text-emerald-300"
              }`}
            >
              {inquiry.status}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-950/70 border border-blue-800/60 text-blue-300">
              {inquiry.service}
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white">{inquiry.name}</h1>
          <p className="text-xs text-neutral-400 mt-1">
            Logged on {new Date(inquiry.createdAt).toLocaleString()}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="text-xs text-neutral-400 font-medium">Status:</span>
          <Select
            value={inquiry.status}
            onValueChange={(val) => val && handleStatusChange(val)}
          >
            <SelectTrigger className="w-36 h-9 text-xs bg-neutral-900 border-neutral-700 text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-neutral-950 border-neutral-800 text-white">
              <SelectItem value="PENDING">Pending</SelectItem>
              <SelectItem value="CONTACTED">Contacted</SelectItem>
              <SelectItem value="RESOLVED">Resolved</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Contact & Message Card */}
      <Card className="bg-neutral-950 border border-neutral-800 shadow-xl text-neutral-100 rounded-3xl">
        <CardHeader>
          <CardTitle className="text-base font-bold text-white">Client Contact &amp; Objectives</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-4 rounded-xl bg-neutral-900/80 border border-neutral-800 text-xs">
              <EnvelopeIcon className="w-4 h-4 text-blue-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-neutral-500 text-[10px] uppercase font-bold mb-0.5">Email Address</div>
                <a href={`mailto:${inquiry.email}`} className="text-blue-400 hover:underline font-medium break-all">
                  {inquiry.email}
                </a>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 rounded-xl bg-neutral-900/80 border border-neutral-800 text-xs">
              <PhoneIcon className="w-4 h-4 text-emerald-400 shrink-0" />
              <div>
                <div className="text-neutral-500 text-[10px] uppercase font-bold mb-0.5">Phone Number</div>
                <a href={`tel:${inquiry.phone}`} className="text-emerald-400 hover:underline font-mono font-medium">
                  {inquiry.phone}
                </a>
              </div>
            </div>
          </div>

          <div>
            <div className="text-neutral-400 text-[11px] font-bold uppercase tracking-wider mb-2">
              Client Inquiry &amp; Objectives
            </div>
            <div className="p-5 rounded-2xl bg-neutral-900 border border-neutral-800 text-neutral-200 text-sm whitespace-pre-line leading-relaxed">
              {inquiry.message || "No additional text provided in the form submission."}
            </div>
          </div>

          <div className="pt-4 border-t border-neutral-800 flex flex-wrap items-center gap-3">
            <a
              href={`mailto:${inquiry.email}?subject=K-Deck%20Professional%20Services%20-%20Re:%20Consultation%20Inquiry`}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors"
            >
              <EnvelopeIcon className="w-4 h-4" />
              <span>Reply via Email</span>
            </a>
            <a
              href={`https://wa.me/${inquiry.phone.replace(/[^0-9]/g, "")}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold transition-colors"
            >
              <ChatBubbleBottomCenterTextIcon className="w-4 h-4" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
