from flask import Blueprint, jsonify, request, session
from routes.auth import login_required
from services.dynamodb_service import DynamoDBService
from services.email_service import EmailService
from services.order_service import OrderService

checkout_bp = Blueprint("checkout", __name__, url_prefix="/api/checkout")
db = DynamoDBService()
order_service = OrderService(db, EmailService())


@checkout_bp.post("/")
@login_required
def submit_checkout():
    data = request.get_json(silent=True) or {}
    delivery_address = data.get("delivery_address") or {}
    delivery_pincode = str(data.get("delivery_pincode") or delivery_address.get("postal_code") or "").strip()
    delivery_method = data.get("delivery_method", "standard")
    buy_now_item = data.get("buy_now_item")
    payment_method = data.get("payment_method", "card")
    payment_verified = bool(data.get("payment_verified", False))

    required_fields = ("full_name", "email", "phone", "address", "city", "state")
    if any(not str(delivery_address.get(f, "")).strip() for f in required_fields) or not delivery_pincode:
        return jsonify({"error": "All delivery address fields and PIN code are required."}), 400

    try:
        order, sns_event = order_service.place_order(
            user_id=session["user_id"],
            delivery_address=delivery_address,
            delivery_pincode=delivery_pincode,
            delivery_method=delivery_method,
            payment_method=payment_method,
            payment_verified=payment_verified,
            buy_now_item=buy_now_item,
        )
        return jsonify({"order": order, "sns_event": sns_event}), 201
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400
