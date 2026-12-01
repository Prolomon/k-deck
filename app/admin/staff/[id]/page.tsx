"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  TrashIcon,
  ArrowLeftIcon,
  ArrowPathIcon,
  EnvelopeIcon,
  PhoneIcon,
  BriefcaseIcon,
  PencilSquareIcon,
} from "@heroicons/react/24/outline";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  ConfirmDeleteModal,
  NotificationBanner,
  useAdminNotification,
} from "@/components/admin/admin-feedback";

interface StaffItem {
  id: string;
  name: string;
  role: string;
  department: string;
  email: string | null;
  phone: string | null;
  bio: string | null;
  image: string | null;
  order: number;
  createdAt?: string;
}

export default function StaffDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [staff, setStaff] = useState<StaffItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const { notification, showError, showWarn, clearNotification } =
    useAdminNotification();

  useEffect(() => {
    const fetchStaff = async () => {
      try {
        const res = await fetch(`/api/staff/${id}`);
        if (!res.ok) throw new Error("Staff member not found");
        const data: StaffItem = await res.json();
        setStaff(data);
      } catch (err) {
        console.error(err);
        showError("Unable to load staff profile details.");
      } finally {
        setLoading(false);
      }
    };

    fetchStaff();
  }, [id]);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/staff/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete staff member");
      showWarn(`Staff profile for "${staff?.name}" removed from directory.`);
      setTimeout(() => {
        router.push("/admin/staff");
      }, 800);
    } catch (err: unknown) {
      const error = err as Error;
      showError(error.message || "Failed to delete staff member");
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-neutral-400 flex items-center justify-center gap-2 text-sm">
        <ArrowPathIcon className="w-5 h-5 animate-spin text-blue-400" />
        <span>Loading staff profile...</span>
      </div>
    );
  }

  if (!staff) {
    return (
      <div className="py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-white">Staff Profile Not Found</h2>
        <p className="text-neutral-400 text-xs">The requested staff member does not exist or was removed.</p>
        <Link href="/admin/staff" className="text-xs text-blue-400 underline">
          &larr; Back to Staff Directory
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <NotificationBanner notification={notification} onClose={clearNotification} />

      <ConfirmDeleteModal
        isOpen={showDeleteModal}
        title="Remove Staff Profile"
        description="Are you sure you want to permanently delete this staff profile? They will no longer appear on your firm directory."
        itemName={`${staff.name} - ${staff.role} (${staff.department})`}
        confirmLabel="Yes, Remove Staff Profile"
        isDeleting={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteModal(false)}
      />

      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Link
          href="/admin/staff"
          className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-400 hover:text-white transition-colors"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          <span>Back to All Staff</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={`/admin/staff/${id}/edit`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-500 text-xs font-semibold transition-colors shadow-md shadow-blue-600/20"
          >
            <PencilSquareIcon className="w-4 h-4" />
            <span>Edit Staff Profile</span>
          </Link>

          <Button
            variant="destructive"
            size="sm"
            onClick={() => setShowDeleteModal(true)}
            className="bg-rose-950/70 border border-rose-800/80 text-rose-300 hover:bg-rose-900 cursor-pointer h-9 px-3.5"
          >
            <TrashIcon className="w-4 h-4 mr-1.5" />
            <span>Remove Profile</span>
          </Button>
        </div>
      </div>

      {/* Header Profile Card */}
      <div className="bg-neutral-950 p-6 sm:p-8 rounded-3xl border border-neutral-800/90 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="relative w-20 h-20 rounded-2xl overflow-hidden border border-neutral-800 shrink-0 bg-neutral-900">
            <Image
              src={staff.image || "/images/showcase.jpeg"}
              alt={staff.name}
              fill
              sizes="80px"
              className="object-cover"
            />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-950/70 text-blue-300 border border-blue-800/60">
                {staff.department}
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-neutral-900 text-neutral-400 border border-neutral-800">
                Order #{staff.order}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white">{staff.name}</h1>
            <p className="text-xs text-blue-400 font-semibold mt-0.5">{staff.role}</p>
          </div>
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-neutral-950 border border-neutral-800 shadow-xl text-neutral-100 rounded-3xl">
          <CardHeader>
            <CardTitle className="text-sm font-bold text-white flex items-center gap-2">
              <BriefcaseIcon className="w-4 h-4 text-blue-400" />
              <span>Contact &amp; Directory Details</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-neutral-900/70 border border-neutral-800">
              <EnvelopeIcon className="w-4 h-4 text-neutral-400 shrink-0" />
              <div>
                <div className="text-neutral-500 text-[10px] uppercase font-bold">Email</div>
                {staff.email ? (
                  <a href={`mailto:${staff.email}`} className="text-blue-400 hover:underline font-mono">
                    {staff.email}
                  </a>
                ) : (
                  <span className="text-neutral-500">Not provided</span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-neutral-900/70 border border-neutral-800">
              <PhoneIcon className="w-4 h-4 text-neutral-400 shrink-0" />
              <div>
                <div className="text-neutral-500 text-[10px] uppercase font-bold">Phone</div>
                {staff.phone ? (
                  <a href={`tel:${staff.phone}`} className="text-emerald-400 hover:underline font-mono">
                    {staff.phone}
                  </a>
                ) : (
                  <span className="text-neutral-500">Not provided</span>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-neutral-950 border border-neutral-800 shadow-xl text-neutral-100 rounded-3xl">
          <CardHeader>
            <CardTitle className="text-sm font-bold text-white">Professional Bio &amp; Qualifications</CardTitle>
          </CardHeader>
          <CardContent>
            {staff.bio ? (
              <p className="text-sm text-neutral-300 leading-relaxed whitespace-pre-line">
                {staff.bio}
              </p>
            ) : (
              <p className="text-xs text-neutral-500">No biography entered for this profile.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
