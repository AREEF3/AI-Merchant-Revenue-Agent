import uuid
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from database import get_db
from models import Cart, CartItem, Product

router = APIRouter(prefix="/api/cart", tags=["cart"])


class CreateCart(BaseModel):
    customer_id: str


class AddItem(BaseModel):
    cart_id: str
    product_id: str
    quantity: int = 1


class UpdateQuantity(BaseModel):
    quantity: int


def _cart_or_404(cart_id: str, db: Session) -> Cart:
    cart = db.query(Cart).filter(Cart.id == cart_id).first()
    if not cart:
        raise HTTPException(status_code=404, detail="Cart not found")
    return cart


@router.post("")
def create_cart(body: CreateCart, db: Session = Depends(get_db)):
    cart = Cart(id=str(uuid.uuid4()), customer_id=body.customer_id)
    db.add(cart)
    db.commit()
    db.refresh(cart)
    return {"cart_id": cart.id, "customer_id": cart.customer_id, "status": cart.status}


@router.get("/{cart_id}")
def get_cart(cart_id: str, db: Session = Depends(get_db)):
    cart = _cart_or_404(cart_id, db)
    items = [
        {
            "item_id": item.id,
            "product_id": item.product_id,
            "name": item.product.name,
            "quantity": item.quantity,
            "unit_price": item.price,
            "subtotal": item.price * item.quantity,
        }
        for item in cart.items
    ]
    return {"cart_id": cart.id, "status": cart.status, "items": items}


@router.post("/items")
def add_item(body: AddItem, db: Session = Depends(get_db)):
    _cart_or_404(body.cart_id, db)

    product = db.query(Product).filter(Product.id == body.product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    if product.stock < body.quantity:
        raise HTTPException(status_code=400, detail="Insufficient stock")

    existing = db.query(CartItem).filter(
        CartItem.cart_id == body.cart_id,
        CartItem.product_id == body.product_id,
    ).first()

    if existing:
        existing.quantity += body.quantity
        db.commit()
        db.refresh(existing)
        return {"item_id": existing.id, "quantity": existing.quantity}

    item = CartItem(
        id=str(uuid.uuid4()),
        cart_id=body.cart_id,
        product_id=body.product_id,
        quantity=body.quantity,
        price=product.price,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return {"item_id": item.id, "product_id": item.product_id, "quantity": item.quantity, "price": item.price}


@router.put("/items/{item_id}")
def update_quantity(item_id: str, body: UpdateQuantity, db: Session = Depends(get_db)):
    item = db.query(CartItem).filter(CartItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Cart item not found")
    if body.quantity <= 0:
        db.delete(item)
    else:
        item.quantity = body.quantity
    db.commit()
    return {"item_id": item_id, "quantity": body.quantity}


@router.delete("/items/{item_id}")
def remove_item(item_id: str, db: Session = Depends(get_db)):
    item = db.query(CartItem).filter(CartItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Cart item not found")
    db.delete(item)
    db.commit()
    return {"removed": item_id}


@router.get("/{cart_id}/total")
def cart_total(cart_id: str, db: Session = Depends(get_db)):
    cart = _cart_or_404(cart_id, db)
    total = sum(item.price * item.quantity for item in cart.items)
    return {"cart_id": cart_id, "total": total}
