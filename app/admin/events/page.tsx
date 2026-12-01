"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  PlusIcon,
  TrashIcon,
  ArrowPathIcon,
  PencilSquareIcon,
  EyeIcon,
} from "@heroicons/react/24/outline";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import {
  ConfirmDeleteModal,
  NotificationBanner,
  useAdminNotification,
} from "@/components/admin/admin-feedback";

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
  image: string | null;
  isFree: boolean;
  amount: number;
  isPast: boolean;
  whatsappGroupLink: string | null;
}

export default function AdminEventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Deletion Confirmation Modal State
  const [deleteTarget, setDeleteTarget] = useState<EventItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Admin Notification Banner
  const { notification, showSuccess, showError, showWarn, clearNotification } =
    useAdminNotification();

  const fetchEvents = async (isManualRefresh = false) => {
    try {
      const res = await fetch("/api/events?filter=all");
      if (res.ok) {
        const data = await res.json();
        setEvents(data);
        if (isManualRefresh) {
          showSuccess("Events list refreshed successfully.");
        }
      }
    } catch (err) {
      console.error("Error fetching events:", err);
      showError("Unable to fetch events list.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const confirmDeleteEvent = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);

    try {
      const res = await fetch(`/api/events/${deleteTarget.id}`, { method: "DELETE" });
      if (res.ok) {
        setEvents(events.filter((e) => e.id !== deleteTarget.id));
        showWarn(`Event "${deleteTarget.title}" and registrations deleted.`);
        setDeleteTarget(null);
      } else {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete event");
      }
    } catch (err: unknown) {
      const error = err as Error;
      showError(error.message || "Failed to delete event");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Toast Notification Banner */}
      <NotificationBanner
        notification={notification}
        onClose={clearNotification}
      />

      {/* Confirmation Modal */}
      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        title="Confirm Event Deletion"
        description="Are you sure you want to permanently delete this masterclass event? All attendee registrations and webinar reminder queue logs linked to this event will also be removed."
        itemName={deleteTarget ? `${deleteTarget.title} (${deleteTarget.date})` : undefined}
        confirmLabel="Yes, Delete Event"
        isDeleting={isDeleting}
        onConfirm={confirmDeleteEvent}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
            Events &amp; Webinars
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Event Management
          </h1>
          <p className="text-sm text-neutral-400 mt-1">
            Create upcoming webinars, configure free or paid pricing with Paystack, and inspect attendee lists.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => {
              setLoading(true);
              fetchEvents(true);
            }}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-200 hover:bg-neutral-800 hover:text-white font-semibold text-xs shadow-xs transition-colors cursor-pointer disabled:opacity-60"
            title="Refresh events list"
          >
            <ArrowPathIcon className={`w-3.5 h-3.5 text-neutral-400 ${loading ? "animate-spin text-blue-400" : ""}`} />
            <span>{loading ? "Refreshing..." : "Refresh"}</span>
          </button>

          <Link
            href="/admin/events/new"
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-xl font-semibold text-xs shadow-md shadow-blue-600/30 hover:bg-blue-500 transition-colors"
          >
            <PlusIcon className="w-4 h-4" />
            <span>Add New Event</span>
          </Link>
        </div>
      </div>

      {/* Events Table */}
      <div className="bg-neutral-950 rounded-3xl p-6 sm:p-8 border border-neutral-800/90 shadow-xl">
        <Table>
          <TableHeader className="bg-neutral-900/90">
            <TableRow className="border-neutral-800 hover:bg-transparent">
              <TableHead className="py-3.5 px-4 font-bold text-neutral-300 uppercase tracking-wider text-[11px]">Event Title</TableHead>
              <TableHead className="py-3.5 px-4 font-bold text-neutral-300 uppercase tracking-wider text-[11px]">Category</TableHead>
              <TableHead className="py-3.5 px-4 font-bold text-neutral-300 uppercase tracking-wider text-[11px]">Date &amp; Time</TableHead>
              <TableHead className="py-3.5 px-4 font-bold text-neutral-300 uppercase tracking-wider text-[11px]">Pricing</TableHead>
              <TableHead className="py-3.5 px-4 font-bold text-neutral-300 uppercase tracking-wider text-[11px]">Status</TableHead>
              <TableHead className="py-3.5 px-4 font-bold text-neutral-300 uppercase tracking-wider text-[11px] text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-neutral-800/70">
            {events.length > 0 ? (
              events.map((evt) => (
                <TableRow key={evt.id} className="hover:bg-neutral-900/50 border-neutral-800/70 transition-colors">
                  <TableCell className="py-4 px-4 font-bold text-white max-w-xs">
                    <Link
                      href={`/admin/events/${evt.id}`}
                      className="text-white hover:text-blue-400 font-bold transition-colors block truncate"
                      title="View event details"
                    >
                      {evt.title}
                    </Link>
                    <div className="text-[11px] text-neutral-400 font-normal line-clamp-1">
                      {evt.location}
                    </div>
                  </TableCell>
                  <TableCell className="py-4 px-4">
                    <span className="px-2.5 py-1 rounded-md bg-neutral-900 border border-neutral-800 text-neutral-300 font-semibold text-[11px]">
                      {evt.category}
                    </span>
                  </TableCell>
                  <TableCell className="py-4 px-4 text-neutral-300">
                    <div className="text-white font-medium">{evt.date}</div>
                    <div className="text-[11px] text-neutral-400">{evt.time}</div>
                  </TableCell>
                  <TableCell className="py-4 px-4">
                    {evt.isFree ? (
                      <span className="px-2.5 py-1 rounded-full bg-emerald-950/70 border border-emerald-800/60 text-emerald-300 font-bold text-[10px]">
                        Free
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full bg-blue-950/70 border border-blue-800/60 text-blue-300 font-bold text-[10px]">
                        ₦{evt.amount.toLocaleString()}
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="py-4 px-4">
                    {evt.isPast ? (
                      <span className="px-2 py-0.5 rounded-md bg-neutral-900 border border-neutral-800 text-neutral-400 font-semibold text-[10px]">
                        Past Event
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-md bg-emerald-950/70 border border-emerald-800/60 text-emerald-300 font-semibold text-[10px]">
                        Upcoming
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="py-4 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        href={`/admin/events/${evt.id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-200 hover:text-white hover:bg-neutral-800 font-semibold text-xs transition-colors"
                        title="View event details"
                      >
                        <EyeIcon className="w-3.5 h-3.5" />
                        <span>View</span>
                      </Link>
                      <Link
                        href={`/admin/events/${evt.id}/edit`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-blue-400 hover:text-blue-300 hover:bg-neutral-800 font-semibold text-xs transition-colors"
                        title="Edit event"
                      >
                        <PencilSquareIcon className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </Link>
                      <button
                        onClick={() => setDeleteTarget(evt)}
                        className="p-1.5 rounded-lg text-rose-400 hover:text-rose-300 hover:bg-rose-950/30 transition-colors cursor-pointer"
                        title="Delete Event"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow className="border-neutral-800">
                <TableCell colSpan={6} className="py-8 text-center text-neutral-500 text-xs">
                  No events registered. Click &quot;Add New Event&quot; above to create one.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
