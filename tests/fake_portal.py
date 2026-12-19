"""A made-up portal that stands in for requests.Session. No network is used."""

import requests

LOGIN_PAGE = """
<form id="login-form" action="index.php" method="post">
  <input type="text" name="username">
  <select name="dd"><option value="01">01</option></select>
  <input type="hidden" name="passwd">
  <input type="hidden" name="task" value="loginOtp">
  <input type="hidden" name="csrf-example" value="1">
</form>
<div id="myloginModal">Login Failed</div>
"""

VERIFY_PAGE = """
<form id="login-form" action="index.php" method="post">
  <select id="id-type-select" name="idType">
    <option value="1">Father</option><option value="2">Mother</option><option value="5">Guardian</option>
  </select>
  <input name="enteredid">
  <input type="hidden" name="username" value="TESTUSN001">
  <input type="hidden" name="task" value="verify-example">
</form>
"""


def course_table(*rows):
    return ("<table><tr><th>Course Code</th><th>Course Name</th><th>Attendance</th></tr>"
            + "".join(rows) + "</table>")


def course_row(code, name):
    return f'<tr><td>{code}</td><td>{name}</td><td><a href="index.php?c={code}">Attendance</a></td></tr>'


DASHBOARD = course_table(course_row("XX301", "Sample Theory"), course_row("XX302", "Sample Lab"))
COUNTS = {
    "XX301": "<p>Present [34] Absent [6] Still to go [10]</p>",
    "XX302": "<p>Present [ ] Absent [ ] Still to go [20]</p>",
}


class Response:
    def __init__(self, text, status=200):
        self.text, self.status_code, self.encoding = text, status, None

    def raise_for_status(self):
        if self.status_code >= 400:
            raise requests.HTTPError(f"{self.status_code} for url with private query")


class FakePortal:
    """Set any page to other HTML, or to an exception to raise."""

    def __init__(self, login=LOGIN_PAGE, after_login=VERIFY_PAGE, after_verify=DASHBOARD, counts=None):
        self.login, self.after_login, self.after_verify = login, after_login, after_verify
        self.counts = COUNTS if counts is None else counts
        self.posts = []
        self.timeouts = []

    def __call__(self):
        return self

    def __enter__(self):
        return self

    def __exit__(self, *args):
        return False

    def _reply(self, page, timeout):
        self.timeouts.append(timeout)
        if isinstance(page, Exception):
            raise page
        return page if isinstance(page, Response) else Response(page)

    def get(self, url, headers=None, timeout=None):
        if "?c=" in url:
            return self._reply(self.counts[url.split("?c=")[1]], timeout)
        return self._reply(self.login, timeout)

    def post(self, url, data=None, headers=None, timeout=None):
        self.posts.append(data)
        return self._reply(self.after_login if len(self.posts) == 1 else self.after_verify, timeout)
