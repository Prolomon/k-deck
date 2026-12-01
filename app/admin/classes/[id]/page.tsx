"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  TrashIcon,
  ArrowLeftIcon,
  ArrowPathIcon,
  EnvelopeIcon,
  PhoneIcon,
  MapPinIcon,
  BookOpenIcon,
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

export default function AtsStudentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [student, setStudent] = useState<AtsRegistration | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const { notification, showError, showWarn, clearNotification } =
    useAdminNotification();

  useEffect(() => {
    const fetchStudent = async () => {
      try {
        const res = await fetch(`/api/classes/${id}`);
        if (!res.ok) throw new Error("Student registration not found");
        const data: AtsRegistration = await res.json();
        setStudent(data);
      } catch (err) {
        console.error(err);
        showError("Unable to load student registration details.");
      } finally {
        setLoading(false);
      }
    };

    fetchStudent();
  }, [id]);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/classes/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete student registration");
      showWarn(`ATS candidate "${student?.name}" removed from records.`);
      setTimeout(() => {
        router.push("/admin/classes");
      }, 800);
    } catch (err: unknown) {
      const error = err as Error;
      showError(error.message || "Failed to delete student");
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-neutral-400 flex items-center justify-center gap-2 text-sm">
        <ArrowPathIcon className="w-5 h-5 animate-spin text-purple-400" />
        <span>Loading ATS student registration...</span>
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

      <ConfirmDeleteModal
        isOpen={showDeleteModal}
        title="Delete ATS Student Record"
        description="Are you sure you want to permanently delete this student registration? This will remove them from the ATS training roster."
        itemName={`${student.name} (${student.phone})`}
        confirmLabel="Yes, Delete Student"
        isDeleting={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteModal(false)}
      />

      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Link
          href="/admin/classes"
          className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-400 hover:text-white transition-colors"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          <span>Back to ATS Class Roster</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={`/admin/classes/${id}/edit`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 text-white hover:bg-purple-500 text-xs font-semibold transition-colors shadow-md shadow-purple-600/20"
          >
            <PencilSquareIcon className="w-4 h-4" />
            <span>Edit Student</span>
          </Link>

          <Button
            variant="destructive"
            size="sm"
            onClick={() => setShowDeleteModal(true)}
            className="bg-rose-950/70 border border-rose-800/80 text-rose-300 hover:bg-rose-900 cursor-pointer h-9 px-3.5"
          >
            <TrashIcon className="w-4 h-4 mr-1.5" />
            <span>Delete Student</span>
          </Button>
        </div>
      </div>

      {/* Header Info */}
      <div className="bg-neutral-950 p-6 sm:p-8 rounded-3xl border border-neutral-800/90 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-purple-950/80 border border-purple-800/80 text-purple-300 flex items-center justify-center text-xl font-black shrink-0">
            {student.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-extrabold text-white">{student.name}</h1>
              <span className="text-xs font-mono text-neutral-500">#{student.id.slice(-6)}</span>
            </div>
            <p className="text-xs text-neutral-400 mt-1">
              Registered {new Date(student.createdAt).toLocaleDateString([], { dateStyle: "long" })}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(student.atsLevels || []).map((lvl) => (
            <span
              key={lvl}
              className="px-3 py-1 rounded-xl bg-purple-950 text-purple-300 border border-purple-800 font-bold text-xs"
            >
              {lvl}
            </span>
          ))}
        </div>
      </div>

      {/* Details Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-neutral-950 border border-neutral-800 shadow-xl text-neutral-100 rounded-3xl">
          <CardHeader>
            <CardTitle className="text-sm font-bold text-white">Contact &amp; Location</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-neutral-900/70 border border-neutral-800">
              <EnvelopeIcon className="w-4 h-4 text-purple-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-neutral-500 text-[10px] uppercase font-bold">Email</div>
                <a href={`mailto:${student.email}`} className="text-blue-400 hover:underline font-mono break-all">
                  {student.email}
                </a>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-neutral-900/70 border border-neutral-800">
              <PhoneIcon className="w-4 h-4 text-emerald-400 shrink-0" />
              <div>
                <div className="text-neutral-500 text-[10px] uppercase font-bold">Phone</div>
                <a href={`tel:${student.phone}`} className="text-emerald-400 hover:underline font-mono">
                  {student.phone}
                </a>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-neutral-900/70 border border-neutral-800">
              <MapPinIcon className="w-4 h-4 text-neutral-400 shrink-0" />
              <div>
                <div className="text-neutral-500 text-[10px] uppercase font-bold">Address</div>
                <div className="text-neutral-200">{student.address}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-neutral-950 border border-neutral-800 shadow-xl text-neutral-100 rounded-3xl">
          <CardHeader>
            <CardTitle className="text-sm font-bold text-white flex items-center gap-2">
              <BookOpenIcon className="w-4 h-4 text-purple-400" />
              <span>Academic Enrollment</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="text-[10px] uppercase font-bold text-neutral-500 mb-1">
                Subjects / Papers Taken
              </div>
              <p className="text-sm text-neutral-200 leading-relaxed">
                {student.subjectTaken}
              </p>
            </div>

            <div className="pt-3 border-t border-neutral-800">
              <div className="text-[10px] uppercase font-bold text-neutral-500 mb-1">
                Administrative Notes
              </div>
              <p className="text-xs text-neutral-300 leading-relaxed whitespace-pre-line">
                {student.notes || "No special notes recorded for this candidate."}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
