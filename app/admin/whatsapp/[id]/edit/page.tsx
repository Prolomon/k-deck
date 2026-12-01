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

interface WhatsAppGroup {
  id: string;
  name: string;
  atsLevel: string;
  inviteUrl: string;
  description: string | null;
  isActive: boolean;
}

export default function EditWhatsAppGroupPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [group, setGroup] = useState<WhatsAppGroup | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    atsLevel: "ATS 1",
    inviteUrl: "",
    description: "",
    isActive: true,
  });

  const { notification, showSuccess, showError, clearNotification } =
    useAdminNotification();

  useEffect(() => {
    const fetchGroup = async () => {
      try {
        const res = await fetch(`/api/whatsapp/${id}`);
        if (!res.ok) throw new Error("WhatsApp group not found");
        const data: WhatsAppGroup = await res.json();
        setGroup(data);
        setFormData({
          name: data.name,
          atsLevel: data.atsLevel,
          inviteUrl: data.inviteUrl,
          description: data.description || "",
          isActive: data.isActive,
        });
      } catch (err) {
        console.error(err);
        showError("Unable to load WhatsApp group configuration.");
      } finally {
        setLoading(false);
      }
    };

    fetchGroup();
  }, [id]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.atsLevel || !formData.inviteUrl) {
      showError("Please complete all required fields.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/whatsapp/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to update WhatsApp group");
      }

      showSuccess(`WhatsApp group "${formData.name}" updated successfully.`);
      setTimeout(() => {
        router.push(`/admin/whatsapp/${id}`);
      }, 600);
    } catch (err: unknown) {
      const error = err as Error;
      showError(error.message || "Failed to save WhatsApp group updates");
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-neutral-400 flex items-center justify-center gap-2 text-sm">
        <ArrowPathIcon className="w-5 h-5 animate-spin text-emerald-400" />
        <span>Loading WhatsApp group editor...</span>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-white">WhatsApp Group Not Found</h2>
        <p className="text-neutral-400 text-xs">The requested WhatsApp configuration does not exist or was deleted.</p>
        <Link href="/admin/whatsapp" className="text-xs text-emerald-400 underline">
          &larr; Back to WhatsApp Configurations
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      <NotificationBanner notification={notification} onClose={clearNotification} />

      <div className="flex items-center justify-between gap-4">
        <Link
          href={`/admin/whatsapp/${id}`}
          className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-400 hover:text-white transition-colors"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          <span>Back to Group Details</span>
        </Link>
      </div>

      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
          Edit WhatsApp Group
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
          {group.name}
        </h1>
      </div>

      <Card className="bg-neutral-950 border border-neutral-800 shadow-xl text-neutral-100 rounded-3xl">
        <CardHeader>
          <CardTitle className="text-base font-bold text-white">Edit Cohort Routing Settings</CardTitle>
          <CardDescription className="text-xs text-neutral-400">
            Update group name, target stage, invite link, instructions, or active visibility.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-5">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                Group Name / Title *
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
                className="bg-neutral-900 border-neutral-800 text-white text-xs resize-none"
              />
            </div>

            <div className="pt-1">
              <label className="flex items-center gap-2 cursor-pointer text-xs text-neutral-300">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="rounded border-neutral-800 bg-neutral-900 text-emerald-500 focus:ring-emerald-500/20"
                />
                <span>Active (Automatically sent to enrolling trainees for this stage)</span>
              </label>
            </div>

            <div className="pt-4 border-t border-neutral-800 flex items-center justify-end gap-3">
              <Link href={`/admin/whatsapp/${id}`}>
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
                disabled={saving}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs h-10 px-6 cursor-pointer"
              >
                {saving ? (
                  <>
                    <ArrowPathIcon className="w-4 h-4 animate-spin mr-2" />
                    <span>Saving Updates...</span>
                  </>
                ) : (
                  <span>Save Changes</span>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
