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
                            style={{ color: i <= rating ? "#F59E0B" : "#1E2D45" }}
                        />
                    ))}
                </div>
                <span className="text-xs font-semibold ml-1" style={{ color: "#E8EDF5" }}>
                    {rating}/5
                </span>
            </div>
        );
    }

    return (
        <div className="w-full min-h-full p-6" style={{ background: "#080C14" }}>
            {/* ── Page Header ── */}
            <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
                <div className="flex items-center gap-3">
                    <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                        style={{ background: "rgba(245,158,11,0.12)", border: "1px solid rgba(245,158,11,0.2)" }}
                    >
                        <HiStar className="text-xl" style={{ color: "#F59E0B" }} />
                    </div>
                    <div>
                        <h1
                            className="text-2xl font-black"
                            style={{ color: "#E8EDF5", fontFamily: "'Outfit', sans-serif" }}
                        >
                            Reviews Management
                        </h1>
                        <p className="text-xs" style={{ color: "#7A8BA3" }}>
                            Moderate customer reviews and verified-buyer feedback
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2.5">
                    <span
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold"
                        style={{
                            background: "rgba(16,185,129,0.1)",
                            color: "#10B981",
                            border: "1px solid rgba(16,185,129,0.25)",
                        }}
                    >
                        <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
                        Live System
                    </span>
                    <button
                        type="button"
                        onClick={fetchReviews}
                        disabled={isLoading}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer"
                        style={{
                            background: "#151D2E",
                            color: "#CAD5E2",
                            border: "1px solid #1E2D45",
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.borderColor = "#4F8EF7";
                            e.currentTarget.style.color = "#E8EDF5";
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.borderColor = "#1E2D45";
                            e.currentTarget.style.color = "#CAD5E2";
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
                        color: "#4F8EF7",
                        subtext: "Across all products",
                    },
                    {
                        icon: HiStar,
                        label: "Average Rating",
                        value: `${averageRating} / 5.0`,
                        color: "#F59E0B",
                        subtext: "Overall customer satisfaction",
                    },
                    {
                        icon: HiThumbUp,
                        label: "5-Star Ratings",
                        value: fiveStarReviews,
                        color: "#10B981",
                        subtext: `${totalReviews > 0 ? Math.round((fiveStarReviews / totalReviews) * 100) : 0}% of all reviews`,
                    },
                ].map(({ icon: Icon, label, value, color, subtext }) => (
                    <div
                        key={label}
                        className="flex items-center gap-4 p-5 rounded-2xl"
                        style={{ background: "#0F1623", border: "1px solid #1E2D45" }}
                    >
                        <div
                            className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                            style={{ background: `${color}1A`, border: `1px solid ${color}33` }}
                        >
                            <Icon className="text-2xl" style={{ color }} />
                        </div>
                        <div>
                            <p
                                className="text-2xl font-black"
                                style={{ color: "#E8EDF5", fontFamily: "'Outfit', sans-serif" }}
                            >
                                {value}
                            </p>
                            <p className="text-xs font-semibold" style={{ color: "#CAD5E2" }}>
                                {label}
                            </p>
                            <p className="text-[11px]" style={{ color: "#7A8BA3" }}>
                                {subtext}
                            </p>
                        </div>
                    </div>
                ))}
            </div>

            {/* ── Search & Filter Controls ── */}
            <div
                className="p-4 rounded-2xl mb-6 flex flex-wrap items-center justify-between gap-4"
                style={{ background: "#0F1623", border: "1px solid #1E2D45" }}
            >
                {/* Search Bar */}
                <div
                    className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl flex-1 min-w-[240px] max-w-md"
                    style={{ background: "#151D2E", border: "1px solid #1E2D45" }}
                >
                    <HiSearch className="text-base text-[#7A8BA3] shrink-0" />
                    <input
                        type="text"
                        placeholder="Search by customer, product, SKU, or comment..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="bg-transparent text-xs sm:text-sm text-[#E8EDF5] placeholder-[#7A8BA3] focus:outline-none w-full"
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => setSearchQuery("")}
                            className="text-xs text-[#7A8BA3] hover:text-[#E8EDF5]"
                        >
                            ✕
                        </button>
                    )}
                </div>

                {/* Filter by rating */}
                <div className="flex items-center gap-2 text-xs">
                    <span style={{ color: "#7A8BA3" }}>Filter by:</span>
                    <select
                        value={ratingFilter}
                        onChange={(e) => setRatingFilter(e.target.value)}
                        className="px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer focus:outline-none"
                        style={{
                            background: "#151D2E",
                            color: "#E8EDF5",
                            border: "1px solid #1E2D45",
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
                style={{ background: "#0F1623", border: "1px solid #1E2D45" }}
            >
                {isLoading ? (
                    <div className="py-20 flex justify-center items-center">
                        <LoadingAnimation />
                    </div>
                ) : filteredReviews.length === 0 ? (
                    <div className="p-12 text-center flex flex-col items-center justify-center gap-2">
                        <HiAnnotation className="text-4xl text-[#7A8BA3]" />
                        <h3 className="text-base font-bold" style={{ color: "#E8EDF5" }}>
                            {searchQuery || ratingFilter !== "all"
                                ? "No matching reviews found"
                                : "No reviews submitted yet"}
                        </h3>
                        <p className="text-xs max-w-sm" style={{ color: "#7A8BA3" }}>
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
                                className="mt-2 text-xs font-bold text-[#4F8EF7] hover:underline"
                            >
                                Clear filters
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr style={{ background: "#151D2E", borderBottom: "1px solid #1E2D45" }}>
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
                                            style={{ color: "#7A8BA3" }}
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
                                            borderBottom: "1px solid #1E2D45",
                                            background:
                                                idx % 2 === 0 ? "transparent" : "rgba(21,29,46,0.3)",
                                        }}
                                        onMouseEnter={(e) =>
                                            (e.currentTarget.style.background =
                                                "rgba(79,142,247,0.04)")
                                        }
                                        onMouseLeave={(e) =>
                                            (e.currentTarget.style.background =
                                                idx % 2 === 0
                                                    ? "transparent"
                                                    : "rgba(21,29,46,0.3)")
                                        }
                                    >
                                        {/* Customer */}
                                        <td className="px-4 py-3.5">
                                            <div className="flex items-center gap-2.5">
                                                <div
                                                    className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold shrink-0"
                                                    style={{
                                                        background: "rgba(79,142,247,0.15)",
                                                        color: "#4F8EF7",
                                                        border: "1px solid rgba(79,142,247,0.25)",
                                                    }}
                                                >
                                                    {review.userName
                                                        ? review.userName[0].toUpperCase()
                                                        : "U"}
                                                </div>
                                                <div className="min-w-0">
                                                    <p
                                                        className="text-sm font-semibold truncate"
                                                        style={{ color: "#E8EDF5" }}
                                                    >
                                                        {review.userName}
                                                    </p>
                                                    <p
                                                        className="text-[11px] truncate"
                                                        style={{ color: "#7A8BA3" }}
                                                    >
                                                        {review.userEmail}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        {/* Product */}
                                        <td
                                            className="px-4 py-3.5 text-sm"
                                            style={{ color: "#CAD5E2", maxWidth: "200px" }}
                                        >
                                            <p
                                                className="font-semibold line-clamp-1"
                                                style={{ color: "#E8EDF5" }}
                                                title={review.productName}
                                            >
                                                {review.productName}
                                            </p>
                                            <p className="text-[11px] font-mono" style={{ color: "#7A8BA3" }}>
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
                                            style={{ color: "#CAD5E2", maxWidth: "280px" }}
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
                                            style={{ color: "#7A8BA3" }}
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
                                                    background: "rgba(16,185,129,0.1)",
                                                    color: "#10B981",
                                                    border: "1px solid rgba(16,185,129,0.25)",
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
                                                    background: "rgba(240,78,55,0.1)",
                                                    color: "#F04E37",
                                                    border: "1px solid rgba(240,78,55,0.25)",
                                                }}
                                                onMouseEnter={(e) => {
                                                    if (deletingId !== review._id) {
                                                        e.currentTarget.style.background =
                                                            "rgba(240,78,55,0.2)";
                                                    }
                                                }}
                                                onMouseLeave={(e) => {
                                                    if (deletingId !== review._id) {
                                                        e.currentTarget.style.background =
                                                            "rgba(240,78,55,0.1)";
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
