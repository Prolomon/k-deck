"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeftIcon,
  ArrowPathIcon,
} from "@heroicons/react/24/outline";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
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

const REVIEW_SERVICES = [
  "Audit & Assurance",
  "Tax Advisory & Compliance",
  "Accounting & Financial Reporting",
  "ATS / ICAN Professional Training",
  "Business Advisory & Valuation",
  "Corporate Secretarial Services",
];

export default function EditReviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [review, setReview] = useState<ReviewItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "",
    company: "",
    serviceUsed: "Audit & Assurance",
    rating: "5",
    title: "",
    comment: "",
    recommend: true,
    isApproved: true,
  });

  const { notification, showSuccess, showError, clearNotification } =
    useAdminNotification();

  useEffect(() => {
    const fetchReview = async () => {
      try {
        const res = await fetch(`/api/reviews/${id}`);
        if (!res.ok) throw new Error("Review not found");
        const data: ReviewItem = await res.json();
        setReview(data);
        setFormData({
          name: data.name,
          email: data.email || "",
          role: data.role || "",
          company: data.company || "",
          serviceUsed: data.serviceUsed || "Audit & Assurance",
          rating: String(data.rating || 5),
          title: data.title,
          comment: data.comment,
          recommend: data.recommend,
          isApproved: data.isApproved,
        });
      } catch (err) {
        console.error(err);
        showError("Unable to load client review details.");
      } finally {
        setLoading(false);
      }
    };

    fetchReview();
  }, [id]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const res = await fetch(`/api/reviews/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          rating: Number(formData.rating),
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to update review");
      }

      showSuccess(`Review from "${formData.name}" updated successfully.`);
      setTimeout(() => {
        router.push(`/admin/reviews/${id}`);
      }, 600);
    } catch (err: unknown) {
      const error = err as Error;
      showError(error.message || "Failed to save review updates");
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-neutral-400 flex items-center justify-center gap-2 text-sm">
        <ArrowPathIcon className="w-5 h-5 animate-spin text-purple-400" />
        <span>Loading review editor...</span>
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

  const serviceOptions = REVIEW_SERVICES.includes(formData.serviceUsed)
    ? REVIEW_SERVICES
    : [formData.serviceUsed, ...REVIEW_SERVICES];

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <NotificationBanner notification={notification} onClose={clearNotification} />

      <div className="flex items-center justify-between gap-4">
        <Link
          href={`/admin/reviews/${id}`}
          className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-400 hover:text-white transition-colors"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          <span>Back to Review Details</span>
        </Link>
      </div>

      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-purple-400">
          Edit Client Review
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
          {review.name}
        </h1>
      </div>

      <Card className="bg-neutral-950 border border-neutral-800 shadow-xl text-neutral-100 rounded-3xl">
        <CardHeader>
          <CardTitle className="text-base font-bold text-white">Edit Client Feedback &amp; Testimonial</CardTitle>
          <CardDescription className="text-xs text-neutral-400">
            Review and update reviewer details, rating, approval status, and public testimonial text.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                  Client Full Name *
                </Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="bg-neutral-900 border-neutral-800 text-white text-xs h-10"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                  Email Address
                </Label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="bg-neutral-900 border-neutral-800 text-white text-xs h-10"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                  Role / Designation
                </Label>
                <Input
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  placeholder="e.g. Managing Director"
                  className="bg-neutral-900 border-neutral-800 text-white text-xs h-10"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                  Company / Organization
                </Label>
                <Input
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  placeholder="e.g. Adeyemi Logistics Ltd"
                  className="bg-neutral-900 border-neutral-800 text-white text-xs h-10"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                  Service Utilized *
                </Label>
                <Select
                  value={formData.serviceUsed}
                  onValueChange={(val) => val && setFormData({ ...formData, serviceUsed: val })}
                >
                  <SelectTrigger className="w-full bg-neutral-900 border-neutral-800 text-white text-xs h-10">
                    <SelectValue placeholder="Select Service" />
                  </SelectTrigger>
                  <SelectContent className="bg-neutral-950 border-neutral-800 text-white">
                    {serviceOptions.map((svc) => (
                      <SelectItem key={svc} value={svc}>
                        {svc}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                  Rating (1 to 5 Stars) *
                </Label>
                <Select
                  value={formData.rating}
                  onValueChange={(val) => val && setFormData({ ...formData, rating: val })}
                >
                  <SelectTrigger className="w-full bg-neutral-900 border-neutral-800 text-white text-xs h-10">
                    <SelectValue placeholder="Rating" />
                  </SelectTrigger>
                  <SelectContent className="bg-neutral-950 border-neutral-800 text-white">
                    <SelectItem value="5">5 Stars (Exceptional)</SelectItem>
                    <SelectItem value="4">4 Stars (Very Good)</SelectItem>
                    <SelectItem value="3">3 Stars (Good)</SelectItem>
                    <SelectItem value="2">2 Stars (Fair)</SelectItem>
                    <SelectItem value="1">1 Star (Poor)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                Headline / Testimonial Title *
              </Label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
                className="bg-neutral-900 border-neutral-800 text-white text-xs h-10"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                Full Feedback &amp; Comment *
              </Label>
              <Textarea
                rows={5}
                value={formData.comment}
                onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
                required
                className="bg-neutral-900 border-neutral-800 text-white text-xs resize-none"
              />
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-6">
              <label className="flex items-center gap-2 cursor-pointer text-xs text-neutral-300">
                <input
                  type="checkbox"
                  checked={formData.recommend}
                  onChange={(e) => setFormData({ ...formData, recommend: e.target.checked })}
                  className="rounded border-neutral-800 bg-neutral-900 text-emerald-500 focus:ring-emerald-500/20"
                />
                <span>Client Recommends K-Deck</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-xs text-neutral-300">
                <input
                  type="checkbox"
                  checked={formData.isApproved}
                  onChange={(e) => setFormData({ ...formData, isApproved: e.target.checked })}
                  className="rounded border-neutral-800 bg-neutral-900 text-blue-500 focus:ring-blue-500/20"
                />
                <span>Approved for Public Website Display</span>
              </label>
            </div>

            <div className="pt-4 border-t border-neutral-800 flex items-center justify-end gap-3">
              <Link href={`/admin/reviews/${id}`}>
                <Button variant="outline" type="button" className="border-neutral-800 text-neutral-300 hover:bg-neutral-900 text-xs h-10 cursor-pointer">
                  Cancel
                </Button>
              </Link>
              <Button
                type="submit"
                disabled={saving}
                className="bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs h-10 px-6 cursor-pointer"
              >
                {saving ? (
                  <>
                    <ArrowPathIcon className="w-4 h-4 animate-spin mr-2" />
                    <span>Saving Changes...</span>
                  </>
                ) : (
                  <span>Save Review Updates</span>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
