from flask import Blueprint, jsonify, request
from services.delivery_service import calculate_delivery_estimate

delivery_bp = Blueprint("delivery", __name__, url_prefix="/api/delivery")


@delivery_bp.get("/estimate")
def estimate_delivery():
    pincode = request.args.get("pincode", "516001")
    method = request.args.get("method", "standard")
    subtotal = float(request.args.get("subtotal", 0))
    estimate = calculate_delivery_estimate(
        pincode=pincode,
        delivery_method=method,
        subtotal_inr=subtotal,
    )
    return jsonify({"estimate": estimate}), 200
