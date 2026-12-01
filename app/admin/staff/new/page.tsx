"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowLeftIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  PhotoIcon,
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

const DEPARTMENTS = [
  "Executive Management",
  "Audit & Assurance",
  "Tax Services",
  "Tax Advisory & Compliance",
  "Financial Reporting",
  "Accounting Services",
  "Business Consultancy",
  "ATS Training Department",
  "ATS Coaching Academy",
  "IT Systems Directorate",
];

export default function NewStaffPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [imageBytesInfo, setImageBytesInfo] = useState<{
    name: string;
    bytes: number;
  } | null>(null);

  const { notification, showSuccess, showError, clearNotification } =
    useAdminNotification();

  const [formData, setFormData] = useState({
    name: "",
    role: "",
    department: "Audit & Assurance",
    email: "",
    phone: "",
    bio: "",
    image: "/images/showcase.jpeg",
    order: "1",
  });

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const base64String = reader.result as string;
      setFormData((prev) => ({ ...prev, image: base64String }));
      setImageBytesInfo({
        name: file.name,
        bytes: file.size,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.role || !formData.department) {
      setErrorMessage("Please complete all required fields.");
      showError("Please complete all required fields.");
      return;
    }

    setSubmitting(true);
    setErrorMessage("");

    try {
      const res = await fetch("/api/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          order: Number(formData.order || 0),
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to add staff member");
      }

      const created = await res.json();
      showSuccess(`Staff profile for "${formData.name}" added successfully.`);
      setTimeout(() => {
        router.push(created?.id ? `/admin/staff/${created.id}` : "/admin/staff");
      }, 600);
    } catch (err: unknown) {
      const error = err as Error;
      setErrorMessage(error.message || "Failed to add staff");
      showError(error.message || "Failed to add staff");
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <NotificationBanner notification={notification} onClose={clearNotification} />

      <div className="flex items-center justify-between gap-4">
        <Link
          href="/admin/staff"
          className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-400 hover:text-white transition-colors"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          <span>Back to All Staff</span>
        </Link>
      </div>

      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
          HR Portal
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
          Add Staff Profile
        </h1>
        <p className="text-sm text-neutral-400 mt-1">
          Create a new team profile that will appear on the public Staff directory.
        </p>
      </div>

      <Card className="bg-neutral-950 border border-neutral-800 shadow-xl text-neutral-100 rounded-3xl">
        <CardHeader>
          <CardTitle className="text-base font-bold text-white">Staff Information</CardTitle>
          <CardDescription className="text-xs text-neutral-400">
            Provide professional credentials, department, contact details, bio, and portrait.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {errorMessage && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-950/60 border border-red-800/70 text-red-300 text-xs">
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleCreateStaff} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                  Full Name &amp; Qualifications *
                </Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Babatunde Alabi, FCA, ACTI"
                  required
                  className="bg-neutral-900 border-neutral-800 text-white text-xs h-10"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                  Job Title / Role *
                </Label>
                <Input
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  placeholder="e.g. Lead Tax Consultant"
                  required
                  className="bg-neutral-900 border-neutral-800 text-white text-xs h-10"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                  Department *
                </Label>
                <Select
                  value={formData.department}
                  onValueChange={(val) => val && setFormData({ ...formData, department: val })}
                >
                  <SelectTrigger className="w-full h-10 bg-neutral-900 border-neutral-800 text-white text-xs">
                    <SelectValue placeholder="Department" />
                  </SelectTrigger>
                  <SelectContent className="bg-neutral-950 border-neutral-800 text-white">
                    {DEPARTMENTS.map((dept) => (
                      <SelectItem key={dept} value={dept}>
                        {dept}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                  Display Order Index
                </Label>
                <Input
                  type="number"
                  min="1"
                  value={formData.order}
                  onChange={(e) => setFormData({ ...formData, order: e.target.value })}
                  className="bg-neutral-900 border-neutral-800 text-white text-xs h-10"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                  Email Address
                </Label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="staff@kdeckprofessionalservices.com"
                  className="bg-neutral-900 border-neutral-800 text-white text-xs h-10"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                  Telephone
                </Label>
                <Input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="0907 057 3104"
                  className="bg-neutral-900 border-neutral-800 text-white text-xs h-10"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                Professional Bio &amp; Experience
              </Label>
              <Textarea
                rows={4}
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                placeholder="Summary of professional background, specialized industry knowledge, and certifications..."
                className="bg-neutral-900 border-neutral-800 text-white text-xs resize-none"
              />
            </div>

            {/* Portrait Upload + Preset */}
            <div className="p-4 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-4">
              <div>
                <Label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-2">
                  Staff Headshot / Photo (Converted to Binary Bytes in Database)
                </Label>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-neutral-800 border border-neutral-700 text-neutral-200 font-semibold text-xs shadow-xs hover:bg-neutral-700 cursor-pointer transition-colors">
                    <PhotoIcon className="w-4 h-4 text-blue-400" />
                    <span>Upload Photo File</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileChange}
                      className="hidden"
                    />
                  </label>
                  {imageBytesInfo ? (
                    <span className="text-xs text-emerald-400 font-medium flex items-center gap-1">
                      <CheckCircleIcon className="w-4 h-4 text-emerald-400" />
                      {imageBytesInfo.name} ({(imageBytesInfo.bytes / 1024).toFixed(1)} KB converted to bytes)
                    </span>
                  ) : (
                    <span className="text-[11px] text-neutral-500">or choose from library below:</span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                    Preset Photo Asset
                  </Label>
                  <Select
                    value={formData.image.startsWith("data:") ? "custom" : formData.image}
                    onValueChange={(val) => {
                      if (val && val !== "custom") {
                        setFormData({ ...formData, image: val });
                        setImageBytesInfo(null);
                      }
                    }}
                  >
                    <SelectTrigger className="w-full h-10 bg-neutral-900 border-neutral-800 text-white text-xs">
                      <SelectValue placeholder="Photo Asset" />
                    </SelectTrigger>
                    <SelectContent className="bg-neutral-950 border-neutral-800 text-white">
                      {formData.image.startsWith("data:") && (
                        <SelectItem value="custom">Custom Uploaded Photo (Bytes)</SelectItem>
                      )}
                      <SelectItem value="/images/showcase.jpeg">Showcase Portrait</SelectItem>
                      <SelectItem value="/images/meeting.jpeg">Meeting Specialist</SelectItem>
                      <SelectItem value="/images/service.jpeg">Executive Desk</SelectItem>
                      <SelectItem value="/images/k-deck.png">K-Deck Emblem</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center gap-3">
                  <div className="relative w-16 h-16 rounded-2xl overflow-hidden border border-neutral-800 bg-neutral-900 shrink-0">
                    {formData.image.startsWith("data:") ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <Image src={formData.image} alt="Preview" fill sizes="64px" className="object-cover" />
                    )}
                  </div>
                  <span className="text-[11px] text-neutral-400">Live Portrait Preview</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-800 flex items-center justify-end gap-3">
              <Link href="/admin/staff">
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
                className="bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs h-10 px-6 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <ArrowPathIcon className="w-4 h-4 animate-spin mr-2" />
                    <span>Adding Staff...</span>
                  </>
                ) : (
                  <span>Add Staff Member</span>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
