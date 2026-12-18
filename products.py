from flask import Blueprint, jsonify, request
from services.delivery_service import GST_RATE, calculate_delivery_estimate
from services.dynamodb_service import DynamoDBService

products_bp = Blueprint("products", __name__, url_prefix="/api/products")
db = DynamoDBService()


def _effective_price_inr(product: dict) -> float:
    base = float(product.get("price_inr", product.get("price", 0)))
    discount = float(product.get("discount", 0))
    return round(base * (1.0 - discount / 100.0))


@products_bp.get("/")
def list_products():
    q = (request.args.get("q") or "").strip().lower()
    category = (request.args.get("category") or "").strip()
    sort = request.args.get("sort", "featured")
    min_price = request.args.get("min_price", type=float)
    max_price = request.args.get("max_price", type=float)
    items = db.get_products()

    if q:
        items = [
            p
            for p in items
            if q in p["product_name"].lower()
            or q in p["category"].lower()
            or q in p.get("description", "").lower()
            or any(
                q in str(c.get("name", "")).lower()
                for c in p.get("available_colours", [])
            )
        ]
    if category and category != "All":
        items = [p for p in items if p["category"] == category]
    if min_price is not None:
        items = [p for p in items if _effective_price_inr(p) >= min_price]
    if max_price is not None:
        items = [p for p in items if _effective_price_inr(p) <= max_price]

    if sort == "price-asc":
        items.sort(key=_effective_price_inr)
    elif sort == "price-desc":
        items.sort(key=_effective_price_inr, reverse=True)
    elif sort == "rating":
        items.sort(key=lambda p: float(p.get("rating", 0)), reverse=True)

    return jsonify({"products": items}), 200


@products_bp.get("/<product_id>")
def product_detail(product_id: str):
    item = db.get_product(product_id)
    if not item:
        return jsonify({"error": "Product not found."}), 404
    return jsonify({"product": item}), 200


@products_bp.post("/review-summary")
def review_summary():
    data = request.get_json(silent=True) or {}
    product_id = str(data.get("product_id", "")).strip()
    selected_colour = str(data.get("selected_colour", "")).strip()
    quantity = max(1, int(data.get("quantity", 1)))
    pincode = str(data.get("pincode", "516001")).strip() or "516001"
    delivery_method = str(data.get("delivery_method", "standard")).strip()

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
            return jsonify(
                {
                    "error": f"Selected colour '{selected_colour}' is currently unavailable."
                }
            ), 400
        selected_colour = matched["name"]

    if quantity > int(product.get("stock", 0)):
        return jsonify({"error": "Requested quantity exceeds available stock."}), 400

    base_inr = int(round(float(product.get("price_inr", product.get("price", 0)))))
    discount_pct = float(product.get("discount", 0))
    unit_price_inr = int(round(base_inr * (1.0 - discount_pct / 100.0)))
    original_subtotal_inr = base_inr * quantity
    subtotal_inr = unit_price_inr * quantity
    discount_inr = max(0, original_subtotal_inr - subtotal_inr)
    taxes_inr = int(round(subtotal_inr * GST_RATE))

    delivery_estimate = calculate_delivery_estimate(
        pincode=pincode,
        delivery_method=delivery_method,
        subtotal_inr=subtotal_inr,
    )
    delivery_charges_inr = (
        int(delivery_estimate["delivery_charges_inr"])
        if delivery_estimate["serviceable"]
        else 0
    )
    final_amount_inr = subtotal_inr + taxes_inr + delivery_charges_inr

    return jsonify(
        {
            "product": product,
            "selected_colour": selected_colour,
            "quantity": quantity,
            "pricing": {
                "unit_price_inr": unit_price_inr,
                "original_subtotal_inr": original_subtotal_inr,
                "discount_inr": discount_inr,
                "subtotal_inr": subtotal_inr,
                "taxes_inr": taxes_inr,
                "delivery_charges_inr": delivery_charges_inr,
                "final_amount_inr": final_amount_inr,
            },
            "delivery_estimate": delivery_estimate,
        }
    ), 200
