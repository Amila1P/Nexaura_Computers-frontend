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
        <div className="w-full min-h-full p-6" style={{ background: "#080C14" }}>

            {/* ── Page Header ── */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                        style={{ background: "rgba(79,142,247,0.12)", border: "1px solid rgba(79,142,247,0.2)" }}>
                        <HiUsers className="text-lg" style={{ color: "#4F8EF7" }} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black" style={{ color: "#E8EDF5", fontFamily: "'Outfit', sans-serif" }}>
                            Users
                        </h1>
                        <p className="text-xs" style={{ color: "#7A8BA3" }}>Manage registered customer accounts and permissions</p>
                    </div>
                </div>

                {/* Search & Refresh Bar */}
                <div className="flex items-center gap-3 w-full sm:w-auto">
                    <div className="relative flex-1 sm:w-64">
                        <HiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-sm" style={{ color: "#7A8BA3" }} />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search by name or email..."
                            className="w-full pl-9 pr-3 py-2 rounded-xl text-xs outline-none transition-colors"
                            style={{
                                background: "#0F1623",
                                border: "1px solid #1E2D45",
                                color: "#E8EDF5"
                            }}
                            onFocus={(e) => e.target.style.borderColor = "#4F8EF7"}
                            onBlur={(e) => e.target.style.borderColor = "#1E2D45"}
                        />
                    </div>
                    <button
                        onClick={fetchUsers}
                        disabled={isLoading}
                        title="Refresh users"
                        className="p-2.5 rounded-xl cursor-pointer transition-all shrink-0"
                        style={{ background: "#0F1623", border: "1px solid #1E2D45", color: "#7A8BA3" }}
                        onMouseEnter={(e) => { e.currentTarget.style.color = "#E8EDF5"; e.currentTarget.style.borderColor = "#4F8EF7"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = "#7A8BA3"; e.currentTarget.style.borderColor = "#1E2D45"; }}
                    >
                        <HiRefresh className={`text-base ${isLoading ? "animate-spin" : ""}`} />
                    </button>
                </div>
            </div>

            {/* ── Summary Cards ── */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                {[
                    { icon: HiUsers,       label: "Total Users",    value: isLoading ? "..." : totalUsers,    color: "#4F8EF7" },
                    { icon: HiCheckCircle, label: "Verified Users", value: isLoading ? "..." : verifiedUsers, color: "#10B981" },
                    { icon: HiLockClosed,  label: "Blocked Users",  value: isLoading ? "..." : blockedUsers,  color: "#F04E37" },
                ].map(({ icon: Icon, label, value, color }) => (
                    <div key={label} className="flex items-center gap-4 p-5 rounded-2xl"
                        style={{ background: "#0F1623", border: "1px solid #1E2D45" }}>
                        <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                            style={{ background: `${color}1A`, border: `1px solid ${color}33` }}>
                            <Icon className="text-xl" style={{ color }} />
                        </div>
                        <div>
                            <p className="text-2xl font-black" style={{ color: "#E8EDF5", fontFamily: "'Outfit', sans-serif" }}>
                                {value}
                            </p>
                            <p className="text-xs" style={{ color: "#7A8BA3" }}>{label}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* ── Users Table Card ── */}
            <div className="rounded-2xl overflow-hidden" style={{ background: "#0F1623", border: "1px solid #1E2D45" }}>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr style={{ background: "#151D2E", borderBottom: "1px solid #1E2D45" }}>
                                {["Avatar", "Name", "Email", "Role", "Email Verified", "Status", "Actions"].map(h => (
                                    <th key={h}
                                        className="text-left px-4 py-3.5 text-xs font-bold uppercase tracking-wider whitespace-nowrap"
                                        style={{ color: "#7A8BA3" }}>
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
                                            <HiUsers className="text-4xl text-[#7A8BA3]/50" />
                                            <p className="font-semibold text-sm" style={{ color: "#E8EDF5" }}>
                                                {searchQuery ? "No matching users found" : "No registered users found"}
                                            </p>
                                            {searchQuery && (
                                                <button
                                                    onClick={() => setSearchQuery("")}
                                                    className="text-xs text-[#4F8EF7] hover:underline mt-1"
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
                                                borderBottom: "1px solid #1E2D45",
                                                background: idx % 2 === 0 ? "transparent" : "rgba(21,29,46,0.4)",
                                            }}
                                            onMouseEnter={e => e.currentTarget.style.background = "rgba(79,142,247,0.04)"}
                                            onMouseLeave={e => e.currentTarget.style.background = idx % 2 === 0 ? "transparent" : "rgba(21,29,46,0.4)"}
                                        >
                                            {/* Avatar */}
                                            <td className="px-4 py-3">
                                                <div 
                                                    className="w-10 h-10 rounded-xl overflow-hidden shrink-0 flex items-center justify-center font-bold text-xs select-none shadow-sm"
                                                    style={{
                                                        background: user.profilePicture && user.profilePicture !== "/images/default-profile.jpg"
                                                            ? "#151D2E"
                                                            : "linear-gradient(135deg, #4F8EF7 0%, #9D6FFF 100%)",
                                                        color: "#E8EDF5",
                                                        border: "1px solid #1E2D45"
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
                                                    <p className="text-sm font-semibold" style={{ color: "#E8EDF5" }}>
                                                        {user.firstName} {user.lastName}
                                                    </p>
                                                    {isSelf && (
                                                        <span 
                                                            className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded"
                                                            style={{
                                                                background: "rgba(79,142,247,0.15)",
                                                                color: "#4F8EF7",
                                                                border: "1px solid rgba(79,142,247,0.3)"
                                                            }}
                                                        >
                                                            You
                                                        </span>
                                                    )}
                                                </div>
                                            </td>

                                            {/* Email */}
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                <span className="text-xs font-mono" style={{ color: "#7A8BA3" }}>
                                                    {user.email}
                                                </span>
                                            </td>

                                            {/* Role */}
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                {user.isAdmin ? (
                                                    <span 
                                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold"
                                                        style={{
                                                            background: "rgba(157,111,255,0.12)",
                                                            color: "#9D6FFF",
                                                            border: "1px solid rgba(157,111,255,0.3)"
                                                        }}
                                                    >
                                                        <HiShieldCheck className="text-sm" /> Admin
                                                    </span>
                                                ) : (
                                                    <span 
                                                        className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold"
                                                        style={{
                                                            background: "rgba(122,139,163,0.12)",
                                                            color: "#7A8BA3",
                                                            border: "1px solid rgba(122,139,163,0.25)"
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
                                                            background: "rgba(16,185,129,0.12)",
                                                            color: "#10B981",
                                                            border: "1px solid rgba(16,185,129,0.25)"
                                                        }}
                                                    >
                                                        <HiCheckCircle className="text-sm" /> Verified
                                                    </span>
                                                ) : (
                                                    <span 
                                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold"
                                                        style={{
                                                            background: "rgba(245,158,11,0.12)",
                                                            color: "#F59E0B",
                                                            border: "1px solid rgba(245,158,11,0.25)"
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
                                                            background: "rgba(240,78,55,0.12)",
                                                            color: "#F04E37",
                                                            border: "1px solid rgba(240,78,55,0.3)"
                                                        }}
                                                    >
                                                        <HiLockClosed className="text-sm" /> Blocked
                                                    </span>
                                                ) : (
                                                    <span 
                                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold"
                                                        style={{
                                                            background: "rgba(16,185,129,0.12)",
                                                            color: "#10B981",
                                                            border: "1px solid rgba(16,185,129,0.25)"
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
                                                            background: user.isAdmin ? "rgba(157,111,255,0.1)" : "rgba(79,142,247,0.1)",
                                                            color: user.isAdmin ? "#9D6FFF" : "#4F8EF7",
                                                            border: user.isAdmin ? "1px solid rgba(157,111,255,0.25)" : "1px solid rgba(79,142,247,0.25)"
                                                        }}
                                                        onMouseEnter={(e) => {
                                                            if (!isSelf && !isRowActionLoading) {
                                                                e.currentTarget.style.background = user.isAdmin ? "rgba(157,111,255,0.2)" : "rgba(79,142,247,0.2)";
                                                            }
                                                        }}
                                                        onMouseLeave={(e) => {
                                                            if (!isSelf && !isRowActionLoading) {
                                                                e.currentTarget.style.background = user.isAdmin ? "rgba(157,111,255,0.1)" : "rgba(79,142,247,0.1)";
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
                                                            background: user.isBlocked ? "rgba(16,185,129,0.1)" : "rgba(240,78,55,0.1)",
                                                            color: user.isBlocked ? "#10B981" : "#F04E37",
                                                            border: user.isBlocked ? "1px solid rgba(16,185,129,0.25)" : "1px solid rgba(240,78,55,0.25)"
                                                        }}
                                                        onMouseEnter={(e) => {
                                                            if (!isSelf && !isRowActionLoading) {
                                                                e.currentTarget.style.background = user.isBlocked ? "rgba(16,185,129,0.2)" : "rgba(240,78,55,0.2)";
                                                            }
                                                        }}
                                                        onMouseLeave={(e) => {
                                                            if (!isSelf && !isRowActionLoading) {
                                                                e.currentTarget.style.background = user.isBlocked ? "rgba(16,185,129,0.1)" : "rgba(240,78,55,0.1)";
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
