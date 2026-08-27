import os
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from dotenv import load_dotenv
from database import get_db
from models import Cart, CartItem
from services.razorpay_service import create_razorpay_order, verify_payment_signature

load_dotenv()
TRANSACTION_LIMIT = float(os.getenv("TRANSACTION_LIMIT", 70000))

router = APIRouter(prefix="/api/payment", tags=["payment"])


class CreatePaymentRequest(BaseModel):
    cart_id: str


class VerifyPaymentRequest(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str
    cart_id: str


@router.post("/create")
def create_payment(body: CreatePaymentRequest, db: Session = Depends(get_db)):
    cart = db.query(Cart).filter(Cart.id == body.cart_id).first()
    if not cart:
        raise HTTPException(status_code=404, detail="Cart not found")

    total = sum(item.price * item.quantity for item in cart.items)
    if total == 0:
        raise HTTPException(status_code=400, detail="Cart is empty")
    if total > TRANSACTION_LIMIT:
        raise HTTPException(
            status_code=400,
            detail=f"Total ₹{total} exceeds transaction limit of ₹{TRANSACTION_LIMIT}"
        )

    order = create_razorpay_order(total, receipt=body.cart_id)
    return {
        "razorpay_order_id": order["id"],
        "amount": total,
        "currency": "INR",
        "key_id": os.getenv("RAZORPAY_KEY_ID"),
    }


@router.post("/verify")
def verify_payment(body: VerifyPaymentRequest, db: Session = Depends(get_db)):
    valid = verify_payment_signature(
        body.razorpay_order_id,
        body.razorpay_payment_id,
        body.razorpay_signature,
    )
    if not valid:
        raise HTTPException(status_code=400, detail="Payment verification failed")
    return {"verified": True, "payment_id": body.razorpay_payment_id}
