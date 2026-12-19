/** API layer tests with a stubbed fetch and made-up data. Run: npm test */
import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import "./resolve-hooks.mjs";

const { fetchAttendance } = await import("../lib/api/attendanceService.ts");
const { validateCredentials } = await import("../lib/validation.ts");
const { buildSummary } = await import("../lib/attendance.ts");

const DETAILS = { usn: "TESTUSN001", dob: "2005-01-31", last4: "0000", id_type: "1" };
const SUBJECT = {
  course_code: "XX301",
  course_name: "Sample Theory",
  present: 34,
  absent: 6,
  conducted: 40,
  percentage: 85.0,
};
const SUCCESS = { usn: "TESTUSN001", subjects: [SUBJECT] };

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

const json = (body, status = 200) => () =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
const page = (status, body = "<html>gateway</html>") => () =>
  new Response(body, { status, headers: { "content-type": "text/html" } });
const offline = () => {
  throw new TypeError("fetch failed");
};

/** Each reply is used once; the last one repeats. Returns the request log. */
function serve(...replies) {
  const calls = [];
  globalThis.fetch = async (url, init) => {
    calls.push({ url, body: JSON.parse(init.body) });
    return replies[Math.min(calls.length, replies.length) - 1]();
  };
  return calls;
}

async function rejects(code, reply, expectedCalls = 1) {
  const calls = serve(reply);
  await assert.rejects(fetchAttendance(DETAILS), (error) => {
    assert.equal(error.code, code);
    return true;
  });
  assert.equal(calls.length, expectedCalls);
}

test("maps a successful reply and sends the exact request body", async () => {
  const calls = serve(json(SUCCESS));
  const data = await fetchAttendance(DETAILS);
  assert.deepEqual(calls[0].body, DETAILS);
  assert.deepEqual(data.student, { usn: "TESTUSN001" });
  assert.deepEqual(data.subjects, [
    { code: "XX301", name: "Sample Theory", attended: 34, conducted: 40 },
  ]);
  assert.equal(data.source, "live");
});

test("accepts an empty subject list", async () => {
  serve(json({ usn: "TESTUSN001", subjects: [] }));
  assert.deepEqual((await fetchAttendance(DETAILS)).subjects, []);
});

test("accepts a subject with no classes yet", async () => {
  serve(json({ ...SUCCESS, subjects: [{ ...SUBJECT, present: 0, conducted: 0 }] }));
  const summary = buildSummary((await fetchAttendance(DETAILS)).subjects, 85);
  assert.equal(summary.status, "none");
});

test("only the three backend verification values are allowed", () => {
  for (const id_type of ["1", "2", "5"]) {
    assert.equal(validateCredentials({ ...DETAILS, id_type }), null);
  }
  for (const id_type of ["", "3", "father"]) {
    assert.notEqual(validateCredentials({ ...DETAILS, id_type }), null);
  }
});

test("rejected details are reported and not retried", async () => {
  const body = { error: "Login failed: the portal did not accept the USN and date of birth." };
  await rejects("INVALID_CREDENTIALS", json(body, 401));
});

test("a backend validation error is not retried", async () => {
  await rejects("HTTP_CLIENT_ERROR", json({ error: "Invalid id_type." }, 400));
});

test("rate limiting and portal errors have their own messages and are not retried", async () => {
  await rejects("RATE_LIMITED", json({ error: "Too many attempts.", code: "RATE_LIMITED" }, 429));
  for (const [code, status] of [
    ["PORTAL_CHANGED", 502],
    ["SESSION_EXPIRED", 502],
    ["PORTAL_UNREACHABLE", 502],
    ["PORTAL_TIMEOUT", 504],
  ]) {
    await rejects("PORTAL_UNAVAILABLE", json({ error: "Portal problem.", code }, status));
  }
});

test("failures that may follow a sign-in are not retried", async () => {
  await rejects("NETWORK_ERROR", offline);
  await rejects("BACKEND_WAKING_UP", page(502));
  await rejects("BACKEND_UNAVAILABLE", page(504));
});

test("a waking server is retried once, then succeeds", async () => {
  const calls = serve(page(503), json(SUCCESS));
  assert.equal((await fetchAttendance(DETAILS)).subjects.length, 1);
  assert.equal(calls.length, 2);
});

test("a server that stays down is tried twice only", async () => {
  await rejects("BACKEND_WAKING_UP", page(503), 2);
});

test("a slow reply within the limit succeeds", async () => {
  serve(() => new Promise((resolve) => setTimeout(() => resolve(json(SUCCESS)()), 100)));
  assert.equal((await fetchAttendance(DETAILS, { timeoutMs: 2_000 })).subjects.length, 1);
});

test("a reply slower than the limit times out", async () => {
  globalThis.fetch = (_url, init) =>
    new Promise((_resolve, reject) => {
      init.signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")));
    });
  await assert.rejects(fetchAttendance(DETAILS, { timeoutMs: 50 }), { code: "REQUEST_TIMEOUT" });
});

test("non-JSON and empty replies are reported", async () => {
  await rejects("NON_JSON_RESPONSE", page(200));
  await rejects("EMPTY_ATTENDANCE", json({}));
});

test("an unknown shape is not displayed", async () => {
  await rejects("UNSUPPORTED_RESPONSE", json({ attendance: [] }));
  await rejects("UNSUPPORTED_RESPONSE", json({ usn: "TESTUSN001", subjects: [null] }));
});

test("malformed subject values are not displayed", async () => {
  for (const change of [
    { present: "34" },
    { present: -1 },
    { present: 41 },
    { conducted: undefined },
    { course_name: "" },
  ]) {
    await rejects("INVALID_ATTENDANCE_DATA", json({ ...SUCCESS, subjects: [{ ...SUBJECT, ...change }] }));
  }
});

test("shows whatever courses are returned, in any number", async () => {
  for (const size of [1, 4, 11]) {
    const subjects = Array.from({ length: size }, (_, n) => ({
      ...SUBJECT,
      course_code: `Q-${n}`,
      course_name: n % 2 ? `Invented ${n} Laboratory` : `Invented ${n}`,
    }));
    serve(json({ usn: "TESTUSN001", subjects }));
    const data = await fetchAttendance(DETAILS);
    assert.deepEqual(data.subjects.map((s) => s.name), subjects.map((s) => s.course_name));
  }
});

test("unread courses are listed without numbers and left out of totals", async () => {
  const unread = {
    course_code: "XX302",
    course_name: "Sample Lab",
    attendance_available: false,
    present: null,
    conducted: null,
  };
  serve(json({ ...SUCCESS, subjects: [SUBJECT, unread] }));
  const data = await fetchAttendance(DETAILS);
  assert.deepEqual(data.unavailableSubjects, [{ code: "XX302", name: "Sample Lab" }]);
  assert.equal(data.subjects.length, 1);
  assert.equal(buildSummary(data.subjects, 85).conducted, 40);
});

test("null counts without the unavailable flag are rejected", async () => {
  await rejects(
    "INVALID_ATTENDANCE_DATA",
    json({ ...SUCCESS, subjects: [{ ...SUBJECT, present: null, conducted: null }] }),
  );
});

test("shows profile details only when the backend sends them", async () => {
  serve(json({ ...SUCCESS, semester: "5", branch: "Invented Engineering", academic_year: "2026-27" }));
  assert.deepEqual((await fetchAttendance(DETAILS)).student, {
    usn: "TESTUSN001",
    semester: "Semester 5",
    program: "Invented Engineering",
    academicYear: "2026-27",
  });
});

const { termOutlook, buildSubjectStats } = await import("../lib/attendance.ts");

test("keeps the remaining class count, including zero, and omits unknown", async () => {
  serve(json({ ...SUCCESS, subjects: [{ ...SUBJECT, still_to_go: 0 }] }));
  assert.equal((await fetchAttendance(DETAILS)).subjects[0].remaining, 0);
  serve(json({ ...SUCCESS, subjects: [{ ...SUBJECT, still_to_go: null }] }));
  assert.equal("remaining" in (await fetchAttendance(DETAILS)).subjects[0], false);
  await rejects("INVALID_ATTENDANCE_DATA", json({ ...SUCCESS, subjects: [{ ...SUBJECT, still_to_go: -1 }] }));
});

test("term outlook covers reachable, unreachable and unknown", () => {
  assert.deepEqual(termOutlook(34, 40, 10, 85), { mustAttend: 9, reachable: true, bestPercent: 88 });
  assert.deepEqual(termOutlook(10, 40, 10, 75), { mustAttend: 28, reachable: false, bestPercent: 40 });
  assert.equal(termOutlook(10, 40, undefined, 75), null);
  assert.equal(termOutlook(0, 0, 0, 75), null);
});

test("safe bunks and classes needed agree with a class-by-class count", () => {
  for (const target of [75, 85]) {
    for (let conducted = 1; conducted <= 60; conducted += 1) {
      for (let attended = 0; attended <= conducted; attended += 1) {
        let skip = 0;
        while (attended * 100 >= target * (conducted + skip + 1)) skip += 1;
        let need = 0;
        while ((attended + need) * 100 < target * (conducted + need)) need += 1;
        const stats = buildSubjectStats({ name: "x", attended, conducted }, target);
        assert.deepEqual([stats.safeBunks, stats.classesNeeded], [skip, need]);
      }
    }
  }
});
