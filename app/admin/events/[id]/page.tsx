"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  CalendarDaysIcon,
  TrashIcon,
  ArrowLeftIcon,
  ArrowPathIcon,
  ClockIcon,
  MapPinIcon,
  UserGroupIcon,
  EnvelopeIcon,
  PencilSquareIcon,
  VideoCameraIcon,
  ChatBubbleLeftRightIcon,
  ArrowTopRightOnSquareIcon,
  CheckCircleIcon,
  SparklesIcon,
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
import {
  AttendSectionType,
  DEFAULT_WHO_SHOULD_ATTEND,
  getAttendSectionLabel,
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
  createdAt?: string;
  updatedAt?: string;
}

export default function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [attendeeCount, setAttendeeCount] = useState(0);

  const { notification, showError, showWarn, clearNotification } =
    useAdminNotification();

  const fetchEvent = async () => {
    try {
      const res = await fetch(`/api/events/${id}`);
      if (!res.ok) throw new Error("Event not found");
      const data: EventItem = await res.json();
      setEvent(data);

      const regRes = await fetch(`/api/events/${id}/registrations`);
      if (regRes.ok) {
        const regData = await regRes.json();
        setAttendeeCount(regData.registrations?.length || 0);
      }
    } catch (err) {
      console.error(err);
      showError("Unable to load event details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvent();
  }, [id]);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/events/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete event");
      showWarn(`Event "${event?.title}" deleted successfully.`);
      setTimeout(() => {
        router.push("/admin/events");
      }, 800);
    } catch (err: unknown) {
      const error = err as Error;
      showError(error.message || "Failed to delete event");
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-neutral-400 flex items-center justify-center gap-2 text-sm">
        <ArrowPathIcon className="w-5 h-5 animate-spin text-blue-400" />
        <span>Loading event details...</span>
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

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <NotificationBanner notification={notification} onClose={clearNotification} />

      <ConfirmDeleteModal
        isOpen={showDeleteModal}
        title="Confirm Event Deletion"
        description="Are you sure you want to permanently delete this masterclass? All attendee signups and scheduled countdown emails will also be removed."
        itemName={`${event.title} (${event.date})`}
        confirmLabel="Yes, Delete Event"
        isDeleting={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteModal(false)}
      />

      {/* Top Bar with Navigation & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Link
          href="/admin/events"
          className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-400 hover:text-white transition-colors"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          <span>Back to All Events</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={`/admin/events/${id}/edit`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-500 text-xs font-semibold transition-colors shadow-md shadow-blue-600/20"
          >
            <PencilSquareIcon className="w-4 h-4" />
            <span>Edit Event</span>
          </Link>

          <Link
            href={`/admin/events/${id}/registrations`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-950/70 border border-blue-800/60 text-blue-300 hover:bg-blue-900/70 text-xs font-semibold transition-colors"
          >
            <UserGroupIcon className="w-4 h-4" />
            <span>View Signups ({attendeeCount})</span>
          </Link>

          <Link
            href={`/admin/webinar-broadcast?eventId=${id}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-950/70 border border-emerald-800/60 text-emerald-300 hover:bg-emerald-900/70 text-xs font-semibold transition-colors"
          >
            <EnvelopeIcon className="w-4 h-4" />
            <span>Broadcast Email</span>
          </Link>

          <Button
            variant="destructive"
            size="sm"
            onClick={() => setShowDeleteModal(true)}
            className="bg-rose-950/70 border border-rose-800/80 text-rose-300 hover:bg-rose-900 cursor-pointer h-9 px-3.5"
          >
            <TrashIcon className="w-4 h-4 mr-1.5" />
            <span>Delete</span>
          </Button>
        </div>
      </div>

      {/* Header Info Banner */}
      <div className="bg-neutral-950 p-6 sm:p-8 rounded-3xl border border-neutral-800/90 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-950/80 text-blue-300 border border-blue-800/70">
              {event.category}
            </span>
            {event.isFree ? (
              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-950/80 text-emerald-300 border border-emerald-800/70">
                Free Admission
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-950/80 text-amber-300 border border-amber-800/70">
                ₦{Number(event.amount).toLocaleString()}
              </span>
            )}
            {event.isPast ? (
              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-neutral-900 text-neutral-400 border border-neutral-800">
                Past Event
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-950/80 text-emerald-300 border border-emerald-800/70">
                Active / Upcoming
              </span>
            )}
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white">{event.title}</h1>
          <p className="text-xs text-neutral-400 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <CalendarDaysIcon className="w-3.5 h-3.5 text-blue-400" />
              {event.date}
            </span>
            <span>&bull;</span>
            <span className="inline-flex items-center gap-1">
              <ClockIcon className="w-3.5 h-3.5 text-blue-400" />
              {event.time}
            </span>
            <span>&bull;</span>
            <span className="inline-flex items-center gap-1">
              <MapPinIcon className="w-3.5 h-3.5 text-blue-400" />
              {event.location}
            </span>
          </p>
        </div>

        {event.image && (
          <div className="relative w-36 h-24 rounded-2xl overflow-hidden border border-neutral-800 shrink-0 bg-neutral-900">
            {event.image.startsWith("data:") || event.image.startsWith("/api/") ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={event.image}
                alt={event.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <Image
                src={event.image}
                alt={event.title}
                fill
                sizes="144px"
                className="object-cover"
              />
            )}
          </div>
        )}
      </div>

      {/* Event Details Content */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-neutral-950 border border-neutral-800 shadow-xl text-neutral-100 rounded-3xl md:col-span-2">
          <CardHeader>
            <CardTitle className="text-base font-bold text-white">Event Overview &amp; Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 block mb-1.5">
                Short Description
              </span>
              <p className="text-sm text-neutral-200 leading-relaxed whitespace-pre-line">
                {event.description}
              </p>
            </div>

            {event.content && (
              <div className="pt-4 border-t border-neutral-800">
                <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 block mb-1.5">
                  Curriculum &amp; Detailed Content
                </span>
                <p className="text-sm text-neutral-300 leading-relaxed whitespace-pre-line">
                  {event.content}
                </p>
              </div>
            )}

            {(() => {
              const sectionType = normalizeAttendSectionType(event.attendSectionType);
              const isWhyAttend = sectionType === "WHY_ATTEND";
              const customItems = parseAttendItems(event.attendItems);
              const displayItems =
                customItems.length > 0
                  ? customItems
                  : isWhyAttend
                  ? []
                  : DEFAULT_WHO_SHOULD_ATTEND;

              return (
                <div className="pt-4 border-t border-neutral-800">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 inline-flex items-center gap-1.5">
                      {isWhyAttend ? (
                        <SparklesIcon className="w-3.5 h-3.5 text-blue-400" />
                      ) : (
                        <UserGroupIcon className="w-3.5 h-3.5 text-blue-400" />
                      )}
                      <span>{getAttendSectionLabel(sectionType)}</span>
                    </span>
                    {customItems.length === 0 && !isWhyAttend && (
                      <span className="text-[10px] text-neutral-500">Using default tags</span>
                    )}
                  </div>

                  {displayItems.length === 0 ? (
                    <p className="text-xs text-neutral-500">
                      No &ldquo;Why Attend&rdquo; items configured yet.
                    </p>
                  ) : isWhyAttend ? (
                    <div className="space-y-2 rounded-xl bg-neutral-900/70 border border-neutral-800 p-3.5">
                      {displayItems.map((item, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-xs text-neutral-200">
                          <CheckCircleIcon className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {displayItems.map((item, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1 rounded-lg bg-blue-950/70 text-blue-300 text-xs font-semibold border border-blue-800/60"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}
          </CardContent>
        </Card>

        <Card className="bg-neutral-950 border border-neutral-800 shadow-xl text-neutral-100 rounded-3xl">
          <CardHeader>
            <CardTitle className="text-sm font-bold text-white flex items-center gap-2">
              <VideoCameraIcon className="w-4 h-4 text-blue-400" />
              <span>Webinar Access Link</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {event.webinarLink ? (
              <div className="space-y-3">
                <div className="p-3 rounded-xl bg-neutral-900 border border-neutral-800 text-xs font-mono text-neutral-300 break-all">
                  {event.webinarLink}
                </div>
                <a
                  href={event.webinarLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors"
                >
                  <span>Open Webinar Link</span>
                  <ArrowTopRightOnSquareIcon className="w-3.5 h-3.5" />
                </a>
              </div>
            ) : (
              <p className="text-xs text-neutral-500">No webinar URL configured yet.</p>
            )}
          </CardContent>
        </Card>

        <Card className="bg-neutral-950 border border-neutral-800 shadow-xl text-neutral-100 rounded-3xl">
          <CardHeader>
            <CardTitle className="text-sm font-bold text-white flex items-center gap-2">
              <ChatBubbleLeftRightIcon className="w-4 h-4 text-emerald-400" />
              <span>Registrant WhatsApp Group</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {event.whatsappGroupLink ? (
              <div className="space-y-3">
                <div className="p-3 rounded-xl bg-neutral-900 border border-neutral-800 text-xs font-mono text-neutral-300 break-all">
                  {event.whatsappGroupLink}
                </div>
                <a
                  href={event.whatsappGroupLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
                >
                  <span>Open WhatsApp Invite</span>
                  <ArrowTopRightOnSquareIcon className="w-3.5 h-3.5" />
                </a>
              </div>
            ) : (
              <p className="text-xs text-neutral-500">No WhatsApp group link configured.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
