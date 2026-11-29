import { useEffect, useState, useRef } from "react";
import api from "../utils/api.js";
import { Link, useNavigate } from "react-router-dom";
import { CiUser } from "react-icons/ci";
import { HiOutlineShoppingBag, HiOutlineCog, HiOutlineLogout, HiOutlineViewGrid } from "react-icons/hi";

export default function UserData({ user, setUser }) {
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);
    const dropdownRef = useRef(null);

    /* ── Token validation & user fetch ── */
    useEffect(() => {
        const token = localStorage.getItem("token");

        if (!token) { setUser(null); return; }
        if (user) return;

        try {
            const payloadBase64 = token.split(".")[1];
            const payload = JSON.parse(atob(payloadBase64));
            if (payload?.exp && Date.now() >= payload.exp * 1000) {
                localStorage.removeItem("token");
                setUser(null);
                return;
            }
        } catch {
            localStorage.removeItem("token");
            setUser(null);
            return;
        }

        api.get("/users/me", {
            headers: { Authorization: "Bearer " + token },
        }).then((res) => {
            setUser(res.data);
        }).catch((err) => {
            if (err?.response?.status === 401) localStorage.removeItem("token");
            setUser(null);
        });
    }, [user, setUser]);

    /* ── Close dropdown on outside click ── */
    useEffect(() => {
        function handleClickOutside(e) {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    function handleLogout() {
        localStorage.removeItem("token");
        setUser(null);
        setOpen(false);
        navigate("/login");
    }

    /* ── Logged-in view ── */
    if (user) {
        return (
            <div className="relative" ref={dropdownRef}>
                <button
                    onClick={() => setOpen(o => !o)}
                    className="flex items-center gap-2 px-2 py-1.5 rounded-xl transition-all duration-200"
                    style={{
                        background: open ? "color-mix(in srgb, var(--color-brand-primary) 10%, transparent)" : "color-mix(in srgb, var(--color-border) 60%, transparent)",
                        border: `1px solid ${open ? "var(--color-brand-primary)" : "color-mix(in srgb, var(--color-border) 90%, transparent)"}`,
                    }}
                >
                    <img
                        src={user.profilePicture}
                        referrerPolicy="no-referrer"
                        alt="Profile"
                        className="w-7 h-7 rounded-lg object-cover"
                        onError={e => { e.currentTarget.src = "/images/default-profile.jpg"; }}
                    />
                    <span className="hidden lg:block text-sm font-medium" style={{ color: "var(--color-text-primary)" }}>
                        {user.firstName}
                    </span>
                    <svg className={`w-3.5 h-3.5 transition-transform duration-200 ${open ? "rotate-180" : ""}`} style={{ color: "var(--color-text-muted)" }} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                </button>

                {/* Dropdown */}
                {open && (
                    <div
                        className="absolute right-0 mt-2 w-52 rounded-xl overflow-hidden animate-fade-in"
                        style={{ background: "var(--color-bg-elevated)", border: "1px solid var(--color-border)", boxShadow: "0 20px 50px rgba(0,0,0,0.5)" }}
                    >
                        {/* User Info */}
                        <div className="px-4 py-3" style={{ borderBottom: "1px solid var(--color-border)" }}>
                            <p className="text-sm font-semibold" style={{ color: "var(--color-text-primary)" }}>
                                {user.firstName} {user.lastName}
                            </p>
                            <p className="text-xs mt-0.5 truncate" style={{ color: "var(--color-text-muted)" }}>
                                {user.email}
                            </p>
                        </div>

                        {/* Menu Items */}
                        <div className="py-1">
                            {/* Admin Dashboard link — only rendered if is_admin === true / isAdmin === true */}
                            {(user?.isAdmin === true || user?.is_admin === true) && (
                                <Link
                                    to="/admin"
                                    onClick={() => setOpen(false)}
                                    className="flex items-center gap-3 px-4 py-2.5 text-sm font-semibold transition-colors duration-150"
                                    style={{
                                        color: "var(--color-brand-primary)",
                                        background: "color-mix(in srgb, var(--color-brand-primary) 8%, transparent)",
                                        borderBottom: "1px solid var(--color-border)",
                                    }}
                                    onMouseEnter={e => {
                                        e.currentTarget.style.color = "var(--color-text-primary)";
                                        e.currentTarget.style.background = "color-mix(in srgb, var(--color-brand-primary) 18%, transparent)";
                                    }}
                                    onMouseLeave={e => {
                                        e.currentTarget.style.color = "var(--color-brand-primary)";
                                        e.currentTarget.style.background = "color-mix(in srgb, var(--color-brand-primary) 8%, transparent)";
                                    }}
                                >
                                    <HiOutlineViewGrid className="text-base" style={{ color: "var(--color-brand-primary)" }} />
                                    <span>Admin Dashboard</span>
                                </Link>
                            )}

                            {[
                                { icon: HiOutlineShoppingBag, label: "My Orders", to: "/my-orders" },
                                { icon: HiOutlineCog, label: "Settings", to: "/settings" },
                            ].map(({ icon: Icon, label, to }) => (
                                <Link
                                    key={to}
                                    to={to}
                                    onClick={() => setOpen(false)}
                                    className="flex items-center gap-3 px-4 py-2.5 text-sm transition-colors duration-150"
                                    style={{ color: "var(--color-text-muted)" }}
                                    onMouseEnter={e => { e.currentTarget.style.color = "var(--color-text-primary)"; e.currentTarget.style.background = "color-mix(in srgb, var(--color-brand-primary) 7%, transparent)"; }}
                                    onMouseLeave={e => { e.currentTarget.style.color = "var(--color-text-muted)"; e.currentTarget.style.background = "transparent"; }}
                                >
                                    <Icon className="text-base" style={{ color: "var(--color-brand-primary)" }} />
                                    {label}
                                </Link>
                            ))}

                            <button
                                onClick={handleLogout}
                                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors duration-150"
                                style={{ color: "var(--color-danger)" }}
                                onMouseEnter={e => { e.currentTarget.style.background = "color-mix(in srgb, var(--color-danger) 7%, transparent)"; }}
                                onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}
                            >
                                <HiOutlineLogout className="text-base" />
                                Logout
                            </button>
                        </div>
                    </div>
                )}
            </div>
        );
    }

    /* ── Logged-out view ── */
    return (
        <div className="flex items-center gap-2">
            <Link
                to="/login"
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200"
                style={{ color: "var(--color-text-muted)", background: "color-mix(in srgb, var(--color-border) 60%, transparent)", border: "1px solid color-mix(in srgb, var(--color-border) 90%, transparent)" }}
                onMouseEnter={e => { e.currentTarget.style.color = "var(--color-text-primary)"; e.currentTarget.style.borderColor = "var(--color-brand-primary)"; }}
                onMouseLeave={e => { e.currentTarget.style.color = "var(--color-text-muted)"; e.currentTarget.style.borderColor = "color-mix(in srgb, var(--color-border) 90%, transparent)"; }}
            >
                <CiUser className="text-base" /> Sign In
            </Link>
            <Link
                to="/register"
                className="hidden lg:flex items-center px-3 py-2 rounded-lg text-sm font-semibold text-white transition-all duration-200"
                style={{ background: "linear-gradient(135deg,var(--color-brand-primary),var(--color-brand-primary-hover))", boxShadow: "0 4px 12px color-mix(in srgb, var(--color-brand-primary) 25%, transparent)" }}
                onMouseEnter={e => e.currentTarget.style.boxShadow = "0 6px 20px color-mix(in srgb, var(--color-brand-primary) 40%, transparent)"}
                onMouseLeave={e => e.currentTarget.style.boxShadow = "0 4px 12px color-mix(in srgb, var(--color-brand-primary) 25%, transparent)"}
            >
                Register
            </Link>
        </div>
    );
}
