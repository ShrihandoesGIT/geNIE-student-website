/**
 * DEMO ONLY. Stands in for the real attendance API so the full UI flow can be
 * reviewed without contacting the backend. Returns data marked source: "mock".
 */
import type { AttendanceCredentials, AttendanceData } from "@/lib/types";
import { MOCK_STUDENT, MOCK_SUBJECTS } from "./mockAttendance";

const MOCK_LATENCY_MS = 1_200;

function wait(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason ?? new DOMException("Aborted", "AbortError"));
      return;
    }
    let timer: ReturnType<typeof setTimeout>;
    const onAbort = () => {
      clearTimeout(timer);
      reject(signal?.reason ?? new DOMException("Aborted", "AbortError"));
    };
    timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

export async function fetchMockAttendance(
  _credentials: AttendanceCredentials,
  options: { signal?: AbortSignal } = {},
): Promise<AttendanceData> {
  await wait(MOCK_LATENCY_MS, options.signal);
  return {
    student: { ...MOCK_STUDENT },
    subjects: MOCK_SUBJECTS.map((subject) => ({ ...subject })),
    source: "mock",
    fetchedAt: new Date().toISOString(),
  };
}
