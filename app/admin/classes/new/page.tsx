"use client";

import React, { useState } from "react";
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
  NotificationBanner,
  useAdminNotification,
} from "@/components/admin/admin-feedback";

const STAGES = ["ATS 1", "ATS 2", "ATS 3", "Foundation"];

export default function NewAtsStudentPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    address: "",
    phone: "",
    email: "",
    subjectTaken: "",
    atsLevels: ["ATS 1"] as string[],
    notes: "",
  });

  const { notification, showSuccess, showError, clearNotification } =
    useAdminNotification();

  const toggleLevel = (lvl: string) => {
    if (formData.atsLevels.includes(lvl)) {
      if (formData.atsLevels.length === 1) return;
      setFormData({
        ...formData,
        atsLevels: formData.atsLevels.filter((l) => l !== lvl),
      });
    } else {
      setFormData({
        ...formData,
        atsLevels: [...formData.atsLevels, lvl],
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.email || !formData.address || !formData.subjectTaken) {
      showError("Please complete all required fields.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/classes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to register student");
      }

      const data = await res.json();
      const createdId = data?.registration?.id;
      showSuccess(`Student "${formData.name}" enrolled successfully.`);
      setTimeout(() => {
        router.push(createdId ? `/admin/classes/${createdId}` : "/admin/classes");
      }, 600);
    } catch (err: unknown) {
      const error = err as Error;
      showError(error.message || "Failed to register student");
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <NotificationBanner notification={notification} onClose={clearNotification} />

      <div className="flex items-center justify-between gap-4">
        <Link
          href="/admin/classes"
          className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-400 hover:text-white transition-colors"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          <span>Back to ATS Class Roster</span>
        </Link>
      </div>

      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-purple-400">
          ATS Training Academy
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
          Enroll New ATS Student
        </h1>
        <p className="text-sm text-neutral-400 mt-1">
          Manually register a candidate and dispatch their official WhatsApp study group links.
        </p>
      </div>

      <Card className="bg-neutral-950 border border-neutral-800 shadow-xl text-neutral-100 rounded-3xl">
        <CardHeader>
          <CardTitle className="text-base font-bold text-white">Student Enrollment Details</CardTitle>
          <CardDescription className="text-xs text-neutral-400">
            Enter student contact information, target coaching stages, and registered papers.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                  Full Student Name *
                </Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  placeholder="e.g. Samuel Olaniyi"
                  className="bg-neutral-900 border-neutral-800 text-white text-xs h-10"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                  Phone Number *
                </Label>
                <Input
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                  placeholder="e.g. 080 5544 3322"
                  className="bg-neutral-900 border-neutral-800 text-white text-xs h-10"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                  Email Address *
                </Label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  placeholder="student@example.com"
                  className="bg-neutral-900 border-neutral-800 text-white text-xs h-10"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                  Residential / Work Address *
                </Label>
                <Input
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  required
                  placeholder="e.g. Festac Town, Lagos"
                  className="bg-neutral-900 border-neutral-800 text-white text-xs h-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                Enrolled ATS Coaching Stages (Select Multiple) *
              </Label>
              <div className="flex flex-wrap gap-3">
                {STAGES.map((stage) => {
                  const isSelected = formData.atsLevels.includes(stage);
                  return (
                    <button
                      key={stage}
                      type="button"
                      onClick={() => toggleLevel(stage)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        isSelected
                          ? "bg-purple-600 text-white border-purple-500 shadow-md shadow-purple-600/30"
                          : "bg-neutral-900 text-neutral-400 border-neutral-800 hover:text-white"
                      }`}
                    >
                      {stage} {isSelected && "✓"}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                Subjects / Papers Taken *
              </Label>
              <Input
                value={formData.subjectTaken}
                onChange={(e) => setFormData({ ...formData, subjectTaken: e.target.value })}
                required
                placeholder="e.g. Financial Accounting, Business Law, Quantitative Analysis"
                className="bg-neutral-900 border-neutral-800 text-white text-xs h-10"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                Administrative Notes (Optional)
              </Label>
              <Textarea
                rows={3}
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="e.g. Weekend batch preference..."
                className="bg-neutral-900 border-neutral-800 text-white text-xs resize-none"
              />
            </div>

            <div className="pt-4 border-t border-neutral-800 flex items-center justify-end gap-3">
              <Link href="/admin/classes">
                <Button
                  variant="outline"
                  type="button"
                  className="border-neutral-800 text-neutral-300 hover:bg-neutral-900 text-xs h-10 cursor-pointer"
                >
                  Cancel
                </Button>
              </Link>
              <Button
                type="submit"
                disabled={submitting}
                className="bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs h-10 px-6 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <ArrowPathIcon className="w-4 h-4 animate-spin mr-2" />
                    <span>Enrolling Student...</span>
                  </>
                ) : (
                  <span>Enroll Student</span>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
