import { Routes, Route, Link, useLocation } from "react-router-dom";
import {
    HiChartBar, HiClipboardList, HiCube, HiUsers, HiStar,
    HiCollection, HiTicket, HiPhotograph, HiCog,
    HiChevronLeft, HiMenuAlt3, HiX,
} from "react-icons/hi";
import { useState } from "react";
import { useSettings } from "../context/settingsContext.jsx";
import AdminDashboardPage   from "./admin/adminDashboardPage.jsx";
import AdminProductPage     from "./admin/adminProductPage.jsx";
import AdminAddProductPage  from "./admin/adminAddProductPage.jsx";
import AdminEditProductPage from "./admin/adminEditProductPage.jsx";
import AdminOrdersPage      from "./admin/adminOrdersPage.jsx";
import AdminCategoriesPage  from "./admin/adminCategoriesPage.jsx";
import AdminCouponsPage     from "./admin/adminCouponsPage.jsx";
import AdminBannersPage     from "./admin/adminBannersPage.jsx";
import AdminSettingsPage    from "./admin/adminSettingsPage.jsx";
import AdminUsersPage       from "./admin/adminUsersPage.jsx";
import AdminReviewsPage     from "./admin/adminReviewsPage.jsx";

/* ── Structured Sidebar Navigation ── */
const NAV_SECTIONS = [
    {
        title: "Overview",
        items: [
            { label: "Dashboard",   to: "/admin",            icon: HiChartBar, exact: true },
        ],
    },
    {
        title: "Commerce & Catalog",
        items: [
            { label: "Orders",      to: "/admin/orders",     icon: HiClipboardList },
            { label: "Products",    to: "/admin/products",   icon: HiCube },
            { label: "Categories",  to: "/admin/categories", icon: HiCollection },
            { label: "Coupons",     to: "/admin/coupons",    icon: HiTicket },
            { label: "Banners",     to: "/admin/banners",    icon: HiPhotograph },
        ],
    },
    {
        title: "Platform & System",
        items: [
            { label: "Users",       to: "/admin/users",      icon: HiUsers },
            { label: "Reviews",     to: "/admin/reviews",    icon: HiStar },
            { label: "Settings",    to: "/admin/settings",   icon: HiCog },
        ],
    },
];

/* ── Sidebar link component ── */
function SidebarLink({ to, icon: Icon, label, isActive, onNavigate }) {
    return (
        <Link
            to={to}
            onClick={onNavigate}
            className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200 group"
            style={{
                background : isActive ? "color-mix(in srgb, var(--color-brand-primary) 14%, transparent)" : "transparent",
                color      : isActive ? "var(--color-brand-primary)" : "var(--color-text-muted)",
                border     : isActive ? "1px solid color-mix(in srgb, var(--color-brand-primary) 25%, transparent)" : "1px solid transparent",
                textDecoration: "none",
            }}
            onMouseEnter={e => {
                if (!isActive) {
                    e.currentTarget.style.color      = "var(--color-text-primary)";
                    e.currentTarget.style.background = "color-mix(in srgb, var(--color-border) 50%, transparent)";
                }
            }}
            onMouseLeave={e => {
                if (!isActive) {
                    e.currentTarget.style.color      = "var(--color-text-muted)";
                    e.currentTarget.style.background = "transparent";
                }
            }}
        >
            <Icon className="text-base shrink-0" />
            <span className="flex-1 truncate">{label}</span>
            {isActive && (
                <span className="w-1.5 h-1.5 rounded-full shrink-0 shadow-sm" style={{ background: "var(--color-brand-primary)" }} />
            )}
        </Link>
    );
}

export default function AdminPage() {
    const { settings } = useSettings();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const storeBrand = (settings?.storeName || "NexAura Computers").split(" ")[0];
    const logoSrc = settings?.logoUrl || "/NexAura Logo.png";

    /* Check which nav item is active */
    function isActive(item) {
        if (item.exact) {
            return location.pathname === item.to || location.pathname === `${item.to}/` || location.pathname === "/admin/dashboard";
        }
        return location.pathname.startsWith(item.to);
    }

    return (
        <div className="flex min-h-screen pt-[70px]" style={{ background: "var(--color-bg-main)" }}>

            {/* ══════════════════════════════════════
                SIDEBAR  
            ══════════════════════════════════════ */}
            <aside
                className={`fixed top-[70px] left-0 z-40 flex flex-col transition-transform duration-300
                    ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
                style={{
                    width         : "260px",
                    height        : "calc(100vh - 70px)",
                    background    : "var(--color-bg-surface)",
                    borderRight   : "1px solid var(--color-border)",
                }}
            >
                {/* ── Brand / Logo ── */}
                <div
                    className="flex items-center gap-3 px-5 shrink-0"
                    style={{ height: "68px", borderBottom: "1px solid var(--color-border)" }}
                >
                    <img src={logoSrc} alt={storeBrand} className="h-8 w-auto object-contain" />
                    <div>
                        <p className="text-sm font-black leading-none" style={{ color: "var(--color-text-primary)", fontFamily: "'Outfit', sans-serif" }}>
                            {storeBrand}
                        </p>
                        <p className="text-[10px] mt-0.5 font-semibold uppercase tracking-widest" style={{ color: "var(--color-brand-primary)" }}>
                            Admin Suite
                        </p>
                    </div>

                    {/* Mobile close */}
                    <button
                        className="lg:hidden ml-auto p-1.5 rounded-lg transition-colors"
                        style={{ color: "var(--color-text-muted)" }}
                        onClick={() => setSidebarOpen(false)}
                        aria-label="Close sidebar"
                    >
                        <HiX className="text-xl" />
                    </button>
                </div>

                {/* ── Scrollable Navigation Area ── */}
                <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
                    {NAV_SECTIONS.map(section => (
                        <div key={section.title} className="space-y-1">
                            <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.14em]" style={{ color: "var(--color-text-dim)" }}>
                                {section.title}
                            </p>
                            {section.items.map(item => (
                                <SidebarLink
                                    key={item.to}
                                    to={item.to}
                                    icon={item.icon}
                                    label={item.label}
                                    isActive={isActive(item)}
                                    onNavigate={() => setSidebarOpen(false)}
                                />
                            ))}
                        </div>
                    ))}
                </div>

                {/* ── Sidebar Footer: Back to store + Online status ── */}
                <div className="p-3 shrink-0 border-t space-y-2" style={{ borderColor: "var(--color-border)" }}>
                    <Link
                        to="/"
                        className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200"
                        style={{ color: "var(--color-text-muted)", textDecoration: "none" }}
                        onMouseEnter={e => { e.currentTarget.style.color = "var(--color-text-primary)"; e.currentTarget.style.background = "color-mix(in srgb, var(--color-border) 50%, transparent)"; }}
                        onMouseLeave={e => { e.currentTarget.style.color = "var(--color-text-muted)"; e.currentTarget.style.background = "transparent"; }}
                    >
                        <HiChevronLeft className="text-base" />
                        Back to Store
                    </Link>

                    <div
                        className="flex items-center gap-2 px-3 py-1.5 rounded-xl"
                        style={{ background: "color-mix(in srgb, var(--color-brand-primary) 6%, transparent)", border: "1px solid color-mix(in srgb, var(--color-brand-primary) 15%, transparent)" }}
                    >
                        <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: "var(--color-success)" }} />
                        <span className="text-[11px] font-medium" style={{ color: "var(--color-text-muted)" }}>System Online</span>
                    </div>
                </div>
            </aside>

            {/* ── Mobile overlay ── */}
            {sidebarOpen && (
                <div
                    className="lg:hidden fixed inset-0 top-[70px] z-30 bg-black/60 backdrop-blur-sm"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* ══════════════════════════════════════
                MAIN CONTENT  
            ══════════════════════════════════════ */}
            <div className="flex-1 lg:ml-[260px] flex flex-col min-h-[calc(100vh-70px)]">

                {/* ── Mobile top-bar ── */}
                <div
                    className="lg:hidden flex items-center gap-3 px-4 shrink-0"
                    style={{ height: "60px", background: "var(--color-bg-surface)", borderBottom: "1px solid var(--color-border)" }}
                >
                    <button
                        className="p-2 rounded-lg transition-colors"
                        style={{ color: "var(--color-text-muted)", background: "color-mix(in srgb, var(--color-border) 50%, transparent)" }}
                        onClick={() => setSidebarOpen(true)}
                        aria-label="Open sidebar"
                    >
                        <HiMenuAlt3 className="text-xl" />
                    </button>
                    <img src={logoSrc} alt={storeBrand} className="h-7 w-auto object-contain" />
                    <span className="text-sm font-bold" style={{ color: "var(--color-text-primary)", fontFamily: "'Outfit', sans-serif" }}>Admin Suite</span>
                </div>

                {/* ── Page content ── */}
                <div className="flex-1">
                    <Routes>
                        <Route path="/"              element={<AdminDashboardPage />} />
                        <Route path="/dashboard"     element={<AdminDashboardPage />} />
                        <Route path="/orders"        element={<AdminOrdersPage />} />
                        <Route path="/products"      element={<AdminProductPage />} />
                        <Route path="/add-products"  element={<AdminAddProductPage />} />
                        <Route path="/edit-products" element={<AdminEditProductPage />} />
                        <Route path="/categories"    element={<AdminCategoriesPage />} />
                        <Route path="/coupons"       element={<AdminCouponsPage />} />
                        <Route path="/banners"       element={<AdminBannersPage />} />
                        <Route path="/settings"      element={<AdminSettingsPage />} />
                        <Route path="/users"         element={<AdminUsersPage />} />
                        <Route path="/reviews"       element={<AdminReviewsPage />} />
                    </Routes>
                </div>
            </div>
        </div>
    );
}