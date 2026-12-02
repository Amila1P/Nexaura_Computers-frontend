import { useParams, useNavigate, Link } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import api from "../utils/api";
import { toast } from "react-hot-toast";
import LoadingAnimation from "../components/loadingAnimation.jsx";
import ImageSlideShow from "../components/imageSlideShow.jsx";
import ProductCard from "../components/productCard.jsx";
import getFormattedPrice from "../utils/priceFormat.js";
import { addToCart } from "../utils/cart.js";
import {
    HiChevronLeft,
    HiChevronRight,
    HiShoppingCart,
    HiLightningBolt,
    HiArrowLeft,
    HiCheckCircle,
    HiXCircle,
    HiCube,
    HiTag,
    HiStar,
    HiLockClosed,
    HiInformationCircle,
    HiAnnotation,
} from "react-icons/hi";
import AskAiTrigger from "../components/aiComponents/AskAiTrigger";

export default function ProductOverviewPage() {
    const { productId } = useParams();
    const navigate = useNavigate();

    const [product, setProduct] = useState(null);
    const [allProducts, setAllProducts] = useState([]);
    const [status, setStatus] = useState("loading");
    const [quantity, setQuantity] = useState(1);

    const relatedSliderRef = useRef(null);
    const reviewsRef = useRef(null);

    // Reviews & verified buyer eligibility states
    const [reviews, setReviews] = useState([]);
    const [averageRating, setAverageRating] = useState(0);
    const [totalReviews, setTotalReviews] = useState(0);
    const [reviewsLoading, setReviewsLoading] = useState(true);

    const [eligibility, setEligibility] = useState({ canReview: false, hasReviewed: false, reason: "" });
    const [eligibilityLoading, setEligibilityLoading] = useState(false);

    // Review form states
    const [newRating, setNewRating] = useState(5);
    const [hoverRating, setHoverRating] = useState(0);
    const [newComment, setNewComment] = useState("");
    const [submittingReview, setSubmittingReview] = useState(false);

    // Scroll to top whenever the active productId changes
    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
        setQuantity(1);
    }, [productId]);

    // Fetch the target product details
    useEffect(() => {
        setStatus("loading");
        api.get("/products/" + productId)
            .then((response) => {
                setProduct(response.data);
                setStatus("success");
            })
            .catch((error) => {
                console.error("Error fetching product details:", error);
                toast.error("Error fetching product details");
                setStatus("error");
            });
    }, [productId]);

    // Fetch catalog list for Previous/Next navigation and Related Products
    useEffect(() => {
        api.get("/products")
            .then((response) => {
                if (Array.isArray(response.data)) {
                    setAllProducts(response.data);
                }
            })
            .catch((err) => {
                console.error("Failed to load catalog for product navigation:", err);
            });
    }, []);

    // Compute Previous and Next products in the catalog
    const currentIndex = allProducts.findIndex(
        (p) => String(p.productId) === String(productId)
    );
    const totalCount = allProducts.length;

    const prevProduct =
        totalCount > 1 && currentIndex !== -1
            ? allProducts[(currentIndex - 1 + totalCount) % totalCount]
            : null;

    const nextProduct =
        totalCount > 1 && currentIndex !== -1
            ? allProducts[(currentIndex + 1) % totalCount]
            : null;

    // Filter Related Products (prefer same category, exclude current)
    const relatedProducts = allProducts.filter(
        (p) =>
            String(p.productId) !== String(productId) &&
            (product?.category ? p.category === product.category : true)
    );

    // If related count in category is low, fill with others from catalog
    const fallbackRelated =
        relatedProducts.length < 4
            ? [
                ...relatedProducts,
                ...allProducts.filter(
                    (p) =>
                        String(p.productId) !== String(productId) &&
                        !relatedProducts.some((r) => r.productId === p.productId)
                ),
            ].slice(0, 8)
            : relatedProducts;

    // Smooth horizontal scroll helper for related slider
    function scrollRelated(direction) {
        if (!relatedSliderRef.current) return;
        const scrollAmount = direction === "left" ? -340 : 340;
        relatedSliderRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }

    const hasDiscount = product && product.labelledPrice > product.price;
    const discountPct = hasDiscount
        ? Math.round(((product.labelledPrice - product.price) / product.labelledPrice) * 100)
        : 0;

    // Fetch product reviews and compute summary
    const fetchReviews = () => {
        setReviewsLoading(true);
        api.get("/reviews/product/" + productId)
            .then((res) => {
                setReviews(res.data?.reviews || []);
                setAverageRating(res.data?.averageRating || 0);
                setTotalReviews(res.data?.totalReviews || 0);
            })
            .catch((err) => {
                console.error("Error fetching product reviews:", err);
            })
            .finally(() => {
                setReviewsLoading(false);
            });
    };

    // Check review eligibility (only verified purchasers who haven't reviewed)
    const checkEligibility = () => {
        const token = localStorage.getItem("token");
        if (!token) {
            setEligibility({ canReview: false, hasReviewed: false, reason: "not_authenticated" });
            return;
        }
        setEligibilityLoading(true);
        api.get("/reviews/can-review/" + productId, {
            headers: { Authorization: "Bearer " + token }
        })
            .then((res) => {
                setEligibility(res.data || { canReview: false, hasReviewed: false });
            })
            .catch((err) => {
                console.error("Error checking review eligibility:", err);
                setEligibility({ canReview: false, hasReviewed: false, reason: "error" });
            })
            .finally(() => {
                setEligibilityLoading(false);
            });
    };

    useEffect(() => {
        if (productId) {
            fetchReviews();
            checkEligibility();
        }
    }, [productId]);

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("Please log in to submit a review");
            return;
        }
        if (!newComment.trim()) {
            toast.error("Please enter your review feedback");
            return;
        }
        if (newRating < 1 || newRating > 5) {
            toast.error("Rating must be between 1 and 5 stars");
            return;
        }

        setSubmittingReview(true);
        try {
            const response = await api.post(
                "/reviews/product/" + productId,
                {
                    rating: newRating,
                    comment: newComment.trim()
                },
                {
                    headers: { Authorization: "Bearer " + token }
                }
            );
            toast.success(response.data?.message || "Review submitted successfully!");
            setNewComment("");
            setNewRating(5);
            fetchReviews();
            checkEligibility();
        } catch (err) {
            console.error("Failed to submit review:", err);
            const msg = err.response?.data?.message || "Failed to submit review";
            toast.error(msg);
        } finally {
            setSubmittingReview(false);
        }
    };

    // Rating distribution for 5, 4, 3, 2, 1 stars
    const ratingDistribution = [5, 4, 3, 2, 1].map((star) => {
        const count = reviews.filter((r) => Math.round(r.rating) === star).length;
        const percentage = totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;
        return { star, count, percentage };
    });

    return (
        <div className="w-full min-h-screen pb-24" style={{ background: "var(--color-bg-main)" }}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">

                {/* ── TOP BREADCRUMB & PREV/NEXT QUICK SWITCHER ── */}
                <div
                    className="flex flex-wrap items-center justify-between gap-4 py-3 px-4 rounded-2xl mb-8"
                    style={{ background: "var(--color-bg-surface)", border: "1px solid var(--color-border)" }}
                >
                    {/* Breadcrumbs */}
                    <nav className="flex items-center gap-2 text-xs sm:text-sm font-medium flex-wrap">
                        <Link
                            to="/"
                            className="transition-colors hover:text-[var(--color-brand-primary)]"
                            style={{ color: "var(--color-text-muted)", textDecoration: "none" }}
                        >
                            Home
                        </Link>
                        <span style={{ color: "var(--color-text-dim)" }}>/</span>
                        <Link
                            to="/products"
                            className="transition-colors hover:text-[var(--color-brand-primary)]"
                            style={{ color: "var(--color-text-muted)", textDecoration: "none" }}
                        >
                            Products
                        </Link>
                        {product?.category && (
                            <>
                                <span style={{ color: "var(--color-text-dim)" }}>/</span>
                                <Link
                                    to={`/products?q=${encodeURIComponent(product.category)}`}
                                    className="transition-colors hover:text-[var(--color-brand-primary)]"
                                    style={{ color: "var(--color-text-muted)", textDecoration: "none" }}
                                >
                                    {product.category}
                                </Link>
                            </>
                        )}
                        <span style={{ color: "var(--color-text-dim)" }}>/</span>
                        <span className="font-semibold truncate max-w-[200px] sm:max-w-xs" style={{ color: "var(--color-text-primary)" }}>
                            {product?.name || productId}
                        </span>
                    </nav>

                    {/* Prev / Next Header Switcher */}
                    {totalCount > 1 && (
                        <div className="flex items-center gap-2 ml-auto">
                            {prevProduct && (
                                <Link
                                    to={`/overview/${prevProduct.productId}`}
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 group"
                                    style={{
                                        background: "color-mix(in srgb, var(--color-border) 50%, transparent)",
                                        color: "var(--color-text-muted)",
                                        border: "1px solid var(--color-border)",
                                        textDecoration: "none",
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.color = "var(--color-text-primary)";
                                        e.currentTarget.style.borderColor = "var(--color-brand-primary)";
                                        e.currentTarget.style.background = "color-mix(in srgb, var(--color-brand-primary) 12%, transparent)";
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.color = "var(--color-text-muted)";
                                        e.currentTarget.style.borderColor = "var(--color-border)";
                                        e.currentTarget.style.background = "color-mix(in srgb, var(--color-border) 50%, transparent)";
                                    }}
                                    title={`Previous: ${prevProduct.name}`}
                                >
                                    <HiChevronLeft className="text-base group-hover:-translate-x-0.5 transition-transform" />
                                    <span className="hidden sm:inline">Prev</span>
                                </Link>
                            )}

                            {currentIndex !== -1 && (
                                <span className="text-xs px-2 font-mono" style={{ color: "var(--color-text-muted)" }}>
                                    {currentIndex + 1} / {totalCount}
                                </span>
                            )}

                            {nextProduct && (
                                <Link
                                    to={`/overview/${nextProduct.productId}`}
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 group"
                                    style={{
                                        background: "color-mix(in srgb, var(--color-border) 50%, transparent)",
                                        color: "var(--color-text-muted)",
                                        border: "1px solid var(--color-border)",
                                        textDecoration: "none",
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.color = "var(--color-text-primary)";
                                        e.currentTarget.style.borderColor = "var(--color-brand-primary)";
                                        e.currentTarget.style.background = "color-mix(in srgb, var(--color-brand-primary) 12%, transparent)";
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.color = "var(--color-text-muted)";
                                        e.currentTarget.style.borderColor = "var(--color-border)";
                                        e.currentTarget.style.background = "color-mix(in srgb, var(--color-border) 50%, transparent)";
                                    }}
                                    title={`Next: ${nextProduct.name}`}
                                >
                                    <span className="hidden sm:inline">Next</span>
                                    <HiChevronRight className="text-base group-hover:translate-x-0.5 transition-transform" />
                                </Link>
                            )}
                        </div>
                    )}
                </div>

                {/* ── LOADING STATE ── */}
                {status === "loading" && (
                    <div className="w-full py-24 flex items-center justify-center">
                        <LoadingAnimation />
                    </div>
                )}

                {/* ── ERROR STATE ── */}
                {status === "error" && (
                    <div
                        className="w-full p-12 rounded-3xl flex flex-col items-center justify-center gap-4 text-center my-8"
                        style={{ background: "var(--color-bg-surface)", border: "1px solid var(--color-border)" }}
                    >
                        <div
                            className="w-16 h-16 rounded-2xl flex items-center justify-center"
                            style={{ background: "color-mix(in srgb, var(--color-danger) 10%, transparent)", border: "1px solid color-mix(in srgb, var(--color-danger) 25%, transparent)" }}
                        >
                            <HiCube className="text-3xl" style={{ color: "var(--color-danger)" }} />
                        </div>
                        <h2 className="text-2xl font-black" style={{ color: "var(--color-text-primary)", fontFamily: "'Outfit', sans-serif" }}>
                            Product Not Found
                        </h2>
                        <p className="text-sm max-w-md" style={{ color: "var(--color-text-muted)" }}>
                            We couldn't retrieve the specifications for product ID{" "}
                            <span className="font-mono text-[var(--color-brand-primary)]">{productId}</span>. It might have been unlisted or moved.
                        </p>
                        <Link
                            to="/products"
                            className="btn-primary mt-2 text-sm gap-2"
                        >
                            <HiArrowLeft /> Back to Catalog
                        </Link>
                    </div>
                )}

                {/* ── PRODUCT MAIN DETAILS ── */}
                {status === "success" && product && (
                    <div className="space-y-12">
                        {/* Upper split: Image gallery + Information */}
                        <div
                            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 p-6 sm:p-8 rounded-3xl"
                            style={{ background: "var(--color-bg-surface)", border: "1px solid var(--color-border)" }}
                        >
                            {/* Left column: Image Slideshow */}
                            <div className="lg:col-span-6 flex justify-center items-start">
                                <ImageSlideShow images={product.images} />
                            </div>

                            {/* Right column: Specs, pricing, and purchase controls */}
                            <div className="lg:col-span-6 flex flex-col justify-between">
                                <div>
                                    {/* Badges: Category & Stock status */}
                                    <div className="flex items-center gap-2.5 flex-wrap mb-3">
                                        {product.category && (
                                            <span
                                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold"
                                                style={{
                                                    background: "color-mix(in srgb, var(--color-brand-primary) 12%, transparent)",
                                                    color: "var(--color-brand-primary)",
                                                    border: "1px solid color-mix(in srgb, var(--color-brand-primary) 25%, transparent)",
                                                }}
                                            >
                                                <HiTag className="text-xs" />
                                                {product.category}
                                            </span>
                                        )}

                                        {product.isAvailable ? (
                                            <span
                                                className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold"
                                                style={{
                                                    background: "color-mix(in srgb, var(--color-success) 12%, transparent)",
                                                    color: "var(--color-success)",
                                                    border: "1px solid color-mix(in srgb, var(--color-success) 25%, transparent)",
                                                }}
                                            >
                                                <HiCheckCircle className="text-sm" /> In Stock ({product.stock} units)
                                            </span>
                                        ) : (
                                            <span
                                                className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold"
                                                style={{
                                                    background: "color-mix(in srgb, var(--color-danger) 12%, transparent)",
                                                    color: "var(--color-danger)",
                                                    border: "1px solid color-mix(in srgb, var(--color-danger) 25%, transparent)",
                                                }}
                                            >
                                                <HiXCircle className="text-sm" /> Currently Unavailable
                                            </span>
                                        )}

                                        {hasDiscount && (
                                            <span
                                                className="px-2.5 py-1 rounded-full text-xs font-bold"
                                                style={{
                                                    background: "color-mix(in srgb, var(--color-danger) 15%, transparent)",
                                                    color: "var(--color-danger)",
                                                    border: "1px solid color-mix(in srgb, var(--color-danger) 30%, transparent)",
                                                }}
                                            >
                                                Save {discountPct}%
                                            </span>
                                        )}
                                    </div>

                                    {/* Product Title */}
                                    <h1
                                        className="text-2xl sm:text-3xl lg:text-4xl font-black mb-2"
                                        style={{ color: "var(--color-text-primary)", fontFamily: "'Outfit', sans-serif", lineHeight: 1.25 }}
                                    >
                                        {product.name}
                                    </h1>

                                    {/* Alternate Names */}
                                    {Array.isArray(product.altNames) && product.altNames.length > 0 && (
                                        <p className="text-xs sm:text-sm mb-4" style={{ color: "var(--color-text-muted)" }}>
                                            Also known as:{" "}
                                            <span style={{ color: "var(--color-text-soft)" }}>{product.altNames.join(" • ")}</span>
                                        </p>
                                    )}

                                    {/* Product ID Pill */}
                                    <div className="flex items-center gap-2 flex-wrap mb-6">
                                        <span className="text-xs font-mono font-medium px-2.5 py-1 rounded-md"
                                            style={{ background: "var(--color-bg-card)", color: "var(--color-text-muted)", border: "1px solid var(--color-border)" }}
                                        >
                                            SKU: {product.productId}
                                        </span>
                                        {product.brand && (
                                            <span className="text-xs font-semibold px-2.5 py-1 rounded-md"
                                                style={{ background: "var(--color-bg-card)", color: "var(--color-text-primary)", border: "1px solid var(--color-border)" }}
                                            >
                                                Brand: {product.brand}
                                            </span>
                                        )}
                                        {product.model && (
                                            <span className="text-xs font-medium px-2.5 py-1 rounded-md"
                                                style={{ background: "var(--color-bg-card)", color: "var(--color-text-muted)", border: "1px solid var(--color-border)" }}
                                            >
                                                Model: {product.model}
                                            </span>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => {
                                                reviewsRef.current?.scrollIntoView({ behavior: "smooth" });
                                            }}
                                            className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-md transition-all cursor-pointer"
                                            style={{ background: "var(--color-bg-card)", color: "var(--color-warning)", border: "1px solid var(--color-border)" }}
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.borderColor = "var(--color-warning)";
                                                e.currentTarget.style.background = "color-mix(in srgb, var(--color-warning) 10%, transparent)";
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.borderColor = "var(--color-border)";
                                                e.currentTarget.style.background = "var(--color-bg-card)";
                                            }}
                                            title="View Customer Reviews"
                                        >
                                            <HiStar className="text-sm" />
                                            <span>
                                                {totalReviews > 0
                                                    ? `${averageRating.toFixed(1)} (${totalReviews} review${totalReviews > 1 ? "s" : ""})`
                                                    : "No reviews yet"}
                                            </span>
                                        </button>
                                    </div>

                                    {/* Pricing Block */}
                                    <div
                                        className="p-5 rounded-2xl mb-6"
                                        style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)" }}
                                    >
                                        <div className="flex items-baseline gap-3 flex-wrap">
                                            <p className="text-3xl sm:text-4xl font-black" style={{ color: "var(--color-success)" }}>
                                                {getFormattedPrice(product.price)}
                                            </p>
                                            {hasDiscount && (
                                                <span className="text-base sm:text-lg line-through" style={{ color: "var(--color-text-muted)" }}>
                                                    {getFormattedPrice(product.labelledPrice)}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs mt-1" style={{ color: "var(--color-text-muted)" }}>
                                            Includes all applicable taxes. Official manufacturer warranty included.
                                        </p>
                                    </div>

                                    {/* Description */}
                                    {product.description && (
                                        <div className="mb-6">
                                            <h3 className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: "var(--color-text-muted)" }}>
                                                Product Overview
                                            </h3>
                                            <p className="text-sm leading-relaxed whitespace-pre-line" style={{ color: "var(--color-text-soft)" }}>
                                                {product.description}
                                            </p>
                                        </div>
                                    )}
                                </div>


                                {/* Ask AI Trigger */}
                                <AskAiTrigger
                                    productId={product.productId || product._id}
                                    productName={product.name}
                                    category={product.category}
                                />


                                {/* Purchase controls (Quantity + Add to Cart + Buy Now) */}
                                <div className="pt-6 border-t" style={{ borderColor: "var(--color-border)" }}>
                                    {/* Quantity selector */}
                                    <div className="flex items-center gap-4 mb-4">
                                        <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--color-text-muted)" }}>
                                            Quantity:
                                        </span>
                                        <div
                                            className="flex items-center rounded-xl overflow-hidden"
                                            style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)" }}
                                        >
                                            <button
                                                type="button"
                                                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                                                className="w-10 h-10 flex items-center justify-center font-bold text-base transition-colors hover:text-white cursor-pointer"
                                                style={{ color: "var(--color-text-muted)" }}
                                                aria-label="Decrease quantity"
                                            >
                                                -
                                            </button>
                                            <span
                                                className="w-12 h-10 flex items-center justify-center font-bold text-sm"
                                                style={{ color: "var(--color-text-primary)" }}
                                            >
                                                {quantity}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => setQuantity((q) => Math.min(product.stock || 99, q + 1))}
                                                className="w-10 h-10 flex items-center justify-center font-bold text-base transition-colors hover:text-white cursor-pointer"
                                                style={{ color: "var(--color-text-muted)" }}
                                                aria-label="Increase quantity"
                                            >
                                                +
                                            </button>
                                        </div>
                                        <span className="text-xs" style={{ color: "var(--color-text-muted)" }}>
                                            Total:{" "}
                                            <span className="font-bold" style={{ color: "var(--color-text-primary)" }}>
                                                {getFormattedPrice(product.price * quantity)}
                                            </span>
                                        </span>
                                    </div>

                                    {/* CTA Buttons */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <button
                                            type="button"
                                            disabled={!product.isAvailable}
                                            onClick={() => {
                                                const token = localStorage.getItem("token");
                                                if (!token) {
                                                    toast.error("Please log in to add products to your cart");
                                                    navigate("/login");
                                                    return;
                                                }

                                                const added = addToCart(product, quantity || 1);
                                                if (added) {
                                                    toast.success(`${quantity || 1}x ${product.name} added to cart!`);
                                                } else {
                                                    toast.error("Please log in to add products to your cart");
                                                    navigate("/login");
                                                }
                                            }}
                                            className={`flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl font-bold text-sm transition-all duration-200 cursor-pointer shadow-lg ${!product.isAvailable ? "opacity-50 cursor-not-allowed" : ""
                                                }`}
                                            style={{
                                                background: "linear-gradient(135deg, var(--color-brand-primary) 0%, var(--color-brand-primary-hover) 100%)",
                                                color: "var(--color-text-inverse)",
                                                boxShadow: "0 8px 24px color-mix(in srgb, var(--color-brand-primary) 30%, transparent)",
                                            }}
                                            onMouseEnter={(e) => {
                                                if (product.isAvailable) {
                                                    e.currentTarget.style.transform = "translateY(-2px)";
                                                    e.currentTarget.style.boxShadow = "0 12px 30px color-mix(in srgb, var(--color-brand-primary) 45%, transparent)";
                                                }
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.transform = "translateY(0)";
                                                e.currentTarget.style.boxShadow = "0 8px 24px color-mix(in srgb, var(--color-brand-primary) 30%, transparent)";
                                            }}
                                        >
                                            <HiShoppingCart className="text-lg" />
                                            Add to Cart
                                        </button>



                                        <button
                                            type="button"
                                            disabled={!product.isAvailable}
                                            onClick={() => {
                                                const token = localStorage.getItem("token");
                                                if (!token) {
                                                    toast.error("Please log in to buy this product");
                                                    navigate("/login");
                                                    return;
                                                }
                                                navigate("/checkout", {
                                                    state: {
                                                        isBuyNow: true,
                                                        items: [
                                                            {
                                                                product: {
                                                                    productId: product.productId,
                                                                    productName: product.name,
                                                                    image: product.images?.[0] || "",
                                                                    labelledPrice: product.labelledPrice,
                                                                    price: product.price,
                                                                },
                                                                quantity: quantity || 1,
                                                            },
                                                        ],
                                                    },
                                                });
                                            }}
                                            className={`flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl font-bold text-sm transition-all duration-200 cursor-pointer ${!product.isAvailable ? "opacity-50 cursor-not-allowed" : ""
                                                }`}
                                            style={{
                                                background: "linear-gradient(135deg, var(--color-success) 0%, var(--color-success-hover) 100%)",
                                                color: "var(--color-text-inverse)",
                                                boxShadow: "0 8px 24px color-mix(in srgb, var(--color-success) 30%, transparent)",
                                            }}
                                            onMouseEnter={(e) => {
                                                if (product.isAvailable) {
                                                    e.currentTarget.style.transform = "translateY(-2px)";
                                                    e.currentTarget.style.boxShadow = "0 12px 30px color-mix(in srgb, var(--color-success) 45%, transparent)";
                                                }
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.transform = "translateY(0)";
                                                e.currentTarget.style.boxShadow = "0 8px 24px color-mix(in srgb, var(--color-success) 30%, transparent)";
                                            }}
                                        >
                                            <HiLightningBolt className="text-lg" />
                                            Buy Now
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* ── ADJACENT PRODUCT BROWSE CARDS (PREV & NEXT) ── */}
                        {totalCount > 1 && (
                            <div>
                                <div className="flex items-center justify-between mb-4">
                                    <h3
                                        className="text-base font-bold uppercase tracking-wider"
                                        style={{ color: "var(--color-text-muted)" }}
                                    >
                                        Browse Neighboring Hardware
                                    </h3>
                                    <Link
                                        to="/products"
                                        className="text-xs font-semibold hover:underline"
                                        style={{ color: "var(--color-brand-primary)" }}
                                    >
                                        View Full Catalog →
                                    </Link>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {/* Previous product card */}
                                    {prevProduct && (
                                        <Link
                                            to={`/overview/${prevProduct.productId}`}
                                            className="flex items-center gap-4 p-4 rounded-2xl transition-all duration-200 group"
                                            style={{
                                                background: "var(--color-bg-surface)",
                                                border: "1px solid var(--color-border)",
                                                textDecoration: "none",
                                            }}
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.borderColor = "var(--color-brand-primary)";
                                                e.currentTarget.style.transform = "translateX(-4px)";
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.borderColor = "var(--color-border)";
                                                e.currentTarget.style.transform = "translateX(0)";
                                            }}
                                        >
                                            <div
                                                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                                                style={{ background: "color-mix(in srgb, var(--color-brand-primary) 10%, transparent)", color: "var(--color-brand-primary)", border: "1px solid color-mix(in srgb, var(--color-brand-primary) 20%, transparent)" }}
                                            >
                                                <HiChevronLeft className="text-xl group-hover:-translate-x-1 transition-transform" />
                                            </div>
                                            <div
                                                className="w-16 h-16 rounded-xl overflow-hidden shrink-0 p-1 flex items-center justify-center"
                                                style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)" }}
                                            >
                                                <img
                                                    src={prevProduct.images?.[0] || "/placeholder.png"}
                                                    alt={prevProduct.name}
                                                    className="w-full h-full object-contain"
                                                />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-[10px] uppercase font-bold tracking-wider" style={{ color: "var(--color-brand-primary)" }}>
                                                    Previous Product
                                                </p>
                                                <p className="text-sm font-semibold truncate" style={{ color: "var(--color-text-primary)" }}>
                                                    {prevProduct.name}
                                                </p>
                                                <p className="text-xs font-bold" style={{ color: "var(--color-success)" }}>
                                                    {getFormattedPrice(prevProduct.price)}
                                                </p>
                                            </div>
                                        </Link>
                                    )}

                                    {/* Next product card */}
                                    {nextProduct && (
                                        <Link
                                            to={`/overview/${nextProduct.productId}`}
                                            className="flex items-center gap-4 p-4 rounded-2xl transition-all duration-200 group text-right justify-end"
                                            style={{
                                                background: "var(--color-bg-surface)",
                                                border: "1px solid var(--color-border)",
                                                textDecoration: "none",
                                            }}
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.borderColor = "var(--color-brand-primary)";
                                                e.currentTarget.style.transform = "translateX(4px)";
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.borderColor = "var(--color-border)";
                                                e.currentTarget.style.transform = "translateX(0)";
                                            }}
                                        >
                                            <div className="flex-1 min-w-0 text-left md:text-right">
                                                <p className="text-[10px] uppercase font-bold tracking-wider" style={{ color: "var(--color-brand-primary)" }}>
                                                    Next Product
                                                </p>
                                                <p className="text-sm font-semibold truncate" style={{ color: "var(--color-text-primary)" }}>
                                                    {nextProduct.name}
                                                </p>
                                                <p className="text-xs font-bold" style={{ color: "var(--color-success)" }}>
                                                    {getFormattedPrice(nextProduct.price)}
                                                </p>
                                            </div>
                                            <div
                                                className="w-16 h-16 rounded-xl overflow-hidden shrink-0 p-1 flex items-center justify-center order-first md:order-last"
                                                style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)" }}
                                            >
                                                <img
                                                    src={nextProduct.images?.[0] || "/placeholder.png"}
                                                    alt={nextProduct.name}
                                                    className="w-full h-full object-contain"
                                                />
                                            </div>
                                            <div
                                                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 order-first md:order-last"
                                                style={{ background: "color-mix(in srgb, var(--color-brand-primary) 10%, transparent)", color: "var(--color-brand-primary)", border: "1px solid color-mix(in srgb, var(--color-brand-primary) 20%, transparent)" }}
                                            >
                                                <HiChevronRight className="text-xl group-hover:translate-x-1 transition-transform" />
                                            </div>
                                        </Link>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* ── CUSTOMER REVIEWS & RATINGS SECTION ── */}
                        <section
                            ref={reviewsRef}
                            id="customer-reviews"
                            className="p-6 sm:p-8 rounded-3xl"
                            style={{ background: "var(--color-bg-surface)", border: "1px solid var(--color-border)" }}
                        >
                            {/* Section Title */}
                            <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span
                                            className="w-2.5 h-2.5 rounded-full"
                                            style={{ background: "var(--color-warning)" }}
                                        />
                                        <h2
                                            className="text-xl sm:text-2xl font-black"
                                            style={{ color: "var(--color-text-primary)", fontFamily: "'Outfit', sans-serif" }}
                                        >
                                            Customer Reviews & Ratings
                                        </h2>
                                    </div>
                                    <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
                                        Real feedback from verified purchasers of this hardware
                                    </p>
                                </div>

                                <div className="flex items-center gap-2">
                                    <span
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold"
                                        style={{
                                            background: "color-mix(in srgb, var(--color-success) 10%, transparent)",
                                            color: "var(--color-success)",
                                            border: "1px solid color-mix(in srgb, var(--color-success) 25%, transparent)",
                                        }}
                                    >
                                        <HiCheckCircle className="text-sm" /> 100% Verified Buyers
                                    </span>
                                </div>
                            </div>

                            {/* Top Summary: Rating Score + Breakdown Bars */}
                            <div
                                className="grid grid-cols-1 md:grid-cols-12 gap-6 p-6 rounded-2xl mb-8"
                                style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)" }}
                            >
                                {/* Left: Score */}
                                <div className="md:col-span-4 flex flex-col items-center justify-center text-center p-4 border-b md:border-b-0 md:border-r border-[var(--color-border)]">
                                    <p
                                        className="text-5xl font-black mb-1"
                                        style={{ color: "var(--color-text-primary)", fontFamily: "'Outfit', sans-serif" }}
                                    >
                                        {averageRating > 0 ? averageRating.toFixed(1) : "0.0"}
                                    </p>
                                    <div className="flex items-center gap-1 mb-2">
                                        {[1, 2, 3, 4, 5].map((s) => (
                                            <HiStar
                                                key={s}
                                                className="text-lg"
                                                style={{
                                                    color: s <= Math.round(averageRating) ? "var(--color-warning)" : "var(--color-border)",
                                                }}
                                            />
                                        ))}
                                    </div>
                                    <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
                                        Based on{" "}
                                        <span className="font-semibold text-[var(--color-text-primary)]">
                                            {totalReviews} {totalReviews === 1 ? "review" : "reviews"}
                                        </span>
                                    </p>
                                </div>

                                {/* Right: Breakdown bars */}
                                <div className="md:col-span-8 flex flex-col justify-center space-y-2">
                                    {ratingDistribution.map(({ star, count, percentage }) => (
                                        <div key={star} className="flex items-center gap-3 text-xs">
                                            <span className="w-12 font-medium shrink-0 flex items-center gap-1" style={{ color: "var(--color-text-secondary)" }}>
                                                <span>{star}</span>
                                                <HiStar className="text-xs text-[var(--color-warning)]" />
                                            </span>
                                            <div
                                                className="flex-1 h-2 rounded-full overflow-hidden"
                                                style={{ background: "var(--color-bg-surface)" }}
                                            >
                                                <div
                                                    className="h-full rounded-full transition-all duration-500"
                                                    style={{
                                                        width: `${percentage}%`,
                                                        background: star >= 4 ? "var(--color-success)" : star === 3 ? "var(--color-warning)" : "var(--color-danger)",
                                                    }}
                                                />
                                            </div>
                                            <span className="w-16 text-right font-mono text-[11px]" style={{ color: "var(--color-text-muted)" }}>
                                                {percentage}% ({count})
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Verified Review Submission or Status Banner */}
                            <div className="mb-8">
                                {/* State 1: User has already submitted a review */}
                                {eligibility.hasReviewed && (
                                    <div
                                        className="p-5 rounded-2xl flex items-center gap-4"
                                        style={{ background: "color-mix(in srgb, var(--color-success) 8%, transparent)", border: "1px solid color-mix(in srgb, var(--color-success) 25%, transparent)" }}
                                    >
                                        <div
                                            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                                            style={{ background: "color-mix(in srgb, var(--color-success) 15%, transparent)", color: "var(--color-success)" }}
                                        >
                                            <HiCheckCircle className="text-xl" />
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-bold" style={{ color: "var(--color-success)" }}>
                                                Review Submitted
                                            </h4>
                                            <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
                                                You have already reviewed this product. Thank you for contributing to our verified buyer community!
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {/* State 2: User is eligible (verified buyer who hasn't reviewed yet) */}
                                {!eligibility.hasReviewed && eligibility.canReview && (
                                    <form
                                        onSubmit={handleReviewSubmit}
                                        className="p-6 rounded-2xl"
                                        style={{ background: "var(--color-bg-card)", border: "1px solid color-mix(in srgb, var(--color-success) 30%, transparent)" }}
                                    >
                                        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                                            <div className="flex items-center gap-2">
                                                <span
                                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold"
                                                    style={{ background: "color-mix(in srgb, var(--color-success) 12%, transparent)", color: "var(--color-success)", border: "1px solid color-mix(in srgb, var(--color-success) 25%, transparent)" }}
                                                >
                                                    <HiCheckCircle className="text-sm" /> Verified Buyer
                                                </span>
                                                <h3 className="text-sm sm:text-base font-bold" style={{ color: "var(--color-text-primary)" }}>
                                                    Write a Review for this Product
                                                </h3>
                                            </div>
                                            <span className="text-xs" style={{ color: "var(--color-text-muted)" }}>
                                                Your verified review will be displayed publicly
                                            </span>
                                        </div>

                                        {/* Interactive Star Picker */}
                                        <div className="mb-4">
                                            <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--color-text-secondary)" }}>
                                                Overall Rating
                                            </label>
                                            <div className="flex items-center gap-1.5 flex-wrap">
                                                <div className="flex items-center">
                                                    {[1, 2, 3, 4, 5].map((star) => {
                                                        const active = (hoverRating || newRating) >= star;
                                                        return (
                                                            <button
                                                                key={star}
                                                                type="button"
                                                                onClick={() => setNewRating(star)}
                                                                onMouseEnter={() => setHoverRating(star)}
                                                                onMouseLeave={() => setHoverRating(0)}
                                                                className="p-1 transition-transform hover:scale-125 focus:outline-none cursor-pointer"
                                                                aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
                                                            >
                                                                <HiStar
                                                                    className="text-2xl sm:text-3xl transition-colors"
                                                                    style={{ color: active ? "var(--color-warning)" : "var(--color-border)" }}
                                                                />
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                                <span className="text-xs font-semibold px-2 py-0.5 rounded ml-2" style={{ background: "var(--color-bg-surface)", color: "var(--color-warning)", border: "1px solid var(--color-border)" }}>
                                                    {hoverRating || newRating} / 5 Stars
                                                </span>
                                            </div>
                                        </div>

                                        {/* Review Text */}
                                        <div className="mb-4">
                                            <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--color-text-secondary)" }}>
                                                Your Feedback & Experience
                                            </label>
                                            <textarea
                                                rows={3}
                                                value={newComment}
                                                onChange={(e) => setNewComment(e.target.value)}
                                                placeholder="What do you think about the performance, thermals, build quality, or setup?"
                                                className="w-full px-4 py-3 rounded-xl text-sm transition-all focus:outline-none"
                                                style={{
                                                    background: "var(--color-bg-surface)",
                                                    color: "var(--color-text-primary)",
                                                    border: "1px solid var(--color-border)",
                                                    resize: "vertical",
                                                }}
                                                onFocus={(e) => (e.target.style.borderColor = "var(--color-brand-primary)")}
                                                onBlur={(e) => (e.target.style.borderColor = "var(--color-border)")}
                                                required
                                            />
                                        </div>

                                        {/* Submit button */}
                                        <div className="flex justify-end">
                                            <button
                                                type="submit"
                                                disabled={submittingReview}
                                                className="px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
                                                style={{ background: "var(--color-brand-primary)", color: "var(--color-text-inverse)" }}
                                                onMouseEnter={(e) => !submittingReview && (e.currentTarget.style.background = "var(--color-brand-primary-hover)")}
                                                onMouseLeave={(e) => !submittingReview && (e.currentTarget.style.background = "var(--color-brand-primary)")}
                                            >
                                                {submittingReview ? (
                                                    <>
                                                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                                        Submitting...
                                                    </>
                                                ) : (
                                                    "Submit Verified Review"
                                                )}
                                            </button>
                                        </div>
                                    </form>
                                )}

                                {/* State 3: Not logged in */}
                                {!localStorage.getItem("token") && (
                                    <div
                                        className="p-5 rounded-2xl flex items-center justify-between flex-wrap gap-4"
                                        style={{ background: "color-mix(in srgb, var(--color-brand-primary) 6%, transparent)", border: "1px solid color-mix(in srgb, var(--color-brand-primary) 20%, transparent)" }}
                                    >
                                        <div className="flex items-center gap-3.5">
                                            <div
                                                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                                                style={{ background: "color-mix(in srgb, var(--color-brand-primary) 15%, transparent)", color: "var(--color-brand-primary)" }}
                                            >
                                                <HiLockClosed className="text-xl" />
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-bold" style={{ color: "var(--color-text-primary)" }}>
                                                    Have you purchased this product?
                                                </h4>
                                                <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
                                                    Only verified purchasers can submit reviews. Sign in to your account to leave your feedback.
                                                </p>
                                            </div>
                                        </div>
                                        <Link
                                            to="/login"
                                            className="px-4 py-2 rounded-xl text-xs font-bold transition-all"
                                            style={{ background: "var(--color-brand-primary)", color: "var(--color-text-inverse)" }}
                                        >
                                            Log In to Review
                                        </Link>
                                    </div>
                                )}

                                {/* State 4: Logged in but not a purchaser */}
                                {localStorage.getItem("token") && !eligibility.hasReviewed && !eligibility.canReview && (
                                    <div
                                        className="p-5 rounded-2xl flex items-center gap-3.5"
                                        style={{ background: "color-mix(in srgb, var(--color-warning) 6%, transparent)", border: "1px solid color-mix(in srgb, var(--color-warning) 20%, transparent)" }}
                                    >
                                        <div
                                            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                                            style={{ background: "color-mix(in srgb, var(--color-warning) 15%, transparent)", color: "var(--color-warning)" }}
                                        >
                                            <HiInformationCircle className="text-xl" />
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-bold" style={{ color: "var(--color-warning)" }}>
                                                Verified Buyers Only
                                            </h4>
                                            <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
                                                Only customers who have ordered this product can leave a review. Once your order is placed, you will be able to share your verified review here.
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Reviews List */}
                            <div className="space-y-4">
                                {reviewsLoading ? (
                                    <div className="py-12 flex justify-center items-center">
                                        <LoadingAnimation />
                                    </div>
                                ) : reviews.length === 0 ? (
                                    <div
                                        className="p-10 rounded-2xl text-center flex flex-col items-center justify-center gap-2"
                                        style={{ background: "var(--color-bg-card)", border: "1px dashed var(--color-border)" }}
                                    >
                                        <HiAnnotation className="text-3xl text-[var(--color-text-muted)]" />
                                        <h4 className="text-sm font-bold" style={{ color: "var(--color-text-primary)" }}>
                                            No reviews yet
                                        </h4>
                                        <p className="text-xs max-w-sm" style={{ color: "var(--color-text-muted)" }}>
                                            Be the first verified customer to purchase and share feedback on this hardware!
                                        </p>
                                    </div>
                                ) : (
                                    reviews.map((rev) => (
                                        <div
                                            key={rev._id}
                                            className="p-5 sm:p-6 rounded-2xl transition-all"
                                            style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)" }}
                                        >
                                            <div className="flex items-start justify-between gap-4 flex-wrap mb-3">
                                                <div className="flex items-center gap-3">
                                                    <div
                                                        className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0"
                                                        style={{
                                                            background: "color-mix(in srgb, var(--color-brand-primary) 15%, transparent)",
                                                            color: "var(--color-brand-primary)",
                                                            border: "1px solid color-mix(in srgb, var(--color-brand-primary) 25%, transparent)",
                                                        }}
                                                    >
                                                        {rev.userName ? rev.userName.charAt(0).toUpperCase() : "U"}
                                                    </div>
                                                    <div>
                                                        <div className="flex items-center gap-2 flex-wrap">
                                                            <span className="text-sm font-bold" style={{ color: "var(--color-text-primary)" }}>
                                                                {rev.userName}
                                                            </span>
                                                            <span
                                                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold"
                                                                style={{
                                                                    background: "color-mix(in srgb, var(--color-success) 12%, transparent)",
                                                                    color: "var(--color-success)",
                                                                    border: "1px solid color-mix(in srgb, var(--color-success) 25%, transparent)",
                                                                }}
                                                            >
                                                                <HiCheckCircle className="text-xs" /> Verified Buyer
                                                            </span>
                                                        </div>
                                                        <span className="text-[11px]" style={{ color: "var(--color-text-muted)" }}>
                                                            {rev.createdAt
                                                                ? new Date(rev.createdAt).toLocaleDateString("en-US", {
                                                                    year: "numeric",
                                                                    month: "short",
                                                                    day: "numeric",
                                                                })
                                                                : "Recently"}
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Stars */}
                                                <div className="flex items-center gap-1">
                                                    {[1, 2, 3, 4, 5].map((s) => (
                                                        <HiStar
                                                            key={s}
                                                            className="text-sm"
                                                            style={{
                                                                color: s <= rev.rating ? "var(--color-warning)" : "var(--color-border)",
                                                            }}
                                                        />
                                                    ))}
                                                </div>
                                            </div>

                                            {/* Comment */}
                                            <p className="text-sm leading-relaxed" style={{ color: "var(--color-text-secondary)" }}>
                                                {rev.comment}
                                            </p>
                                        </div>
                                    ))
                                )}
                            </div>
                        </section>

                        {/* ── RELATED PRODUCTS SLIDER ── */}
                        {fallbackRelated.length > 0 && (
                            <section
                                className="p-6 sm:p-8 rounded-3xl"
                                style={{ background: "var(--color-bg-surface)", border: "1px solid var(--color-border)" }}
                            >
                                <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <span
                                                className="w-2.5 h-2.5 rounded-full"
                                                style={{ background: "var(--color-brand-primary)" }}
                                            />
                                            <h2
                                                className="text-xl sm:text-2xl font-black"
                                                style={{ color: "var(--color-text-primary)", fontFamily: "'Outfit', sans-serif" }}
                                            >
                                                {product.category
                                                    ? `More in ${product.category}`
                                                    : "Related Hardware"}
                                            </h2>
                                        </div>
                                        <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
                                            Handpicked recommendations matching this configuration
                                        </p>
                                    </div>

                                    {/* Slider navigation controls */}
                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => scrollRelated("left")}
                                            className="w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer"
                                            style={{
                                                background: "var(--color-bg-card)",
                                                color: "var(--color-text-muted)",
                                                border: "1px solid var(--color-border)",
                                            }}
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.color = "var(--color-text-primary)";
                                                e.currentTarget.style.borderColor = "var(--color-brand-primary)";
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.color = "var(--color-text-muted)";
                                                e.currentTarget.style.borderColor = "var(--color-border)";
                                            }}
                                            aria-label="Scroll related products left"
                                        >
                                            <HiChevronLeft className="text-lg" />
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => scrollRelated("right")}
                                            className="w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer"
                                            style={{
                                                background: "var(--color-bg-card)",
                                                color: "var(--color-text-muted)",
                                                border: "1px solid var(--color-border)",
                                            }}
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.color = "var(--color-text-primary)";
                                                e.currentTarget.style.borderColor = "var(--color-brand-primary)";
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.color = "var(--color-text-muted)";
                                                e.currentTarget.style.borderColor = "var(--color-border)";
                                            }}
                                            aria-label="Scroll related products right"
                                        >
                                            <HiChevronRight className="text-lg" />
                                        </button>
                                    </div>
                                </div>

                                {/* Slider track */}
                                <div
                                    ref={relatedSliderRef}
                                    className="flex gap-4 sm:gap-6 overflow-x-auto pb-4 scroll-smooth no-scrollbar"
                                    style={{
                                        scrollbarWidth: "none",
                                        msOverflowStyle: "none",
                                    }}
                                >
                                    {fallbackRelated.map((item) => (
                                        <div
                                            key={item.productId}
                                            className="shrink-0 w-64 sm:w-72"
                                        >
                                            <ProductCard product={item} />
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
