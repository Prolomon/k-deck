"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  StarIcon,
  TrashIcon,
  ArrowLeftIcon,
  HandThumbUpIcon,
} from "@heroicons/react/24/solid";
import {
  ArrowPathIcon,
  PencilSquareIcon,
  EnvelopeIcon,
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

interface ReviewItem {
  id: string;
  name: string;
  email: string | null;
  role: string | null;
  company: string | null;
  serviceUsed: string;
  rating: number;
  title: string;
  comment: string;
  recommend: boolean;
  isApproved: boolean;
  createdAt: string;
}

export default function ReviewDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [review, setReview] = useState<ReviewItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const { notification, showError, showWarn, clearNotification } =
    useAdminNotification();

  useEffect(() => {
    const fetchReview = async () => {
      try {
        const res = await fetch(`/api/reviews/${id}`);
        if (!res.ok) throw new Error("Review not found");
        const data: ReviewItem = await res.json();
        setReview(data);
      } catch (err) {
        console.error(err);
        showError("Unable to load client review details.");
      } finally {
        setLoading(false);
      }
    };

    fetchReview();
  }, [id]);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/reviews/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete review");
      showWarn(`Client review from "${review?.name}" deleted.`);
      setTimeout(() => {
        router.push("/admin/reviews");
      }, 800);
    } catch (err: unknown) {
      const error = err as Error;
      showError(error.message || "Failed to delete review");
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-neutral-400 flex items-center justify-center gap-2 text-sm">
        <ArrowPathIcon className="w-5 h-5 animate-spin text-purple-400" />
        <span>Loading client review...</span>
      </div>
    );
  }

  if (!review) {
    return (
      <div className="py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-white">Review Not Found</h2>
        <p className="text-neutral-400 text-xs">The requested client review does not exist or was deleted.</p>
        <Link href="/admin/reviews" className="text-xs text-purple-400 underline">
          &larr; Back to All Reviews
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <NotificationBanner notification={notification} onClose={clearNotification} />

      <ConfirmDeleteModal
        isOpen={showDeleteModal}
        title="Confirm Review Deletion"
        description="Are you sure you want to permanently delete this client testimonial? This entry will be removed from your website showcase."
        itemName={review.name}
        confirmLabel="Yes, Delete Review"
        isDeleting={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteModal(false)}
      />

      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Link
          href="/admin/reviews"
          className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-400 hover:text-white transition-colors"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          <span>Back to All Reviews</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={`/admin/reviews/${id}/edit`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 text-white hover:bg-purple-500 text-xs font-semibold transition-colors shadow-md shadow-purple-600/20"
          >
            <PencilSquareIcon className="w-4 h-4" />
            <span>Edit Review</span>
          </Link>

          <Button
            variant="destructive"
            size="sm"
            onClick={() => setShowDeleteModal(true)}
            className="bg-rose-950/70 border border-rose-800/80 text-rose-300 hover:bg-rose-900 cursor-pointer h-9 px-3.5"
          >
            <TrashIcon className="w-4 h-4 mr-1.5" />
            <span>Delete Review</span>
          </Button>
        </div>
      </div>

      {/* Header Info */}
      <div className="bg-neutral-950 p-6 sm:p-8 rounded-3xl border border-neutral-800/90 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-purple-950/80 border border-purple-800/80 text-purple-300 flex items-center justify-center text-xl font-black shrink-0">
            {review.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-extrabold text-white">{review.name}</h1>
              {review.isApproved ? (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950/80 text-emerald-300 border border-emerald-800/80">
                  Approved
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-950/80 text-amber-300 border border-amber-800/80">
                  Hidden / Pending
                </span>
              )}
            </div>
            <p className="text-xs text-neutral-400 mt-1">
              {[review.role, review.company].filter(Boolean).join(" • ") || "Client Reviewer"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-neutral-900 px-4 py-2 rounded-xl border border-neutral-800">
          {[1, 2, 3, 4, 5].map((star) => (
            <StarIcon
              key={star}
              className={`w-5 h-5 ${star <= review.rating ? "text-amber-400" : "text-neutral-700"}`}
            />
          ))}
          <span className="text-sm font-bold text-white ml-2">{review.rating}.0</span>
        </div>
      </div>

      {/* Review Body Card */}
      <Card className="bg-neutral-950 border border-neutral-800 shadow-xl text-neutral-100 rounded-3xl">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-lg font-bold text-white">{review.title}</CardTitle>
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-blue-950/70 text-blue-300 border border-blue-800/60 font-bold text-[10px] uppercase tracking-wide">
                {review.serviceUsed}
              </span>
              {review.recommend && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-950/70 text-emerald-300 border border-emerald-800/60 font-semibold text-[10px]">
                  <HandThumbUpIcon className="w-3 h-3 text-emerald-400" />
                  <span>Recommends K-Deck</span>
                </span>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="p-5 rounded-2xl bg-neutral-900 border border-neutral-800 text-neutral-200 text-sm whitespace-pre-line leading-relaxed">
            &ldquo;{review.comment}&rdquo;
          </div>

          <div className="pt-4 border-t border-neutral-800 flex flex-wrap items-center justify-between gap-4 text-xs text-neutral-400">
            <div className="flex items-center gap-2">
              {review.email && (
                <>
                  <EnvelopeIcon className="w-4 h-4 text-neutral-500" />
                  <a href={`mailto:${review.email}`} className="text-blue-400 hover:underline font-mono">
                    {review.email}
                  </a>
                </>
              )}
            </div>
            <span className="font-mono text-[11px] text-neutral-500">
              Submitted {new Date(review.createdAt).toLocaleDateString([], { dateStyle: "long" })}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
