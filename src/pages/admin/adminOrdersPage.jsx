import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { HiClipboardList, HiChevronLeft, HiChevronRight } from "react-icons/hi";
import LoadingAnimation from "../../components/loadingAnimation.jsx";
import OrderDetailsModal from "../../components/orderDetailsModal.jsx";
import getFormattedPrice from "../../utils/priceFormat.js";

/* ── Helper: colour-code order status badges ── */
function StatusBadge({ status }) {
    const map = {
        Pending     : { bg: "color-mix(in srgb, var(--color-warning) 12%, transparent)",  color: "var(--color-warning)", border: "color-mix(in srgb, var(--color-warning) 30%, transparent)"  },
        "In Progress": { bg: "color-mix(in srgb, var(--color-brand-primary) 12%, transparent)", color: "var(--color-brand-primary)", border: "color-mix(in srgb, var(--color-brand-primary) 30%, transparent)"  },
        Completed   : { bg: "color-mix(in srgb, var(--color-success) 12%, transparent)",  color: "var(--color-success)", border: "color-mix(in srgb, var(--color-success) 30%, transparent)"  },
        Shipped     : { bg: "color-mix(in srgb, var(--color-brand-secondary) 12%, transparent)", color: "var(--color-brand-secondary)", border: "color-mix(in srgb, var(--color-brand-secondary) 30%, transparent)" },
        Delivered   : { bg: "color-mix(in srgb, var(--color-success) 12%, transparent)",  color: "var(--color-success)", border: "color-mix(in srgb, var(--color-success) 30%, transparent)"  },
        Cancelled   : { bg: "color-mix(in srgb, var(--color-danger) 12%, transparent)",   color: "var(--color-danger)", border: "color-mix(in srgb, var(--color-danger) 30%, transparent)"   },
    };
    const s = map[status] ?? { bg: "color-mix(in srgb, var(--color-text-muted) 12%, transparent)", color: "var(--color-text-muted)", border: "color-mix(in srgb, var(--color-text-muted) 30%, transparent)" };
    return (
        <span
            className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold"
            style={{ background: s.bg, color: s.color, border: `1px solid ${s.border}` }}
        >
            {status}
        </span>
    );
}

export default function AdminOrdersPage() {

    /* ══ LOGIC — unchanged ══ */
    const [orders,             setOrders]             = useState([]);
    const [pageSize,           setPageSize]           = useState(10);
    const [currentPage,        setCurrentPage]        = useState(1);
    const [totalPages,         setTotalPages]         = useState(1);
    const [totalOrders,        setTotalOrders]        = useState(0);
    const [isOrdersAreLoaded,  setIsOrdersAreLoaded]  = useState(false);

    useEffect(() => {
        if (!isOrdersAreLoaded) {
            const token = localStorage.getItem("token");
            axios.get(
                import.meta.env.VITE_API_URL + "/orders/" + pageSize + "/" + currentPage,
                { headers: { "Authorization": "Bearer " + token } }
            ).then(response => {
                console.log("API Response Data:", response.data);
                setOrders(Array.isArray(response.data.orders) ? response.data.orders : []);
                setTotalPages(response.data.totalPages);
                setTotalOrders(response.data.total || response.data.totalOrders || 0);
                setIsOrdersAreLoaded(true);
            }).catch(error => {
                console.log(error);
            });
        }
    }, [isOrdersAreLoaded]);
    /* ══ end LOGIC ══ */

    return (
        <div className="w-full min-h-full p-6" style={{ background: "var(--color-bg-main)" }}>

            {/* ── Page header ── */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                            style={{ background: "color-mix(in srgb, var(--color-brand-primary) 12%, transparent)", border: "1px solid color-mix(in srgb, var(--color-brand-primary) 20%, transparent)" }}>
                            <HiClipboardList className="text-lg" style={{ color: "var(--color-brand-primary)" }} />
                        </div>
                        <h1 className="text-2xl font-black" style={{ color: "var(--color-text-primary)", fontFamily: "'Outfit', sans-serif" }}>
                            Orders
                        </h1>
                    </div>
                    <p className="text-sm pl-12" style={{ color: "var(--color-text-muted)" }}>
                        {totalOrders} total order{totalOrders !== 1 ? "s" : ""} in the system
                    </p>
                </div>
            </div>

            {/* ── Content ── */}
            {isOrdersAreLoaded ? (
                <>
                    {/* Table card */}
                    <div className="rounded-2xl overflow-hidden"
                        style={{ background: "var(--color-bg-surface)", border: "1px solid var(--color-border)" }}>

                        {/* Table */}
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr style={{ background: "var(--color-bg-card)", borderBottom: "1px solid var(--color-border)" }}>
                                        {["Order ID", "Customer", "Phone", "Date", "Total", "Status", "Actions"].map(h => (
                                            <th key={h}
                                                className="text-left px-4 py-3.5 text-xs font-bold uppercase tracking-wider"
                                                style={{ color: "var(--color-text-muted)" }}>
                                                {h}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {Array.isArray(orders) && orders.map((item, idx) => (
                                        <tr
                                            key={item.orderId}
                                            className="transition-colors duration-150"
                                            style={{
                                                borderBottom: "1px solid var(--color-border)",
                                                background: idx % 2 === 0 ? "transparent" : "color-mix(in srgb, var(--color-bg-card) 40%, transparent)",
                                            }}
                                            onMouseEnter={e => e.currentTarget.style.background = "color-mix(in srgb, var(--color-brand-primary) 5%, transparent)"}
                                            onMouseLeave={e => e.currentTarget.style.background = idx % 2 === 0 ? "transparent" : "color-mix(in srgb, var(--color-bg-card) 40%, transparent)"}
                                        >
                                            {/* Order ID */}
                                            <td className="px-4 py-3.5">
                                                <span className="text-xs font-mono font-semibold px-2 py-1 rounded-md"
                                                    style={{ background: "color-mix(in srgb, var(--color-border) 60%, transparent)", color: "var(--color-brand-primary)" }}>
                                                    #{item.orderId}
                                                </span>
                                            </td>

                                            {/* Customer */}
                                            <td className="px-4 py-3.5">
                                                <p className="text-sm font-semibold" style={{ color: "var(--color-text-primary)" }}>
                                                    {item.firstName} {item.lastName}
                                                </p>
                                                <p className="text-xs mt-0.5" style={{ color: "var(--color-text-muted)" }}>
                                                    {item.email}
                                                </p>
                                            </td>

                                            {/* Phone */}
                                            <td className="px-4 py-3.5 text-sm" style={{ color: "var(--color-text-muted)" }}>
                                                {item.phone}
                                            </td>

                                            {/* Date */}
                                            <td className="px-4 py-3.5 text-sm whitespace-nowrap" style={{ color: "var(--color-text-muted)" }}>
                                                {new Date(item.date).toLocaleDateString("en-GB", {
                                                    day: "2-digit", month: "short", year: "numeric"
                                                })}
                                            </td>

                                            {/* Total */}
                                            <td className="px-4 py-3.5">
                                                <span className="text-sm font-bold" style={{ color: "var(--color-success)" }}>
                                                    {getFormattedPrice(item.total)}
                                                </span>
                                            </td>

                                            {/* Status */}
                                            <td className="px-4 py-3.5">
                                                <StatusBadge status={item.status} />
                                            </td>

                                            {/* Actions */}
                                            <td className="px-4 py-3.5">
                                                <OrderDetailsModal order={item} refresh={() => setIsOrdersAreLoaded(false)} />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Empty state */}
                        {orders.length === 0 && (
                            <div className="flex flex-col items-center justify-center py-20 gap-3">
                                <span className="text-5xl">📋</span>
                                <p className="font-semibold" style={{ color: "var(--color-text-primary)" }}>No orders found</p>
                                <p className="text-sm" style={{ color: "var(--color-text-muted)" }}>Orders will appear here once customers start purchasing.</p>
                            </div>
                        )}
                    </div>

                    {/* ── Pagination bar ── */}
                    <div className="flex items-center justify-between mt-4 flex-wrap gap-3">

                        {/* Page info */}
                        <span className="text-sm" style={{ color: "var(--color-text-muted)" }}>
                            Page <span style={{ color: "var(--color-text-primary)", fontWeight: 600 }}>{currentPage}</span> of{" "}
                            <span style={{ color: "var(--color-text-primary)", fontWeight: 600 }}>{totalPages}</span>
                        </span>

                        <div className="flex items-center gap-2">
                            {/* Rows per page */}
                            <select
                                id="admin-orders-page-size"
                                value={pageSize}
                                onChange={e => { setPageSize(parseInt(e.target.value)); setIsOrdersAreLoaded(false); }}
                                className="text-sm px-3 py-1.5 rounded-lg outline-none"
                                style={{
                                    background: "var(--color-bg-card)", color: "var(--color-text-primary)",
                                    border: "1px solid var(--color-border)", cursor: "pointer",
                                }}
                            >
                                {[2, 5, 10, 20, 50].map(v => (
                                    <option key={v} value={v}>{v} / page</option>
                                ))}
                            </select>

                            {/* Prev */}
                            <button
                                id="admin-orders-prev"
                                onClick={() => { if (currentPage > 1) { setCurrentPage(currentPage - 1); setIsOrdersAreLoaded(false); } }}
                                disabled={currentPage <= 1}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200"
                                style={{
                                    background: currentPage <= 1 ? "color-mix(in srgb, var(--color-border) 30%, transparent)" : "var(--color-bg-card)",
                                    color: currentPage <= 1 ? "var(--color-border-subtle)" : "var(--color-text-primary)",
                                    border: "1px solid var(--color-border)",
                                    cursor: currentPage <= 1 ? "not-allowed" : "pointer",
                                }}
                            >
                                <HiChevronLeft /> Prev
                            </button>

                            {/* Next */}
                            <button
                                id="admin-orders-next"
                                onClick={() => { setCurrentPage(currentPage + 1); setIsOrdersAreLoaded(false); }}
                                disabled={currentPage >= totalPages}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200"
                                style={{
                                    background: currentPage >= totalPages ? "color-mix(in srgb, var(--color-border) 30%, transparent)" : "var(--color-bg-card)",
                                    color: currentPage >= totalPages ? "var(--color-border-subtle)" : "var(--color-text-primary)",
                                    border: "1px solid var(--color-border)",
                                    cursor: currentPage >= totalPages ? "not-allowed" : "pointer",
                                }}
                            >
                                Next <HiChevronRight />
                            </button>
                        </div>
                    </div>
                </>
            ) : (
                <div className="flex items-center justify-center h-64">
                    <LoadingAnimation />
                </div>
            )}
        </div>
    );
}
