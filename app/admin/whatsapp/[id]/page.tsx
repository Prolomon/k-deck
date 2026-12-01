"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeftIcon,
  ArrowPathIcon,
  TrashIcon,
  PencilSquareIcon,
  ArrowTopRightOnSquareIcon,
  CheckCircleIcon,
  ClipboardDocumentIcon,
  ChatBubbleLeftRightIcon,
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

interface WhatsAppGroup {
  id: string;
  name: string;
  atsLevel: string;
  inviteUrl: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export default function WhatsAppGroupDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [group, setGroup] = useState<WhatsAppGroup | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const { notification, showSuccess, showError, showWarn, clearNotification } =
    useAdminNotification();

  useEffect(() => {
    const fetchGroup = async () => {
      try {
        const res = await fetch(`/api/whatsapp/${id}`);
        if (!res.ok) throw new Error("WhatsApp group not found");
        const data: WhatsAppGroup = await res.json();
        setGroup(data);
      } catch (err) {
        console.error(err);
        showError("Unable to load WhatsApp group configuration.");
      } finally {
        setLoading(false);
      }
    };

    fetchGroup();
  }, [id]);

  const handleCopyInvite = () => {
    if (!group) return;
    navigator.clipboard.writeText(group.inviteUrl);
    showSuccess("WhatsApp invite link copied to clipboard!");
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/whatsapp/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete WhatsApp group");
      showWarn(`WhatsApp group "${group?.name}" deleted.`);
      setTimeout(() => {
        router.push("/admin/whatsapp");
      }, 800);
    } catch (err: unknown) {
      const error = err as Error;
      showError(error.message || "Failed to delete WhatsApp group");
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-neutral-400 flex items-center justify-center gap-2 text-sm">
        <ArrowPathIcon className="w-5 h-5 animate-spin text-emerald-400" />
        <span>Loading WhatsApp group configuration...</span>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-white">WhatsApp Group Not Found</h2>
        <p className="text-neutral-400 text-xs">The requested WhatsApp configuration does not exist or was deleted.</p>
        <Link href="/admin/whatsapp" className="text-xs text-emerald-400 underline">
          &larr; Back to WhatsApp Configurations
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <NotificationBanner notification={notification} onClose={clearNotification} />

      <ConfirmDeleteModal
        isOpen={showDeleteModal}
        title="Confirm WhatsApp Group Deletion"
        description="Are you sure you want to delete this WhatsApp cohort link? Trainees enrolling for this ATS stage will no longer be redirected to this group."
        itemName={`${group.name} (${group.atsLevel})`}
        confirmLabel="Yes, Delete Group"
        isDeleting={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteModal(false)}
      />

      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Link
          href="/admin/whatsapp"
          className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-400 hover:text-white transition-colors"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          <span>Back to All WhatsApp Groups</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={`/admin/whatsapp/${id}/edit`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-500 text-xs font-semibold transition-colors shadow-md shadow-emerald-600/20"
          >
            <PencilSquareIcon className="w-4 h-4" />
            <span>Edit Group</span>
          </Link>

          <Button
            variant="destructive"
            size="sm"
            onClick={() => setShowDeleteModal(true)}
            className="bg-rose-950/70 border border-rose-800/80 text-rose-300 hover:bg-rose-900 cursor-pointer h-9 px-3.5"
          >
            <TrashIcon className="w-4 h-4 mr-1.5" />
            <span>Delete Group</span>
          </Button>
        </div>
      </div>

      {/* Header Banner */}
      <div className="bg-neutral-950 p-6 sm:p-8 rounded-3xl border border-neutral-800/90 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald-950/80 border border-emerald-800/70 text-emerald-400 flex items-center justify-center shrink-0">
            <ChatBubbleLeftRightIcon className="w-7 h-7" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-950/80 text-purple-300 border border-purple-800/70">
                Target: {group.atsLevel}
              </span>
              {group.isActive ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-800/70 text-[10px] font-bold">
                  <CheckCircleIcon className="w-3.5 h-3.5" />
                  Active
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full bg-neutral-900 text-neutral-400 border border-neutral-800 text-[10px] font-bold">
                  Inactive
                </span>
              )}
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white">{group.name}</h1>
            <p className="text-xs text-neutral-500 font-mono mt-1">
              Created {new Date(group.createdAt).toLocaleDateString([], { dateStyle: "long" })}
            </p>
          </div>
        </div>
      </div>

      {/* Details Card */}
      <Card className="bg-neutral-950 border border-neutral-800 shadow-xl text-neutral-100 rounded-3xl">
        <CardHeader>
          <CardTitle className="text-base font-bold text-white">Invite Link &amp; Cohort Routing Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 block mb-2">
              Official WhatsApp Invite URL
            </span>
            <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 text-xs font-mono text-neutral-200 break-all">
              {group.inviteUrl}
            </div>
            <div className="flex flex-wrap items-center gap-3 mt-3">
              <a
                href={group.inviteUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
              >
                <span>Open Invite Link</span>
                <ArrowTopRightOnSquareIcon className="w-3.5 h-3.5" />
              </a>
              <button
                onClick={handleCopyInvite}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-200 hover:text-white hover:bg-neutral-800 text-xs font-semibold transition-colors cursor-pointer"
              >
                <ClipboardDocumentIcon className="w-4 h-4" />
                <span>Copy URL</span>
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-neutral-800">
            <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 block mb-1.5">
              Description &amp; Cohort Instructions
            </span>
            <p className="text-sm text-neutral-300 leading-relaxed whitespace-pre-line">
              {group.description || "No description provided for this WhatsApp study group."}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
