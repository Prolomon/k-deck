"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ChatBubbleLeftRightIcon,
  PlusIcon,
  TrashIcon,
  ArrowTopRightOnSquareIcon,
  CheckCircleIcon,
  ArrowPathIcon,
  EyeIcon,
  PencilSquareIcon,
} from "@heroicons/react/24/outline";
import {
  ConfirmDeleteModal,
  NotificationBanner,
  useAdminNotification,
} from "@/components/admin/admin-feedback";

interface WhatsAppGroup {
  id: string;
  name: string;
  atsLevel: string;
  inviteUrl: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
}

export default function AdminWhatsAppConfigPage() {
  const [groups, setGroups] = useState<WhatsAppGroup[]>([]);
  const [loading, setLoading] = useState(true);

  // Deletion Confirmation Modal State
  const [deleteTarget, setDeleteTarget] = useState<WhatsAppGroup | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Admin Notification Banner
  const { notification, showSuccess, showError, showWarn, clearNotification } =
    useAdminNotification();

  const fetchGroups = async (isManualRefresh = false) => {
    try {
      const res = await fetch("/api/whatsapp");
      if (res.ok) {
        const data = await res.json();
        setGroups(data);
        if (isManualRefresh) {
          showSuccess("WhatsApp group configurations refreshed successfully.");
        }
      }
    } catch (err) {
      console.error("Error fetching WhatsApp groups:", err);
      showError("Unable to load WhatsApp group configurations.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  const confirmDeleteGroup = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);

    try {
      const res = await fetch(`/api/whatsapp/${deleteTarget.id}`, { method: "DELETE" });
      if (res.ok) {
        setGroups(groups.filter((g) => g.id !== deleteTarget.id));
        showWarn(`WhatsApp group "${deleteTarget.name}" deleted.`);
        setDeleteTarget(null);
      } else {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete WhatsApp group");
      }
    } catch (err: unknown) {
      const error = err as Error;
      showError(error.message || "Failed to delete WhatsApp group");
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
        title="Confirm WhatsApp Group Deletion"
        description="Are you sure you want to delete this WhatsApp cohort link? Trainees enrolling for this ATS level will no longer be redirected to this group."
        itemName={deleteTarget ? `${deleteTarget.name} (${deleteTarget.atsLevel})` : undefined}
        confirmLabel="Yes, Delete Group"
        isDeleting={isDeleting}
        onConfirm={confirmDeleteGroup}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
            Community &amp; Cohort Routing
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            WhatsApp Group Configurations
          </h1>
          <p className="text-sm text-neutral-400 mt-1">
            Map WhatsApp study group invite URLs to ATS stages. When candidates enroll on the training page, they automatically receive the corresponding cohort links.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => {
              setLoading(true);
              fetchGroups(true);
            }}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-200 hover:bg-neutral-800 hover:text-white font-semibold text-xs shadow-xs transition-colors cursor-pointer disabled:opacity-60"
            title="Refresh WhatsApp groups"
          >
            <ArrowPathIcon className={`w-3.5 h-3.5 text-neutral-400 ${loading ? "animate-spin text-emerald-400" : ""}`} />
            <span>{loading ? "Refreshing..." : "Refresh"}</span>
          </button>

          <Link
            href="/admin/whatsapp/new"
            className="inline-flex items-center gap-2 bg-emerald-600 text-white px-5 py-3 rounded-xl font-semibold text-xs shadow-md shadow-emerald-600/30 hover:bg-emerald-500 transition-colors"
          >
            <PlusIcon className="w-4 h-4" />
            <span>Add WhatsApp Group</span>
          </Link>
        </div>
      </div>

      {/* Group Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {groups.map((group) => (
          <div
            key={group.id}
            className="bg-neutral-950 rounded-3xl p-6 border border-neutral-800/90 shadow-xl flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-3 mb-4">
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-950/70 text-purple-300 border border-purple-800/60">
                  Target: {group.atsLevel}
                </span>
                {group.isActive ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-950/70 text-emerald-300 border border-emerald-800/60 text-[10px] font-bold">
                    <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-400" />
                    Active
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-neutral-900 text-neutral-400 border border-neutral-800 text-[10px] font-bold">
                    Inactive
                  </span>
                )}
              </div>

              <h3 className="font-bold text-base text-white mb-2 leading-snug">
                <Link
                  href={`/admin/whatsapp/${group.id}`}
                  className="hover:text-emerald-400 transition-colors"
                >
                  {group.name}
                </Link>
              </h3>

              {group.description && (
                <p className="text-xs text-neutral-300 mb-4 line-clamp-2">
                  {group.description}
                </p>
              )}

              <div className="bg-neutral-900 p-3 rounded-xl border border-neutral-800 text-[11px] text-neutral-400 mb-4 font-mono truncate">
                {group.inviteUrl}
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-800 flex items-center justify-between gap-2">
              <a
                href={group.inviteUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
              >
                <span>Test Link</span>
                <ArrowTopRightOnSquareIcon className="w-3.5 h-3.5" />
              </a>

              <div className="flex items-center gap-1.5">
                <Link
                  href={`/admin/whatsapp/${group.id}`}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-200 hover:text-white hover:bg-neutral-800 text-xs font-semibold transition-colors"
                >
                  <EyeIcon className="w-3.5 h-3.5" />
                  <span>View</span>
                </Link>
                <Link
                  href={`/admin/whatsapp/${group.id}/edit`}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-emerald-400 hover:text-emerald-300 hover:bg-neutral-800 text-xs font-semibold transition-colors"
                >
                  <PencilSquareIcon className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </Link>
                <button
                  onClick={() => setDeleteTarget(group)}
                  className="text-xs font-semibold text-rose-400 hover:text-rose-300 p-1.5 rounded-lg hover:bg-rose-950/30 transition-colors cursor-pointer"
                  title="Delete Group Link"
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {groups.length === 0 && !loading && (
        <div className="bg-neutral-950 rounded-3xl p-12 text-center border border-neutral-800 shadow-xl">
          <ChatBubbleLeftRightIcon className="w-12 h-12 text-neutral-600 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-white">No WhatsApp Groups Configured</h3>
          <p className="text-xs text-neutral-400 mt-1 max-w-sm mx-auto">
            Click &quot;Add WhatsApp Group&quot; above to create invite links for ATS 1, ATS 2, ATS 3, and Foundation candidates.
          </p>
        </div>
      )}
    </div>
  );
}
