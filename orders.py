from flask import Blueprint, jsonify, request, session
from routes.auth import login_required
from services.dynamodb_service import DynamoDBService
from services.email_service import EmailService
from services.order_service import OrderService
from services.sns_service import SnsService

orders_bp = Blueprint("orders", __name__, url_prefix="/api/orders")
db = DynamoDBService()
order_service = OrderService(db, EmailService(), SnsService())


@orders_bp.get("/")
@login_required
def list_orders():
    orders = db.get_orders_by_user(session["user_id"])
    return jsonify({"orders": orders}), 200


@orders_bp.get("/<order_id>")
@login_required
def get_order(order_id: str):
    order = db.get_order_for_user(session["user_id"], order_id)
    if not order:
        return jsonify({"error": "Order not found."}), 404
    return jsonify({"order": order}), 200


@orders_bp.post("/<order_id>/advance-delivery")
@login_required
def advance_delivery(order_id: str):
    data = request.get_json(silent=True) or {}
    requested_stage = data.get("stage")
    try:
        order, sns_event, preview_otp = order_service.advance_delivery_stage(
            user_id=session["user_id"],
            order_id=order_id,
            requested_stage=requested_stage,
        )
        payload = {
            "order": order,
            "sns_event": sns_event,
            "message": f"Delivery updated to {order['order_status']} and published via Amazon SNS.",
        }
        if preview_otp:
            payload["preview_otp"] = preview_otp
        return jsonify(payload), 200
    except ValueError as exc:
        status = 404 if str(exc) == "Order not found." else 400
        return jsonify({"error": str(exc)}), status


@orders_bp.post("/<order_id>/resend-otp")
@login_required
def resend_otp(order_id: str):
    try:
        order, sns_event, preview_otp = order_service.resend_delivery_otp(
            user_id=session["user_id"],
            order_id=order_id,
        )
        payload = {
            "order": order,
            "sns_event": sns_event,
            "message": "A fresh 6-digit Delivery OTP has been dispatched via Amazon SNS.",
        }
        if preview_otp:
            payload["preview_otp"] = preview_otp
        return jsonify(payload), 200
    except ValueError as exc:
        status = 404 if str(exc) == "Order not found." else 400
        return jsonify({"error": str(exc)}), status


@orders_bp.post("/<order_id>/verify-delivery-otp")
@login_required
def verify_otp(order_id: str):
    data = request.get_json(silent=True) or {}
    otp = str(data.get("otp") or "")
    try:
        order, sns_event = order_service.verify_delivery_otp(
            user_id=session["user_id"],
            order_id=order_id,
            otp_input=otp,
        )
        return (
            jsonify(
                {
                    "order": order,
                    "sns_event": sns_event,
                    "message": "Delivery OTP verified! Order marked Delivered and Amazon SNS confirmation sent.",
                }
            ),
            200,
        )
    except ValueError as exc:
        status = 404 if str(exc) == "Order not found." else 400
        return jsonify({"error": str(exc)}), status
