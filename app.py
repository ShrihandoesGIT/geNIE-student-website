from flask import Flask, jsonify, request
from flask_cors import CORS

from scraper import LoginError, fetch_attendance

app = Flask(__name__)
CORS(app)


@app.route("/attendance", methods=["POST"])
def attendance():
    body = request.get_json(silent=True) or {}
    usn = (body.get("usn") or "").strip()
    dob = (body.get("dob") or "").strip()
    last4 = (body.get("last4") or "").strip()
    id_type = str(body.get("id_type") or "1").strip()

    if not usn or not dob or not last4:
        return jsonify({"error": "Please enter USN, DOB, and last 4 digits."}), 400

    try:
        data = fetch_attendance(usn, dob, last4, id_type)
        return jsonify(data)
    except LoginError as e:
        return jsonify({"error": str(e)}), 401
    except Exception as e:
        return jsonify({"error": f"Something went wrong: {e}"}), 500
    finally:
        dob = None
        last4 = None


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)