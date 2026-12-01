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
  NotificationBanner,
  useAdminNotification,
} from "@/components/admin/admin-feedback";

interface AtsRegistration {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  subjectTaken: string;
  atsLevels: string[];
  notes: string | null;
  createdAt: string;
}

export default function EditAtsStudentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [student, setStudent] = useState<AtsRegistration | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    address: "",
    phone: "",
    email: "",
    subjectTaken: "",
    atsLevels: [] as string[],
    notes: "",
  });

  const { notification, showSuccess, showError, clearNotification } =
    useAdminNotification();

  useEffect(() => {
    const fetchStudent = async () => {
      try {
        const res = await fetch(`/api/classes/${id}`);
        if (!res.ok) throw new Error("Student registration not found");
        const data: AtsRegistration = await res.json();
        setStudent(data);
        setFormData({
          name: data.name,
          address: data.address,
          phone: data.phone,
          email: data.email,
          subjectTaken: data.subjectTaken,
          atsLevels: data.atsLevels || [],
          notes: data.notes || "",
        });
      } catch (err) {
        console.error(err);
        showError("Unable to load student registration details.");
      } finally {
        setLoading(false);
      }
    };

    fetchStudent();
  }, [id]);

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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const res = await fetch(`/api/classes/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to update student registration");
      }

      showSuccess(`Student record for "${formData.name}" updated successfully.`);
      setTimeout(() => {
        router.push(`/admin/classes/${id}`);
      }, 600);
    } catch (err: unknown) {
      const error = err as Error;
      showError(error.message || "Failed to save student updates");
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-neutral-400 flex items-center justify-center gap-2 text-sm">
        <ArrowPathIcon className="w-5 h-5 animate-spin text-purple-400" />
        <span>Loading student editor...</span>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-white">Student Record Not Found</h2>
        <p className="text-neutral-400 text-xs">The requested student registration does not exist or was deleted.</p>
        <Link href="/admin/classes" className="text-xs text-purple-400 underline">
          &larr; Back to ATS Class Roster
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <NotificationBanner notification={notification} onClose={clearNotification} />

      <div className="flex items-center justify-between gap-4">
        <Link
          href={`/admin/classes/${id}`}
          className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-400 hover:text-white transition-colors"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          <span>Back to Student Profile</span>
        </Link>
      </div>

      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-purple-400">
          Edit ATS Student
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
          {student.name}
        </h1>
      </div>

      <Card className="bg-neutral-950 border border-neutral-800 shadow-xl text-neutral-100 rounded-3xl">
        <CardHeader>
          <CardTitle className="text-base font-bold text-white">Edit ATS Student Registration</CardTitle>
          <CardDescription className="text-xs text-neutral-400">
            Update personal contact information, enrolled subjects, and target ATS coaching stages.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                  Full Student Name *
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
                  Phone Number *
                </Label>
                <Input
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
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
                  className="bg-neutral-900 border-neutral-800 text-white text-xs h-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                Enrolled ATS Coaching Stages (Select Multiple) *
              </Label>
              <div className="flex flex-wrap gap-3">
                {["ATS 1", "ATS 2", "ATS 3", "Foundation"].map((stage) => {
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
                placeholder="e.g. Basic Accounting Processes, Business Law, Quantitative Analysis"
                className="bg-neutral-900 border-neutral-800 text-white text-xs h-10"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                Administrative Notes / Special Requirements
              </Label>
              <Textarea
                rows={3}
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="e.g. Needs weekend-only lectures, requests hardcopy study packs..."
                className="bg-neutral-900 border-neutral-800 text-white text-xs resize-none"
              />
            </div>

            <div className="pt-4 border-t border-neutral-800 flex items-center justify-end gap-3">
              <Link href={`/admin/classes/${id}`}>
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
                    <span>Saving Student Data...</span>
                  </>
                ) : (
                  <span>Save Student Updates</span>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
