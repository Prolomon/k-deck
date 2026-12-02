"use client";

import React, { useState } from "react";
import Link from "next/link";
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
import { EventAttendSectionInput } from "@/components/admin/event-attend-section-input";
import {
  AttendSectionType,
  DEFAULT_ATTEND_SECTION_TYPE,
  parseAttendItems,
} from "@/lib/event-attend";

export default function NewEventPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [uploadedImageBytesInfo, setUploadedImageBytesInfo] = useState<{
    name: string;
    bytes: number;
  } | null>(null);

  const { notification, showSuccess, showError, clearNotification } =
    useAdminNotification();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    content: "",
    category: "Webinar",
    date: "",
    time: "",
    location: "Virtual (Online / Zoom)",
    webinarLink: "",
    image: "/images/webinar-pc.jpg",
    isFree: true,
    amount: "0",
    isPast: false,
    whatsappGroupLink: "",
    attendSectionType: DEFAULT_ATTEND_SECTION_TYPE as AttendSectionType,
    attendItemsText: "",
  });

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const base64String = reader.result as string;
      setFormData((prev) => ({ ...prev, image: base64String }));
      setUploadedImageBytesInfo({
        name: file.name,
        bytes: file.size,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.description || !formData.date || !formData.time) {
      setErrorMessage("Please complete all required fields.");
      showError("Please complete all required fields.");
      return;
    }

    if (!formData.isFree && (!formData.amount || Number(formData.amount) <= 0)) {
      setErrorMessage("Please specify a valid payment amount for a paid event.");
      showError("Please specify a valid payment amount for a paid event.");
      return;
    }

    setSubmitting(true);
    setErrorMessage("");

    try {
      const { attendItemsText, ...eventPayload } = formData;
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...eventPayload,
          amount: formData.isFree ? 0 : Number(formData.amount),
          attendItems: parseAttendItems(attendItemsText),
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to create event");
      }

      const created = await res.json();
      showSuccess(`Event "${formData.title}" published successfully!`);
      setTimeout(() => {
        router.push(created?.id ? `/admin/events/${created.id}` : "/admin/events");
      }, 600);
    } catch (err: unknown) {
      const error = err as Error;
      setErrorMessage(error.message || "Failed to create event");
      showError(error.message || "Failed to create event");
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <NotificationBanner notification={notification} onClose={clearNotification} />

      {/* Top Navigation */}
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/admin/events"
          className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-400 hover:text-white transition-colors"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          <span>Back to All Events</span>
        </Link>
      </div>

      {/* Header */}
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
          Events &amp; Webinars
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
          Add New Event / Webinar
        </h1>
        <p className="text-sm text-neutral-400 mt-1">
          Configure masterclass details, schedule, curriculum, Paystack pricing, and banner flyer.
        </p>
      </div>

      {/* Create Event Card */}
      <Card className="bg-neutral-950 border border-neutral-800 shadow-xl text-neutral-100 rounded-3xl">
        <CardHeader>
          <CardTitle className="text-base font-bold text-white">Event Configuration</CardTitle>
          <CardDescription className="text-xs text-neutral-400">
            Fields marked with an asterisk (*) are required before publishing.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {errorMessage && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-950/60 border border-red-800/70 text-red-300 text-xs">
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleCreateEvent} className="space-y-5">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                Event Title *
              </Label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. Mastering Cash Flow Strategies for SMEs"
                required
                className="bg-neutral-900 border-neutral-800 text-white text-xs h-10"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                  Category *
                </Label>
                <Select
                  value={formData.category}
                  onValueChange={(val) => val && setFormData({ ...formData, category: val })}
                >
                  <SelectTrigger className="w-full h-10 bg-neutral-900 border-neutral-800 text-white text-xs">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent className="bg-neutral-950 border-neutral-800 text-white">
                    <SelectItem value="Webinar">Webinar</SelectItem>
                    <SelectItem value="Workshop">Workshop</SelectItem>
                    <SelectItem value="Tax Masterclass">Tax Masterclass</SelectItem>
                    <SelectItem value="Executive Masterclass">Executive Masterclass</SelectItem>
                    <SelectItem value="Executive Seminar">Executive Seminar</SelectItem>
                    <SelectItem value="Tax Clinic">Tax Clinic</SelectItem>
                    <SelectItem value="ATS Orientation">ATS Orientation</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                  Venue / Location *
                </Label>
                <Input
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="e.g. Virtual (Online / Zoom)"
                  required
                  className="bg-neutral-900 border-neutral-800 text-white text-xs h-10"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                  Event Date *
                </Label>
                <Input
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  placeholder="e.g. Saturday, 22nd August 2026"
                  required
                  className="bg-neutral-900 border-neutral-800 text-white text-xs h-10"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                  Event Time *
                </Label>
                <Input
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  placeholder="e.g. 11:00 AM"
                  required
                  className="bg-neutral-900 border-neutral-800 text-white text-xs h-10"
                />
              </div>
            </div>

            {/* Pricing Configuration */}
            <div className="p-4 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <Label className="text-xs font-bold uppercase tracking-wider text-white block">
                    Is this event Free? (Yes / No)
                  </Label>
                  <p className="text-[11px] text-neutral-400 mt-0.5">
                    If No, attendees will be prompted for Paystack card payment.
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer text-neutral-200">
                    <input
                      type="radio"
                      name="isFreeRadio"
                      checked={formData.isFree === true}
                      onChange={() => setFormData({ ...formData, isFree: true, amount: "0" })}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <span>Yes (Free)</span>
                  </label>
                  <label className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer text-neutral-200">
                    <input
                      type="radio"
                      name="isFreeRadio"
                      checked={formData.isFree === false}
                      onChange={() =>
                        setFormData({
                          ...formData,
                          isFree: false,
                          amount: formData.amount === "0" ? "5000" : formData.amount,
                        })
                      }
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <span>No (Paid)</span>
                  </label>
                </div>
              </div>

              {!formData.isFree && (
                <div className="pt-3 border-t border-neutral-800">
                  <Label className="block text-xs font-semibold uppercase tracking-wider text-blue-400 mb-1.5">
                    Registration Amount (₦ NGN) *
                  </Label>
                  <div className="relative max-w-xs">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-neutral-400 text-sm">
                      ₦
                    </span>
                    <Input
                      type="number"
                      min="100"
                      value={formData.amount}
                      onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                      placeholder="5000"
                      required={!formData.isFree}
                      className="pl-8 bg-neutral-900 border-neutral-800 text-white text-xs h-10 font-bold"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                Short Summary Description *
              </Label>
              <Textarea
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Summary of this masterclass and key takeaways..."
                required
                className="bg-neutral-900 border-neutral-800 text-white text-xs resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                Detailed Masterclass Curriculum &amp; Content (Optional)
              </Label>
              <Textarea
                rows={4}
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                placeholder="Outline syllabus, key discussion topics, target audience prerequisites, and facilitator bio..."
                className="bg-neutral-900 border-neutral-800 text-white text-xs resize-none"
              />
            </div>

            <EventAttendSectionInput
              sectionType={formData.attendSectionType}
              itemsText={formData.attendItemsText}
              onSectionTypeChange={(attendSectionType) =>
                setFormData((prev) => ({ ...prev, attendSectionType }))
              }
              onItemsTextChange={(attendItemsText) =>
                setFormData((prev) => ({ ...prev, attendItemsText }))
              }
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                  Direct Webinar Access Link (Zoom / Meet / Teams)
                </Label>
                <Input
                  type="url"
                  value={formData.webinarLink}
                  onChange={(e) => setFormData({ ...formData, webinarLink: e.target.value })}
                  placeholder="https://zoom.us/j/9876543210"
                  className="bg-neutral-900 border-neutral-800 text-white text-xs h-10 font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                  WhatsApp Group Invite URL (Optional)
                </Label>
                <Input
                  type="url"
                  value={formData.whatsappGroupLink}
                  onChange={(e) => setFormData({ ...formData, whatsappGroupLink: e.target.value })}
                  placeholder="https://chat.whatsapp.com/..."
                  className="bg-neutral-900 border-neutral-800 text-white text-xs h-10 font-mono"
                />
              </div>
            </div>

            {/* Banner Upload */}
            <div className="p-4 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-2.5">
              <Label className="block text-xs font-bold uppercase tracking-wider text-white">
                Webinar Banner Image (Converted to Binary Bytes in Database)
              </Label>
              <p className="text-[11px] text-neutral-400">
                Select a JPG/PNG/WebP flyer or banner. The file is converted directly to byte data and embedded in registration emails and broadcasts.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-neutral-800 border border-neutral-700 text-neutral-200 font-semibold text-xs shadow-xs hover:bg-neutral-700 cursor-pointer transition-colors">
                  <PhotoIcon className="w-4 h-4 text-blue-400" />
                  <span>Upload Banner Image File</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageFileChange}
                    className="hidden"
                  />
                </label>

                {uploadedImageBytesInfo && (
                  <div className="text-xs text-emerald-400 font-medium flex items-center gap-1.5">
                    <CheckCircleIcon className="w-4 h-4 text-emerald-400" />
                    <span>
                      {uploadedImageBytesInfo.name} ({(uploadedImageBytesInfo.bytes / 1024).toFixed(1)} KB converted to bytes)
                    </span>
                  </div>
                )}
              </div>

              {formData.image && formData.image.startsWith("data:") && (
                <div className="mt-2 relative w-40 h-24 rounded-xl overflow-hidden border border-neutral-800">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={formData.image}
                    alt="Uploaded banner preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="isPast"
                checked={formData.isPast}
                onChange={(e) => setFormData({ ...formData, isPast: e.target.checked })}
                className="w-4 h-4 text-blue-600 rounded-sm bg-neutral-900 border-neutral-800"
              />
              <label htmlFor="isPast" className="text-xs text-neutral-300 font-medium cursor-pointer">
                Mark as Past / Concluded Event (will appear in the Past Events section)
              </label>
            </div>

            <div className="pt-4 border-t border-neutral-800 flex items-center justify-end gap-3">
              <Link href="/admin/events">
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
                    <span>Publishing Event...</span>
                  </>
                ) : (
                  <span>Publish Event</span>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
