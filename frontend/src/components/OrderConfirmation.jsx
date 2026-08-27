export default function OrderConfirmation({ order, onClose }) {
  return (
    <div style={s.overlay}>
      <div style={s.modal}>
        <div style={s.iconWrap}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>
        <h3 style={s.title}>Payment Successful</h3>
        <p style={s.sub}>Your order has been confirmed and is being processed.</p>

        <div style={s.details}>
          <div style={s.row}>
            <span style={s.label}>Order ID</span>
            <span style={s.val}>{order?.order_id?.slice(0, 8).toUpperCase()}...</span>
          </div>
          <div style={s.row}>
            <span style={s.label}>Amount Paid</span>
            <span style={s.val}>₹{order?.total_amount?.toLocaleString()}</span>
          </div>
          <div style={s.row}>
            <span style={s.label}>Status</span>
            <span style={{ ...s.val, color: "#16a34a" }}>Paid</span>
          </div>
        </div>

        <button style={s.btn} onClick={onClose}>Start New Session</button>
      </div>
    </div>
  );
}

const s = {
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 },
  modal: { background: "#fff", borderRadius: 14, padding: 32, width: 380, boxShadow: "0 20px 60px rgba(0,0,0,0.15)", border: "1px solid #e5e7eb", textAlign: "center" },
  iconWrap: { width: 56, height: 56, borderRadius: "50%", background: "#f0fdf4", border: "1px solid #bbf7d0", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" },
  title: { fontSize: 17, fontWeight: 700, color: "#111", marginBottom: 6 },
  sub: { fontSize: 13, color: "#6b7280", marginBottom: 24, lineHeight: 1.5 },
  details: { background: "#f9fafb", borderRadius: 10, padding: "4px 0", marginBottom: 20, textAlign: "left" },
  row: { display: "flex", justifyContent: "space-between", padding: "10px 16px", borderBottom: "1px solid #f3f4f6" },
  label: { fontSize: 13, color: "#6b7280" },
  val: { fontSize: 13, fontWeight: 600, color: "#111" },
  btn: { width: "100%", padding: "12px 0", background: "#111", color: "#fff", border: "none", borderRadius: 8, fontWeight: 600, fontSize: 13, cursor: "pointer" },
};
