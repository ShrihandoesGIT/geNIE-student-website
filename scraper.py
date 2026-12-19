"""NIE parents-portal attendance scraper. Credentials live only in memory."""
import base64
import getpass
import json
import math
import re
import secrets
import string
import sys
import time
from fractions import Fraction
from urllib.parse import urljoin

import requests
from bs4 import BeautifulSoup

BASE = "https://parents.nie.ac.in/index.php"
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.5",
    "Origin": "https://parents.nie.ac.in",
    "Referer": "https://parents.nie.ac.in/index.php",
    "Upgrade-Insecure-Requests": "1",
}
TIMEOUT = 20
# Total time allowed for one student's request. Keep below the Gunicorn timeout.
TIME_BUDGET = 60


class LoginError(Exception):
    """The portal rejected the student's details."""

    code = "LOGIN_FAILED"


class VerificationError(LoginError):
    """The portal rejected the last four digits."""

    code = "VERIFICATION_FAILED"


class PortalError(Exception):
    """The portal did not behave as expected. Messages are safe to show."""

    code = "PORTAL_CHANGED"
    status = 502

    def __init__(self, message="The attendance portal returned a page this app does not recognise."):
        super().__init__(message)


class SessionExpiredError(PortalError):
    code = "SESSION_EXPIRED"

    def __init__(self):
        super().__init__("The attendance portal signed the session out.")


class PortalTimeout(PortalError):
    code = "PORTAL_TIMEOUT"
    status = 504

    def __init__(self):
        super().__init__("The attendance portal took too long to respond.")


def _fetch(send, url, deadline, **kwargs):
    """One portal request, limited by both TIMEOUT and the overall deadline."""
    remaining = deadline - time.monotonic()
    if remaining <= 0:
        raise PortalTimeout()
    r = send(url, timeout=min(TIMEOUT, remaining), **kwargs)
    r.raise_for_status()
    r.encoding = "utf-8"
    return r


def _is_login_page(soup):
    """First-step page. Its hidden "Login Failed" box is always present, so ignore text."""
    form = soup.find("form", id="login-form")
    return form is not None and form.find("select", attrs={"name": "dd"}) is not None


def _verification_form(soup):
    form = soup.find("form", id="login-form")
    if form is None or form.find("select", id="id-type-select") is None:
        return None
    return form


def _course_table(soup):
    for t in soup.find_all("table"):
        if "COURSE CODE" in t.get_text(" ", strip=True).upper():
            return t
    return None


_ALNUM = string.digits + string.ascii_uppercase + string.ascii_lowercase


def encode_dob(dob):
    """Mirror portal JS: after each char of YYYY-MM-DD add 2 random alnum chars, then base64."""
    rnd = secrets.choice
    mixed = "".join(ch + rnd(_ALNUM) + rnd(_ALNUM) for ch in dob)
    return base64.b64encode(mixed.encode()).decode()


def login(s, usn, dob, last4, id_type, deadline):
    # Step 1: GET login page & CSRF token
    r = _fetch(s.get, BASE, deadline, headers=HEADERS)
    form = BeautifulSoup(r.text, "html.parser").find("form", id="login-form")
    if form is None:
        raise PortalError()

    data = [
        (i["name"], i.get("value", ""))
        for i in form.find_all("input", {"type": "hidden"})
        if i.get("name")
    ]
    y, m, d = dob.split("-")
    data.extend([
        ("username", usn.lower()),
        ("passwd", encode_dob(f"{y}-{m}-{d}")),
        ("dd", d),
        ("mm", m),
        ("yyyy", y),
    ])
    post_headers = dict(HEADERS)
    post_headers["Content-Type"] = "application/x-www-form-urlencoded"
    r = _fetch(s.post, urljoin(BASE, form.get("action", "index.php")), deadline,
               data=data, headers=post_headers)
    del data

    soup = BeautifulSoup(r.text, "html.parser")
    if _course_table(soup) is not None:
        return soup

    # Step 2: Handle the 4-digit verification form (#login-form with idType & enteredid)
    vform = _verification_form(soup)
    if vform is None:
        if _is_login_page(soup):
            raise LoginError("Login failed: the portal did not accept the USN and date of birth.")
        raise PortalError()

    offered = [o["value"] for o in vform.find("select", id="id-type-select").find_all("option")
               if o.get("value")]
    if offered and id_type not in offered:
        raise PortalError("The portal no longer offers the selected verification type.")

    vdata = [
        ("idType", id_type),
        ("enteredid", last4),
    ]
    for i in vform.find_all("input", {"type": "hidden"}):
        name = i.get("name")
        if not name or name in ("idType", "enteredid"):
            continue
        val = i.get("value", "")
        if name == "username":
            val = val.lower()
        vdata.append((name, val))

    action = urljoin(BASE, vform.get("action") or "index.php")
    r = _fetch(s.post, action, deadline, data=vdata, headers=post_headers)
    soup = BeautifulSoup(r.text, "html.parser")
    if _course_table(soup) is not None:
        return soup

    if _is_login_page(soup) or _verification_form(soup) is not None:
        raise VerificationError("Login failed: the portal did not accept the last four digits "
                                "for the selected verification type.")
    raise PortalError()


def list_subjects(soup):
    table = _course_table(soup)
    header, out, unlinked = None, [], False
    for tr in table.find_all("tr"):
        cells = [c.get_text(" ", strip=True) for c in tr.find_all(["th", "td"])]
        up = [c.upper() for c in cells]
        if "COURSE CODE" in up:
            header = up
            continue
        if header is None:
            continue
        a = next((a for a in tr.find_all("a", href=True)
                  if "ATTENDANCE" in a.get_text(" ", strip=True).upper()), None)
        if not a:
            # A row with several cells looks like a course; a single cell is a "no records" note.
            unlinked = unlinked or len(tr.find_all("td")) > 1
            continue
        try:
            code = cells[header.index("COURSE CODE")]
            name = cells[header.index("COURSE NAME")]
        except (ValueError, IndexError):
            continue
        out.append({"course_code": code, "course_name": name,
                    "href": urljoin(BASE, a["href"])})
    if header is None or "COURSE NAME" not in header or (not out and unlinked):
        raise PortalError()
    return out


def _count(pattern, text):
    m = re.search(pattern, text, re.I)
    return int(m.group(1)) if m else None


def parse_attendance(html):
    soup = BeautifulSoup(html, "html.parser")
    text = soup.get_text(" ", strip=True)

    def _bracket_num(label):
        m = re.search(rf"{label}\s*\[\s*(\d*)\s*\]", text, re.I)
        if not m:
            return None
        return int(m.group(1)) if m.group(1) else 0

    present = _bracket_num("PRESENT")
    absent = _bracket_num("ABSENT")
    still = _bracket_num("STILL TO GO")

    if present is None or absent is None:
        caps = " ".join(c.get_text(" ", strip=True) for c in soup.find_all("caption"))
        if present is None:
            present = _count(r"Present\s*CLASSES\s*\(?(\d+)", caps) or _count(r"Present\s*CLASSES\s*\(?(\d+)", text)
        if absent is None:
            absent = _count(r"Absent\s*List\s*CLASSES\s*\(?(\d+)", caps) or _count(r"Absent\s*List\s*CLASSES\s*\(?(\d+)", text)
            if absent is None and re.search(r"Absent\s*List\s*CLASSES", text, re.I):
                absent = 0

    if present is None or absent is None:
        if _is_login_page(soup):
            raise SessionExpiredError()
        raise PortalError("Could not read the attendance counts for a subject.")
    return present, absent, still or 0

def target_math(p, c, still, projected, target):
    t = Fraction(str(target))
    below = Fraction(p) < t * c
    needed = math.ceil((t * c - p) / (1 - t)) if below else 0
    bunks = 0 if below else math.floor((p - t * c) / t)
    min_p = math.ceil(t * projected)
    must = max(0, min_p - p)
    return {
        "classes_needed_now": needed,
        "safe_bunks_now": bunks,
        "min_present_needed": min_p,
        "must_attend_remaining": must,
        "can_bunk_remaining": still - must,
        "reachable": must <= still,
    }


def build_subject(sub, present, absent, still):
    c = present + absent
    proj = c + still
    return {
        "course_code": sub["course_code"],
        "course_name": sub["course_name"],
        "present": present,
        "absent": absent,
        "conducted": c,
        "still_to_go": still,
        "projected_total": proj,
        "percentage": round(present / c * 100, 2) if c else 0.0,
        "target_85": target_math(present, c, still, proj, 0.85),
        "target_75": target_math(present, c, still, proj, 0.75),
    }


def fetch_attendance(usn, dob, last4, id_type="1"):
    deadline = time.monotonic() + TIME_BUDGET
    with requests.Session() as s:
        dash = login(s, usn, dob, last4, id_type, deadline)
        subjects = []
        for sub in list_subjects(dash):
            r = _fetch(s.get, sub["href"], deadline, headers=HEADERS)
            subjects.append(build_subject(sub, *parse_attendance(r.text)))
    return {"usn": usn, "subjects": subjects}


if __name__ == "__main__":
    usn = input("USN: ").strip()
    dob = getpass.getpass("DOB (YYYY-MM-DD): ").strip()
    last4 = input("Last 4 digits (e.g. 1234): ").strip()
    try:
        result = fetch_attendance(usn, dob, last4)
    except (LoginError, PortalError) as e:
        sys.exit(f"Error: {e}")
    except requests.RequestException as e:
        sys.exit(f"Error: {type(e).__name__}")
    finally:
        dob = None
        last4 = None
    print(json.dumps(result, indent=2))