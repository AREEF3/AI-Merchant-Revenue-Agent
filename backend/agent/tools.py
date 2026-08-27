"""
Agent Tool Layer — all tools the AI agent is allowed to call.
No direct DB or Razorpay access. Everything goes through the REST layer or service layer.
"""
import os
import httpx
from datetime import datetime, timezone
from dotenv import load_dotenv

load_dotenv()

BASE_URL = "http://localhost:8000"
TRANSACTION_LIMIT = float(os.getenv("TRANSACTION_LIMIT", 70000))

# Upsell map: product category → recommended product IDs
UPSELL_MAP = {
    "laptop": [
        {"id": "P004", "reason": "Wireless mouse is commonly purchased with laptops"},
        {"id": "P005", "reason": "Laptop bag is essential for carrying your new laptop"},
        {"id": "P006", "reason": "Mechanical keyboard improves productivity with a laptop"},
        {"id": "P007", "reason": "USB hub expands connectivity for laptops with limited ports"},
        {"id": "P009", "reason": "Laptop stand improves ergonomics and reduces neck strain"},
    ],
    "monitor": [
        {"id": "P004", "reason": "Wireless mouse pairs well with a monitor setup"},
        {"id": "P006", "reason": "Mechanical keyboard completes a desktop setup"},
        {"id": "P007", "reason": "USB hub is useful for monitor desk setups"},
    ],
}


def search_products(category: str = None, max_price: float = None, min_price: float = None, keywords: str = None) -> list:
    params = {}
    if category:
        params["category"] = category
    if max_price is not None:
        params["max_price"] = max_price
    if min_price is not None:
        params["min_price"] = min_price
    if keywords:
        params["keywords"] = keywords
    r = httpx.get(f"{BASE_URL}/api/products", params=params)
    return r.json()


def get_product(product_id: str) -> dict:
    r = httpx.get(f"{BASE_URL}/api/products/{product_id}")
    return r.json()


def add_to_cart(cart_id: str, product_id: str, quantity: int = 1) -> dict:
    r = httpx.post(f"{BASE_URL}/api/cart/items", json={
        "cart_id": cart_id,
        "product_id": product_id,
        "quantity": quantity,
    })
    return r.json()


def remove_from_cart(item_id: str) -> dict:
    r = httpx.delete(f"{BASE_URL}/api/cart/items/{item_id}")
    return r.json()


def get_cart(cart_id: str) -> dict:
    r = httpx.get(f"{BASE_URL}/api/cart/{cart_id}")
    return r.json()


def calculate_total(cart_id: str) -> dict:
    r = httpx.get(f"{BASE_URL}/api/cart/{cart_id}/total")
    return r.json()


def recommend_products(product_id: str) -> list:
    product = get_product(product_id)
    category = product.get("category", "")
    recommendations = UPSELL_MAP.get(category, [])
    result = []
    for rec in recommendations:
        p = get_product(rec["id"])
        if "id" in p:
            result.append({**p, "reason": rec["reason"]})
    return result


def validate_transaction(cart_id: str) -> dict:
    total_data = calculate_total(cart_id)
    total = total_data.get("total", 0)
    within_limit = total <= TRANSACTION_LIMIT
    return {
        "total": total,
        "limit": TRANSACTION_LIMIT,
        "within_limit": within_limit,
        "message": (
            f"Total ₹{total:,.0f} is within the ₹{TRANSACTION_LIMIT:,.0f} limit."
            if within_limit
            else f"Total ₹{total:,.0f} exceeds the ₹{TRANSACTION_LIMIT:,.0f} limit."
        ),
    }


def request_payment_approval(cart_id: str) -> dict:
    cart = get_cart(cart_id)
    total_data = calculate_total(cart_id)
    return {
        "requires_approval": True,
        "cart": cart,
        "total": total_data.get("total"),
        "limit": TRANSACTION_LIMIT,
        "message": "Please review your order and approve payment.",
    }


def create_razorpay_order(cart_id: str) -> dict:
    r = httpx.post(f"{BASE_URL}/api/payment/create", json={"cart_id": cart_id})
    return r.json()


def check_payment_status(razorpay_order_id: str, razorpay_payment_id: str, razorpay_signature: str, cart_id: str) -> dict:
    r = httpx.post(f"{BASE_URL}/api/payment/verify", json={
        "razorpay_order_id": razorpay_order_id,
        "razorpay_payment_id": razorpay_payment_id,
        "razorpay_signature": razorpay_signature,
        "cart_id": cart_id,
    })
    return r.json()


def create_order(cart_id: str, customer_id: str, payment_id: str, razorpay_order_id: str) -> dict:
    r = httpx.post(f"{BASE_URL}/api/orders", json={
        "cart_id": cart_id,
        "customer_id": customer_id,
        "payment_id": payment_id,
        "razorpay_order_id": razorpay_order_id,
    })
    return r.json()


def log_action(session_id: str, action: str, reason: str = None, amount: float = None, status: str = "ok") -> dict:
    r = httpx.post(f"{BASE_URL}/api/audit-logs", json={
        "session_id": session_id,
        "action": action,
        "reason": reason,
        "amount": amount,
        "status": status,
    })
    return r.json()
