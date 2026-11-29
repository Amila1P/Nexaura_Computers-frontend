import { useState, useEffect, useMemo } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { 
    HiUsers, 
    HiLockClosed, 
    HiLockOpen, 
    HiCheckCircle, 
    HiXCircle, 
    HiShieldCheck, 
    HiSearch, 
    HiRefresh,
    HiUserRemove,
    HiUserAdd
} from "react-icons/hi";
import LoadingAnimation from "../../components/loadingAnimation.jsx";

/**
 * Safely parse current authenticated user email from localStorage JWT token
 */
function getCurrentUserEmail() {
    const token = localStorage.getItem("token");
    if (!token) return null;
    try {
        const parts = token.split(".");
        if (parts.length === 3) {
            const payload = JSON.parse(atob(parts[1]));
            return payload?.email?.toLowerCase() || null;
        }
    } catch {
        return null;
    }
    return null;
}

export default function AdminUsersPage() {
    const [users, setUsers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [actionLoadingId, setActionLoadingId] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");

    const currentUserEmail = getCurrentUserEmail();

    const fetchUsers = async () => {
        setIsLoading(true);
        try {
            const token = localStorage.getItem("token");
            const response = await axios.get(import.meta.env.VITE_API_URL + "/users", {
                headers: { Authorization: "Bearer " + token }
            });
            setUsers(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            console.error("Failed to fetch users:", error);
            toast.error(error?.response?.data?.message || "Failed to load user list");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    // Summary calculations
    const totalUsers = users.length;
    const verifiedUsers = users.filter(u => Boolean(u.isEmailVerified)).length;
    const blockedUsers = users.filter(u => Boolean(u.isBlocked)).length;

    // Filtered users by name or email search query
    const filteredUsers = useMemo(() => {
        if (!searchQuery.trim()) return users;
        const query = searchQuery.toLowerCase().trim();
        return users.filter(user => {
            const fullName = `${user.firstName || ""} ${user.lastName || ""}`.toLowerCase();
            const email = (user.email || "").toLowerCase();
            return fullName.includes(query) || email.includes(query);
        });
    }, [users, searchQuery]);

    // Handle block / unblock action
    const handleToggleBlock = async (targetUser) => {
        const isSelf = (currentUserEmail && targetUser.email?.toLowerCase() === currentUserEmail);
        if (isSelf) {
            toast.error("You cannot block your own account");
            return;
        }

        const token = localStorage.getItem("token");
        const nextBlockedState = !targetUser.isBlocked;
        setActionLoadingId(targetUser._id);

        // Optimistic UI state update
        setUsers(prev => prev.map(u => u._id === targetUser._id ? { ...u, isBlocked: nextBlockedState } : u));

        try {
            const response = await axios.patch(
                `${import.meta.env.VITE_API_URL}/users/${targetUser._id}/block`,
                {},
                { headers: { Authorization: "Bearer " + token } }
            );
            toast.success(response.data?.message || `User ${nextBlockedState ? "blocked" : "unblocked"} successfully`);
        } catch (error) {
            // Revert state on failure
            setUsers(prev => prev.map(u => u._id === targetUser._id ? { ...u, isBlocked: !nextBlockedState } : u));
            toast.error(error?.response?.data?.message || "Failed to update block status");
        } finally {
            setActionLoadingId(null);
        }
    };

    // Handle role toggle action
    const handleToggleRole = async (targetUser) => {
        const isSelf = (currentUserEmail && targetUser.email?.toLowerCase() === currentUserEmail);
        if (isSelf && targetUser.isAdmin) {
            toast.error("You cannot remove your own admin privileges");
            return;
        }

        const token = localStorage.getItem("token");
        const nextAdminState = !targetUser.isAdmin;
        setActionLoadingId(targetUser._id);

        // Optimistic UI state update
        setUsers(prev => prev.map(u => u._id === targetUser._id ? { ...u, isAdmin: nextAdminState } : u));

        try {
            const response = await axios.patch(
                `${import.meta.env.VITE_API_URL}/users/${targetUser._id}/role`,
                {},
                { headers: { Authorization: "Bearer " + token } }
            );
            toast.success(response.data?.message || `User role updated to ${nextAdminState ? "Admin" : "Customer"}`);
        } catch (error) {
            // Revert state on failure
            setUsers(prev => prev.map(u => u._id === targetUser._id ? { ...u, isAdmin: !nextAdminState } : u));
            toast.error(error?.response?.data?.message || "Failed to update user role");
        } finally {
            setActionLoadingId(null);
        }
    };

    return (
        <div className="w-full min-h-full p-6" style={{ background: "var(--color-bg-main)" }}>

            {/* ── Page Header ── */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                        style={{ background: "color-mix(in srgb, var(--color-brand-primary) 12%, transparent)", border: "1px solid color-mix(in srgb, var(--color-brand-primary) 20%, transparent)" }}>
                        <HiUsers className="text-lg" style={{ color: "var(--color-brand-primary)" }} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black" style={{ color: "var(--color-text-primary)", fontFamily: "'Outfit', sans-serif" }}>
                            Users
                        </h1>
                        <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>Manage registered customer accounts and permissions</p>
                    </div>
                </div>

                {/* Search & Refresh Bar */}
                <div className="flex items-center gap-3 w-full sm:w-auto">
                    <div className="relative flex-1 sm:w-64">
                        <HiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-sm" style={{ color: "var(--color-text-muted)" }} />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search by name or email..."
                            className="w-full pl-9 pr-3 py-2 rounded-xl text-xs outline-none transition-colors"
                            style={{
                                background: "var(--color-bg-surface)",
                                border: "1px solid var(--color-border)",
                                color: "var(--color-text-primary)"
                            }}
                            onFocus={(e) => e.target.style.borderColor = "var(--color-brand-primary)"}
                            onBlur={(e) => e.target.style.borderColor = "var(--color-border)"}
                        />
                    </div>
                    <button
                        onClick={fetchUsers}
                        disabled={isLoading}
                        title="Refresh users"
                        className="p-2.5 rounded-xl cursor-pointer transition-all shrink-0"
                        style={{ background: "var(--color-bg-surface)", border: "1px solid var(--color-border)", color: "var(--color-text-muted)" }}
                        onMouseEnter={(e) => { e.currentTarget.style.color = "var(--color-text-primary)"; e.currentTarget.style.borderColor = "var(--color-brand-primary)"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = "var(--color-text-muted)"; e.currentTarget.style.borderColor = "var(--color-border)"; }}
                    >
                        <HiRefresh className={`text-base ${isLoading ? "animate-spin" : ""}`} />
                    </button>
                </div>
            </div>

            {/* ── Summary Cards ── */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                {[
                    { icon: HiUsers,       label: "Total Users",    value: isLoading ? "..." : totalUsers,    color: "var(--color-brand-primary)" },
                    { icon: HiCheckCircle, label: "Verified Users", value: isLoading ? "..." : verifiedUsers, color: "var(--color-success)" },
                    { icon: HiLockClosed,  label: "Blocked Users",  value: isLoading ? "..." : blockedUsers,  color: "var(--color-danger)" },
                ].map(({ icon: Icon, label, value, color }) => (
                    <div key={label} className="flex items-center gap-4 p-5 rounded-2xl"
                        style={{ background: "var(--color-bg-surface)", border: "1px solid var(--color-border)" }}>
                        <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                            style={{ background: `color-mix(in srgb, ${color} 10%, transparent)`, border: `1px solid color-mix(in srgb, ${color} 20%, transparent)` }}>
                            <Icon className="text-xl" style={{ color }} />
                        </div>
                        <div>
                            <p className="text-2xl font-black" style={{ color: "var(--color-text-primary)", fontFamily: "'Outfit', sans-serif" }}>
                                {value}
                            </p>
                            <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>{label}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* ── Users Table Card ── */}
            <div className="rounded-2xl overflow-hidden" style={{ background: "var(--color-bg-surface)", border: "1px solid var(--color-border)" }}>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr style={{ background: "var(--color-bg-card)", borderBottom: "1px solid var(--color-border)" }}>
                                {["Avatar", "Name", "Email", "Role", "Email Verified", "Status", "Actions"].map(h => (
                                    <th key={h}
                                        className="text-left px-4 py-3.5 text-xs font-bold uppercase tracking-wider whitespace-nowrap"
                                        style={{ color: "var(--color-text-muted)" }}>
                                        {h}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr>
                                    <td colSpan={7} className="py-20 text-center">
                                        <LoadingAnimation />
                                    </td>
                                </tr>
                            ) : filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="py-20 text-center">
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            <HiUsers className="text-4xl text-[var(--color-text-muted)]/50" />
                                            <p className="font-semibold text-sm" style={{ color: "var(--color-text-primary)" }}>
                                                {searchQuery ? "No matching users found" : "No registered users found"}
                                            </p>
                                            {searchQuery && (
                                                <button
                                                    onClick={() => setSearchQuery("")}
                                                    className="text-xs text-[var(--color-brand-primary)] hover:underline mt-1"
                                                >
                                                    Clear search query
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filteredUsers.map((user, idx) => {
                                    const isSelf = currentUserEmail && user.email?.toLowerCase() === currentUserEmail;
                                    const isRowActionLoading = actionLoadingId === user._id;
                                    const initials = `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`.toUpperCase() || "U";

                                    return (
                                        <tr
                                            key={user._id || idx}
                                            className="transition-colors duration-150"
                                            style={{
                                                borderBottom: "1px solid var(--color-border)",
                                                background: idx % 2 === 0 ? "transparent" : "color-mix(in srgb, var(--color-bg-card) 40%, transparent)",
                                            }}
                                            onMouseEnter={e => e.currentTarget.style.background = "color-mix(in srgb, var(--color-brand-primary) 4%, transparent)"}
                                            onMouseLeave={e => e.currentTarget.style.background = idx % 2 === 0 ? "transparent" : "color-mix(in srgb, var(--color-bg-card) 40%, transparent)"}
                                        >
                                            {/* Avatar */}
                                            <td className="px-4 py-3">
                                                <div 
                                                    className="w-10 h-10 rounded-xl overflow-hidden shrink-0 flex items-center justify-center font-bold text-xs select-none shadow-sm"
                                                    style={{
                                                        background: user.profilePicture && user.profilePicture !== "/images/default-profile.jpg"
                                                            ? "var(--color-bg-card)"
                                                            : "linear-gradient(135deg, var(--color-brand-primary) 0%, var(--color-brand-secondary) 100%)",
                                                        color: "var(--color-text-primary)",
                                                        border: "1px solid var(--color-border)"
                                                    }}
                                                >
                                                    {user.profilePicture && user.profilePicture !== "/images/default-profile.jpg" ? (
                                                        <img 
                                                            src={user.profilePicture} 
                                                            alt={user.firstName} 
                                                            className="w-full h-full object-cover"
                                                            onError={(e) => {
                                                                e.target.style.display = "none";
                                                                e.target.parentElement.innerText = initials;
                                                            }}
                                                        />
                                                    ) : (
                                                        <span>{initials}</span>
                                                    )}
                                                </div>
                                            </td>

                                            {/* Name */}
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                <div className="flex items-center gap-2">
                                                    <p className="text-sm font-semibold" style={{ color: "var(--color-text-primary)" }}>
                                                        {user.firstName} {user.lastName}
                                                    </p>
                                                    {isSelf && (
                                                        <span 
                                                            className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded"
                                                            style={{
                                                                background: "color-mix(in srgb, var(--color-brand-primary) 15%, transparent)",
                                                                color: "var(--color-brand-primary)",
                                                                border: "1px solid color-mix(in srgb, var(--color-brand-primary) 30%, transparent)"
                                                            }}
                                                        >
                                                            You
                                                        </span>
                                                    )}
                                                </div>
                                            </td>

                                            {/* Email */}
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                <span className="text-xs font-mono" style={{ color: "var(--color-text-muted)" }}>
                                                    {user.email}
                                                </span>
                                            </td>

                                            {/* Role */}
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                {user.isAdmin ? (
                                                    <span 
                                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold"
                                                        style={{
                                                            background: "color-mix(in srgb, var(--color-brand-secondary) 12%, transparent)",
                                                            color: "var(--color-brand-secondary)",
                                                            border: "1px solid color-mix(in srgb, var(--color-brand-secondary) 30%, transparent)"
                                                        }}
                                                    >
                                                        <HiShieldCheck className="text-sm" /> Admin
                                                    </span>
                                                ) : (
                                                    <span 
                                                        className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold"
                                                        style={{
                                                            background: "color-mix(in srgb, var(--color-text-muted) 12%, transparent)",
                                                            color: "var(--color-text-muted)",
                                                            border: "1px solid color-mix(in srgb, var(--color-text-muted) 25%, transparent)"
                                                        }}
                                                    >
                                                        Customer
                                                    </span>
                                                )}
                                            </td>

                                            {/* Email Verified */}
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                {user.isEmailVerified ? (
                                                    <span 
                                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold"
                                                        style={{
                                                            background: "color-mix(in srgb, var(--color-success) 12%, transparent)",
                                                            color: "var(--color-success)",
                                                            border: "1px solid color-mix(in srgb, var(--color-success) 25%, transparent)"
                                                        }}
                                                    >
                                                        <HiCheckCircle className="text-sm" /> Verified
                                                    </span>
                                                ) : (
                                                    <span 
                                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold"
                                                        style={{
                                                            background: "color-mix(in srgb, var(--color-warning) 12%, transparent)",
                                                            color: "var(--color-warning)",
                                                            border: "1px solid color-mix(in srgb, var(--color-warning) 25%, transparent)"
                                                        }}
                                                    >
                                                        <HiXCircle className="text-sm" /> Unverified
                                                    </span>
                                                )}
                                            </td>

                                            {/* Account Status */}
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                {user.isBlocked ? (
                                                    <span 
                                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold"
                                                        style={{
                                                            background: "color-mix(in srgb, var(--color-danger) 12%, transparent)",
                                                            color: "var(--color-danger)",
                                                            border: "1px solid color-mix(in srgb, var(--color-danger) 30%, transparent)"
                                                        }}
                                                    >
                                                        <HiLockClosed className="text-sm" /> Blocked
                                                    </span>
                                                ) : (
                                                    <span 
                                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold"
                                                        style={{
                                                            background: "color-mix(in srgb, var(--color-success) 12%, transparent)",
                                                            color: "var(--color-success)",
                                                            border: "1px solid color-mix(in srgb, var(--color-success) 25%, transparent)"
                                                        }}
                                                    >
                                                        <HiCheckCircle className="text-sm" /> Active
                                                    </span>
                                                )}
                                            </td>

                                            {/* Actions */}
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                <div className="flex items-center gap-2">
                                                    {/* Role Toggle Button */}
                                                    <button
                                                        type="button"
                                                        disabled={isSelf || isRowActionLoading}
                                                        onClick={() => handleToggleRole(user)}
                                                        title={
                                                            isSelf 
                                                                ? "You cannot remove your own admin privileges"
                                                                : user.isAdmin ? "Demote to Customer" : "Promote to Admin"
                                                        }
                                                        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                                                        style={{
                                                            background: user.isAdmin ? "color-mix(in srgb, var(--color-brand-secondary) 10%, transparent)" : "color-mix(in srgb, var(--color-brand-primary) 10%, transparent)",
                                                            color: user.isAdmin ? "var(--color-brand-secondary)" : "var(--color-brand-primary)",
                                                            border: user.isAdmin ? "1px solid color-mix(in srgb, var(--color-brand-secondary) 25%, transparent)" : "1px solid color-mix(in srgb, var(--color-brand-primary) 25%, transparent)"
                                                        }}
                                                        onMouseEnter={(e) => {
                                                            if (!isSelf && !isRowActionLoading) {
                                                                e.currentTarget.style.background = user.isAdmin ? "color-mix(in srgb, var(--color-brand-secondary) 20%, transparent)" : "color-mix(in srgb, var(--color-brand-primary) 20%, transparent)";
                                                            }
                                                        }}
                                                        onMouseLeave={(e) => {
                                                            if (!isSelf && !isRowActionLoading) {
                                                                e.currentTarget.style.background = user.isAdmin ? "color-mix(in srgb, var(--color-brand-secondary) 10%, transparent)" : "color-mix(in srgb, var(--color-brand-primary) 10%, transparent)";
                                                            }
                                                        }}
                                                    >
                                                        {user.isAdmin ? (
                                                            <>
                                                                <HiUserRemove className="text-sm" /> Demote
                                                            </>
                                                        ) : (
                                                            <>
                                                                <HiUserAdd className="text-sm" /> Make Admin
                                                            </>
                                                        )}
                                                    </button>

                                                    {/* Block / Unblock Toggle Button */}
                                                    <button
                                                        type="button"
                                                        disabled={isSelf || isRowActionLoading}
                                                        onClick={() => handleToggleBlock(user)}
                                                        title={
                                                            isSelf 
                                                                ? "You cannot block your own account"
                                                                : user.isBlocked ? "Unblock this user" : "Block this user"
                                                        }
                                                        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                                                        style={{
                                                            background: user.isBlocked ? "color-mix(in srgb, var(--color-success) 10%, transparent)" : "color-mix(in srgb, var(--color-danger) 10%, transparent)",
                                                            color: user.isBlocked ? "var(--color-success)" : "var(--color-danger)",
                                                            border: user.isBlocked ? "1px solid color-mix(in srgb, var(--color-success) 25%, transparent)" : "1px solid color-mix(in srgb, var(--color-danger) 25%, transparent)"
                                                        }}
                                                        onMouseEnter={(e) => {
                                                            if (!isSelf && !isRowActionLoading) {
                                                                e.currentTarget.style.background = user.isBlocked ? "color-mix(in srgb, var(--color-success) 20%, transparent)" : "color-mix(in srgb, var(--color-danger) 20%, transparent)";
                                                            }
                                                        }}
                                                        onMouseLeave={(e) => {
                                                            if (!isSelf && !isRowActionLoading) {
                                                                e.currentTarget.style.background = user.isBlocked ? "color-mix(in srgb, var(--color-success) 10%, transparent)" : "color-mix(in srgb, var(--color-danger) 10%, transparent)";
                                                            }
                                                        }}
                                                    >
                                                        {user.isBlocked ? (
                                                            <>
                                                                <HiLockOpen className="text-sm" /> Unblock
                                                            </>
                                                        ) : (
                                                            <>
                                                                <HiLockClosed className="text-sm" /> Block
                                                            </>
                                                        )}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
