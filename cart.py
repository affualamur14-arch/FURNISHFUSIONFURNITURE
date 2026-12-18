from flask import Blueprint, jsonify, request, session
from routes.auth import login_required
from services.dynamodb_service import DynamoDBService

cart_bp = Blueprint("cart", __name__, url_prefix="/api/cart")
db = DynamoDBService()


@cart_bp.get("/")
@login_required
def get_cart():
    items = db.get_cart(session["user_id"])
    return jsonify({"items": items}), 200


@cart_bp.post("/items")
@login_required
def update_cart():
    data = request.get_json(silent=True) or {}
    product_id = data.get("product_id")
    quantity = int(data.get("quantity", 1))
    selected_colour = data.get("selected_colour", "Standard")
    if not product_id:
        return jsonify({"error": "product_id is required."}), 400

    product = db.get_product(product_id)
    if not product:
        return jsonify({"error": "Product not found."}), 404

    available_colours = product.get("available_colours", [])
    if available_colours:
        matched = next(
            (c for c in available_colours if c["name"].lower() == selected_colour.lower()),
            None,
        )
        if not matched or not matched.get("available", True):
            return jsonify({"error": f"Selected colour '{selected_colour}' is unavailable."}), 400

    base_price = int(round(float(product.get("price_inr", product.get("price", 0)))))
    discount_pct = float(product.get("discount", 0))
    unit_price_inr = int(round(base_price * (1.0 - discount_pct / 100.0)))

    items = db.upsert_cart_item(
        session["user_id"],
        product_id,
        quantity,
        selected_colour,
        unit_price_inr,
    )
    return jsonify({"items": items}), 200
