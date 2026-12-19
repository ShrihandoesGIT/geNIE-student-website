"""Offline tests with a made-up page: python -m unittest discover -s scripts"""

import base64
import unittest

from probe_portal_login import build_step_one, describe, encode_passwd, parse_forms

TOKEN = "0123456789abcdef0123456789abcdef"
PAGE = f"""
<form id="login-form" action="index.php" method="post">
  <input type="text" name="username">
  <select name="dd"><option value="01">01</option></select>
  <input type="hidden" name="passwd">
  <input type="hidden" name="task" value="loginOtp">
  <input type="hidden" name="{TOKEN}" value="1">
  <input type="submit" value="Login">
</form>
<form id="second" action="index.php?sid=secret">
  <select name="example_field" onchange="x()">
    <option value="example-value">Example ending 9876</option>
  </select>
  <input type="hidden" name="return" value="private-value">
</form>
"""


class ProbeTests(unittest.TestCase):
    def test_passwd_matches_portal_encoding(self):
        decoded = base64.b64decode(encode_passwd("2000-01-31")).decode()
        self.assertEqual(len(decoded), 30)
        self.assertEqual(decoded[::3], "2000-01-31")

    def test_step_one_keeps_hidden_fields(self):
        data = build_step_one(parse_forms(PAGE), "TESTUSN001", "2000-01-31")
        self.assertEqual(data["task"], "loginOtp")
        self.assertEqual(data[TOKEN], "1")
        self.assertEqual((data["yyyy"], data["mm"], data["dd"]), ("2000", "01", "31"))
        self.assertEqual(data["username"], "TESTUSN001")

    def test_missing_login_form_is_reported(self):
        with self.assertRaises(RuntimeError):
            build_step_one(parse_forms("<p>changed</p>"), "TESTUSN001", "2000-01-31")

    def test_output_shows_options_and_hides_private_values(self):
        output = describe(parse_forms(PAGE))
        self.assertIn("value='example-value' label='Example ending ###'", output)
        self.assertIn("value='loginOtp'", output)
        for private in (TOKEN, "9876", "secret", "private-value"):
            self.assertNotIn(private, output)


if __name__ == "__main__":
    unittest.main()
