import { useState, useEffect, useCallback } from "react";
import { createCart, getCart, createPayment } from "../api/client";
import ChatWindow from "../components/ChatWindow";
import CartSidebar from "../components/CartSidebar";
import OrderSummary from "../components/OrderSummary";
import RazorpayCheckout from "../components/RazorpayCheckout";
import OrderConfirmation from "../components/OrderConfirmation";
import { Link } from "react-router-dom";

const SESSION_ID = `session_${Date.now()}`;
const CUSTOMER_ID = "C001";

export default function Shop() {
  const [cartId, setCartId] = useState(null);
  const [cart, setCart] = useState({ items: [] });
  const [sessionBudget, setSessionBudget] = useState(null);
  const [approvalSummary, setApprovalSummary] = useState(null);
  const [paymentData, setPaymentData] = useState(null);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [paymentError, setPaymentError] = useState(null);

  useEffect(() => {
    createCart(CUSTOMER_ID).then((r) => setCartId(r.data.cart_id));
  }, []);

  const refreshCart = useCallback(() => {
    if (cartId) getCart(cartId).then((r) => setCart(r.data));
  }, [cartId]);

  useEffect(() => { refreshCart(); }, [refreshCart]);

  const handleApprove = async () => {
    setApprovalSummary(null);
    try {
      const res = await createPayment(cartId);
      setPaymentData(res.data);
    } catch (e) {
      setPaymentError(e.response?.data?.detail || "Payment creation failed.");
    }
  };

  const handlePaymentSuccess = (order) => {
    setPaymentData(null);
    setConfirmedOrder(order);
    refreshCart();
  };

  const handlePaymentFailure = (msg) => {
    setPaymentData(null);
    setPaymentError(msg);
  };

  const handleNewSession = () => {
    setConfirmedOrder(null);
    setPaymentError(null);
    createCart(CUSTOMER_ID).then((r) => {
      setCartId(r.data.cart_id);
      setCart({ items: [] });
    });
  };

  if (!cartId) return <div style={s.loading}>Starting session...</div>;

  return (
    <div style={s.page}>
      {/* Navbar */}
      <header style={s.navbar}>
        <div style={s.navLeft}>
          <div style={s.logo}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/>
            </svg>
            <span style={s.logoText}>Merch<span style={s.logoAccent}>AI</span></span>
          </div>
        </div>
        <nav style={s.navRight}>
          <Link to="/dashboard" style={s.navLink}>Dashboard</Link>
          <Link to="/audit" style={s.navLink}>Audit Logs</Link>
        </nav>
      </header>

      {/* Main */}
      <main style={s.main}>
        <div style={s.chatCol}>
          <ChatWindow
            sessionId={SESSION_ID}
            customerId={CUSTOMER_ID}
            cartId={cartId}
            onCartUpdate={refreshCart}
            onApprovalNeeded={setApprovalSummary}
            onBudgetDetected={setSessionBudget}
          />
        </div>
        <div style={s.cartCol}>
          <CartSidebar cart={cart} onCartUpdate={refreshCart} sessionBudget={sessionBudget} />
        </div>
      </main>

      {/* Error toast */}
      {paymentError && (
        <div style={s.toast}>
          <span>{paymentError}</span>
          <button style={s.toastClose} onClick={() => setPaymentError(null)}>✕</button>
        </div>
      )}

      {approvalSummary && (
        <OrderSummary summary={approvalSummary} onApprove={handleApprove} onCancel={() => setApprovalSummary(null)} />
      )}
      {paymentData && (
        <RazorpayCheckout paymentData={paymentData} cartId={cartId} customerId={CUSTOMER_ID} onSuccess={handlePaymentSuccess} onFailure={handlePaymentFailure} />
      )}
      {confirmedOrder && (
        <OrderConfirmation order={confirmedOrder} onClose={handleNewSession} />
      )}
    </div>
  );
}

const s = {
  page: { minHeight: "100vh", background: "#f5f5f5", display: "flex", flexDirection: "column" },
  loading: { padding: 32, color: "#6b7280", fontSize: 14 },
  navbar: { height: 56, background: "#fff", borderBottom: "1px solid #e5e7eb", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 28px", position: "sticky", top: 0, zIndex: 50 },
  navLeft: { display: "flex", alignItems: "center" },
  logo: { display: "flex", alignItems: "center", gap: 8 },
  logoText: { fontSize: 17, fontWeight: 700, color: "#111", letterSpacing: "-0.3px" },
  logoAccent: { color: "#2563eb" },
  navRight: { display: "flex", gap: 24, alignItems: "center" },
  navLink: { fontSize: 13, fontWeight: 500, color: "#6b7280", textDecoration: "none" },
  main: { flex: 1, display: "flex", gap: 16, padding: "20px 28px", maxWidth: 1200, width: "100%", margin: "0 auto", alignSelf: "stretch", alignItems: "stretch" },
  chatCol: { flex: 1, display: "flex", flexDirection: "column", minHeight: 0 },
  cartCol: { width: 300, flexShrink: 0 },
  toast: { position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", background: "#1f2937", color: "#fff", padding: "12px 18px", borderRadius: 8, fontSize: 13, fontWeight: 500, display: "flex", gap: 12, alignItems: "center", zIndex: 200, boxShadow: "0 4px 12px rgba(0,0,0,0.15)" },
  toastClose: { background: "none", border: "none", color: "#9ca3af", fontSize: 14, cursor: "pointer", padding: 0 },
};
