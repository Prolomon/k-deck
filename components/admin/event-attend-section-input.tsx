"use client";

import React from "react";
import {
  CheckCircleIcon,
  SparklesIcon,
  UserGroupIcon,
} from "@heroicons/react/24/outline";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  AttendSectionType,
  parseAttendItems,
} from "@/lib/event-attend";

interface EventAttendSectionInputProps {
  sectionType: AttendSectionType;
  itemsText: string;
  onSectionTypeChange: (type: AttendSectionType) => void;
  onItemsTextChange: (text: string) => void;
}

export function EventAttendSectionInput({
  sectionType,
  itemsText,
  onSectionTypeChange,
  onItemsTextChange,
}: EventAttendSectionInputProps) {
  const isWhyAttend = sectionType === "WHY_ATTEND";
  const parsedItems = parseAttendItems(itemsText);

  return (
    <div className="p-4 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <Label className="text-xs font-bold uppercase tracking-wider text-white block">
            Audience / Attendance Highlight Section
          </Label>
          <p className="text-[11px] text-neutral-400 mt-0.5">
            Choose whether to display &ldquo;Who Should Attend&rdquo; or &ldquo;Why Attend&rdquo; on the public /events page.
          </p>
        </div>

        <div
          role="radiogroup"
          aria-label="Attend section heading"
          className="inline-flex items-center p-1 rounded-xl bg-neutral-950 border border-neutral-800 self-start sm:self-auto"
        >
          <button
            type="button"
            role="radio"
            aria-checked={!isWhyAttend}
            onClick={() => onSectionTypeChange("WHO_SHOULD_ATTEND")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              !isWhyAttend
                ? "bg-blue-600 text-white shadow-xs"
                : "text-neutral-400 hover:text-neutral-200"
            }`}
          >
            <UserGroupIcon className="w-3.5 h-3.5" />
            <span>Who Should Attend</span>
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={isWhyAttend}
            onClick={() => onSectionTypeChange("WHY_ATTEND")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              isWhyAttend
                ? "bg-blue-600 text-white shadow-xs"
                : "text-neutral-400 hover:text-neutral-200"
            }`}
          >
            <SparklesIcon className="w-3.5 h-3.5" />
            <span>Why Attend</span>
          </button>
        </div>
      </div>

      <div className="space-y-1.5 pt-2 border-t border-neutral-800">
        <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
          {isWhyAttend
            ? "Why Attend Points (One per line)"
            : "Who Should Attend (One audience group per line)"}
        </Label>
        <Textarea
          rows={4}
          value={itemsText}
          onChange={(e) => onItemsTextChange(e.target.value)}
          placeholder={
            isWhyAttend
              ? "Gain practical strategies to protect business cash flow\nGet direct answers from chartered accountants & tax advisors\nReceive actionable templates and compliance checklists"
              : "Business Owners & CEOs\nEntrepreneurs & Founders\nFinance Managers & Accountants\nStartups & Growing SMEs"
          }
          className="bg-neutral-900 border-neutral-800 text-white text-xs resize-y"
        />
        <p className="text-[11px] text-neutral-400">
          {isWhyAttend
            ? "Enter one reason per line. These will appear as key highlights under 'Why Attend' on /events."
            : "Enter one audience role/group per line. Leave blank to use the default audience tags on /events."}
        </p>
      </div>

      {parsedItems.length > 0 && (
        <div className="pt-2 border-t border-neutral-800/80 space-y-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block">
            Preview ({parsedItems.length} {parsedItems.length === 1 ? "item" : "items"})
          </span>
          {isWhyAttend ? (
            <div className="space-y-1.5 rounded-xl bg-neutral-950/70 border border-neutral-800 p-3">
              {parsedItems.map((item, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs text-neutral-200">
                  <CheckCircleIcon className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {parsedItems.map((item, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 rounded-lg bg-blue-950/70 text-blue-300 text-[11px] font-semibold border border-blue-800/60"
                >
                  {item}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
