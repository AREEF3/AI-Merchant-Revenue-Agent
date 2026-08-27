import { useEffect, useState } from "react";
import { getDashboardStats } from "../api/client";
import { Link } from "react-router-dom";

export default function Dashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    getDashboardStats().then((r) => setStats(r.data));
  }, []);

  if (!stats) return <div style={s.loading}>Loading...</div>;

  const topCards = [
    { label: "Total Revenue", value: `₹${stats.total_revenue.toLocaleString()}`, sub: "All paid orders" },
    { label: "AI-Assisted Sales", value: `₹${stats.ai_assisted_revenue.toLocaleString()}`, sub: "Agent-driven revenue" },
    { label: "Upsell Revenue", value: `₹${stats.upsell_revenue.toLocaleString()}`, sub: "From recommendations" },
    { label: "Total Orders", value: stats.total_orders, sub: "Completed orders" },
  ];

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
          <Link to="/audit" style={s.navLink}>Audit Logs</Link>
        </nav>
      </header>

      <div style={s.content}>
        <div style={s.pageHeader}>
          <h1 style={s.pageTitle}>Dashboard</h1>
          <p style={s.pageSub}>Overview of AI-driven merchant performance</p>
        </div>

        {/* Top stat cards */}
        <div style={s.grid4}>
          {topCards.map((c) => (
            <div key={c.label} style={s.statCard}>
              <div style={s.statLabel}>{c.label}</div>
              <div style={s.statValue}>{c.value}</div>
              <div style={s.statSub}>{c.sub}</div>
            </div>
          ))}
        </div>

        {/* Agent performance */}
        <div style={s.sectionTitle}>Agent Performance</div>
        <div style={s.grid3}>
          <div style={s.statCard}>
            <div style={s.statLabel}>Recommendations Made</div>
            <div style={s.statValue}>{stats.recommendations_made}</div>
            <div style={s.statSub}>Total upsell suggestions</div>
          </div>
          <div style={s.statCard}>
            <div style={s.statLabel}>Accepted</div>
            <div style={s.statValue}>{stats.recommendations_accepted}</div>
            <div style={s.statSub}>Customer accepted items</div>
          </div>
          <div style={s.statCard}>
            <div style={s.statLabel}>Conversion Rate</div>
            <div style={{ ...s.statValue, color: "#2563eb" }}>{stats.conversion_rate}%</div>
            <div style={s.statSub}>Accepted / Recommended</div>
          </div>
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: "100vh", background: "#f5f5f5" },
  loading: { padding: 32, color: "#6b7280", fontSize: 14 },
  navbar: { height: 56, background: "#fff", borderBottom: "1px solid #e5e7eb", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 28px" },
  logo: { display: "flex", alignItems: "center", gap: 8 },
  logoText: { fontSize: 17, fontWeight: 700, color: "#111", letterSpacing: "-0.3px" },
  logoAccent: { color: "#2563eb" },
  nav: { display: "flex", gap: 24 },
  navLink: { fontSize: 13, fontWeight: 500, color: "#6b7280", textDecoration: "none" },
  content: { maxWidth: 1100, margin: "0 auto", padding: "32px 28px" },
  pageHeader: { marginBottom: 28 },
  pageTitle: { fontSize: 22, fontWeight: 700, color: "#111", marginBottom: 4 },
  pageSub: { fontSize: 13, color: "#6b7280" },
  grid4: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 28 },
  grid3: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 },
  sectionTitle: { fontSize: 13, fontWeight: 600, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 12 },
  statCard: { background: "#fff", borderRadius: 10, border: "1px solid #e5e7eb", padding: "18px 20px" },
  statLabel: { fontSize: 12, color: "#6b7280", fontWeight: 500, marginBottom: 8 },
  statValue: { fontSize: 24, fontWeight: 700, color: "#111", marginBottom: 4 },
  statSub: { fontSize: 11, color: "#9ca3af" },
};
