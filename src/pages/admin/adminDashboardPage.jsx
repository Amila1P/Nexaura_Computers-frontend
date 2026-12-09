import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../utils/api.js";
import getFormattedPrice from "../../utils/priceFormat.js";
import {
    HiChartBar, HiClipboardList, HiCube, HiCurrencyRupee,
    HiTrendingUp, HiArrowRight, HiRefresh,
} from "react-icons/hi";
import LoadingAnimation from "../../components/loadingAnimation.jsx";
import AdminAiAnalyst from "../../components/aiComponents/AdminAiAnalyst.jsx";

/* ── Accent colours for category bars ── */
const CAT_COLORS = ["var(--color-brand-primary)", "var(--color-brand-secondary)", "var(--color-success)", "var(--color-warning)", "var(--color-danger)", "var(--color-brand-cyan)"];

export default function AdminDashboardPage() {

    const [stats, setStats] = useState({ revenue: 0, orders: 0, products: 0, avgOrder: 0 });
    const [recentOrders, setRecentOrders] = useState([]);
    const [salesData, setSalesData] = useState([]);
    const [categoryData, setCategoryData] = useState([]);
    const [statusData, setStatusData] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [lastUpdated, setLastUpdated] = useState(null);

    async function loadDashboard() {
        setIsLoading(true);
        try {
            const token = localStorage.getItem("token");

            /* ── Fetch products (public endpoint) ── */
            const prodRes = await api.get("/products");
            const products = Array.isArray(prodRes.data) ? prodRes.data : [];

            /* ── Fetch recent orders (admin endpoint) ── */
            const ordRes = await api.get("/orders/100/1", {
                headers: { Authorization: "Bearer " + token },
            });
            const orders = Array.isArray(ordRes.data.orders) ? ordRes.data.orders : [];
            const totalOrders = ordRes.data.total || ordRes.data.totalOrders || orders.length;

            /* ── Aggregate stats ── */
            const revenue = orders.reduce((s, o) => s + (o.total || 0), 0);
            const avgOrder = orders.length > 0 ? revenue / orders.length : 0;
            setStats({ revenue, orders: totalOrders, products: products.length, avgOrder });

            /* ── Recent 5 orders ── */
            setRecentOrders(orders.slice(0, 5));

            /* ── Last 7-day sales velocity ── */
            const last7 = [];
            for (let i = 6; i >= 0; i--) {
                const d = new Date();
                d.setDate(d.getDate() - i);
                const dayStr = d.toISOString().split("T")[0];
                const dayOrders = orders.filter(o => {
                    const od = new Date(o.date).toISOString().split("T")[0];
                    return od === dayStr;
                });
                last7.push({
                    day: d.toLocaleDateString("en-GB", { weekday: "short" }),
                    date: dayStr,
                    count: dayOrders.length,
                    revenue: dayOrders.reduce((s, o) => s + (o.total || 0), 0),
                });
            }
            setSalesData(last7);

            /* ── Category breakdown from products ── */
            const catMap = {};
            products.forEach(p => { if (p.category) catMap[p.category] = (catMap[p.category] || 0) + 1; });
            setCategoryData(
                Object.entries(catMap)
                    .map(([name, count]) => ({ name, count }))
                    .sort((a, b) => b.count - a.count)
            );

            /* ── Order status breakdown ── */
            const statusMap = {};
            orders.forEach(o => { if (o.status) statusMap[o.status] = (statusMap[o.status] || 0) + 1; });
            setStatusData(Object.entries(statusMap).map(([name, count]) => ({ name, count })));

            setLastUpdated(new Date());
        } catch (err) {
            console.error("Dashboard load error:", err);
        } finally {
            setIsLoading(false);
        }
    }

    useEffect(() => { loadDashboard(); }, []);

    /* ── Status badge colours ── */
    const STATUS_COLOR = {
        Pending: "var(--color-warning)",
        "In Progress": "var(--color-brand-primary)",
        Completed: "var(--color-success)",
        Shipped: "var(--color-brand-secondary)",
        Delivered: "var(--color-success)",
        Cancelled: "var(--color-danger)",
    };

    /* ── Stat card ── */
    function StatCard({ icon: Icon, label, value, sub, color, prefix }) {
        return (
            <div className="flex items-center gap-4 p-5 rounded-2xl transition-all duration-200"
                style={{ background: "var(--color-bg-surface)", border: "1px solid var(--color-border)" }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = color; e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = `0 12px 30px rgba(0,0,0,0.3)`; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--color-border)"; e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}
            >
                <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: `color-mix(in srgb, ${color} 10%, transparent)`, border: `1px solid color-mix(in srgb, ${color} 20%, transparent)` }}>
                    <Icon className="text-2xl" style={{ color }} />
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider mb-0.5" style={{ color: "var(--color-text-muted)" }}>{label}</p>
                    <p className="text-2xl font-black truncate" style={{ color: "var(--color-text-primary)", fontFamily: "'Outfit', sans-serif" }}>
                        {prefix && <span className="text-base mr-0.5" style={{ color: "var(--color-text-muted)" }}>{prefix}</span>}
                        {value}
                    </p>
                    {sub && <p className="text-xs mt-0.5" style={{ color: "var(--color-text-muted)" }}>{sub}</p>}
                </div>
            </div>
        );
    }

    if (isLoading) {
        return (
            <div className="w-full min-h-full flex items-center justify-center p-6" style={{ background: "var(--color-bg-main)" }}>
                <LoadingAnimation />
            </div>
        );
    }

    const maxBar = Math.max(...salesData.map(d => d.count), 1);

    return (
        <div className="w-full min-h-full p-6" style={{ background: "var(--color-bg-main)" }}>

            {/* ── Page header ── */}
            <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                        style={{ background: "color-mix(in srgb, var(--color-brand-primary) 12%, transparent)", border: "1px solid color-mix(in srgb, var(--color-brand-primary) 20%, transparent)" }}>
                        <HiChartBar className="text-lg" style={{ color: "var(--color-brand-primary)" }} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black" style={{ color: "var(--color-text-primary)", fontFamily: "'Outfit', sans-serif" }}>
                            Dashboard
                        </h1>
                        {lastUpdated && (
                            <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
                                Last updated: {lastUpdated.toLocaleTimeString()}
                            </p>
                        )}
                    </div>
                </div>
                <button
                    id="dashboard-refresh"
                    onClick={loadDashboard}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200"
                    style={{ background: "var(--color-bg-card)", color: "var(--color-text-muted)", border: "1px solid var(--color-border)" }}
                    onMouseEnter={e => { e.currentTarget.style.color = "var(--color-text-primary)"; e.currentTarget.style.borderColor = "var(--color-brand-primary)"; }}
                    onMouseLeave={e => { e.currentTarget.style.color = "var(--color-text-muted)"; e.currentTarget.style.borderColor = "var(--color-border)"; }}
                >
                    <HiRefresh className="text-base" /> Refresh
                </button>
            </div>

            {/* ── Stat cards ── */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <StatCard
                    icon={HiCurrencyRupee} label="Total Revenue" color="var(--color-success)"
                    value={`LKR ${(stats.revenue / 1000).toFixed(0)}K`}
                    sub={`From ${stats.orders} orders`}
                />
                <StatCard
                    icon={HiClipboardList} label="Total Orders" color="var(--color-brand-primary)"
                    value={stats.orders.toLocaleString()}
                    sub="All time orders"
                />
                <StatCard
                    icon={HiCube} label="Products" color="var(--color-brand-secondary)"
                    value={stats.products.toLocaleString()}
                    sub="In catalogue"
                />
                <StatCard
                    icon={HiTrendingUp} label="Avg Order Value" color="var(--color-warning)"
                    value={`LKR ${Math.round(stats.avgOrder / 1000)}K`}
                    sub="Per transaction"
                />
            </div>

            {/* ── Middle row: Sales Velocity + Status Breakdown ── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">

                {/* Sales velocity bar chart */}
                <div className="lg:col-span-2 rounded-2xl p-5"
                    style={{ background: "var(--color-bg-surface)", border: "1px solid var(--color-border)" }}>
                    <div className="flex items-center justify-between mb-5">
                        <div>
                            <h2 className="text-base font-bold" style={{ color: "var(--color-text-primary)", fontFamily: "'Outfit', sans-serif" }}>
                                Sales Velocity
                            </h2>
                            <p className="text-xs mt-0.5" style={{ color: "var(--color-text-muted)" }}>Orders per day — last 7 days</p>
                        </div>
                        <span className="text-xs px-2.5 py-1 rounded-lg font-semibold"
                            style={{ background: "color-mix(in srgb, var(--color-brand-primary) 10%, transparent)", color: "var(--color-brand-primary)", border: "1px solid color-mix(in srgb, var(--color-brand-primary) 20%, transparent)" }}>
                            Live Data
                        </span>
                    </div>

                    {/* Bar chart */}
                    <div className="flex items-end gap-2 h-36">
                        {salesData.map((d, i) => {
                            const pct = maxBar > 0 ? (d.count / maxBar) * 100 : 0;
                            return (
                                <div key={i} className="flex-1 flex flex-col items-center gap-1.5 group relative">
                                    {/* Tooltip */}
                                    <div className="absolute bottom-full mb-2 px-2.5 py-1.5 rounded-lg text-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 whitespace-nowrap"
                                        style={{ background: "var(--color-bg-elevated)", border: "1px solid var(--color-border)", boxShadow: "0 8px 20px rgba(0,0,0,0.4)" }}>
                                        <p className="text-xs font-bold" style={{ color: "var(--color-text-primary)" }}>{d.count} orders</p>
                                        {d.revenue > 0 && <p className="text-[10px]" style={{ color: "var(--color-success)" }}>LKR {d.revenue.toLocaleString()}</p>}
                                    </div>
                                    {/* Bar */}
                                    <div className="w-full h-36 flex items-end">
                                        <div className="w-full rounded-t-lg transition-all duration-300 group-hover:opacity-80"
                                            style={{
                                                height: `${Math.max(pct, 4)}%`,
                                                minHeight: "6px",
                                                background: d.count > 0
                                                    ? "linear-gradient(180deg,var(--color-brand-primary),color-mix(in srgb, var(--color-brand-primary) 40%, transparent))"
                                                    : "color-mix(in srgb, var(--color-border) 50%, transparent)",
                                            }} />
                                    </div>
                                    {/* Label */}
                                    <span className="text-[10px] font-semibold" style={{ color: "var(--color-text-muted)" }}>{d.day}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Order status doughnut-style breakdown */}
                <div className="rounded-2xl p-5" style={{ background: "var(--color-bg-surface)", border: "1px solid var(--color-border)" }}>
                    <h2 className="text-base font-bold mb-1" style={{ color: "var(--color-text-primary)", fontFamily: "'Outfit', sans-serif" }}>
                        Order Status
                    </h2>
                    <p className="text-xs mb-4" style={{ color: "var(--color-text-muted)" }}>Breakdown by current status</p>
                    <div className="flex flex-col gap-3">
                        {statusData.length > 0 ? statusData.map(({ name, count }) => {
                            const color = STATUS_COLOR[name] || "var(--color-text-muted)";
                            const total = statusData.reduce((s, d) => s + d.count, 0);
                            const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                            return (
                                <div key={name}>
                                    <div className="flex justify-between text-xs mb-1">
                                        <span style={{ color: "var(--color-text-primary)" }}>{name}</span>
                                        <span style={{ color }}>{count} ({pct}%)</span>
                                    </div>
                                    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "var(--color-border)" }}>
                                        <div className="h-full rounded-full transition-all duration-500"
                                            style={{ width: `${pct}%`, background: color }} />
                                    </div>
                                </div>
                            );
                        }) : (
                            <p className="text-sm text-center py-6" style={{ color: "var(--color-text-muted)" }}>No order data yet</p>
                        )}
                    </div>
                </div>
            </div>

            {/* ── AI Analyst ── */}
            <div className="my-6">
                <AdminAiAnalyst />
            </div>


            {/* ── Bottom row: Category breakdown + Recent orders ── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

                {/* Category breakdown */}
                <div className="rounded-2xl p-5" style={{ background: "var(--color-bg-surface)", border: "1px solid var(--color-border)" }}>
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-base font-bold" style={{ color: "var(--color-text-primary)", fontFamily: "'Outfit', sans-serif" }}>
                            Categories
                        </h2>
                        <Link to="/admin/categories"
                            className="flex items-center gap-1 text-xs font-medium transition-colors"
                            style={{ color: "var(--color-brand-primary)" }}>
                            Manage <HiArrowRight />
                        </Link>
                    </div>
                    <div className="flex flex-col gap-3">
                        {categoryData.length > 0 ? categoryData.slice(0, 6).map(({ name, count }, i) => {
                            const maxCat = categoryData[0].count;
                            const color = CAT_COLORS[i % CAT_COLORS.length];
                            const pct = Math.round((count / maxCat) * 100);
                            return (
                                <div key={name}>
                                    <div className="flex justify-between text-xs mb-1">
                                        <span className="font-medium" style={{ color: "var(--color-text-primary)" }}>{name}</span>
                                        <span style={{ color }}>{count} products</span>
                                    </div>
                                    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "var(--color-border)" }}>
                                        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
                                    </div>
                                </div>
                            );
                        }) : (
                            <p className="text-sm text-center py-6" style={{ color: "var(--color-text-muted)" }}>No products yet</p>
                        )}
                    </div>
                </div>

                {/* Recent orders */}
                <div className="lg:col-span-2 rounded-2xl overflow-hidden"
                    style={{ background: "var(--color-bg-surface)", border: "1px solid var(--color-border)" }}>
                    <div className="flex items-center justify-between px-5 py-4"
                        style={{ borderBottom: "1px solid var(--color-border)" }}>
                        <h2 className="text-base font-bold" style={{ color: "var(--color-text-primary)", fontFamily: "'Outfit', sans-serif" }}>
                            Recent Orders
                        </h2>
                        <Link to="/admin/orders"
                            className="flex items-center gap-1 text-xs font-medium"
                            style={{ color: "var(--color-brand-primary)" }}>
                            View All <HiArrowRight />
                        </Link>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr style={{ borderBottom: "1px solid var(--color-border)", background: "var(--color-bg-card)" }}>
                                    {["Order", "Customer", "Total", "Status"].map(h => (
                                        <th key={h} className="text-left px-4 py-3 text-xs font-bold uppercase tracking-wider"
                                            style={{ color: "var(--color-text-muted)" }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {recentOrders.length > 0 ? recentOrders.map((o, idx) => (
                                    <tr key={o.orderId}
                                        style={{ borderBottom: "1px solid var(--color-border)", background: idx % 2 === 0 ? "transparent" : "color-mix(in srgb, var(--color-bg-card) 30%, transparent)" }}
                                        onMouseEnter={e => e.currentTarget.style.background = "color-mix(in srgb, var(--color-brand-primary) 4%, transparent)"}
                                        onMouseLeave={e => e.currentTarget.style.background = idx % 2 === 0 ? "transparent" : "color-mix(in srgb, var(--color-bg-card) 30%, transparent)"}
                                    >
                                        <td className="px-4 py-3">
                                            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded-md"
                                                style={{ background: "color-mix(in srgb, var(--color-border) 60%, transparent)", color: "var(--color-brand-primary)" }}>
                                                #{o.orderId?.slice(-6)}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="text-sm font-medium" style={{ color: "var(--color-text-primary)" }}>
                                                {o.firstName} {o.lastName}
                                            </p>
                                            <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>{o.email}</p>
                                        </td>
                                        <td className="px-4 py-3 text-sm font-bold" style={{ color: "var(--color-success)" }}>
                                            {getFormattedPrice(o.total)}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="text-xs font-bold px-2.5 py-1 rounded-lg"
                                                style={{
                                                    background: `color-mix(in srgb, ${STATUS_COLOR[o.status] || "var(--color-text-muted)"} 10%, transparent)`,
                                                    color: STATUS_COLOR[o.status] || "var(--color-text-muted)",
                                                    border: `1px solid color-mix(in srgb, ${STATUS_COLOR[o.status] || "var(--color-text-muted)"} 20%, transparent)`,
                                                }}>
                                                {o.status}
                                            </span>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan={4} className="text-center py-10 text-sm" style={{ color: "var(--color-text-muted)" }}>
                                            No orders found
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
