import { Link, useLocation, useNavigate } from "react-router-dom";
import { BiCart, BiSearch } from "react-icons/bi";
import { HiMenuAlt3, HiX } from "react-icons/hi";
import { useState, useRef } from "react";
import UserData from "./userData";
import { useSettings } from "../context/settingsContext.jsx";

const NAV_LINKS = [
    { label: "Home", to: "/" },
    { label: "Products", to: "/products" },
    { label: "Contact Us", to: "/contact-us" },
];

export default function Header({ user, setUser }) {
    const { settings } = useSettings();
    const location = useLocation();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [searchFocused, setSearchFocused] = useState(false);
    const searchInputRef = useRef(null);

    const storeName = settings?.storeName || "NexAura Computers";
    const nameParts = storeName.split(" ");
    const firstNamePart = nameParts[0] || "NexAura";
    const restNamePart = nameParts.slice(1).join(" ") || "Computers";
    const logoSrc = settings?.logoUrl || "/NexAura Logo.png";

    /** Navigate to /products with the search query as a URL param */
    function handleSearch(e) {
        e.preventDefault();
        const q = searchQuery.trim();
        navigate(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
        setSearchQuery("");
        setSearchFocused(false);
        setMenuOpen(false);
        searchInputRef.current?.blur();
    }

    return (
        <header className="fixed top-0 left-0 z-50 w-full" style={{ background: "color-mix(in srgb, var(--color-bg-main) 85%, transparent)", backdropFilter: "blur(16px)", borderBottom: "1px solid color-mix(in srgb, var(--color-border) 80%, transparent)" }}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[70px] flex items-center justify-between gap-4">

                {/* ── Logo ── */}
                <Link
                    to="/"
                    className="flex items-center gap-2.5 shrink-0 px-2.5 py-1.5 rounded-xl transition-all duration-300 group"
                    style={{
                        background: "linear-gradient(135deg, color-mix(in srgb, var(--color-bg-card) 65%, transparent) 0%, color-mix(in srgb, var(--color-bg-surface) 85%, transparent) 100%)",
                        border: "1px solid color-mix(in srgb, var(--color-brand-primary) 25%, transparent)",
                        boxShadow: "0 2px 12px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.05)",
                        textDecoration: "none",
                    }}
                    onMouseEnter={e => {
                        e.currentTarget.style.borderColor = "color-mix(in srgb, var(--color-brand-primary) 55%, transparent)";
                        e.currentTarget.style.boxShadow = "0 0 20px color-mix(in srgb, var(--color-brand-primary) 30%, transparent), inset 0 1px 0 rgba(255, 255, 255, 0.1)";
                        e.currentTarget.style.transform = "translateY(-1px)";
                    }}
                    onMouseLeave={e => {
                        e.currentTarget.style.borderColor = "color-mix(in srgb, var(--color-brand-primary) 25%, transparent)";
                        e.currentTarget.style.boxShadow = "0 2px 12px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.05)";
                        e.currentTarget.style.transform = "translateY(0)";
                    }}
                    aria-label={`${storeName} Home`}
                >
                    <div
                        className="relative flex items-center justify-center p-1 rounded-lg shrink-0"
                        style={{
                            background: "radial-gradient(circle at center, color-mix(in srgb, var(--color-brand-primary) 18%, transparent) 0%, color-mix(in srgb, var(--color-bg-card) 40%, transparent) 100%)",
                            border: "1px solid color-mix(in srgb, var(--color-brand-primary) 15%, transparent)",
                        }}
                    >
                        <img
                            src={logoSrc}
                            alt={`${storeName} Logo`}
                            className="h-8 sm:h-9 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                            style={{
                                filter: "drop-shadow(0 0 10px color-mix(in srgb, var(--color-brand-primary) 50%, transparent)) drop-shadow(0 2px 4px rgba(0, 0, 0, 0.7)) brightness(1.15) contrast(1.1)",
                            }}
                        />
                    </div>
                    <div className="flex flex-col leading-none pr-1">
                        <span
                            className="text-base sm:text-lg font-black tracking-tight"
                            style={{ color: "var(--color-text-primary)", fontFamily: "'Outfit', sans-serif" }}
                        >
                            {firstNamePart}
                        </span>
                        <span
                            className="text-[9px] sm:text-[10px] font-bold tracking-[0.16em] uppercase"
                            style={{ color: "var(--color-brand-primary)" }}
                        >
                            {restNamePart}
                        </span>
                    </div>
                </Link>

                {/* ── Desktop Nav ── */}
                <nav className="hidden lg:flex items-center gap-1">
                    {NAV_LINKS.map(({ label, to }) => {
                        const isActive = location.pathname === to || (to !== "/" && location.pathname.startsWith(to));
                        return (
                            <Link
                                key={to}
                                to={to}
                                className="relative px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-200"
                                style={{ color: isActive ? "var(--color-brand-primary)" : "var(--color-text-muted)" }}
                                onMouseEnter={e => !isActive && (e.currentTarget.style.color = "var(--color-text-primary)")}
                                onMouseLeave={e => !isActive && (e.currentTarget.style.color = "var(--color-text-muted)")}
                            >
                                {label}
                                {isActive && (
                                    <span className="absolute bottom-0 left-4 right-4 h-[2px] rounded-full" style={{ background: "linear-gradient(90deg,var(--color-brand-primary),var(--color-brand-secondary))" }} />
                                )}
                            </Link>
                        );
                    })}
                </nav>

                {/* ── Right Controls ── */}
                <div className="flex items-center gap-3">

                    {/* ── Search widget (desktop) ── */}
                    <form
                        id="header-search-form"
                        onSubmit={handleSearch}
                        className="hidden lg:flex items-center rounded-lg transition-all duration-300 overflow-hidden"
                        style={{
                            background: "color-mix(in srgb, var(--color-border) 60%, transparent)",
                            border: `1px solid ${searchFocused ? "var(--color-brand-primary)" : "color-mix(in srgb, var(--color-border) 90%, transparent)"}`,
                            boxShadow: searchFocused ? "0 0 0 3px color-mix(in srgb, var(--color-brand-primary) 12%, transparent)" : "none",
                            width: searchFocused ? "240px" : "180px",
                            transition: "width 0.3s ease, border-color 0.2s ease, box-shadow 0.2s ease",
                        }}
                    >
                        {/* Search icon — also acts as submit button */}
                        <button
                            type="submit"
                            id="header-search-submit"
                            aria-label="Search products"
                            className="flex items-center justify-center px-3 py-2 shrink-0 transition-colors duration-200"
                            style={{ color: searchFocused ? "var(--color-brand-primary)" : "var(--color-text-muted)", background: "transparent", border: "none", cursor: "pointer" }}
                        >
                            <BiSearch className="text-lg" />
                        </button>

                        <input
                            ref={searchInputRef}
                            id="header-search-input"
                            type="text"
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            onFocus={() => setSearchFocused(true)}
                            onBlur={() => setSearchFocused(false)}
                            placeholder="Browse products…"
                            aria-label="Browse products search"
                            className="flex-1 bg-transparent outline-none border-none text-sm pr-3 py-2"
                            style={{
                                color: "var(--color-text-primary)",
                                fontFamily: "'Inter', sans-serif",
                                caretColor: "var(--color-brand-primary)",
                            }}
                        />
                        {/* Clear button — shown when there's text */}
                        {searchQuery && (
                            <button
                                type="button"
                                id="header-search-clear"
                                aria-label="Clear search"
                                onClick={() => { setSearchQuery(""); searchInputRef.current?.focus(); }}
                                className="flex items-center justify-center pr-2 shrink-0"
                                style={{ color: "var(--color-text-muted)", background: "transparent", border: "none", cursor: "pointer" }}
                            >
                                <HiX className="text-sm" />
                            </button>
                        )}
                    </form>

                    {/* Cart */}
                    <Link
                        to="/cart"
                        className="relative flex items-center justify-center w-10 h-10 rounded-lg transition-all duration-200"
                        style={{ background: "color-mix(in srgb, var(--color-border) 60%, transparent)", color: "var(--color-text-muted)" }}
                        onMouseEnter={e => { e.currentTarget.style.color = "var(--color-brand-primary)"; e.currentTarget.style.background = "color-mix(in srgb, var(--color-brand-primary) 10%, transparent)"; }}
                        onMouseLeave={e => { e.currentTarget.style.color = "var(--color-text-muted)"; e.currentTarget.style.background = "color-mix(in srgb, var(--color-border) 60%, transparent)"; }}
                    >
                        <BiCart className="text-xl" />
                    </Link>

                    {/* User */}
                    <div className="hidden lg:block">
                        <UserData user={user} setUser={setUser} />
                    </div>

                    {/* Mobile hamburger */}
                    <button
                        className="lg:hidden flex items-center justify-center w-10 h-10 rounded-lg transition-all duration-200"
                        style={{ background: "color-mix(in srgb, var(--color-border) 60%, transparent)", color: "var(--color-text-muted)" }}
                        onClick={() => setMenuOpen(o => !o)}
                        aria-label="Toggle menu"
                    >
                        {menuOpen ? <HiX className="text-xl" /> : <HiMenuAlt3 className="text-xl" />}
                    </button>
                </div>
            </div>

            {/* ── Mobile Drawer ── */}
            {menuOpen && (
                <div
                    className="lg:hidden px-4 pb-6 pt-2 flex flex-col gap-1"
                    style={{ background: "color-mix(in srgb, var(--color-bg-main) 97%, transparent)", borderTop: "1px solid color-mix(in srgb, var(--color-border) 60%, transparent)" }}
                >
                    {NAV_LINKS.map(({ label, to }) => (
                        <Link
                            key={to}
                            to={to}
                            onClick={() => setMenuOpen(false)}
                            className="px-4 py-3 rounded-lg text-sm font-medium transition-colors duration-200"
                            style={{ color: location.pathname === to ? "var(--color-brand-primary)" : "var(--color-text-primary)", background: location.pathname === to ? "color-mix(in srgb, var(--color-brand-primary) 8%, transparent)" : "transparent" }}
                        >
                            {label}
                        </Link>
                    ))}

                    {/* Mobile search bar */}
                    <form
                        id="mobile-search-form"
                        onSubmit={handleSearch}
                        className="flex items-center rounded-lg mt-1"
                        style={{ background: "color-mix(in srgb, var(--color-border) 60%, transparent)", border: "1px solid color-mix(in srgb, var(--color-border) 90%, transparent)" }}
                    >
                        <button type="submit" aria-label="Search" className="px-3 py-2.5" style={{ color: "var(--color-text-muted)", background: "transparent", border: "none", cursor: "pointer" }}>
                            <BiSearch className="text-lg" />
                        </button>
                        <input
                            id="mobile-search-input"
                            type="text"
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            placeholder="Search products…"
                            className="flex-1 bg-transparent outline-none border-none text-sm py-2.5 pr-3"
                            style={{ color: "var(--color-text-primary)", fontFamily: "'Inter', sans-serif", caretColor: "var(--color-brand-primary)" }}
                        />
                    </form>

                    <div className="mt-2 pt-2" style={{ borderTop: "1px solid color-mix(in srgb, var(--color-border) 60%, transparent)" }}>
                        <UserData user={user} setUser={setUser} />
                    </div>
                </div>
            )}
        </header>
    );
}
