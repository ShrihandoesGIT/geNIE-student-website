# Attendance API contract

Taken from the backend code (`nie-attendance-backend`). Portal behaviour is only
verified for the first login step; see "Not yet verified".

## Request

`POST /attendance` with JSON. Every field is a required string.

| Field | Rule |
| --- | --- |
| `usn` | 10 letters or numbers |
| `dob` | real date, `YYYY-MM-DD`, from 1950, not in the future |
| `last4` | exactly 4 digits |
| `id_type` | `"1"` Father, `"2"` Mother, `"5"` Guardian |

## Success (`200`), made-up data

```json
{
  "usn": "TESTUSN001",
  "semester": "5",
  "subjects": [
    {
      "course_code": "XX301",
      "course_name": "Sample Theory",
      "attendance_available": true,
      "present": 34,
      "absent": 6,
      "conducted": 40,
      "still_to_go": 10,
      "projected_total": 50,
      "percentage": 85.0,
      "target_85": {
        "classes_needed_now": 0, "safe_bunks_now": 0, "min_present_needed": 43,
        "must_attend_remaining": 9, "can_bunk_remaining": 1, "reachable": true
      },
      "target_75": {
        "classes_needed_now": 0, "safe_bunks_now": 5, "min_present_needed": 38,
        "must_attend_remaining": 4, "can_bunk_remaining": 6, "reachable": true
      }
    }
  ]
}
```

- `subjects` is every course on the portal's current list, and may be empty.
- `attendance_available: false` means the course page was missing or unreadable. All its
  numbers and both targets are then `null`. If no linked course page can be read, the
  request fails instead.
- `conducted` is `present + absent`. With no classes, `percentage` is `null`.
- Without "still to go" on the portal, `still_to_go`, `projected_total` and the
  projection fields in both targets are `null`.
- `semester`, `branch` and `academic_year` appear only when the dashboard labels them.
- There is no student name or section.

## Errors: `{ "error": "...", "code": "..." }`

| Status | `code` | When |
| --- | --- | --- |
| 400 | `INVALID_REQUEST` | A field breaks the rules above |
| 401 | `LOGIN_FAILED` | USN or date of birth rejected |
| 401 | `VERIFICATION_FAILED` | Last four digits rejected |
| 429 | `RATE_LIMITED` | 5 rejected logins per USN in 15 min, or 60 requests per client in 10 min |
| 500 | `INTERNAL_ERROR` | Unexpected server fault |
| 502 | `PORTAL_CHANGED`, `SESSION_EXPIRED`, `PORTAL_UNREACHABLE` | Portal problem |
| 504 | `PORTAL_TIMEOUT` | Over 60 s in total, or one portal request over 20 s |

## Deployment

- Start command for a repository-root service:
  `gunicorn app:app --threads 4 --timeout 90`
- Keep to one worker process: the rate limit is held in memory.
- `ALLOWED_ORIGINS` (optional): comma-separated frontend origins. Unset allows any.

## Not yet verified

- The second login page: its field names (`idType`, `enteredid`), the values
  `1`, `2`, `5`, and what it shows when the digits are wrong. Run
  `python scripts/probe_portal_login.py` with a real account to check the first two.
- The layout of the course table and subject pages.
