/** Formats a percentage with at most one decimal place: 85 -> "85%", 82.94 -> "82.9%". */
export function formatPercent(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  const safe = Object.is(rounded, -0) ? 0 : rounded;
  return `${Number.isInteger(safe) ? safe.toFixed(0) : safe.toFixed(1)}%`;
}

/** Whole number, rounded, without separators. Used by animated counters. */
export function formatInteger(value: number): string {
  return String(Math.round(value));
}

export function formatClassCount(count: number): string {
  return `${count} ${count === 1 ? "class" : "classes"}`;
}

/** Formats an ISO timestamp as local time, for example "10:42 am". */
export function formatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
}

/** One or two letters from a student name, for the monogram. */
export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
