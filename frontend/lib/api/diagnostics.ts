import { API_CONFIG } from "./config";

/**
 * Response diagnostics for local integration work.
 *
 * The summary keeps only key names, value types and array lengths.
 * Every value (names, USN, dates, marks) is removed, so the output is safe
 * to copy into a bug report. It is never printed in production builds.
 */
const MAX_DEPTH = 4;
const MAX_KEYS = 60;

export function summarizeShape(value: unknown, depth = 0): unknown {
  if (value === null) return "null";

  if (Array.isArray(value)) {
    if (depth >= MAX_DEPTH) return `array(len=${value.length})`;
    return {
      type: "array",
      length: value.length,
      item: value.length > 0 ? summarizeShape(value[0], depth + 1) : null,
    };
  }

  switch (typeof value) {
    case "string":
      return `string(len=${value.length})`;
    case "number":
      return "number";
    case "boolean":
      return "boolean";
    case "object": {
      if (depth >= MAX_DEPTH) return "object";
      const record = value as Record<string, unknown>;
      const allKeys = Object.keys(record);
      const out: Record<string, unknown> = {};
      for (const key of allKeys.slice(0, MAX_KEYS)) {
        out[key] = summarizeShape(record[key], depth + 1);
      }
      if (allKeys.length > MAX_KEYS) {
        out["…"] = `${allKeys.length - MAX_KEYS} more keys`;
      }
      return out;
    }
    default:
      return typeof value;
  }
}

/** Dev-only log. Does nothing unless diagnostics are on and the build is not production. */
export function logResponseShape(raw: unknown): void {
  if (!API_CONFIG.diagnosticsEnabled) return;
  console.info("[attendance] response shape (values removed)", JSON.stringify(summarizeShape(raw)));
}

/** Dev-only log of status, content type and body length. No values, no credentials. */
export function logResponseMeta(meta: {
  status: number;
  contentType: string;
  bodyLength: number;
}): void {
  if (!API_CONFIG.diagnosticsEnabled) return;
  console.info(
    "[attendance] response meta",
    JSON.stringify({
      status: meta.status,
      contentType: meta.contentType || "(none)",
      bodyLength: meta.bodyLength,
    }),
  );
}
