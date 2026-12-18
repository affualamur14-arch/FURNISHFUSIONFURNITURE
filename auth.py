import uuid
from functools import wraps
from flask import Blueprint, jsonify, request, session
from werkzeug.security import check_password_hash, generate_password_hash
from services.dynamodb_service import DynamoDBService
from services.email_service import EmailService

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")
db = DynamoDBService()
email_service = EmailService()


def login_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        if not session.get("user_id"):
            return jsonify({"error": "Authentication required."}), 401
        return fn(*args, **kwargs)

    return wrapper


@auth_bp.post("/register")
def register():
    data = request.get_json(silent=True) or {}
    full_name = (data.get("full_name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    phone = (data.get("phone") or "").strip()
    password = data.get("password") or ""
    confirm = data.get("confirm_password") or ""

    if not full_name or not email or not phone or len(password) < 8:
        return jsonify({"error": "All fields are required and password must be at least 8 characters."}), 400
    if password != confirm:
        return jsonify({"error": "Passwords do not match."}), 400
    if db.get_user_by_email(email):
        return jsonify({"error": "An account with this email already exists."}), 409

    user_id = f"usr-{uuid.uuid4().hex[:12]}"
    user_record = {
        "user_id": user_id,
        "full_name": full_name,
        "email": email,
        "phone": phone,
        "password_hash": generate_password_hash(password),
        "address": {},
    }
    db.create_user(user_record)
    email_service.send_registration_email(email, full_name)

    session["user_id"] = user_id
    return jsonify({"user": {k: v for k, v in user_record.items() if k != "password_hash"}}), 201


@auth_bp.post("/login")
def login():
    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    user = db.get_user_by_email(email)
    if not user or not check_password_hash(user["password_hash"], password):
        return jsonify({"error": "Invalid email or password."}), 401

    session["user_id"] = user["user_id"]
    return jsonify({"user": {k: v for k, v in user.items() if k != "password_hash"}}), 200


@auth_bp.post("/logout")
def logout():
    session.clear()
    return jsonify({"message": "Signed out."}), 200
