"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "@/components/providers/SessionProvider";
import {
  accountId,
  erase,
  getOwner,
  hasRecords,
  load,
  setOwner,
  storageKey,
  update,
  type StoreStatus,
} from "@/lib/academicStorage";
import { emptyState, type AcademicState } from "@/lib/academics";

interface Records {
  account: string | null;
  state: AcademicState;
  status: StoreStatus;
  /** True when signed-out entries exist and this account has none yet. */
  canCopy: boolean;
}

/** The current account's academic records, read from and written to this browser. */
export function useAcademicRecords() {
  const { session } = useSession();
  const usn = session?.credentials.usn;
  const [records, setRecords] = useState<Records | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);

  const read = useCallback((account: string | null): Records => {
    try {
      const storage = window.localStorage;
      const found = load(storage, account);
      const canCopy =
        account !== null && !hasRecords(found.state) && hasRecords(load(storage, null).state);
      return { account, ...found, canCopy };
    } catch {
      return { account, state: emptyState(), status: "ok", canCopy: false };
    }
  }, []);

  // Read after mount, and again when another tab changes these records.
  useEffect(() => {
    let account: string | null = null;
    try {
      account = usn ? accountId(usn) : getOwner(window.localStorage);
    } catch {
      setSaveFailed(true);
    }
    setRecords(read(account));
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === storageKey(account)) setRecords(read(account));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [usn, read]);

  const change = useCallback(
    (apply: (current: AcademicState) => AcademicState) => {
      if (!records || records.status === "newer") return;
      const { account } = records;
      try {
        const saved = update(window.localStorage, account, apply);
        setRecords({ account, ...saved, canCopy: false });
        setSaveFailed(false);
      } catch {
        // Keep the entry on screen and say it was not saved.
        setRecords({ ...records, state: apply(records.state) });
        setSaveFailed(true);
      }
    },
    [records],
  );

  const reset = useCallback(() => {
    if (!records) return;
    try {
      erase(window.localStorage, records.account);
      setSaveFailed(false);
      setRecords(read(records.account));
    } catch {
      setSaveFailed(true);
    }
  }, [records, read]);

  const copySignedOut = useCallback(() => {
    change(() => load(window.localStorage, null).state);
  }, [change]);

  /** Back to the signed-out records, for a shared computer. */
  const forgetAccount = useCallback(() => {
    try {
      setOwner(window.localStorage, null);
    } catch {
      setSaveFailed(true);
    }
    setRecords(read(null));
  }, [read]);

  return { records, saveFailed, signedInUsn: usn, change, reset, copySignedOut, forgetAccount };
}
