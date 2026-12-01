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

export default function NewWhatsAppGroupPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const { notification, showSuccess, showError, clearNotification } =
    useAdminNotification();

  const [formData, setFormData] = useState({
    name: "",
    atsLevel: "ATS 1",
    inviteUrl: "",
    description: "",
  });

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.atsLevel || !formData.inviteUrl) {
      setErrorMessage("Please complete all required fields.");
      showError("Please complete all required fields.");
      return;
    }

    setSubmitting(true);
    setErrorMessage("");

    try {
      const res = await fetch("/api/whatsapp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to add WhatsApp group");
      }

      const created = await res.json();
      showSuccess(`WhatsApp group "${formData.name}" configured successfully.`);
      setTimeout(() => {
        router.push(created?.id ? `/admin/whatsapp/${created.id}` : "/admin/whatsapp");
      }, 600);
    } catch (err: unknown) {
      const error = err as Error;
      setErrorMessage(error.message || "Failed to create group configuration");
      showError(error.message || "Failed to create group configuration");
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      <NotificationBanner notification={notification} onClose={clearNotification} />

      <div className="flex items-center justify-between gap-4">
        <Link
          href="/admin/whatsapp"
          className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-400 hover:text-white transition-colors"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          <span>Back to WhatsApp Config</span>
        </Link>
      </div>

      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
          Cohort Routing Configuration
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
          Add WhatsApp Group
        </h1>
        <p className="text-sm text-neutral-400 mt-1">
          Trainees who select this ATS stage in the registration form will automatically receive this join link.
        </p>
      </div>

      <Card className="bg-neutral-950 border border-neutral-800 shadow-xl text-neutral-100 rounded-3xl">
        <CardHeader>
          <CardTitle className="text-base font-bold text-white">WhatsApp Group Details</CardTitle>
          <CardDescription className="text-xs text-neutral-400">
            Configure the study group title, target stage, and official WhatsApp invite link.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {errorMessage && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-950/60 border border-rose-800/70 text-rose-300 text-xs">
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleCreateGroup} className="space-y-5">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                Group Name / Title *
              </Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                placeholder="e.g. K-Deck ATS 1 Intensive Study Group"
                className="bg-neutral-900 border-neutral-800 text-white text-xs h-10"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                Target ATS Training Stage *
              </Label>
              <Select
                value={formData.atsLevel}
                onValueChange={(val) => val && setFormData({ ...formData, atsLevel: val })}
              >
                <SelectTrigger className="w-full h-10 bg-neutral-900 border-neutral-800 text-white text-xs">
                  <SelectValue placeholder="Select ATS Level" />
                </SelectTrigger>
                <SelectContent className="bg-neutral-950 border-neutral-800 text-white">
                  <SelectItem value="ATS 1">ATS 1</SelectItem>
                  <SelectItem value="ATS 2">ATS 2</SelectItem>
                  <SelectItem value="ATS 3">ATS 3</SelectItem>
                  <SelectItem value="Foundation">Foundation</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                Official WhatsApp Invite Link *
              </Label>
              <Input
                type="url"
                value={formData.inviteUrl}
                onChange={(e) => setFormData({ ...formData, inviteUrl: e.target.value })}
                required
                placeholder="https://chat.whatsapp.com/..."
                className="bg-neutral-900 border-neutral-800 text-white text-xs h-10 font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                Brief Description or Instructions
              </Label>
              <Textarea
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="e.g. Daily lectures, revision question bank, and tutor Q&A."
                className="bg-neutral-900 border-neutral-800 text-white text-xs resize-none"
              />
            </div>

            <div className="pt-4 border-t border-neutral-800 flex items-center justify-end gap-3">
              <Link href="/admin/whatsapp">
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
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs h-10 px-6 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <ArrowPathIcon className="w-4 h-4 animate-spin mr-2" />
                    <span>Saving Link...</span>
                  </>
                ) : (
                  <span>Save WhatsApp Config</span>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
