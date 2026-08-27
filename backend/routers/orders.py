import uuid
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from database import get_db
from models import Order, Cart

router = APIRouter(prefix="/api/orders", tags=["orders"])


class CreateOrderRequest(BaseModel):
    cart_id: str
    customer_id: str
    payment_id: str
    razorpay_order_id: str


@router.post("")
def create_order(body: CreateOrderRequest, db: Session = Depends(get_db)):
    cart = db.query(Cart).filter(Cart.id == body.cart_id).first()
    if not cart:
        raise HTTPException(status_code=404, detail="Cart not found")

    total = sum(item.price * item.quantity for item in cart.items)

    order = Order(
        id=str(uuid.uuid4()),
        customer_id=body.customer_id,
        total_amount=total,
        payment_id=body.payment_id,
        status="paid",
    )
    db.add(order)
    cart.status = "completed"
    db.commit()
    db.refresh(order)
    return {
        "order_id": order.id,
        "total_amount": order.total_amount,
        "status": order.status,
        "payment_id": order.payment_id,
    }


@router.get("/{order_id}")
def get_order(order_id: str, db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order
