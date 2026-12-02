export type AttendSectionType = "WHO_SHOULD_ATTEND" | "WHY_ATTEND";

export const DEFAULT_ATTEND_SECTION_TYPE: AttendSectionType = "WHO_SHOULD_ATTEND";

export const DEFAULT_WHO_SHOULD_ATTEND: string[] = [
  "Business Owners & CEOs",
  "Entrepreneurs & Founders",
  "Finance Managers & Accountants",
  "Startups & Growing SMEs",
  "Consultants & ATS Candidates",
];

export function normalizeAttendSectionType(value: unknown): AttendSectionType {
  if (typeof value === "string") {
    const upper = value.trim().toUpperCase().replace(/[\s-]+/g, "_");
    if (upper === "WHY_ATTEND") return "WHY_ATTEND";
  }
  return "WHO_SHOULD_ATTEND";
}

export function parseAttendItems(input: unknown): string[] {
  if (Array.isArray(input)) {
    return input
      .map((item) =>
        typeof item === "string" ? item.replace(/^[\s•*\-–—]+/, "").trim() : ""
      )
      .filter(Boolean);
  }
  if (typeof input === "string") {
    return input
      .split(/\r?\n/)
      .map((line) => line.replace(/^[\s•*\-–—]+/, "").trim())
      .filter(Boolean);
  }
  return [];
}

export function getAttendSectionLabel(type?: string | null): string {
  return normalizeAttendSectionType(type) === "WHY_ATTEND"
    ? "Why Attend"
    : "Who Should Attend";
}
