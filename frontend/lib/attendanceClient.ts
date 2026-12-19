import { API_CONFIG } from "./api/config";
import { fetchAttendance, type RequestOptions } from "./api/attendanceService";
import type { AttendanceCredentials, AttendanceData } from "./types";

export interface LoadAttendanceOptions extends RequestOptions {
  /** Force demo data on (true) or off (false) in development. Ignored in production. */
  mock?: boolean;
}

/**
 * Single entry point the UI uses to load attendance.
 * Mock mode and live mode stay in separate files; this function only picks one.
 */
export function loadAttendance(
  credentials: AttendanceCredentials,
  options: LoadAttendanceOptions = {},
): Promise<AttendanceData> {
  const { mock = API_CONFIG.useMockData, ...requestOptions } = options;
  // Written inline so production builds drop the demo module altogether.
  if (process.env.NODE_ENV !== "production" && mock) {
    return import("./mock/mockAttendanceService").then(({ fetchMockAttendance }) =>
      fetchMockAttendance(credentials, requestOptions),
    );
  }
  return fetchAttendance(credentials, requestOptions);
}
