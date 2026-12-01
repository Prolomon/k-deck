"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  PlusIcon,
  TrashIcon,
  EnvelopeIcon,
  PhoneIcon,
  ArrowPathIcon,
  EyeIcon,
  PencilSquareIcon,
} from "@heroicons/react/24/outline";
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
}

export default function AdminStaffPage() {
  const [staff, setStaff] = useState<StaffItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Deletion Confirmation Modal State
  const [deleteTarget, setDeleteTarget] = useState<StaffItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Notification Banner
  const { notification, showSuccess, showError, showWarn, clearNotification } =
    useAdminNotification();

  const fetchStaff = async (isManualRefresh = false) => {
    try {
      const res = await fetch("/api/staff");
      if (res.ok) {
        const data = await res.json();
        setStaff(data);
        if (isManualRefresh) {
          showSuccess("Staff directory refreshed successfully.");
        }
      }
    } catch (err) {
      console.error("Error fetching staff:", err);
      showError("Unable to fetch staff directory.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  const confirmDeleteStaff = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);

    try {
      const res = await fetch(`/api/staff/${deleteTarget.id}`, { method: "DELETE" });
      if (res.ok) {
        setStaff(staff.filter((s) => s.id !== deleteTarget.id));
        showWarn(`Staff profile "${deleteTarget.name}" removed from directory.`);
        setDeleteTarget(null);
      } else {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete staff");
      }
    } catch (err: unknown) {
      const error = err as Error;
      showError(error.message || "Failed to delete staff");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Toast Notification Banner */}
      <NotificationBanner
        notification={notification}
        onClose={clearNotification}
      />

      {/* Confirmation Modal */}
      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        title="Confirm Staff Profile Removal"
        description="Are you sure you want to remove this staff profile? The member will no longer appear in the official corporate directory."
        itemName={deleteTarget ? `${deleteTarget.name} - ${deleteTarget.role} (${deleteTarget.department})` : undefined}
        confirmLabel="Yes, Remove Profile"
        isDeleting={isDeleting}
        onConfirm={confirmDeleteStaff}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
            Human Resources
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Staff &amp; Leadership Management
          </h1>
          <p className="text-sm text-neutral-400 mt-1">
            Manage your firm&apos;s chartered accountants, audit leaders, and
            specialists shown on the public Staff directory.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => {
              setLoading(true);
              fetchStaff(true);
            }}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-200 hover:bg-neutral-800 hover:text-white font-semibold text-xs shadow-xs transition-colors cursor-pointer disabled:opacity-60"
            title="Refresh staff directory"
          >
            <ArrowPathIcon className={`w-3.5 h-3.5 text-neutral-400 ${loading ? "animate-spin text-blue-400" : ""}`} />
            <span>{loading ? "Refreshing..." : "Refresh"}</span>
          </button>

          <Link
            href="/admin/staff/new"
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-xl font-semibold text-xs shadow-md shadow-blue-600/30 hover:bg-blue-500 transition-colors"
          >
            <PlusIcon className="w-4 h-4" />
            <span>Add New Staff</span>
          </Link>
        </div>
      </div>

      {/* Staff Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {staff.map((member) => (
          <div
            key={member.id}
            className="bg-neutral-950 rounded-3xl p-6 border border-neutral-800/90 shadow-xl flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start gap-4 mb-4">
                <div className="relative w-16 h-16 rounded-2xl overflow-hidden bg-neutral-900 shrink-0 border border-neutral-800 shadow-xs">
                  <Image
                    src={member.image || "/images/showcase.jpeg"}
                    alt={member.name}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-blue-950/70 text-blue-300 border border-blue-800/60">
                    {member.department}
                  </span>
                  <h3 className="font-bold text-base text-white mt-1 leading-snug">
                    <Link
                      href={`/admin/staff/${member.id}`}
                      className="hover:text-blue-400 transition-colors"
                      title="View staff profile"
                    >
                      {member.name}
                    </Link>
                  </h3>
                  <p className="text-xs font-semibold text-blue-400">
                    {member.role}
                  </p>
                </div>
              </div>

              {member.bio && (
                <p className="text-xs text-neutral-300 leading-relaxed mb-4 line-clamp-3">
                  {member.bio}
                </p>
              )}

              <div className="space-y-1.5 text-xs text-neutral-400 pt-2 border-t border-neutral-800/70">
                {member.email && (
                  <div className="flex items-center gap-2 truncate">
                    <EnvelopeIcon className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
                    <span className="truncate font-mono">{member.email}</span>
                  </div>
                )}
                {member.phone && (
                  <div className="flex items-center gap-2">
                    <PhoneIcon className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
                    <span>{member.phone}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-neutral-800/70 flex items-center justify-between">
              <span className="text-[11px] text-neutral-500 font-mono">
                Order: #{member.order}
              </span>
              <div className="flex items-center gap-2">
                <Link
                  href={`/admin/staff/${member.id}`}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-200 hover:text-white hover:bg-neutral-800 text-xs font-semibold transition-colors"
                >
                  <EyeIcon className="w-3.5 h-3.5" />
                  <span>View</span>
                </Link>
                <Link
                  href={`/admin/staff/${member.id}/edit`}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-blue-400 hover:text-blue-300 hover:bg-neutral-800 text-xs font-semibold transition-colors"
                >
                  <PencilSquareIcon className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </Link>
                <button
                  onClick={() => setDeleteTarget(member)}
                  className="text-xs font-semibold text-rose-400 hover:text-rose-300 p-1.5 rounded-lg hover:bg-rose-950/30 transition-colors flex items-center gap-1 cursor-pointer"
                  title="Remove Profile"
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {staff.length === 0 && !loading && (
        <div className="bg-neutral-950 rounded-3xl p-12 text-center border border-neutral-800 shadow-xl">
          <h3 className="text-sm font-bold text-white">No Staff Profiles Found</h3>
          <p className="text-xs text-neutral-400 mt-1">
            Click &quot;Add New Staff&quot; above to add your first team member.
          </p>
        </div>
      )}
    </div>
  );
}
