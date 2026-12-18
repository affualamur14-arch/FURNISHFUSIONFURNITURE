import json
import os
import re
from datetime import datetime
import boto3
from botocore.exceptions import ClientError

REGION = os.environ.get("AWS_REGION", "us-east-1")
ORDERS_TABLE = os.environ.get("DYNAMODB_ORDERS_TABLE", "FurnishFusion_Orders")
SES_SENDER = os.environ.get("SES_SENDER_EMAIL", "orders@furnishfusion.com")
OWNER_EMAIL = os.environ.get("OWNER_EMAIL", "tippuabdulrehman84@gmail.com")
SNS_ORDER_TOPIC_ARN = os.environ.get("SNS_ORDER_TOPIC_ARN", "")
SNS_SMS_ENABLED = os.environ.get("SNS_SMS_ENABLED", "true").lower() == "true"

dynamodb = boto3.resource("dynamodb", region_name=REGION)
ses = boto3.client("ses", region_name=REGION)
sns = boto3.client("sns", region_name=REGION)


def _format_inr(amount) -> str:
    value = int(round(float(amount or 0)))
    s = str(abs(value))
    if len(s) <= 3:
        formatted = s
    else:
        last3 = s[-3:]
        rest = s[:-3]
        parts = []
        while len(rest) > 2:
            parts.append(rest[-2:])
            rest = rest[:-2]
        if rest:
            parts.append(rest)
        formatted = ",".join(reversed(parts)) + "," + last3
    return f"₹{formatted}"


def _format_date(iso_str: str) -> str:
    try:
        dt = datetime.fromisoformat(iso_str)
        return dt.strftime("%d %B %Y").lstrip("0")
    except ValueError:
        return iso_str


def _normalize_indian_phone(phone: str) -> str | None:
    digits = re.sub(r"\D", "", str(phone or ""))
    if not digits:
        return None
    if len(digits) == 10:
        return f"+91{digits}"
    if len(digits) == 11 and digits.startswith("0"):
        return f"+91{digits[1:]}"
    if len(digits) == 12 and digits.startswith("91"):
        return f"+{digits}"
    if str(phone).strip().startswith("+") and 10 <= len(digits) <= 15:
        return f"+{digits}"
    return None


def _extract_order_records(event: dict) -> list[dict]:
    """Supports both DynamoDB Streams events and direct async Lambda invocations."""
    if "Records" in event:
        records = []
        for rec in event["Records"]:
            if rec.get("eventName") == "INSERT":
                new_img = rec.get("dynamodb", {}).get("NewImage", {})
                order_id = new_img.get("order_id", {}).get("S")
                if order_id:
                    records.append({"order_id": order_id})
        return records
    if "order_id" in event:
        return [{"order_id": event["order_id"], "recipient_email": event.get("recipient_email")}]
    return []


def lambda_handler(event, context):
    orders_table = dynamodb.Table(ORDERS_TABLE)
    processed = []

    for entry in _extract_order_records(event):
        order_id = entry["order_id"]

        resp = orders_table.get_item(Key={"order_id": order_id})
        order = resp.get("Item")
        if not order:
            continue

        # Idempotency guard: prevent duplicate notifications when DynamoDB Stream / Lambda retries
        if order.get("notification_sent") is True:
            continue

        delivery = order.get("delivery_address", {})
        if isinstance(delivery, str):
            delivery = json.loads(delivery)

        recipient = entry.get("recipient_email") or delivery.get("email")
        if not recipient:
            continue

        items = order.get("product_details") or order.get("order_items") or []
        if isinstance(items, str):
            items = json.loads(items)

        item_lines = "\n".join(
            f"- {item.get('product_name')} (Colour: {item.get('selected_colour', 'Standard')}) "
            f"x{item.get('quantity')}: {_format_inr(item.get('line_total_inr', 0))}"
            for item in items
        )

        est_start = _format_date(order.get("estimated_delivery_start", ""))
        est_end = _format_date(order.get("estimated_delivery_end", ""))
        delivery_window = f"{est_start} – {est_end}" if est_start and est_end else "5–7 business days"
        tracking_no = order.get("tracking_number", f"FF-TRK-{order_id[-6:]}")

        body_text = (
            f"Thank you for shopping with FurnishFusion!\n\n"
            f"Order ID: {order_id}\n"
            f"Tracking ID: {tracking_no}\n"
            f"Order Status: {order.get('order_status', 'Confirmed')}\n"
            f"Payment Status: {order.get('payment_status', 'Confirmed')}\n"
            f"Delivery Method: {str(order.get('delivery_method', 'standard')).title()} Delivery\n"
            f"Expected Delivery: {delivery_window}\n\n"
            f"Items Ordered:\n{item_lines}\n\n"
            f"Subtotal: {_format_inr(order.get('subtotal_inr', 0))}\n"
            f"Applicable Taxes (GST): {_format_inr(order.get('taxes_inr', 0))}\n"
            f"Delivery Charges: {_format_inr(order.get('delivery_charges_inr', 0))}\n"
            f"Final Amount: {_format_inr(order.get('final_amount_inr', 0))}\n\n"
            f"Shipping To: {delivery.get('full_name')}, {delivery.get('address')}, "
            f"{delivery.get('city')}, {delivery.get('state')} – {order.get('delivery_pincode', delivery.get('postal_code', ''))}\n\n"
            f"Transform Your Space, Elevate Your Living.\n"
        )

        try:
            orders_table.update_item(
                Key={"order_id": order_id},
                UpdateExpression="SET notification_sent = :sent",
                ConditionExpression="attribute_not_exists(notification_sent) OR notification_sent = :false",
                ExpressionAttributeValues={":sent": True, ":false": False},
            )

            ses.send_email(
                Source=SES_SENDER,
                Destination={"ToAddresses": [recipient]},
                Message={
                    "Subject": {"Data": f"FurnishFusion Order Confirmation – {order_id}"},
                    "Body": {"Text": {"Data": body_text}},
                },
            )

            owner_target = entry.get("owner_email") or OWNER_EMAIL
            if owner_target:
                ses.send_email(
                    Source=SES_SENDER,
                    Destination={"ToAddresses": [owner_target]},
                    Message={
                        "Subject": {
                            "Data": f"New FurnishFusion Order {order_id} – {_format_inr(order.get('final_amount_inr', 0))}"
                        },
                        "Body": {
                            "Text": {
                                "Data": (
                                    f"New order received from {delivery.get('full_name')} ({recipient}, {delivery.get('phone', '')}).\n\n"
                                    + body_text
                                )
                            }
                        },
                    },
                )

            sns_message = (
                f"FurnishFusion: Order {order_id} ({_format_inr(order.get('final_amount_inr', 0))}) confirmed! "
                f"Tracking ID: {tracking_no}. Expected delivery: {delivery_window}."
            )
            if SNS_ORDER_TOPIC_ARN:
                sns.publish(
                    TopicArn=SNS_ORDER_TOPIC_ARN,
                    Subject=f"FurnishFusion Order Confirmed ({order_id})"[:100],
                    Message=sns_message,
                    MessageAttributes={
                        "eventType": {"DataType": "String", "StringValue": "ORDER_PLACED"},
                        "orderId": {"DataType": "String", "StringValue": order_id},
                    },
                )
            if SNS_SMS_ENABLED:
                e164_phone = _normalize_indian_phone(delivery.get("phone", ""))
                if e164_phone:
                    sns.publish(
                        PhoneNumber=e164_phone,
                        Message=sns_message,
                        MessageAttributes={
                            "AWS.SNS.SMS.SenderID": {"DataType": "String", "StringValue": "FRNFUS"},
                            "AWS.SNS.SMS.SMSType": {"DataType": "String", "StringValue": "Transactional"},
                        },
                    )

            processed.append(order_id)
        except ClientError as exc:
            if exc.response["Error"]["Code"] == "ConditionalCheckFailedException":
                continue
            raise

    return {"statusCode": 200, "processed_orders": processed}
