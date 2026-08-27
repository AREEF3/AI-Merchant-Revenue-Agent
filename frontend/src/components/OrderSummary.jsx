export default function OrderSummary({ summary, onApprove, onCancel }) {
  const { cart, total, limit } = summary;

  return (
    <div style={s.overlay}>
      <div style={s.modal}>
        <div style={s.modalHeader}>
          <div>
            <h3 style={s.title}>Review your order</h3>
            <p style={s.subtitle}>Confirm the details before proceeding to payment</p>
          </div>
          <button style={s.closeBtn} onClick={onCancel}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        <div style={s.items}>
          {cart?.items?.map((item) => (
            <div key={item.item_id} style={s.itemRow}>
              <div style={s.itemLeft}>
                <span style={s.itemName}>{item.name}</span>
                <span style={s.itemQty}>× {item.quantity}</span>
              </div>
              <span style={s.itemAmt}>₹{item.subtotal.toLocaleString()}</span>
            </div>
          ))}
        </div>

        <div style={s.divider} />

        <div style={s.totalRow}>
          <span style={s.totalLabel}>Order Total</span>
          <span style={s.totalAmt}>₹{total?.toLocaleString()}</span>
        </div>
        <div style={s.limitRow}>
          <span>Transaction limit</span>
          <span>₹{limit?.toLocaleString()}</span>
        </div>

        <div style={s.actions}>
          <button style={s.cancelBtn} onClick={onCancel}>Cancel</button>
          <button style={s.approveBtn} onClick={onApprove}>Confirm & Pay</button>
        </div>
      </div>
    </div>
  );
}

const s = {
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 },
  modal: { background: "#fff", borderRadius: 14, padding: 28, width: 420, boxShadow: "0 20px 60px rgba(0,0,0,0.15)", border: "1px solid #e5e7eb" },
  modalHeader: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 },
  title: { fontSize: 16, fontWeight: 700, color: "#111", marginBottom: 3 },
  subtitle: { fontSize: 12, color: "#6b7280" },
  closeBtn: { background: "none", border: "none", color: "#9ca3af", cursor: "pointer", padding: 4, display: "flex" },
  items: { display: "flex", flexDirection: "column", gap: 2 },
  itemRow: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 0", borderBottom: "1px solid #f9fafb" },
  itemLeft: { display: "flex", alignItems: "center", gap: 6 },
  itemName: { fontSize: 13.5, color: "#1f2937", fontWeight: 500 },
  itemQty: { fontSize: 12, color: "#9ca3af" },
  itemAmt: { fontSize: 13.5, fontWeight: 600, color: "#111" },
  divider: { borderTop: "1px solid #e5e7eb", margin: "14px 0" },
  totalRow: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
  totalLabel: { fontSize: 14, fontWeight: 600, color: "#111" },
  totalAmt: { fontSize: 18, fontWeight: 700, color: "#111" },
  limitRow: { display: "flex", justifyContent: "space-between", fontSize: 11, color: "#9ca3af", marginBottom: 20 },
  actions: { display: "flex", gap: 10 },
  cancelBtn: { flex: 1, padding: "11px 0", background: "#fff", color: "#374151", border: "1px solid #e5e7eb", borderRadius: 8, fontWeight: 600, fontSize: 13, cursor: "pointer" },
  approveBtn: { flex: 2, padding: "11px 0", background: "#2563eb", color: "#fff", border: "none", borderRadius: 8, fontWeight: 600, fontSize: 13, cursor: "pointer" },
};
