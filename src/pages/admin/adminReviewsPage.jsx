import { useState, useEffect, useMemo } from "react";
import api from "../../utils/api";
import toast from "react-hot-toast";
import {
    HiStar,
    HiThumbUp,
    HiAnnotation,
    HiTrash,
    HiSearch,
    HiRefresh,
    HiCheckCircle,
} from "react-icons/hi";
import LoadingAnimation from "../../components/loadingAnimation.jsx";

/**
 * Admin Reviews Management Page
 * Live integration with GET /api/reviews and DELETE /api/reviews/:id
 */
export default function AdminReviewsPage() {
    const [reviews, setReviews] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [deletingId, setDeletingId] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [ratingFilter, setRatingFilter] = useState("all");

    // Fetch all reviews across products from the backend
    const fetchReviews = async () => {
        setIsLoading(true);
        try {
            const token = localStorage.getItem("token");
            const response = await api.get("/reviews", {
                headers: { Authorization: "Bearer " + token },
            });
            setReviews(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            console.error("Error fetching reviews:", error);
            toast.error(error?.response?.data?.message || "Failed to load reviews");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchReviews();
    }, []);

    // Delete a review by MongoDB _id
    const handleDeleteReview = async (review) => {
        const confirmMsg = `Are you sure you want to permanently delete the review by "${review.userName}" for "${review.productName}"?`;
        if (!window.confirm(confirmMsg)) return;

        setDeletingId(review._id);
        try {
            const token = localStorage.getItem("token");
            await api.delete("/reviews/" + review._id, {
                headers: { Authorization: "Bearer " + token },
            });
            toast.success("Review deleted successfully");
            setReviews((prev) => prev.filter((r) => r._id !== review._id));
        } catch (error) {
            console.error("Error deleting review:", error);
            toast.error(error?.response?.data?.message || "Failed to delete review");
        } finally {
            setDeletingId(null);
        }
    };

    // Filter reviews by search query and rating
    const filteredReviews = useMemo(() => {
        return reviews.filter((r) => {
            const query = searchQuery.toLowerCase().trim();
            const matchesSearch =
                !query ||
                (r.userName && r.userName.toLowerCase().includes(query)) ||
                (r.userEmail && r.userEmail.toLowerCase().includes(query)) ||
                (r.productName && r.productName.toLowerCase().includes(query)) ||
                (r.productId && String(r.productId).toLowerCase().includes(query)) ||
                (r.comment && r.comment.toLowerCase().includes(query));

            const matchesRating =
                ratingFilter === "all" || String(r.rating) === String(ratingFilter);

            return matchesSearch && matchesRating;
        });
    }, [reviews, searchQuery, ratingFilter]);

    // Dynamic stats computation
    const totalReviews = reviews.length;
    const averageRating =
        totalReviews > 0
            ? (reviews.reduce((acc, curr) => acc + curr.rating, 0) / totalReviews).toFixed(1)
            : "0.0";
    const fiveStarReviews = reviews.filter((r) => r.rating === 5).length;

    function StarRating({ rating }) {
        return (
            <div className="flex items-center gap-1">
                <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((i) => (
                        <HiStar
                            key={i}
                            className="text-sm"
                            style={{ color: i <= rating ? "var(--color-warning)" : "var(--color-border)" }}
                        />
                    ))}
                </div>
                <span className="text-xs font-semibold ml-1" style={{ color: "var(--color-text-primary)" }}>
                    {rating}/5
                </span>
            </div>
        );
    }

    return (
        <div className="w-full min-h-full p-6" style={{ background: "var(--color-bg-main)" }}>
            {/* ── Page Header ── */}
            <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
                <div className="flex items-center gap-3">
                    <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                        style={{ background: "color-mix(in srgb, var(--color-warning) 12%, transparent)", border: "1px solid color-mix(in srgb, var(--color-warning) 20%, transparent)" }}
                    >
                        <HiStar className="text-xl" style={{ color: "var(--color-warning)" }} />
                    </div>
                    <div>
                        <h1
                            className="text-2xl font-black"
                            style={{ color: "var(--color-text-primary)", fontFamily: "'Outfit', sans-serif" }}
                        >
                            Reviews Management
                        </h1>
                        <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
                            Moderate customer reviews and verified-buyer feedback
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2.5">
                    <span
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold"
                        style={{
                            background: "color-mix(in srgb, var(--color-success) 10%, transparent)",
                            color: "var(--color-success)",
                            border: "1px solid color-mix(in srgb, var(--color-success) 25%, transparent)",
                        }}
                    >
                        <span className="w-2 h-2 rounded-full bg-[var(--color-success)] animate-pulse" />
                        Live System
                    </span>
                    <button
                        type="button"
                        onClick={fetchReviews}
                        disabled={isLoading}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer"
                        style={{
                            background: "var(--color-bg-card)",
                            color: "var(--color-text-secondary)",
                            border: "1px solid var(--color-border)",
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.borderColor = "var(--color-brand-primary)";
                            e.currentTarget.style.color = "var(--color-text-primary)";
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.borderColor = "var(--color-border)";
                            e.currentTarget.style.color = "var(--color-text-secondary)";
                        }}
                        title="Refresh reviews list"
                    >
                        <HiRefresh className={`text-sm ${isLoading ? "animate-spin" : ""}`} />
                        <span>Refresh</span>
                    </button>
                </div>
            </div>

            {/* ── Dynamic Stat Cards ── */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                {[
                    {
                        icon: HiAnnotation,
                        label: "Total Reviews",
                        value: totalReviews,
                        color: "var(--color-brand-primary)",
                        subtext: "Across all products",
                    },
                    {
                        icon: HiStar,
                        label: "Average Rating",
                        value: `${averageRating} / 5.0`,
                        color: "var(--color-warning)",
                        subtext: "Overall customer satisfaction",
                    },
                    {
                        icon: HiThumbUp,
                        label: "5-Star Ratings",
                        value: fiveStarReviews,
                        color: "var(--color-success)",
                        subtext: `${totalReviews > 0 ? Math.round((fiveStarReviews / totalReviews) * 100) : 0}% of all reviews`,
                    },
                ].map(({ icon: Icon, label, value, color, subtext }) => (
                    <div
                        key={label}
                        className="flex items-center gap-4 p-5 rounded-2xl"
                        style={{ background: "var(--color-bg-surface)", border: "1px solid var(--color-border)" }}
                    >
                        <div
                            className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                            style={{ background: `color-mix(in srgb, ${color} 10%, transparent)`, border: `1px solid color-mix(in srgb, ${color} 20%, transparent)` }}
                        >
                            <Icon className="text-2xl" style={{ color }} />
                        </div>
                        <div>
                            <p
                                className="text-2xl font-black"
                                style={{ color: "var(--color-text-primary)", fontFamily: "'Outfit', sans-serif" }}
                            >
                                {value}
                            </p>
                            <p className="text-xs font-semibold" style={{ color: "var(--color-text-secondary)" }}>
                                {label}
                            </p>
                            <p className="text-[11px]" style={{ color: "var(--color-text-muted)" }}>
                                {subtext}
                            </p>
                        </div>
                    </div>
                ))}
            </div>

            {/* ── Search & Filter Controls ── */}
            <div
                className="p-4 rounded-2xl mb-6 flex flex-wrap items-center justify-between gap-4"
                style={{ background: "var(--color-bg-surface)", border: "1px solid var(--color-border)" }}
            >
                {/* Search Bar */}
                <div
                    className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl flex-1 min-w-[240px] max-w-md"
                    style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)" }}
                >
                    <HiSearch className="text-base text-[var(--color-text-muted)] shrink-0" />
                    <input
                        type="text"
                        placeholder="Search by customer, product, SKU, or comment..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="bg-transparent text-xs sm:text-sm text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:outline-none w-full"
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => setSearchQuery("")}
                            className="text-xs text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
                        >
                            ✕
                        </button>
                    )}
                </div>

                {/* Filter by rating */}
                <div className="flex items-center gap-2 text-xs">
                    <span style={{ color: "var(--color-text-muted)" }}>Filter by:</span>
                    <select
                        value={ratingFilter}
                        onChange={(e) => setRatingFilter(e.target.value)}
                        className="px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer focus:outline-none"
                        style={{
                            background: "var(--color-bg-card)",
                            color: "var(--color-text-primary)",
                            border: "1px solid var(--color-border)",
                        }}
                    >
                        <option value="all">All Ratings</option>
                        <option value="5">5 Stars Only</option>
                        <option value="4">4 Stars Only</option>
                        <option value="3">3 Stars Only</option>
                        <option value="2">2 Stars Only</option>
                        <option value="1">1 Star Only</option>
                    </select>
                </div>
            </div>

            {/* ── Reviews Table Container ── */}
            <div
                className="rounded-2xl overflow-hidden mb-6"
                style={{ background: "var(--color-bg-surface)", border: "1px solid var(--color-border)" }}
            >
                {isLoading ? (
                    <div className="py-20 flex justify-center items-center">
                        <LoadingAnimation />
                    </div>
                ) : filteredReviews.length === 0 ? (
                    <div className="p-12 text-center flex flex-col items-center justify-center gap-2">
                        <HiAnnotation className="text-4xl text-[var(--color-text-muted)]" />
                        <h3 className="text-base font-bold" style={{ color: "var(--color-text-primary)" }}>
                            {searchQuery || ratingFilter !== "all"
                                ? "No matching reviews found"
                                : "No reviews submitted yet"}
                        </h3>
                        <p className="text-xs max-w-sm" style={{ color: "var(--color-text-muted)" }}>
                            {searchQuery || ratingFilter !== "all"
                                ? "Try resetting your search query or rating filter."
                                : "When verified customers review products on the store, they will appear here."}
                        </p>
                        {(searchQuery || ratingFilter !== "all") && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearchQuery("");
                                    setRatingFilter("all");
                                }}
                                className="mt-2 text-xs font-bold text-[var(--color-brand-primary)] hover:underline"
                            >
                                Clear filters
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr style={{ background: "var(--color-bg-card)", borderBottom: "1px solid var(--color-border)" }}>
                                    {[
                                        "Customer",
                                        "Product",
                                        "Rating",
                                        "Feedback / Comment",
                                        "Date",
                                        "Status",
                                        "Actions",
                                    ].map((h) => (
                                        <th
                                            key={h}
                                            className="text-left px-4 py-3.5 text-xs font-bold uppercase tracking-wider"
                                            style={{ color: "var(--color-text-muted)" }}
                                        >
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {filteredReviews.map((review, idx) => (
                                    <tr
                                        key={review._id}
                                        className="transition-colors duration-150"
                                        style={{
                                            borderBottom: "1px solid var(--color-border)",
                                            background:
                                                idx % 2 === 0 ? "transparent" : "color-mix(in srgb, var(--color-bg-card) 30%, transparent)",
                                        }}
                                        onMouseEnter={(e) =>
                                            (e.currentTarget.style.background =
                                                "color-mix(in srgb, var(--color-brand-primary) 4%, transparent)")
                                        }
                                        onMouseLeave={(e) =>
                                            (e.currentTarget.style.background =
                                                idx % 2 === 0
                                                    ? "transparent"
                                                    : "color-mix(in srgb, var(--color-bg-card) 30%, transparent)")
                                        }
                                    >
                                        {/* Customer */}
                                        <td className="px-4 py-3.5">
                                            <div className="flex items-center gap-2.5">
                                                <div
                                                    className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold shrink-0"
                                                    style={{
                                                        background: "color-mix(in srgb, var(--color-brand-primary) 15%, transparent)",
                                                        color: "var(--color-brand-primary)",
                                                        border: "1px solid color-mix(in srgb, var(--color-brand-primary) 25%, transparent)",
                                                    }}
                                                >
                                                    {review.userName
                                                        ? review.userName[0].toUpperCase()
                                                        : "U"}
                                                </div>
                                                <div className="min-w-0">
                                                    <p
                                                        className="text-sm font-semibold truncate"
                                                        style={{ color: "var(--color-text-primary)" }}
                                                    >
                                                        {review.userName}
                                                    </p>
                                                    <p
                                                        className="text-[11px] truncate"
                                                        style={{ color: "var(--color-text-muted)" }}
                                                    >
                                                        {review.userEmail}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        {/* Product */}
                                        <td
                                            className="px-4 py-3.5 text-sm"
                                            style={{ color: "var(--color-text-secondary)", maxWidth: "200px" }}
                                        >
                                            <p
                                                className="font-semibold line-clamp-1"
                                                style={{ color: "var(--color-text-primary)" }}
                                                title={review.productName}
                                            >
                                                {review.productName}
                                            </p>
                                            <p className="text-[11px] font-mono" style={{ color: "var(--color-text-muted)" }}>
                                                SKU: {review.productId}
                                                {review.productBrand ? ` • ${review.productBrand}` : ""}
                                            </p>
                                        </td>

                                        {/* Rating */}
                                        <td className="px-4 py-3.5 whitespace-nowrap">
                                            <StarRating rating={review.rating} />
                                        </td>

                                        {/* Comment */}
                                        <td
                                            className="px-4 py-3.5 text-sm"
                                            style={{ color: "var(--color-text-secondary)", maxWidth: "280px" }}
                                        >
                                            <p
                                                className="line-clamp-2 leading-relaxed"
                                                title={review.comment}
                                            >
                                                {review.comment}
                                            </p>
                                        </td>

                                        {/* Date */}
                                        <td
                                            className="px-4 py-3.5 text-xs whitespace-nowrap"
                                            style={{ color: "var(--color-text-muted)" }}
                                        >
                                            {review.createdAt
                                                ? new Date(review.createdAt).toLocaleDateString(
                                                      "en-GB",
                                                      {
                                                          day: "2-digit",
                                                          month: "short",
                                                          year: "numeric",
                                                      }
                                                  )
                                                : "—"}
                                        </td>

                                        {/* Status */}
                                        <td className="px-4 py-3.5 whitespace-nowrap">
                                            <span
                                                className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg"
                                                style={{
                                                    background: "color-mix(in srgb, var(--color-success) 10%, transparent)",
                                                    color: "var(--color-success)",
                                                    border: "1px solid color-mix(in srgb, var(--color-success) 25%, transparent)",
                                                }}
                                            >
                                                <HiCheckCircle className="text-sm" /> Verified Buyer
                                            </span>
                                        </td>

                                        {/* Actions */}
                                        <td className="px-4 py-3.5 whitespace-nowrap">
                                            <button
                                                type="button"
                                                onClick={() => handleDeleteReview(review)}
                                                disabled={deletingId === review._id}
                                                className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all duration-200 cursor-pointer disabled:opacity-50"
                                                style={{
                                                    background: "color-mix(in srgb, var(--color-danger) 10%, transparent)",
                                                    color: "var(--color-danger)",
                                                    border: "1px solid color-mix(in srgb, var(--color-danger) 25%, transparent)",
                                                }}
                                                onMouseEnter={(e) => {
                                                    if (deletingId !== review._id) {
                                                        e.currentTarget.style.background =
                                                            "color-mix(in srgb, var(--color-danger) 20%, transparent)";
                                                    }
                                                }}
                                                onMouseLeave={(e) => {
                                                    if (deletingId !== review._id) {
                                                        e.currentTarget.style.background =
                                                            "color-mix(in srgb, var(--color-danger) 10%, transparent)";
                                                    }
                                                }}
                                                title="Delete this review"
                                            >
                                                <HiTrash className="text-sm" />
                                                <span>
                                                    {deletingId === review._id
                                                        ? "Deleting..."
                                                        : "Delete"}
                                                </span>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
