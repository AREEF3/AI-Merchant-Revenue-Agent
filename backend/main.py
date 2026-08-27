from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import init_db
from seed_data import seed
from routers import products, cart, payment, orders, chat, dashboard

app = FastAPI(title="AI Merchant Revenue Agent")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(products.router)
app.include_router(cart.router)
app.include_router(payment.router)
app.include_router(orders.router)
app.include_router(chat.router)
app.include_router(dashboard.router)


@app.on_event("startup")
def startup():
    init_db()
    seed()


@app.get("/")
def root():
    return {"status": "AI Merchant Revenue Agent running"}
