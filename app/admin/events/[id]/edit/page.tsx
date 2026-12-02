"use client";

import React, { useState, useEffect, use } from "react";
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
import { EventAttendSectionInput } from "@/components/admin/event-attend-section-input";
import {
  AttendSectionType,
  DEFAULT_ATTEND_SECTION_TYPE,
  normalizeAttendSectionType,
  parseAttendItems,
} from "@/lib/event-attend";

interface EventItem {
  id: string;
  title: string;
  description: string;
  content: string | null;
  category: string;
  date: string;
  time: string;
  location: string;
  webinarLink?: string | null;
  image?: string | null;
  isFree: boolean;
  amount: number;
  isPast: boolean;
  whatsappGroupLink: string | null;
  attendSectionType?: AttendSectionType | string | null;
  attendItems?: string[] | null;
}

const EVENT_CATEGORIES = [
  "Webinar",
  "Workshop",
  "Tax Masterclass",
  "Executive Masterclass",
  "Executive Seminar",
  "Tax Clinic",
  "ATS Orientation",
];

export default function EditEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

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

  const [uploadedImageBytesInfo, setUploadedImageBytesInfo] = useState<{
    name: string;
    bytes: number;
  } | null>(null);

  const { notification, showSuccess, showError, clearNotification } =
    useAdminNotification();

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const res = await fetch(`/api/events/${id}`);
        if (!res.ok) throw new Error("Event not found");
        const data: EventItem = await res.json();
        setEvent(data);
        setFormData({
          title: data.title,
          description: data.description,
          content: data.content || "",
          category: data.category || "Webinar",
          date: data.date,
          time: data.time,
          location: data.location || "Virtual (Online / Zoom)",
          webinarLink: data.webinarLink || "",
          image: data.image || "/images/webinar-pc.jpg",
          isFree: data.isFree,
          amount: String(data.amount || 0),
          isPast: data.isPast || false,
          whatsappGroupLink: data.whatsappGroupLink || "",
          attendSectionType: normalizeAttendSectionType(data.attendSectionType),
          attendItemsText: parseAttendItems(data.attendItems).join("\n"),
        });
      } catch (err) {
        console.error(err);
        showError("Unable to load event details.");
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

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
      showSuccess(`Image "${file.name}" converted to byte data for storage.`);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.isFree && (!formData.amount || Number(formData.amount) <= 0)) {
      showError("Please specify a valid payment amount for a paid event.");
      return;
    }

    setSaving(true);
    try {
      const { attendItemsText, ...eventPayload } = formData;
      const res = await fetch(`/api/events/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...eventPayload,
          amount: formData.isFree ? 0 : Number(formData.amount),
          attendItems: parseAttendItems(attendItemsText),
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to update event");
      }

      showSuccess(`Masterclass "${formData.title}" updated successfully.`);
      setTimeout(() => {
        router.push(`/admin/events/${id}`);
      }, 600);
    } catch (err: unknown) {
      const error = err as Error;
      showError(error.message || "Failed to save event changes");
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-neutral-400 flex items-center justify-center gap-2 text-sm">
        <ArrowPathIcon className="w-5 h-5 animate-spin text-blue-400" />
        <span>Loading event editor...</span>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-white">Event Not Found</h2>
        <p className="text-neutral-400 text-xs">The requested event does not exist or was deleted.</p>
        <Link href="/admin/events" className="text-xs text-blue-400 underline">
          &larr; Back to Event Management
        </Link>
      </div>
    );
  }

  const categoryOptions = EVENT_CATEGORIES.includes(formData.category)
    ? EVENT_CATEGORIES
    : [formData.category, ...EVENT_CATEGORIES];

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <NotificationBanner notification={notification} onClose={clearNotification} />

      <div className="flex items-center justify-between gap-4">
        <Link
          href={`/admin/events/${id}`}
          className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-400 hover:text-white transition-colors"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          <span>Back to Event Details</span>
        </Link>
      </div>

      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
          Edit Event
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
          {event.title}
        </h1>
      </div>

      <Card className="bg-neutral-950 border border-neutral-800 shadow-xl text-neutral-100 rounded-3xl">
        <CardHeader>
          <CardTitle className="text-base font-bold text-white">Edit Masterclass &amp; Webinar Content</CardTitle>
          <CardDescription className="text-xs text-neutral-400">
            Update event title, detailed syllabus, venue link, pricing, and flyer banner.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-5">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                Event Title *
              </Label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
                className="bg-neutral-900 border-neutral-800 text-white text-xs h-10"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                  Event Category *
                </Label>
                <Select
                  value={formData.category}
                  onValueChange={(val) => val && setFormData({ ...formData, category: val })}
                >
                  <SelectTrigger className="w-full bg-neutral-900 border-neutral-800 text-white text-xs h-10">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent className="bg-neutral-950 border-neutral-800 text-white">
                    {categoryOptions.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                  Platform / Physical Location *
                </Label>
                <Input
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  required
                  placeholder="e.g. Zoom Video Conference or FESTAC Office"
                  className="bg-neutral-900 border-neutral-800 text-white text-xs h-10"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                  Scheduled Date *
                </Label>
                <Input
                  type="text"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                  placeholder="e.g. Saturday, 22nd August 2026"
                  className="bg-neutral-900 border-neutral-800 text-white text-xs h-10"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                  Scheduled Time *
                </Label>
                <Input
                  type="text"
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  required
                  placeholder="e.g. 11:00 AM"
                  className="bg-neutral-900 border-neutral-800 text-white text-xs h-10"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                  Direct Webinar Access URL
                </Label>
                <Input
                  type="url"
                  value={formData.webinarLink}
                  onChange={(e) => setFormData({ ...formData, webinarLink: e.target.value })}
                  placeholder="https://us02web.zoom.us/j/..."
                  className="bg-neutral-900 border-neutral-800 text-white text-xs h-10 font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                  WhatsApp Cohort Group Link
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

            {/* Pricing Section */}
            <div className="p-4 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                    Admission Type
                  </Label>
                  <p className="text-[11px] text-neutral-400 mt-0.5">
                    Toggle whether this webinar is free or requires Paystack card payment.
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-white">
                    <input
                      type="radio"
                      name="isFree"
                      checked={formData.isFree}
                      onChange={() => setFormData({ ...formData, isFree: true, amount: "0" })}
                      className="text-blue-600 focus:ring-blue-500/20"
                    />
                    <span>Free Admission</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-white">
                    <input
                      type="radio"
                      name="isFree"
                      checked={!formData.isFree}
                      onChange={() =>
                        setFormData({
                          ...formData,
                          isFree: false,
                          amount: formData.amount === "0" ? "5000" : formData.amount,
                        })
                      }
                      className="text-blue-600 focus:ring-blue-500/20"
                    />
                    <span>Paid Registration</span>
                  </label>
                </div>
              </div>

              {!formData.isFree && (
                <div className="pt-2 border-t border-neutral-800">
                  <Label className="text-xs font-semibold text-neutral-300 mb-1 block">
                    Registration Fee (NGN ₦) *
                  </Label>
                  <Input
                    type="number"
                    min="100"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    required
                    placeholder="e.g. 15000"
                    className="bg-neutral-900 border-neutral-800 text-white text-xs h-10 max-w-xs font-bold"
                  />
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                Short Summary Description *
              </Label>
              <Textarea
                rows={2}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
                className="bg-neutral-900 border-neutral-800 text-white text-xs resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                Detailed Masterclass Curriculum &amp; Content
              </Label>
              <Textarea
                rows={5}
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

            {/* Flyer Upload */}
            <div className="p-4 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-3">
              <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300 block">
                Webinar Flyer / Banner Image
              </Label>

              <div className="flex flex-wrap items-center gap-4">
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-neutral-800 border border-neutral-700 text-neutral-200 font-semibold text-xs shadow-xs hover:bg-neutral-700 cursor-pointer transition-colors">
                  <PhotoIcon className="w-4 h-4 text-blue-400" />
                  <span>Upload Replacement Banner</span>
                  <input
                    type="file"
                    accept="image/png, image/jpeg, image/webp"
                    onChange={handleImageFileChange}
                    className="hidden"
                  />
                </label>

                {uploadedImageBytesInfo && (
                  <span className="text-[11px] text-emerald-400 font-mono font-medium inline-flex items-center gap-1">
                    <CheckCircleIcon className="w-4 h-4" />
                    {uploadedImageBytesInfo.name} ({Math.round(uploadedImageBytesInfo.bytes / 1024)} KB)
                  </span>
                )}
              </div>

              {formData.image && (
                <div className="relative w-40 h-24 rounded-xl overflow-hidden border border-neutral-800 bg-neutral-900">
                  {formData.image.startsWith("data:") || formData.image.startsWith("/api/") ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={formData.image}
                      alt={formData.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Image
                      src={formData.image}
                      alt={formData.title}
                      fill
                      sizes="160px"
                      className="object-cover"
                    />
                  )}
                </div>
              )}
            </div>

            <div className="pt-2">
              <label className="flex items-center gap-2 cursor-pointer text-xs text-neutral-300">
                <input
                  type="checkbox"
                  checked={formData.isPast}
                  onChange={(e) => setFormData({ ...formData, isPast: e.target.checked })}
                  className="rounded border-neutral-800 bg-neutral-900 text-blue-500 focus:ring-blue-500/20"
                />
                <span>Mark as Past Event (Moves to past events archive)</span>
              </label>
            </div>

            <div className="pt-4 border-t border-neutral-800 flex items-center justify-end gap-3">
              <Link href={`/admin/events/${id}`}>
                <Button variant="outline" type="button" className="border-neutral-800 text-neutral-300 hover:bg-neutral-900 text-xs h-10 cursor-pointer">
                  Cancel
                </Button>
              </Link>
              <Button
                type="submit"
                disabled={saving}
                className="bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs h-10 px-6 cursor-pointer"
              >
                {saving ? (
                  <>
                    <ArrowPathIcon className="w-4 h-4 animate-spin mr-2" />
                    <span>Saving Changes...</span>
                  </>
                ) : (
                  <span>Save Event Changes</span>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
