"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { accountId, setOwner } from "@/lib/academicStorage";
import type { AttendanceCredentials, AttendanceData } from "@/lib/types";

export interface AttendanceSession {
  credentials: AttendanceCredentials;
  data: AttendanceData;
}

interface SessionContextValue {
  session: AttendanceSession | null;
  signIn: (credentials: AttendanceCredentials, data: AttendanceData) => void;
  setAttendance: (data: AttendanceData) => void;
  signOut: () => void;
}

const SessionContext = createContext<SessionContextValue | null>(null);

function rememberOwner(account: string | null) {
  try {
    setOwner(window.localStorage, account);
  } catch {
    // Storage is optional.
  }
}

/**
 * Keeps the signed-in session in memory only.
 *
 * Credentials (USN, DOB, last four digits) are never written to localStorage,
 * sessionStorage, cookies or logs. A full page reload clears the session and
 * sends the student back to the sign-in page. This is intentional.
 *
 * One exception: a fingerprint of the USN is kept until log out, so academic
 * records saved for this account still show after a refresh.
 */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AttendanceSession | null>(null);

  const signIn = useCallback(
    (credentials: AttendanceCredentials, data: AttendanceData) => {
      setSession({ credentials, data });
      rememberOwner(accountId(credentials.usn));
    },
    [],
  );

  const setAttendance = useCallback((data: AttendanceData) => {
    setSession((current) => (current ? { ...current, data } : current));
  }, []);

  const signOut = useCallback(() => {
    setSession(null);
    rememberOwner(null);
  }, []);

  const value = useMemo(
    () => ({ session, signIn, setAttendance, signOut }),
    [session, signIn, setAttendance, signOut],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionContextValue {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error("useSession must be used inside <SessionProvider>.");
  }
  return context;
}
