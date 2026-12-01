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

const CONSULTATION_SERVICES = [
  "Audit & Assurance",
  "Tax Services & Advisory",
  "Financial Reporting & Accounting",
  "Business Consultancy",
  "ATS / ICAN Training",
  "Corporate Secretarial Services",
  "General Consultation",
];

export default function NewConsultationPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const { notification, showSuccess, showError, clearNotification } =
    useAdminNotification();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    service: "Audit & Assurance",
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.phone) {
      showError("Name, email, and phone number are required.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/consultations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to log consultation inquiry");
      }

      const data = await res.json();
      const createdId = data?.consultation?.id;
      showSuccess(`Consultation inquiry for "${formData.name}" logged successfully.`);
      setTimeout(() => {
        router.push(createdId ? `/admin/consultations/${createdId}` : "/admin/consultations");
      }, 600);
    } catch (err: unknown) {
      const error = err as Error;
      showError(error.message || "Failed to log consultation inquiry");
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      <NotificationBanner notification={notification} onClose={clearNotification} />

      <div className="flex items-center justify-between gap-4">
        <Link
          href="/admin/consultations"
          className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-400 hover:text-white transition-colors"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          <span>Back to Consultation Inquiries</span>
        </Link>
      </div>

      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
          Client Intake
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
          Add Consultation Inquiry
        </h1>
        <p className="text-sm text-neutral-400 mt-1">
          Manually log an inbound phone, email, or walk-in client consultation request.
        </p>
      </div>

      <Card className="bg-neutral-950 border border-neutral-800 shadow-xl text-neutral-100 rounded-3xl">
        <CardHeader>
          <CardTitle className="text-base font-bold text-white">Inquiry Details</CardTitle>
          <CardDescription className="text-xs text-neutral-400">
            Capture client contact information, service area, and project objectives.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                  Client Full Name *
                </Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  placeholder="e.g. Chinedu Okafor"
                  className="bg-neutral-900 border-neutral-800 text-white text-xs h-10"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                  Phone Number *
                </Label>
                <Input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                  placeholder="e.g. 0803 123 4567"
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
                  placeholder="client@company.com"
                  className="bg-neutral-900 border-neutral-800 text-white text-xs h-10"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                  Service Area *
                </Label>
                <Select
                  value={formData.service}
                  onValueChange={(val) => val && setFormData({ ...formData, service: val })}
                >
                  <SelectTrigger className="w-full bg-neutral-900 border-neutral-800 text-white text-xs h-10">
                    <SelectValue placeholder="Select Service" />
                  </SelectTrigger>
                  <SelectContent className="bg-neutral-950 border-neutral-800 text-white">
                    {CONSULTATION_SERVICES.map((svc) => (
                      <SelectItem key={svc} value={svc}>
                        {svc}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                Client Inquiry &amp; Objectives
              </Label>
              <Textarea
                rows={5}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Describe the client's inquiry, timelines, and advisory needs..."
                className="bg-neutral-900 border-neutral-800 text-white text-xs resize-none"
              />
            </div>

            <div className="pt-4 border-t border-neutral-800 flex items-center justify-end gap-3">
              <Link href="/admin/consultations">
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
                    <span>Saving Inquiry...</span>
                  </>
                ) : (
                  <span>Log Inquiry</span>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
