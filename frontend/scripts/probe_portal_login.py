"""Print the structure of the Contineo portal's second login step.

The public login page only asks for USN and date of birth. The verification
dropdown is not on it, so this script performs that first step once, with your
own details, and prints the form field names, dropdown values and labels of the
page that comes back.

Privacy: standard library only, nothing is written to disk, and USN, DOB,
cookies, tokens, page text and long digit runs are never printed.

    python scripts/probe_portal_login.py

Run it once. A wrong date of birth may count towards a portal lockout.
"""

from __future__ import annotations

import base64
import getpass
import re
import secrets
import string
import sys
import urllib.parse
import urllib.request
from datetime import date
from html.parser import HTMLParser
from http.cookiejar import CookieJar

LOGIN_URL = "https://parents.nie.ac.in/index.php"

# Fixed routing values that are safe to show. Every other value is hidden.
SAFE_HIDDEN = {"option", "task", "remember"}


def encode_passwd(dob: str) -> str:
    """Mirror the portal's submitLogin(): each DOB character plus 2 random ones."""
    alphabet = string.ascii_letters + string.digits
    padded = "".join(c + secrets.choice(alphabet) + secrets.choice(alphabet) for c in dob)
    return base64.b64encode(padded.encode()).decode()


def redact(text: str) -> str:
    return re.sub(r"\d{3,}", "###", " ".join(text.split()))[:80]


def safe_name(name: str) -> str:
    return "<session-token>" if re.fullmatch(r"[0-9a-f]{32}", name) else redact(name)


class FormParser(HTMLParser):
    """Collects forms, their controls and dropdown options."""

    def __init__(self) -> None:
        super().__init__()
        self.forms: list[dict] = []
        self._form: dict | None = None
        self._select: dict | None = None
        self._option: dict | None = None

    def handle_starttag(self, tag, attrs):
        a = {k: v or "" for k, v in attrs}
        if tag == "form":
            self._form = {"id": a.get("id", ""), "action": a.get("action", ""), "fields": []}
            self.forms.append(self._form)
        elif self._form is None:
            return
        elif tag == "input":
            self._form["fields"].append(
                {"tag": "input", "type": a.get("type", "text"), "name": a.get("name", ""),
                 "value": a.get("value", ""), "maxlength": a.get("maxlength", ""),
                 "placeholder": a.get("placeholder", "")}
            )
        elif tag == "select":
            self._select = {"tag": "select", "name": a.get("name", ""),
                            "onchange": "onchange" in a, "options": []}
            self._form["fields"].append(self._select)
        elif tag == "option" and self._select is not None:
            self._option = {"value": a.get("value"), "label": ""}
            self._select["options"].append(self._option)

    def handle_data(self, data):
        if self._option is not None:
            self._option["label"] += data

    def handle_endtag(self, tag):
        if tag == "option":
            self._option = None
        elif tag == "select":
            self._select = self._option = None
        elif tag == "form":
            self._form = self._select = self._option = None


def parse_forms(html: str) -> list[dict]:
    parser = FormParser()
    parser.feed(html)
    return parser.forms


def describe(forms: list[dict]) -> str:
    lines: list[str] = []
    for form in forms:
        action = form["action"].split("?")[0]
        lines.append(f"FORM id={redact(form['id'])!r} action={redact(action)!r}")
        for field in form["fields"]:
            name = safe_name(field["name"])
            if field["tag"] == "select":
                lines.append(f"  select name={name!r} has_onchange={field['onchange']}")
                if field["name"] in {"dd", "mm", "yyyy"}:
                    lines.append(f"    ({len(field['options'])} date options)")
                    continue
                for option in field["options"]:
                    value = None if option["value"] is None else redact(option["value"])
                    lines.append(f"    value={value!r} label={redact(option['label'])!r}")
            else:
                line = f"  input type={field['type']!r} name={name!r}"
                if field["name"] in SAFE_HIDDEN:
                    line += f" value={redact(field['value'])!r}"
                if field["maxlength"]:
                    line += f" maxlength={redact(field['maxlength'])}"
                if field["placeholder"]:
                    line += f" placeholder={redact(field['placeholder'])!r}"
                lines.append(line)
    return "\n".join(lines) or "No forms found."


def build_step_one(forms: list[dict], usn: str, dob: str) -> dict[str, str]:
    form = next((f for f in forms if f["id"] == "login-form"), None)
    if form is None:
        raise RuntimeError("login-form not found: the portal page has changed.")
    data = {
        f["name"]: f["value"]
        for f in form["fields"]
        if f["tag"] == "input" and f["name"] and f["type"] != "submit"
    }
    year, month, day = dob.split("-")
    data.update(username=usn, dd=day, mm=month, yyyy=year, passwd=encode_passwd(dob))
    return data


def main() -> int:
    usn = input("USN: ").strip().upper()
    dob = getpass.getpass("Date of birth (YYYY-MM-DD, hidden): ").strip()
    try:
        if date.fromisoformat(dob).isoformat() != dob:
            raise ValueError
    except ValueError:
        print("Date of birth must be YYYY-MM-DD. Nothing was sent.")
        return 2

    opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(CookieJar()))
    try:
        with opener.open(LOGIN_URL, timeout=30) as response:
            first = response.read().decode("utf-8", "replace")
        body = urllib.parse.urlencode(build_step_one(parse_forms(first), usn, dob)).encode()
        with opener.open(LOGIN_URL, data=body, timeout=30) as response:
            second = response.read().decode("utf-8", "replace")
            final = urllib.parse.urlsplit(response.geturl())
    except (OSError, RuntimeError) as error:
        print(f"Probe failed: {type(error).__name__}: {redact(str(error))}")
        return 1

    forms = parse_forms(second)
    print(f"\nFinal path: {final.path}")
    print(f"Still on the first-step form: {any(f['id'] == 'login-form' for f in forms)}")
    print(describe(forms))
    return 0


if __name__ == "__main__":
    sys.exit(main())
