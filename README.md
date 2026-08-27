# 🛒 AI Merchant Revenue Agent

> An AI-powered shopping agent that acts as a sales assistant for a merchant. It understands customer requests, recommends products, manages the cart, and completes payment via Razorpay — with safety, explainability, and auditability built in.

![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=flat&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react&logoColor=black)
![Ollama](https://img.shields.io/badge/Ollama-LLaMA3.2-black?style=flat)
![Razorpay](https://img.shields.io/badge/Razorpay-Test_Mode-02042B?style=flat&logo=razorpay&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=flat&logo=sqlite&logoColor=white)

---

## 📸 Screenshots

| | |
|---|---|
| ![Screen 1](Assets/1.png) | ![Screen 2](Assets/2.png) |
| ![Screen 3](Assets/3.png) | ![Screen 4](Assets/4.png) |
| ![Screen 5](Assets/5.png) | ![Screen 6](Assets/6.png) |
| ![Screen 7](Assets/7.png) | ![Screen 8](Assets/8.png) |

---

## ✨ Features

- 💬 **Conversational Shopping** — customers interact via a chat interface
- 🔍 **AI Product Search** — agent searches catalog based on budget and category
- 📦 **Upsell / Cross-sell** — recommends accessories with reasons after every main product
- 🛒 **Cart Management** — add, remove, update items in real time
- 🔒 **Transaction Safety** — ₹70,000 limit enforced server-side, never trusted from frontend
- ✅ **Payment Approval Gate** — customer must explicitly approve before payment is initiated
- 💳 **Razorpay Test Mode** — full payment flow with signature verification
- ⚠️ **Failure Handling** — payment failures are caught, no ghost orders created
- 📋 **Audit Trail** — every agent action logged with timestamp, reason, and status
- 📊 **Merchant Dashboard** — revenue, orders, upsell stats at a glance

---

## 🧱 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js |
| Backend | Python + FastAPI |
| AI | Ollama (llama3.2:3b) |
| Database | SQLite |
| Payment | Razorpay Test Mode |

---

## 📁 Project Structure

```
ai-merchant-agent/
├── backend/
│   ├── main.py                  # FastAPI app entry point
│   ├── database.py              # SQLite connection
│   ├── models.py                # SQLAlchemy ORM models
│   ├── seed_data.py             # Demo product catalog
│   ├── requirements.txt
│   ├── .env                     # Environment variables (not committed)
│   ├── routers/
│   │   ├── products.py          # GET /api/products
│   │   ├── cart.py              # Cart CRUD
│   │   ├── payment.py           # Razorpay order creation + verification
│   │   ├── orders.py            # Order creation after payment
│   │   ├── chat.py              # POST /api/chat
│   │   └── dashboard.py        # Audit logs + dashboard stats
│   ├── agent/
│   │   ├── agent.py             # Intent detection + handler routing
│   │   └── tools.py             # Controlled tool functions
│   └── services/
│       └── razorpay_service.py  # Razorpay API wrapper
└── frontend/
    └── src/
        ├── api/client.js        # Axios API client
        ├── pages/
        │   ├── Shop.jsx         # Main chat + cart page
        │   ├── Dashboard.jsx    # Merchant dashboard
        │   └── AuditLogs.jsx    # Audit trail
        └── components/
            ├── ChatWindow.jsx
            ├── CartSidebar.jsx
            ├── OrderSummary.jsx
            ├── RazorpayCheckout.jsx
            └── OrderConfirmation.jsx
```

---

## ⚙️ Prerequisites

- Python 3.10+
- Node.js 18+
- [Ollama](https://ollama.com) installed and running
- Razorpay account (test mode keys)

---

## 🚀 Setup

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd ai-merchant-agent
```

### 2. Backend setup

```bash
cd backend
pip install -r requirements.txt
```

Create a `.env` file in the `backend/` folder:

```env
RAZORPAY_KEY_ID=your_razorpay_test_key_id
RAZORPAY_KEY_SECRET=your_razorpay_test_key_secret
TRANSACTION_LIMIT=70000
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.2:3b
```

> 💡 Get your Razorpay test keys from: https://dashboard.razorpay.com → Settings → API Keys

### 3. Pull the AI model

```bash
ollama pull llama3.2:3b
```

### 4. Frontend setup

```bash
cd frontend
npm install
```

---

## ▶️ Running the Project

You need **three** things running simultaneously:

**Terminal 1 — Ollama:**
```bash
ollama serve
```

**Terminal 2 — Backend:**
```bash
cd backend
uvicorn main:app --reload
```

**Terminal 3 — Frontend:**
```bash
cd frontend
npm start
```

- 🌐 Frontend: http://localhost:3000
- 📄 Backend API docs: http://localhost:8000/docs

---

## 🎬 Demo Flow

### ✅ Run 1 — Successful purchase

1. Open http://localhost:3000
2. Type: `I need a laptop under ₹70,000`
3. Agent recommends Pro Laptop (₹65,000) and adds it to cart
4. Agent suggests Wireless Mouse (₹1,499) — type `yes` to add
5. Type `checkout` to see order summary
6. Click **Confirm & Pay**
7. Complete payment via Razorpay test mode (Netbanking → any bank → Success)
8. Order confirmed — check Dashboard and Audit Logs

### ❌ Run 2 — Payment failure

1. Repeat steps 1–6
2. In Razorpay, click **Failure** instead of Success
3. Agent reports failure, no order is created
4. Audit log records the failure

---

## 📡 API Reference

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/products` | List products (supports `?category=&max_price=`) |
| GET | `/api/products/{id}` | Get single product |
| POST | `/api/cart` | Create cart |
| GET | `/api/cart/{id}` | Get cart with items |
| POST | `/api/cart/items` | Add item to cart |
| PUT | `/api/cart/items/{id}` | Update item quantity |
| DELETE | `/api/cart/items/{id}` | Remove item |
| GET | `/api/cart/{id}/total` | Get cart total |
| POST | `/api/chat` | Send message to AI agent |
| POST | `/api/payment/create` | Create Razorpay order |
| POST | `/api/payment/verify` | Verify payment signature |
| POST | `/api/orders` | Create order after payment |
| GET | `/api/orders/{id}` | Get order details |
| GET | `/api/audit-logs` | Get all agent logs |
| GET | `/api/dashboard/stats` | Get merchant stats |

---

## 🛡️ Safety Principles

| Principle | Implementation |
|---|---|
| 🔒 Bounded | Transaction limit enforced server-side in `/api/payment/create` |
| ✅ Gated | Payment only initiates after explicit customer approval |
| 📋 Auditable | Every agent action written to `agent_logs` table |
| ⚠️ Fault tolerant | Payment failure → no order created, customer informed |
| 🔑 Secure | Razorpay secret never sent to frontend, signature verified on backend |

---

## 🌍 Environment Variables

| Variable | Description |
|---|---|
| `RAZORPAY_KEY_ID` | Razorpay test Key ID |
| `RAZORPAY_KEY_SECRET` | Razorpay test Key Secret |
| `TRANSACTION_LIMIT` | Max allowed transaction amount (default: 70000) |
| `OLLAMA_BASE_URL` | Ollama server URL (default: http://localhost:11434) |
| `OLLAMA_MODEL` | Ollama model name (default: llama3.2:3b) |
