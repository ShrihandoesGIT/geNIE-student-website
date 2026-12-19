#!/usr/bin/env node
/**
 * Local response-shape inspector for POST /attendance.
 *
 * Purpose: show the STRUCTURE of a genuine backend reply so the mapper in
 * lib/api/mapper.ts can be written from real data instead of guesses.
 *
 * Safety:
 * - Prints key names, value types and array lengths only. All values are removed.
 * - Never prints the request body, credentials, or raw student records.
 * - Never writes a file. Nothing is saved anywhere.
 *
 * Usage (Git Bash or any terminal):
 *   npm run inspect:attendance
 *   The script asks for USN, date of birth and last four digits. Input is hidden.
 *
 * Optional environment variables:
 *   NIE_USN, NIE_DOB, NIE_LAST4, NIE_ID_TYPE (default "1")
 *   NIE_API_BASE_URL (default https://nie-attendance-api.onrender.com)
 *   NIE_TIMEOUT_MS (default 120000)
 *
 * Share only the printed shape. Never share credentials or raw JSON.
 */
import { createInterface } from "node:readline";

const BASE_URL = (process.env.NIE_API_BASE_URL || "https://nie-attendance-api.onrender.com").replace(
  /\/+$/,
  "",
);
const TIMEOUT_MS = Number(process.env.NIE_TIMEOUT_MS) || 120_000;
const MAX_DEPTH = 5;
const MAX_KEYS = 80;

function summarizeShape(value, depth = 0) {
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
      const keys = Object.keys(value);
      const out = {};
      for (const key of keys.slice(0, MAX_KEYS)) {
        out[key] = summarizeShape(value[key], depth + 1);
      }
      if (keys.length > MAX_KEYS) out["…"] = `${keys.length - MAX_KEYS} more keys`;
      return out;
    }
    default:
      return typeof value;
  }
}

function promptPlain(question) {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: false });
    process.stdout.write(question);
    rl.once("line", (line) => {
      rl.close();
      resolve(line.trim());
    });
  });
}

function promptHidden(question) {
  return new Promise((resolve) => {
    const stdin = process.stdin;
    if (!stdin.isTTY) {
      promptPlain(question).then(resolve);
      return;
    }
    process.stdout.write(question);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");
    let value = "";
    const cleanup = () => {
      stdin.removeListener("data", onData);
      stdin.setRawMode(false);
      stdin.pause();
    };
    const onData = (chunk) => {
      if (chunk === "\u0003") {
        cleanup();
        process.stdout.write("\n");
        process.exit(130);
      }
      if (chunk === "\r" || chunk === "\n") {
        cleanup();
        process.stdout.write("\n");
        resolve(value.trim());
        return;
      }
      if (chunk === "\u007f" || chunk === "\b") {
        value = value.slice(0, -1);
        return;
      }
      if (chunk >= " ") value += chunk;
    };
    stdin.on("data", onData);
  });
}

function fail(message) {
  console.error(`\n${message}`);
  process.exit(1);
}

async function main() {
  console.log("Attendance response shape inspector");
  console.log("Only key names, types and lengths are printed. No values are shown or saved.\n");

  const usn = (process.env.NIE_USN || (await promptPlain("USN (10 characters): "))).toUpperCase();
  const dob = process.env.NIE_DOB || (await promptPlain("Date of birth (YYYY-MM-DD): "));
  const last4 = process.env.NIE_LAST4 || (await promptHidden("Last four digits (hidden): "));
  const idType = process.env.NIE_ID_TYPE || "1";

  if (!/^[A-Z0-9]{10}$/.test(usn)) fail("USN must be 10 letters or numbers.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dob)) fail("Date of birth must use YYYY-MM-DD.");
  if (!/^\d{4}$/.test(last4)) fail("Last four digits must be exactly four digits.");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const started = Date.now();

  let response;
  try {
    response = await fetch(`${BASE_URL}/attendance`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ usn, dob, last4, id_type: idType }),
      signal: controller.signal,
    });
  } catch (error) {
    clearTimeout(timer);
    const aborted = error instanceof Error && error.name === "AbortError";
    fail(
      aborted
        ? `No reply within ${TIMEOUT_MS / 1000} s. The free server may still be waking up. Run the script again.`
        : "Could not reach the backend. Check your internet connection and the base URL.",
    );
  }

  const elapsedMs = Date.now() - started;
  let body = "";
  try {
    body = await response.text();
  } catch {
    clearTimeout(timer);
    fail("The reply broke off before it finished.");
  }
  clearTimeout(timer);

  console.log(`\nStatus: ${response.status} ${response.statusText}`);
  console.log(`Time: ${(elapsedMs / 1000).toFixed(1)} s (includes any cold start)`);
  console.log(`Content-Type: ${response.headers.get("content-type") ?? "(none)"}`);
  console.log(`Body length: ${body.length} characters`);

  if (!body.trim()) {
    console.log("\nResult: empty body.");
    if (!response.ok) console.log("Non-2xx status with an empty body.");
    process.exit(0);
  }

  let json;
  try {
    json = JSON.parse(body);
  } catch {
    console.log("\nResult: the body is not JSON. Raw content is not printed.");
    process.exit(0);
  }

  console.log("\nResponse shape (values removed):");
  console.log(JSON.stringify(summarizeShape(json), null, 2));

  if (!response.ok) {
    console.log("\nThe server returned an error status. If this is 401/403, check the details you entered.");
  } else {
    console.log("\nPaste the response shape above into the chat so the mapper can be written.");
  }
}

main().catch((error) => {
  fail(`Unexpected problem: ${error instanceof Error ? error.name : "unknown"}`);
});
