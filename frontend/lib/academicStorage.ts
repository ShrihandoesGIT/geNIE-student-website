/**
 * Browser storage for academic records. Only the fields listed here are ever written:
 * never a password, date of birth or mobile digits.
 *
 * Records are kept apart per account in this browser. That is separation, not security:
 * anyone with access to the browser profile can read them.
 */
import {
  DEFAULT_SCALE,
  emptyState,
  GRADES,
  MAX_POINT,
  type AcademicState,
  type CourseEntry,
  type SemesterRecord,
} from "./academics";

const VERSION = 2;
/** The signed-out record. Same key as the first version, so existing entries stay. */
const BASE_KEY = "nie-attendance:academics";
/** Which account's records to show after a refresh. Cleared on log out. */
const OWNER_KEY = "nie-attendance:academics:owner";

export type StoreStatus = "ok" | "damaged" | "newer";

export interface Loaded {
  state: AcademicState;
  /** "damaged": some entries could not be read. "newer": saved by a later version, read only. */
  status: StoreStatus;
}

/**
 * A short fingerprint, so the USN is not stored in readable form (FNV-1a, 64 bit).
 * It is not a secret: USNs are guessable.
 */
export function accountId(usn: string): string {
  let hash = 0xcbf29ce484222325n;
  for (const char of usn.trim().toUpperCase()) {
    hash = BigInt.asUintN(64, (hash ^ BigInt(char.charCodeAt(0))) * 0x100000001b3n);
  }
  return hash.toString(16).padStart(16, "0");
}

export function storageKey(account: string | null): string {
  return account ? `${BASE_KEY}:account:${account}` : BASE_KEY;
}

export function getOwner(storage: Storage): string | null {
  const owner = storage.getItem(OWNER_KEY);
  return owner && /^[0-9a-f]{16}$/.test(owner) ? owner : null;
}

export function setOwner(storage: Storage, account: string | null): void {
  if (account) storage.setItem(OWNER_KEY, account);
  else storage.removeItem(OWNER_KEY);
}

type Fields = Record<string, unknown>;

const isFields = (value: unknown): value is Fields =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function pickStrings<K extends string>(value: unknown, keys: K[]): Record<K, string> | null {
  if (!isFields(value) || !keys.every((key) => typeof value[key] === "string")) return null;
  return Object.fromEntries(keys.map((key) => [key, value[key]])) as Record<K, string>;
}

const readCourse = (value: unknown): CourseEntry | null =>
  pickStrings(value, ["id", "name", "code", "credits", "grade", "points"]);

/** Reads a list, keeping what is valid and reporting whether anything was lost. */
function readList<T>(value: unknown, read: (item: unknown, lose: () => void) => T | null, lose: () => void): T[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) {
    lose();
    return [];
  }
  const out: T[] = [];
  for (const item of value) {
    const parsed = read(item, lose);
    if (parsed) out.push(parsed);
    else lose();
  }
  return out;
}

function readSemester(value: unknown, lose: () => void): SemesterRecord | null {
  const base = pickStrings(value, ["id", "sgpa", "credits"]);
  const fields = value as Fields;
  if (!base || !Number.isInteger(fields.semester)) return null;
  const record: SemesterRecord = { ...base, semester: fields.semester as number };
  const amount = (key: "cgpaGpa" | "cgpaCredits") => {
    const item = fields[key];
    if (item === undefined) return;
    if (typeof item === "number" && Number.isFinite(item) && item >= 0) record[key] = item;
    else lose();
  };
  amount("cgpaGpa");
  amount("cgpaCredits");
  if (fields.courses !== undefined) record.courses = readList(fields.courses, readCourse, lose);
  return record;
}

export function decode(raw: string | null): Loaded {
  const state = emptyState();
  if (raw === null) return { state, status: "ok" };

  let status: StoreStatus = "ok";
  const lose = () => {
    status = "damaged";
  };
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { state, status: "damaged" };
  }
  if (!isFields(data)) return { state, status: "damaged" };

  state.courses = readList(data.courses, readCourse, lose);
  state.semesters = readList(data.semesters, readSemester, lose);
  if (isFields(data.scale)) {
    for (const grade of GRADES) {
      const point = data.scale[grade];
      if (typeof point === "number" && point >= 0 && point <= MAX_POINT) state.scale[grade] = point;
      else if (point !== undefined) lose();
    }
  } else if (data.scale !== undefined) {
    lose();
  }
  if (typeof data.version === "number" && data.version > VERSION) status = "newer";
  return { state, status };
}

export function load(storage: Storage, account: string | null): Loaded {
  return decode(storage.getItem(storageKey(account)));
}

/**
 * Applies a change to what is stored right now, so another tab's edits are not lost.
 * A damaged entry is copied aside before it is replaced. A newer one is left alone.
 * Throws if the browser refuses to write.
 */
export function update(
  storage: Storage,
  account: string | null,
  change: (current: AcademicState) => AcademicState,
): Loaded {
  const key = storageKey(account);
  const raw = storage.getItem(key);
  const current = decode(raw);
  if (current.status === "newer") return current;
  if (current.status === "damaged" && raw !== null) {
    storage.setItem(`${key}:backup:${Date.now()}`, raw);
  }
  const state = change(current.state);
  storage.setItem(key, JSON.stringify({ version: VERSION, ...state }));
  return { state, status: "ok" };
}

/** Deletes one account's records and their backups. Other accounts are untouched. */
export function erase(storage: Storage, account: string | null): void {
  const key = storageKey(account);
  const keys = Array.from({ length: storage.length }, (_, index) => storage.key(index) ?? "");
  for (const found of keys) {
    if (found === key || found.startsWith(`${key}:backup:`)) storage.removeItem(found);
  }
}

export function hasRecords(state: AcademicState): boolean {
  return (
    state.courses.length > 0 ||
    state.semesters.length > 0 ||
    GRADES.some((grade) => state.scale[grade] !== DEFAULT_SCALE[grade])
  );
}
