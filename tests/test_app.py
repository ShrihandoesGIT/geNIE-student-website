"""python -m unittest discover -s tests"""

import logging
import os
import sys
import tempfile
import unittest
from unittest import mock

import requests

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path[:0] = [ROOT, os.path.join(ROOT, "tests")]

import app as backend  # noqa: E402
import scraper  # noqa: E402
from fake_portal import (DASHBOARD, LOGIN_PAGE, VERIFY_PAGE, FakePortal, Response,  # noqa: E402
                         course_table)

VALID = {"usn": "TESTUSN001", "dob": "2005-01-31", "last4": "0000", "id_type": "1"}


class AttendanceTests(unittest.TestCase):
    def setUp(self):
        backend.failed_logins.reset()
        backend.client_requests.reset()
        backend.app.logger.setLevel(logging.CRITICAL)
        self.client = backend.app.test_client()

    def post(self, portal=None, body=VALID):
        portal = portal or FakePortal()
        with mock.patch.object(scraper.requests, "Session", portal):
            return self.client.post("/attendance", json=body), portal

    def assert_error(self, response, status, code):
        self.assertEqual((response.status_code, response.get_json()["code"]), (status, code))

    def test_each_verification_type_is_submitted_unchanged(self):
        for id_type in ("1", "2", "5"):
            with self.subTest(id_type=id_type):
                response, portal = self.post(body={**VALID, "id_type": id_type})
                self.assertEqual(response.status_code, 200)
                self.assertIn(("idType", id_type), portal.posts[1])
                self.assertIn(("enteredid", "0000"), portal.posts[1])

    def test_successful_response_including_zero_class_subject(self):
        response, _ = self.post()
        data = response.get_json()
        self.assertEqual(data["usn"], "TESTUSN001")
        theory, lab = data["subjects"]
        self.assertEqual((theory["course_code"], theory["present"], theory["conducted"]), ("XX301", 34, 40))
        self.assertEqual((lab["present"], lab["conducted"], lab["percentage"]), (0, 0, 0.0))

    def test_no_subjects_is_an_empty_list(self):
        for page in (course_table(), course_table('<tr><td colspan="3">No records</td></tr>')):
            with self.subTest(page=page):
                backend.failed_logins.reset()
                response, _ = self.post(FakePortal(after_verify=page))
                self.assertEqual(response.get_json()["subjects"], [])

    def test_course_rows_without_links_are_not_reported_as_empty(self):
        page = course_table("<tr><td>XX301</td><td>Sample</td><td>-</td></tr>")
        response, _ = self.post(FakePortal(after_verify=page))
        self.assert_error(response, 502, "PORTAL_CHANGED")

    def test_invalid_requests_never_reach_the_portal(self):
        bad = [[1], {}, {**VALID, "usn": "short"}, {**VALID, "dob": "31-01-2005"},
               {**VALID, "dob": "2005-02-30"}, {**VALID, "dob": "2999-01-01"},
               {**VALID, "last4": "12ab"}, {**VALID, "last4": 1234},
               {**VALID, "id_type": "3"}, {**VALID, "id_type": "father"}, {**VALID, "id_type": 1}]
        bad += [{k: v for k, v in VALID.items() if k != field} for field in VALID]
        for body in bad:
            with self.subTest(body=body):
                response, portal = self.post(body=body)
                self.assert_error(response, 400, "INVALID_REQUEST")
                self.assertEqual(portal.timeouts, [])

    def test_rejected_date_of_birth(self):
        response, portal = self.post(FakePortal(after_login=LOGIN_PAGE))
        self.assert_error(response, 401, "LOGIN_FAILED")
        self.assertIn("Login failed", response.get_json()["error"])
        self.assertEqual(len(portal.posts), 1)

    def test_rejected_verification(self):
        for page in (VERIFY_PAGE, LOGIN_PAGE):
            with self.subTest():
                response, _ = self.post(FakePortal(after_verify=page))
                self.assert_error(response, 401, "VERIFICATION_FAILED")

    def test_unrecognised_pages_are_not_blamed_on_the_student(self):
        portals = [FakePortal(login="<p>maintenance</p>"),
                   FakePortal(after_login="<p>new page</p>"),
                   FakePortal(after_verify="<p>new page</p>"),
                   FakePortal(after_login=VERIFY_PAGE.replace('value="1"', 'value="9"')),
                   FakePortal(counts={"XX301": "<p>?</p>", "XX302": "<p>?</p>"})]
        for portal in portals:
            with self.subTest():
                backend.failed_logins.reset()
                response, _ = self.post(portal)
                self.assert_error(response, 502, "PORTAL_CHANGED")

    def test_session_expiry_while_reading_subjects(self):
        response, _ = self.post(FakePortal(counts={"XX301": LOGIN_PAGE, "XX302": LOGIN_PAGE}))
        self.assert_error(response, 502, "SESSION_EXPIRED")

    def test_network_problems_hide_exception_text(self):
        cases = [(requests.Timeout("secret-url"), 504, "PORTAL_TIMEOUT"),
                 (requests.ConnectionError("secret-url"), 502, "PORTAL_UNREACHABLE"),
                 (Response("", 500), 502, "PORTAL_UNREACHABLE"),
                 (ValueError("secret-url"), 500, "INTERNAL_ERROR")]
        for failure, status, code in cases:
            with self.subTest(code=code):
                response, _ = self.post(FakePortal(login=failure))
                self.assert_error(response, status, code)
                text = response.get_data(as_text=True)
                self.assertNotIn("secret", text)
                self.assertNotIn("private", text)

    def test_time_budget(self):
        with mock.patch.object(scraper, "TIME_BUDGET", 5):
            _, portal = self.post()
        self.assertTrue(all(t <= 5 for t in portal.timeouts))
        with mock.patch.object(scraper, "TIME_BUDGET", 0):
            response, portal = self.post()
        self.assert_error(response, 504, "PORTAL_TIMEOUT")
        self.assertEqual(portal.posts, [])

    def test_failures_write_no_files(self):
        previous = os.getcwd()
        with tempfile.TemporaryDirectory() as folder:
            os.chdir(folder)
            try:
                self.post(FakePortal(after_verify="<p>private page</p>"))
                self.post(FakePortal(counts={"XX301": "<p>?</p>", "XX302": "<p>?</p>"}))
                self.assertEqual(os.listdir(folder), [])
            finally:
                os.chdir(previous)

    def test_repeated_rejections_are_limited_per_usn(self):
        for _ in range(5):
            self.assertEqual(self.post(FakePortal(after_login=LOGIN_PAGE))[0].status_code, 401)
        response, portal = self.post()
        self.assert_error(response, 429, "RATE_LIMITED")
        self.assertEqual(portal.timeouts, [])
        self.assertEqual(self.post(body={**VALID, "usn": "TESTUSN002"})[0].status_code, 200)

    def test_successful_sign_ins_do_not_use_up_the_limit(self):
        for _ in range(8):
            self.assertEqual(self.post()[0].status_code, 200)

    def test_health(self):
        self.assertEqual(self.client.get("/health").get_json(), {"status": "ok"})


if __name__ == "__main__":
    unittest.main()
