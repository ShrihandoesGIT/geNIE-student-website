import assert from "node:assert/strict";
import { test } from "node:test";
import "./resolve-hooks.mjs";

const s = await import("../lib/academicStorage.ts");
const { computeCgpa, DEFAULT_SCALE } = await import("../lib/academics.ts");

/** A stand-in for localStorage. A new "page load" reuses the same map. */
function fakeStorage(entries = new Map()) {
  return {
    entries,
    get length() {
      return entries.size;
    },
    key: (i) => [...entries.keys()][i] ?? null,
    getItem: (k) => entries.get(k) ?? null,
    setItem: (k, v) => entries.set(k, String(v)),
    removeItem: (k) => entries.delete(k),
  };
}

const course = { id: "c1", name: "Invented", code: "XX1", credits: "4", grade: "manual", points: "8.5" };
const semester = { id: "s1", semester: 1, sgpa: "8.50", credits: "4", courses: [course] };
const add = (record) => (state) => ({ ...state, semesters: [...state.semesters, record] });
const ALICE = s.accountId("TESTUSN001");
const BOB = s.accountId("TESTUSN002");

test("semesters, subjects and grade points survive a reload", () => {
  const storage = fakeStorage();
  s.update(storage, ALICE, add(semester));
  const reloaded = s.load(fakeStorage(storage.entries), ALICE);
  assert.equal(reloaded.status, "ok");
  assert.deepEqual(reloaded.state.semesters, [semester]);
});

test("edit and delete persist, and CGPA stays credit weighted", () => {
  const storage = fakeStorage();
  s.update(storage, ALICE, add(semester));
  s.update(storage, ALICE, add({ id: "s2", semester: 2, sgpa: "6", credits: "12" }));
  assert.equal(computeCgpa(s.load(storage, ALICE).state.semesters).cgpa, 6.63);
  s.update(storage, ALICE, (state) => ({
    ...state,
    semesters: state.semesters.map((r) => (r.id === "s1" ? { ...r, courses: [] } : r)),
  }));
  assert.deepEqual(s.load(storage, ALICE).state.semesters[0].courses, []);
  s.update(storage, ALICE, (state) => ({ ...state, semesters: state.semesters.slice(1) }));
  assert.deepEqual(s.load(storage, ALICE).state.semesters.map((r) => r.semester), [2]);
});

test("accounts are separate and reset touches only one", () => {
  const storage = fakeStorage();
  s.update(storage, null, add(semester));
  s.update(storage, ALICE, add(semester));
  assert.deepEqual(s.load(storage, BOB).state.semesters, []);
  s.erase(storage, ALICE);
  assert.deepEqual(s.load(storage, ALICE).state.semesters, []);
  assert.equal(s.load(storage, null).state.semesters.length, 1);
});

test("the USN and any credential fields are never written", () => {
  const storage = fakeStorage();
  s.setOwner(storage, ALICE);
  const smuggled = { ...semester, dob: "2005-01-31", courses: [{ ...course, last4: "9999" }] };
  storage.setItem(s.storageKey(ALICE), JSON.stringify({ password: "x", semesters: [smuggled] }));
  s.update(storage, ALICE, (state) => state);
  const written = JSON.stringify([...storage.entries]);
  for (const value of ["TESTUSN001", "2005-01-31", "9999", "password"]) {
    assert.ok(!written.includes(value), value);
  }
});

test("first-version entries are kept", () => {
  const storage = fakeStorage();
  const old = { courses: [course], semesters: [{ id: "a", semester: 1, sgpa: "8", credits: "20" }], scale: DEFAULT_SCALE };
  storage.setItem("nie-attendance:academics", JSON.stringify(old));
  const loaded = s.load(storage, null);
  assert.equal(loaded.status, "ok");
  assert.deepEqual([loaded.state.courses, loaded.state.semesters], [old.courses, old.semesters]);
});

test("loading never writes, and damaged data is backed up before a change", () => {
  for (const raw of ["{", "5", '{"semesters":[{}]}', '{"courses":"x"}', '{"scale":{"O":99}}']) {
    const storage = fakeStorage(new Map([[s.storageKey(ALICE), raw]]));
    assert.equal(s.load(storage, ALICE).status, "damaged");
    assert.equal(storage.getItem(s.storageKey(ALICE)), raw);
    s.update(storage, ALICE, add(semester));
    const backup = [...storage.entries].find(([key]) => key.includes(":backup:"));
    assert.equal(backup[1], raw);
    s.erase(storage, ALICE);
    assert.equal(storage.length, 0);
  }
});

test("data from a newer version is never overwritten", () => {
  const raw = JSON.stringify({ version: 3, semesters: [] });
  const storage = fakeStorage(new Map([[s.storageKey(null), raw]]));
  assert.equal(s.update(storage, null, add(semester)).status, "newer");
  assert.equal(storage.getItem(s.storageKey(null)), raw);
});

test("a change applies to what another tab saved", () => {
  const storage = fakeStorage();
  s.update(storage, null, add(semester));
  s.update(storage, null, add({ ...semester, id: "s2", semester: 2 }));
  assert.equal(s.load(storage, null).state.semesters.length, 2);
});

test("the remembered account is cleared on log out and junk is ignored", () => {
  const storage = fakeStorage();
  s.setOwner(storage, ALICE);
  assert.equal(s.getOwner(storage), ALICE);
  s.setOwner(storage, null);
  assert.equal(s.getOwner(storage), null);
  storage.setItem("nie-attendance:academics:owner", "../x");
  assert.equal(s.getOwner(storage), null);
});
