from database import SessionLocal, init_db
from models import Product, Customer

PRODUCTS = [
    Product(id="P001", name="Pro Laptop", description="16GB RAM, 512GB SSD, Intel i7", category="laptop", price=65000, stock=10),
    Product(id="P002", name="UltraBook Slim", description="8GB RAM, 256GB SSD, Intel i5", category="laptop", price=45000, stock=8),
    Product(id="P003", name="Gaming Laptop", description="32GB RAM, 1TB SSD, RTX 4060", category="laptop", price=95000, stock=5),
    Product(id="P004", name="Wireless Mouse", description="Ergonomic, 2.4GHz, 1600 DPI", category="accessory", price=1499, stock=50),
    Product(id="P005", name="Laptop Bag", description="15.6 inch, water resistant", category="accessory", price=2499, stock=30),
    Product(id="P006", name="Mechanical Keyboard", description="TKL, Blue switches, USB-C", category="accessory", price=1999, stock=25),
    Product(id="P007", name="USB Hub", description="7-in-1, USB-C, 4K HDMI", category="accessory", price=999, stock=40),
    Product(id="P008", name="27-inch Monitor", description="4K IPS, 144Hz, HDR400", category="monitor", price=28000, stock=12),
    Product(id="P009", name="Laptop Stand", description="Aluminium, adjustable height", category="accessory", price=1299, stock=35),
    Product(id="P010", name="Webcam HD", description="1080p, built-in mic, plug & play", category="accessory", price=2999, stock=20),
]

CUSTOMERS = [
    Customer(id="C001", name="Demo User", email="demo@example.com"),
]

UPSELL_MAP = {
    "laptop": ["P004", "P005", "P006", "P007", "P009"],
    "monitor": ["P004", "P006", "P007"],
}


def seed():
    init_db()
    db = SessionLocal()
    try:
        if db.query(Product).count() == 0:
            db.add_all(PRODUCTS)
        if db.query(Customer).count() == 0:
            db.add_all(CUSTOMERS)
        db.commit()
        print("Seed data inserted.")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
