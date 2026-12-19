import assert from "node:assert/strict";
import { test } from "node:test";
import "./resolve-hooks.mjs";

const { computeSgpa, computeCgpa, round2, DEFAULT_SCALE, MANUAL } = await import(
  "../lib/academics.ts"
);

let next = 0;
const course = (credits, grade, points = "") => ({
  id: String(next++),
  name: "",
  code: "",
  credits,
  grade,
  points,
});
const semester = (number, sgpa, credits, extra = {}) => ({
  id: String(next++),
  semester: number,
  sgpa,
  credits,
  ...extra,
});
const sgpa = (courses, scale = DEFAULT_SCALE) => computeSgpa(courses, scale);

test("default scale matches the 2022-23 regulations", () => {
  assert.deepEqual(DEFAULT_SCALE, {
    O: 10, "A+": 9, A: 8, "B+": 7, B: 6, C: 5, P: 4, F: 0, DX: 0,
  });
});

test("SGPA is weighted by credits, not a plain average", () => {
  const result = sgpa([course("4", "O"), course("1", "P")]);
  assert.equal(result.sgpa, 8.8); // a plain average would be 7
  assert.equal(result.credits, 5);
});

test("adding and removing courses changes the result", () => {
  const rows = [course("3", "A"), course("3", "B")];
  assert.equal(sgpa(rows).sgpa, 7);
  rows.push(course("2", "O"));
  assert.equal(sgpa(rows).sgpa, 7.75);
  assert.equal(sgpa(rows.slice(1)).sgpa, 7.6);
});

test("failed courses count in SGPA and are left out of the CGPA figures", () => {
  const result = sgpa([course("4", "A"), course("4", "F")]);
  assert.deepEqual(
    [result.sgpa, result.credits, result.passedSgpa, result.passedCredits],
    [4, 8, 8, 4],
  );
});

test("manual grade points, including decimals", () => {
  assert.equal(sgpa([course("1.5", MANUAL, "8.5"), course("2.5", MANUAL, "6.25")]).sgpa, 7.09);
});

test("an edited scale is used", () => {
  assert.equal(sgpa([course("3", "A")], { ...DEFAULT_SCALE, A: 8.5 }).sgpa, 8.5);
});

test("invalid or missing values give no result and say why", () => {
  for (const bad of [
    course("", "A"), course("-1", "A"), course("abc", "A"), course("31", "A"),
    course("3", ""), course("3", "Z"), course("3", MANUAL, ""), course("3", MANUAL, "10.5"),
  ]) {
    const result = sgpa([course("4", "O"), bad]);
    assert.equal(result.sgpa, null);
    assert.ok(result.errors[bad.id]);
  }
});

test("blank rows are ignored and zero total credits give no result", () => {
  assert.equal(sgpa([course("4", "O"), course("", "")]).sgpa, 10);
  assert.equal(sgpa([course("0", "O")]).sgpa, null);
  assert.equal(sgpa([]).sgpa, null);
});

test("CGPA weights semesters by their credits", () => {
  const result = computeCgpa([semester(1, "9", "24"), semester(2, "6", "12"), semester(3, "8", "20")]);
  assert.equal(result.cgpa, 8.0);
  assert.equal(result.credits, 56);
  assert.equal(computeCgpa([semester(1, "9", "24"), semester(2, "6", "12")]).cgpa, 8);
});

test("a saved semester uses its figures without failed courses", () => {
  const records = [semester(1, "4", "8", { cgpaGpa: 8, cgpaCredits: 4 }), semester(2, "6", "4")];
  assert.deepEqual([computeCgpa(records).cgpa, computeCgpa(records).credits], [7, 8]);
});

test("CGPA rejects bad, duplicate and zero-credit semesters", () => {
  for (const records of [
    [semester(1, "11", "20")], [semester(1, "", "20")], [semester(1, "8", "0")],
    [semester(1, "8", "")], [semester(1, "8", "20"), semester(1, "7", "20")],
  ]) {
    assert.equal(computeCgpa(records).cgpa, null);
    assert.ok(Object.keys(computeCgpa(records).errors).length > 0);
  }
  assert.equal(computeCgpa([]).cgpa, null);
});

test("rounding is to two places with halves up", () => {
  assert.equal(round2(1.005), 1.01);
  assert.equal(round2(8.344), 8.34);
  assert.equal(round2(8.345), 8.35);
});
