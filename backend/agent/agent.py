"""
Agent — intent-based routing. All commerce logic handled deterministically.
"""
import re
from dotenv import load_dotenv
from agent.tools import (
    search_products, add_to_cart, get_cart, calculate_total,
    recommend_products, validate_transaction, request_payment_approval, log_action,
)

load_dotenv()


# ---------------------------------------------------------------------------
# Intent detection
# ---------------------------------------------------------------------------

def detect_intent(message: str) -> dict:
    msg = message.lower()

    if any(w in msg for w in ["approve", "confirm", "yes pay", "proceed", "go ahead", "pay now", "checkout"]):
        return {"intent": "approve_payment"}

    if any(w in msg for w in ["cancel", "stop", "don't", "do not"]):
        return {"intent": "cancel"}

    if msg.strip() in ("no",):
        return {"intent": "cancel"}

    if any(w in msg for w in ["cart", "what's in", "show cart", "my cart", "view cart"]):
        return {"intent": "view_cart"}

    if any(w in msg for w in ["add", "yes", "sure", "okay", "ok", "add it", "add that", "i'll take", "include", "yep", "yeah"]):
        return {"intent": "add_recommended"}

    budget = _extract_budget(msg)
    category = _extract_category(msg)
    if category or budget or any(w in msg for w in ["find", "search", "looking for", "need", "want", "show me", "recommend"]):
        return {"intent": "search", "category": category, "budget": budget}

    return {"intent": "chat"}


def _extract_budget(text: str) -> float | None:
    text = text.replace(",", "").replace("₹", "").replace("rs", "").replace("inr", "")
    patterns = [
        r"under\s*(\d+)",
        r"below\s*(\d+)",
        r"less\s*than\s*(\d+)",
        r"budget\s*(?:of|is|:)?\s*(\d+)",
        r"(\d{4,6})",
    ]
    for pattern in patterns:
        match = re.search(pattern, text)
        if match:
            return float(match.group(1))
    return None


def _extract_category(text: str) -> str | None:
    categories = ["laptop", "monitor", "keyboard", "mouse", "accessory", "webcam", "bag", "stand", "hub"]
    return next((c for c in categories if c in text), None)


# ---------------------------------------------------------------------------
# Intent handlers
# ---------------------------------------------------------------------------

def _handle_search(session_id: str, cart_id: str, message: str, intent_data: dict) -> dict:
    category = intent_data.get("category")
    budget = intent_data.get("budget")

    products = search_products(category=category, max_price=budget)
    log_action(session_id, "search_products", reason=f"category={category} max_price={budget}")

    if not products:
        return {"reply": "I couldn't find any products matching your request. Could you give me more details?"}

    best = products[0]
    add_to_cart(cart_id, best["id"], 1)
    log_action(session_id, f"add_to_cart: {best['name']}", amount=best["price"])

    reply = (
        f"I found {len(products)} product(s) matching your request. "
        f"The best match is the {best['name']} at ₹{best['price']:,.0f} — {best['description']}. "
        f"I've added it to your cart."
    )

    recs = recommend_products(best["id"])
    if recs:
        rec = recs[0]
        reply += f"\n\nCustomers who buy this also get the {rec['name']} (₹{rec['price']:,.0f}) — {rec['reason']}. Would you like to add it?"
        log_action(session_id, f"recommend_products: {rec['name']}", reason=rec["reason"])

    return {"reply": reply}


def _handle_add_recommended(session_id: str, cart_id: str) -> dict:
    cart = get_cart(cart_id)
    cart_product_ids = [i["product_id"] for i in cart.get("items", [])]

    recs = next(
        (recommend_products(item["product_id"]) for item in cart.get("items", []) if recommend_products(item["product_id"])),
        []
    )

    for rec in recs:
        if rec["id"] not in cart_product_ids:
            add_to_cart(cart_id, rec["id"], 1)
            log_action(session_id, f"add_to_cart: {rec['name']}", amount=rec["price"])

            total = calculate_total(cart_id).get("total", 0)
            next_recs = [r for r in recs if r["id"] not in cart_product_ids and r["id"] != rec["id"]]

            follow_up = (
                f"\n\nWould you also like the {next_recs[0]['name']} (₹{next_recs[0]['price']:,.0f})? {next_recs[0]['reason']}."
                if next_recs
                else "\n\nThat's everything! Type 'checkout' to proceed to payment."
            )
            return {"reply": f"Added {rec['name']} to your cart. Your total is now ₹{total:,.0f}.{follow_up}"}

    # Nothing left to add — prompt checkout
    return _handle_approve_payment(session_id, cart_id)


def _handle_view_cart(session_id: str, cart_id: str) -> dict:
    cart = get_cart(cart_id)
    items = cart.get("items", [])
    log_action(session_id, "get_cart")

    if not items:
        return {"reply": "Your cart is empty. Tell me what you're looking for!"}

    lines = [f"- {i['name']} × {i['quantity']} = ₹{i['subtotal']:,.0f}" for i in items]
    total = sum(i["subtotal"] for i in items)
    lines.append(f"\nTotal: ₹{total:,.0f}")
    return {"reply": "Here's your cart:\n\n" + "\n".join(lines)}


def _handle_approve_payment(session_id: str, cart_id: str) -> dict:
    validation = validate_transaction(cart_id)

    if not validation["within_limit"]:
        return {"reply": f"Your cart total of ₹{validation['total']:,.0f} exceeds the ₹70,000 transaction limit. Please remove some items."}

    cart = get_cart(cart_id)
    if not cart.get("items"):
        return {"reply": "Your cart is empty. Add some products first!"}

    order_summary_data = request_payment_approval(cart_id)
    log_action(session_id, "request_payment_approval", amount=validation["total"])

    return {
        "reply": f"Here's your order summary. Total: ₹{validation['total']:,.0f}. Please review and confirm to proceed with payment.",
        "requires_approval": True,
        "order_summary": order_summary_data,
    }


# ---------------------------------------------------------------------------
# Main entry point
# ---------------------------------------------------------------------------

def run_agent(session_id: str, customer_id: str, cart_id: str, message: str, history: list) -> dict:
    log_action(session_id, f"Customer: {message}")

    intent_data = detect_intent(message)
    intent = intent_data["intent"]

    base = {"requires_approval": False, "order_summary": None, "session_budget": None}

    if intent == "search":
        result = _handle_search(session_id, cart_id, message, intent_data)
        if intent_data.get("budget"):
            result["session_budget"] = intent_data["budget"]
    elif intent == "add_recommended":
        result = _handle_add_recommended(session_id, cart_id)
    elif intent == "view_cart":
        result = _handle_view_cart(session_id, cart_id)
    elif intent == "approve_payment":
        result = _handle_approve_payment(session_id, cart_id)
    elif intent == "cancel":
        log_action(session_id, "payment_cancelled")
        result = {"reply": "No problem! Your cart is saved. Let me know if you'd like to continue shopping."}
    else:
        result = {"reply": "Hi! I'm your shopping assistant. Tell me what you're looking for — for example, try \"I need a laptop under ₹70,000\"."}

    log_action(session_id, "agent_reply_sent", status="ok")
    return {**base, **result}
