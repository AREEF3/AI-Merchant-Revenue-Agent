import { removeFromCart } from "../api/client";

export default function CartSidebar({ cart, onCartUpdate, sessionBudget }) {
  const total = cart.items?.reduce((sum, i) => sum + i.subtotal, 0) || 0;
  const itemCount = cart.items?.reduce((sum, i) => sum + i.quantity, 0) || 0;
  const limit = sessionBudget || 70000;

  const handleRemove = async (item_id) => {
    await removeFromCart(item_id);
    onCartUpdate();
  };

  return (
    <div style={s.card}>
      <div style={s.header}>
        <span style={s.title}>Cart</span>
        {itemCount > 0 && <span style={s.badge}>{itemCount}</span>}
      </div>

      <div style={s.body}>
        {!cart.items?.length ? (
          <div style={s.empty}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#d1d5db" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/>
            </svg>
            <p style={s.emptyText}>Your cart is empty</p>
            <p style={s.emptyHint}>Ask the assistant to find products for you</p>
          </div>
        ) : (
          <div style={s.items}>
            {cart.items.map((item) => (
              <div key={item.item_id} style={s.item}>
                <div style={s.itemInfo}>
                  <div style={s.itemName}>{item.name}</div>
                  <div style={s.itemMeta}>Qty {item.quantity} · ₹{item.unit_price.toLocaleString()} each</div>
                </div>
                <div style={s.itemRight}>
                  <span style={s.itemPrice}>₹{item.subtotal.toLocaleString()}</span>
                  <button style={s.removeBtn} onClick={() => handleRemove(item.item_id)} title="Remove">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {cart.items?.length > 0 && (
        <div style={s.footer}>
          <div style={s.totalRow}>
            <span style={s.totalLabel}>Total</span>
            <span style={s.totalValue}>₹{total.toLocaleString()}</span>
          </div>
          <div style={s.limitRow}>
            <span>Transaction limit</span>
            <span>₹{limit.toLocaleString()}</span>
          </div>
          <div style={s.limitBar}>
            <div style={{ ...s.limitFill, width: `${Math.min((total / limit) * 100, 100)}%`, background: total > limit * 0.9 ? "#ef4444" : "#2563eb" }} />
          </div>
        </div>
      )}
    </div>
  );
}

const s = {
  card: { background: "#fff", borderRadius: 12, border: "1px solid #e5e7eb", display: "flex", flexDirection: "column", height: "calc(100vh - 116px)", overflow: "hidden" },
  header: { padding: "14px 18px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: 8 },
  title: { fontSize: 14, fontWeight: 600, color: "#111" },
  badge: { background: "#2563eb", color: "#fff", borderRadius: 20, fontSize: 11, fontWeight: 700, padding: "1px 7px" },
  body: { flex: 1, overflowY: "auto", padding: "12px 0" },
  empty: { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 20px", gap: 8 },
  emptyText: { fontSize: 13, fontWeight: 500, color: "#6b7280" },
  emptyHint: { fontSize: 12, color: "#9ca3af", textAlign: "center" },
  items: { display: "flex", flexDirection: "column" },
  item: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "10px 18px", borderBottom: "1px solid #f9fafb" },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 13, fontWeight: 500, color: "#111", lineHeight: 1.4 },
  itemMeta: { fontSize: 11, color: "#9ca3af", marginTop: 2 },
  itemRight: { display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6, marginLeft: 8 },
  itemPrice: { fontSize: 13, fontWeight: 600, color: "#111" },
  removeBtn: { background: "none", border: "none", color: "#9ca3af", cursor: "pointer", padding: 2, display: "flex", alignItems: "center" },
  footer: { padding: "14px 18px", borderTop: "1px solid #f3f4f6" },
  totalRow: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
  totalLabel: { fontSize: 13, fontWeight: 600, color: "#111" },
  totalValue: { fontSize: 16, fontWeight: 700, color: "#111" },
  limitRow: { display: "flex", justifyContent: "space-between", fontSize: 11, color: "#9ca3af", marginBottom: 6 },
  limitBar: { height: 3, background: "#f3f4f6", borderRadius: 4, overflow: "hidden" },
  limitFill: { height: "100%", borderRadius: 4, transition: "width 0.3s ease" },
};
