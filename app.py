import hmac
import json
import os
import threading
import time
from functools import wraps
from flask import Flask, render_template, request, jsonify, session
from werkzeug.middleware.proxy_fix import ProxyFix
from database import get_connection, init_db


def _required_env(name):
    value = os.environ.get(name)
    if not value:
        raise RuntimeError(
            f"{name} ortam degiskeni tanimli degil. Uygulamayi baslatmadan once "
            f"{name} degerini ayarla (bkz. README > Ortam Degiskenleri)."
        )
    return value


app = Flask(__name__)
# PythonAnywhere gibi bir proxy arkasinda gercek istemci IP'sini almak icin
app.wsgi_app = ProxyFix(app.wsgi_app, x_for=1)
app.secret_key = _required_env("SECRET_KEY")

EDIT_PASSWORD = _required_env("EDIT_PASSWORD")

# /api/unlock icin IP basina hatali deneme siniri (bellekte tutulur)
MAX_FAILED_ATTEMPTS = 10
ATTEMPT_WINDOW_SECONDS = 15 * 60
_failed_attempts = {}  # ip -> [hatali deneme zaman damgalari]
_attempts_lock = threading.Lock()


def _recent_failures(ip, now):
    cutoff = now - ATTEMPT_WINDOW_SECONDS
    times = [t for t in _failed_attempts.get(ip, []) if t > cutoff]
    if times:
        _failed_attempts[ip] = times
    else:
        _failed_attempts.pop(ip, None)
    return times


def edit_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        if not session.get("can_edit"):
            return jsonify({"error": "auth_required"}), 401
        return f(*args, **kwargs)
    return decorated


@app.route("/api/unlock", methods=["POST"])
def unlock():
    ip = request.remote_addr or "unknown"
    now = time.time()
    with _attempts_lock:
        if len(_recent_failures(ip, now)) >= MAX_FAILED_ATTEMPTS:
            return jsonify({
                "unlocked": False,
                "error": "Cok fazla hatali deneme. 15 dakika sonra tekrar dene."
            }), 429

    data = request.get_json(silent=True) or {}
    entered = data.get("password", "")
    if not isinstance(entered, str):
        entered = ""
    if hmac.compare_digest(entered.encode("utf-8"), EDIT_PASSWORD.encode("utf-8")):
        session["can_edit"] = True
        return jsonify({"unlocked": True})

    with _attempts_lock:
        _failed_attempts.setdefault(ip, []).append(now)
    return jsonify({"unlocked": False, "error": "Sifre yanlis"}), 403


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/places", methods=["GET"])
def get_places():
    conn = get_connection()
    rows = conn.execute("SELECT * FROM places ORDER BY id DESC").fetchall()
    conn.close()
    places = [dict(row) for row in rows]
    return jsonify(places)


@app.route("/api/places", methods=["POST"])
@edit_required
def add_place():
    data = request.get_json()
    name = data.get("name")
    description = data.get("description", "")
    category = data.get("category", "diger")
    lat = data.get("lat")
    lng = data.get("lng")

    if not name or lat is None or lng is None:
        return jsonify({"error": "name, lat ve lng zorunludur"}), 400

    conn = get_connection()
    cursor = conn.execute(
        "INSERT INTO places (name, description, category, lat, lng) VALUES (?, ?, ?, ?, ?)",
        (name, description, category, lat, lng)
    )
    conn.commit()
    new_id = cursor.lastrowid
    conn.close()

    return jsonify({
        "id": new_id, "name": name, "description": description,
        "category": category, "lat": lat, "lng": lng
    }), 201


@app.route("/api/places/<int:place_id>", methods=["PUT"])
@edit_required
def update_place(place_id):
    data = request.get_json()
    name = data.get("name")
    description = data.get("description", "")
    category = data.get("category", "diger")

    if not name:
        return jsonify({"error": "name zorunludur"}), 400

    conn = get_connection()
    conn.execute(
        "UPDATE places SET name = ?, description = ?, category = ? WHERE id = ?",
        (name, description, category, place_id)
    )
    conn.commit()
    conn.close()
    return jsonify({"id": place_id, "name": name, "description": description, "category": category})


@app.route("/api/routes", methods=["GET"])
def get_routes():
    conn = get_connection()
    rows = conn.execute("SELECT * FROM routes ORDER BY id DESC").fetchall()
    conn.close()

    routes = []
    for row in rows:
        route = dict(row)
        route["points"] = json.loads(route["points"])
        routes.append(route)

    return jsonify(routes)


@app.route("/api/routes", methods=["POST"])
@edit_required
def add_route():
    data = request.get_json()
    name = data.get("name")
    description = data.get("description", "")
    category = data.get("category", "yuruyus")
    points = data.get("points")

    if not name or not points or len(points) < 2:
        return jsonify({"error": "name ve en az 2 noktali points zorunludur"}), 400

    points_json = json.dumps(points)

    conn = get_connection()
    cursor = conn.execute(
        "INSERT INTO routes (name, description, category, points) VALUES (?, ?, ?, ?)",
        (name, description, category, points_json)
    )
    conn.commit()
    new_id = cursor.lastrowid
    conn.close()

    return jsonify({
        "id": new_id, "name": name, "description": description,
        "category": category, "points": points
    }), 201


@app.route("/api/routes/<int:route_id>", methods=["PUT"])
@edit_required
def update_route(route_id):
    data = request.get_json()
    name = data.get("name")
    description = data.get("description", "")
    category = data.get("category", "yuruyus")

    if not name:
        return jsonify({"error": "name zorunludur"}), 400

    conn = get_connection()
    conn.execute(
        "UPDATE routes SET name = ?, description = ?, category = ? WHERE id = ?",
        (name, description, category, route_id)
    )
    conn.commit()
    conn.close()
    return jsonify({"id": route_id, "name": name, "description": description, "category": category})

@app.route("/api/places/<int:place_id>", methods=["DELETE"])
@edit_required
def delete_place(place_id):
    conn = get_connection()
    conn.execute("DELETE FROM places WHERE id = ?", (place_id,))
    conn.commit()
    conn.close()
    return jsonify({"deleted": place_id})


@app.route("/api/routes/<int:route_id>", methods=["DELETE"])
@edit_required
def delete_route(route_id):
    conn = get_connection()
    conn.execute("DELETE FROM routes WHERE id = ?", (route_id,))
    conn.commit()
    conn.close()
    return jsonify({"deleted": route_id})


if __name__ == "__main__":
    init_db()
    app.run(debug=False)

