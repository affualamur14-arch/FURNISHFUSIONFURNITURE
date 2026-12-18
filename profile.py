from flask import Blueprint, jsonify, request, session
from routes.auth import login_required
from services.dynamodb_service import DynamoDBService

profile_bp = Blueprint("profile", __name__, url_prefix="/api/profile")
db = DynamoDBService()


@profile_bp.get("/")
@login_required
def get_profile():
    user = db.get_user_by_id(session["user_id"])
    if not user:
        return jsonify({"error": "User not found."}), 404
    return jsonify({"user": {k: v for k, v in user.items() if k != "password_hash"}}), 200


@profile_bp.put("/")
@login_required
def update_profile():
    data = request.get_json(silent=True) or {}
    full_name = (data.get("full_name") or "").strip()
    phone = (data.get("phone") or "").strip()
    address = data.get("address") or {}
    if not full_name or not phone:
        return jsonify({"error": "Name and phone number are required."}), 400
    updated = db.update_user(session["user_id"], full_name, phone, address)
    return jsonify({"user": {k: v for k, v in updated.items() if k != "password_hash"}}), 200
