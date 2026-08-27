import { useEffect, useState } from "react";
import { getAuditLogs } from "../api/client";
import { Link } from "react-router-dom";

const statusStyle = {
  ok:      { background: "#f0fdf4", color: "#16a34a" },
  error:   { background: "#fef2f2", color: "#dc2626" },
  failed:  { background: "#fef2f2", color: "#dc2626" },
  pending: { background: "#fffbeb", color: "#d97706" },
};

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    getAuditLogs().then((r) => setLogs(r.data));
  }, []);

  return (
    <div style={s.page}>
      <header style={s.navbar}>
        <div style={s.logo}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/>
          </svg>
          <span style={s.logoText}>Merch<span style={s.logoAccent}>AI</span></span>
        </div>
        <nav style={s.nav}>
          <Link to="/" style={s.navLink}>Store</Link>
          <Link to="/dashboard" style={s.navLink}>Dashboard</Link>
        </nav>
      </header>

      <div style={s.content}>
        <div style={s.pageHeader}>
          <h1 style={s.pageTitle}>Audit Trail</h1>
          <p style={s.pageSub}>Every agent action logged in real time</p>
        </div>

        <div style={s.tableCard}>
          <div style={s.thead}>
            <span style={s.c1}>Time</span>
            <span style={s.c2}>Action</span>
            <span style={s.c3}>Reason</span>
            <span style={s.c4}>Amount</span>
            <span style={s.c5}>Status</span>
          </div>

          {!logs.length ? (
            <div style={s.empty}>No logs recorded yet.</div>
          ) : (
            logs.map((log) => {
              const st = statusStyle[log.status] || { background: "#f9fafb", color: "#6b7280" };
              return (
                <div key={log.id} style={s.row}>
                  <span style={{ ...s.c1, color: "#9ca3af" }}>{new Date(log.timestamp).toLocaleTimeString()}</span>
                  <span style={{ ...s.c2, color: "#111", fontWeight: 500 }}>{log.action}</span>
                  <span style={{ ...s.c3, color: "#6b7280" }}>{log.reason || "—"}</span>
                  <span style={{ ...s.c4, color: "#111", fontWeight: 500 }}>{log.amount ? `₹${log.amount.toLocaleString()}` : "—"}</span>
                  <span style={s.c5}>
                    <span style={{ ...s.badge, ...st }}>{log.status}</span>
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: "100vh", background: "#f5f5f5" },
  navbar: { height: 56, background: "#fff", borderBottom: "1px solid #e5e7eb", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 28px" },
  logo: { display: "flex", alignItems: "center", gap: 8 },
  logoText: { fontSize: 17, fontWeight: 700, color: "#111", letterSpacing: "-0.3px" },
  logoAccent: { color: "#2563eb" },
  nav: { display: "flex", gap: 24 },
  navLink: { fontSize: 13, fontWeight: 500, color: "#6b7280", textDecoration: "none" },
  content: { maxWidth: 1100, margin: "0 auto", padding: "32px 28px" },
  pageHeader: { marginBottom: 24 },
  pageTitle: { fontSize: 22, fontWeight: 700, color: "#111", marginBottom: 4 },
  pageSub: { fontSize: 13, color: "#6b7280" },
  tableCard: { background: "#fff", borderRadius: 10, border: "1px solid #e5e7eb", overflow: "hidden" },
  thead: { display: "flex", gap: 12, padding: "10px 18px", background: "#f9fafb", borderBottom: "1px solid #e5e7eb", fontSize: 11, fontWeight: 600, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.05em" },
  row: { display: "flex", gap: 12, padding: "12px 18px", borderBottom: "1px solid #f9fafb", fontSize: 13, alignItems: "center" },
  empty: { padding: "32px 18px", color: "#9ca3af", fontSize: 13 },
  c1: { width: 80, flexShrink: 0 },
  c2: { flex: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  c3: { flex: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  c4: { width: 100, flexShrink: 0, textAlign: "right" },
  c5: { width: 80, flexShrink: 0, textAlign: "right" },
  badge: { display: "inline-block", padding: "2px 8px", borderRadius: 20, fontSize: 11, fontWeight: 600 },
};
