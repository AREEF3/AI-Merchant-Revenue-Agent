import hmac
import hashlib
import os
import razorpay
from dotenv import load_dotenv

load_dotenv()

KEY_ID = os.getenv("RAZORPAY_KEY_ID")
KEY_SECRET = os.getenv("RAZORPAY_KEY_SECRET")

client = razorpay.Client(auth=(KEY_ID, KEY_SECRET))


def create_razorpay_order(amount_inr: float, receipt: str) -> dict:
    """Amount in INR — converted to paise internally."""
    order = client.order.create({
        "amount": int(amount_inr * 100),
        "currency": "INR",
        "receipt": receipt,
        "payment_capture": 1,
    })
    return order


def verify_payment_signature(razorpay_order_id: str, razorpay_payment_id: str, razorpay_signature: str) -> bool:
    body = f"{razorpay_order_id}|{razorpay_payment_id}"
    expected = hmac.new(KEY_SECRET.encode(), body.encode(), hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, razorpay_signature)
