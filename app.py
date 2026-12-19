import os
import re
import threading
import time
from datetime import date

import requests
from flask import Flask, jsonify, request
from flask_cors import CORS

from scraper import LoginError, PortalError, fetch_attendance

app = Flask(__name__)
# Set ALLOWED_ORIGINS (comma separated) once the frontend address is known.
CORS(app, origins=[o.strip() for o in os.environ.get("ALLOWED_ORIGINS", "*").split(",") if o.strip()])

VALID_ID_TYPES = {
    "1": "Father Mobile Last 4 Digits",
    "2": "Mother Mobile Last 4 Digits",
    "5": "Guardian Mobile Last 4 Digits",
}


class RateLimiter:
    """In-memory sliding window. Per process, and reset on restart."""

    def __init__(self, limit, window):
        self.limit, self.window = limit, window
        self.hits = {}
        self.lock = threading.Lock()

    def take(self, key):
        """Records one attempt. Returns False when the key is over its limit."""
        now = time.monotonic()
        with self.lock:
            for k in list(self.hits):
                self.hits[k] = [t for t in self.hits[k] if now - t < self.window]
                if not self.hits[k]:
                    del self.hits[k]
            recent = self.hits.setdefault(key, [])
            if len(recent) >= self.limit:
                return False
            recent.append(now)
            return True

    def refund(self, key):
        with self.lock:
            if self.hits.get(key):
                self.hits[key].pop()

    def reset(self):
        with self.lock:
            self.hits.clear()


# Rejected logins per USN, and all attempts per client. Students on one Wi-Fi share a client.
failed_logins = RateLimiter(limit=5, window=15 * 60)
client_requests = RateLimiter(limit=60, window=10 * 60)


def error(status, code, message):
    return jsonify({"error": message, "code": code}), status


def validate(body):
    """Returns (values, None) or (None, message). Messages never echo the input."""
    if not isinstance(body, dict):
        return None, "Send a JSON object with usn, dob, last4 and id_type."
    values = {}
    for field in ("usn", "dob", "last4", "id_type"):
        value = body.get(field)
        if not isinstance(value, str) or not value.strip():
            return None, f"Missing or invalid field: {field}."
        values[field] = value.strip()

    if not re.fullmatch(r"[A-Za-z0-9]{10}", values["usn"]):
        return None, "USN must be 10 letters or numbers."
    try:
        if not re.fullmatch(r"[0-9]{4}-[0-9]{2}-[0-9]{2}", values["dob"]):
            raise ValueError
        born = date.fromisoformat(values["dob"])
        if born.year < 1950 or born > date.today():
            raise ValueError
    except ValueError:
        return None, "Date of birth must be a real date in YYYY-MM-DD format."
    if not re.fullmatch(r"[0-9]{4}", values["last4"]):
        return None, "Last four digits must be exactly four digits."
    if values["id_type"] not in VALID_ID_TYPES:
        return None, "Invalid id_type. Allowed values: 1 (Father), 2 (Mother), 5 (Guardian)."
    return values, None


@app.route("/attendance", methods=["POST"])
def attendance():
    values, problem = validate(request.get_json(silent=True))
    if problem:
        return error(400, "INVALID_REQUEST", problem)

    client = request.headers.get("X-Forwarded-For", request.remote_addr or "").split(",")[0].strip()
    usn_key = values["usn"].upper()
    if not client_requests.take(client) or not failed_logins.take(usn_key):
        return error(429, "RATE_LIMITED", "Too many attempts. Wait 15 minutes before signing in again.")

    rejected = False
    try:
        return jsonify(fetch_attendance(values["usn"], values["dob"], values["last4"], values["id_type"]))
    except LoginError as e:
        rejected = True
        return error(401, e.code, str(e))
    except PortalError as e:
        app.logger.warning("attendance failed: %s", e.code)
        return error(e.status, e.code, str(e))
    except requests.Timeout:
        return error(504, "PORTAL_TIMEOUT", "The attendance portal took too long to respond.")
    except requests.RequestException as e:
        app.logger.warning("attendance failed: %s", type(e).__name__)
        return error(502, "PORTAL_UNREACHABLE", "The attendance portal could not be reached.")
    except Exception as e:
        # Log the type only: messages and tracebacks could contain student data.
        app.logger.error("attendance failed: %s", type(e).__name__)
        return error(500, "INTERNAL_ERROR", "Something went wrong on the attendance server.")
    finally:
        if not rejected:
            failed_logins.refund(usn_key)


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
