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
        <div className="w-full min-h-screen pb-24" style={{ background: "#080C14" }}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">

                {/* ── TOP BREADCRUMB & PREV/NEXT QUICK SWITCHER ── */}
                <div
                    className="flex flex-wrap items-center justify-between gap-4 py-3 px-4 rounded-2xl mb-8"
                    style={{ background: "#0F1623", border: "1px solid #1E2D45" }}
                >
                    {/* Breadcrumbs */}
                    <nav className="flex items-center gap-2 text-xs sm:text-sm font-medium flex-wrap">
                        <Link
                            to="/"
                            className="transition-colors hover:text-[#4F8EF7]"
                            style={{ color: "#7A8BA3", textDecoration: "none" }}
                        >
                            Home
                        </Link>
                        <span style={{ color: "#4B5563" }}>/</span>
                        <Link
                            to="/products"
                            className="transition-colors hover:text-[#4F8EF7]"
                            style={{ color: "#7A8BA3", textDecoration: "none" }}
                        >
                            Products
                        </Link>
                        {product?.category && (
                            <>
                                <span style={{ color: "#4B5563" }}>/</span>
                                <Link
                                    to={`/products?q=${encodeURIComponent(product.category)}`}
                                    className="transition-colors hover:text-[#4F8EF7]"
                                    style={{ color: "#7A8BA3", textDecoration: "none" }}
                                >
                                    {product.category}
                                </Link>
                            </>
                        )}
                        <span style={{ color: "#4B5563" }}>/</span>
                        <span className="font-semibold truncate max-w-[200px] sm:max-w-xs" style={{ color: "#E8EDF5" }}>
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
                                        background: "rgba(30,45,69,0.5)",
                                        color: "#7A8BA3",
                                        border: "1px solid #1E2D45",
                                        textDecoration: "none",
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.color = "#E8EDF5";
                                        e.currentTarget.style.borderColor = "#4F8EF7";
                                        e.currentTarget.style.background = "rgba(79,142,247,0.12)";
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.color = "#7A8BA3";
                                        e.currentTarget.style.borderColor = "#1E2D45";
                                        e.currentTarget.style.background = "rgba(30,45,69,0.5)";
                                    }}
                                    title={`Previous: ${prevProduct.name}`}
                                >
                                    <HiChevronLeft className="text-base group-hover:-translate-x-0.5 transition-transform" />
                                    <span className="hidden sm:inline">Prev</span>
                                </Link>
                            )}

                            {currentIndex !== -1 && (
                                <span className="text-xs px-2 font-mono" style={{ color: "#7A8BA3" }}>
                                    {currentIndex + 1} / {totalCount}
                                </span>
                            )}

                            {nextProduct && (
                                <Link
                                    to={`/overview/${nextProduct.productId}`}
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 group"
                                    style={{
                                        background: "rgba(30,45,69,0.5)",
                                        color: "#7A8BA3",
                                        border: "1px solid #1E2D45",
                                        textDecoration: "none",
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.color = "#E8EDF5";
                                        e.currentTarget.style.borderColor = "#4F8EF7";
                                        e.currentTarget.style.background = "rgba(79,142,247,0.12)";
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.color = "#7A8BA3";
                                        e.currentTarget.style.borderColor = "#1E2D45";
                                        e.currentTarget.style.background = "rgba(30,45,69,0.5)";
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
                        style={{ background: "#0F1623", border: "1px solid #1E2D45" }}
                    >
                        <div
                            className="w-16 h-16 rounded-2xl flex items-center justify-center"
                            style={{ background: "rgba(240,78,55,0.1)", border: "1px solid rgba(240,78,55,0.25)" }}
                        >
                            <HiCube className="text-3xl" style={{ color: "#F04E37" }} />
                        </div>
                        <h2 className="text-2xl font-black" style={{ color: "#E8EDF5", fontFamily: "'Outfit', sans-serif" }}>
                            Product Not Found
                        </h2>
                        <p className="text-sm max-w-md" style={{ color: "#7A8BA3" }}>
                            We couldn't retrieve the specifications for product ID{" "}
                            <span className="font-mono text-[#4F8EF7]">{productId}</span>. It might have been unlisted or moved.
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
                            style={{ background: "#0F1623", border: "1px solid #1E2D45" }}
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
                                                    background: "rgba(79,142,247,0.12)",
                                                    color: "#4F8EF7",
                                                    border: "1px solid rgba(79,142,247,0.25)",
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
                                                    background: "rgba(16,185,129,0.12)",
                                                    color: "#10B981",
                                                    border: "1px solid rgba(16,185,129,0.25)",
                                                }}
                                            >
                                                <HiCheckCircle className="text-sm" /> In Stock ({product.stock} units)
                                            </span>
                                        ) : (
                                            <span
                                                className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold"
                                                style={{
                                                    background: "rgba(240,78,55,0.12)",
                                                    color: "#F04E37",
                                                    border: "1px solid rgba(240,78,55,0.25)",
                                                }}
                                            >
                                                <HiXCircle className="text-sm" /> Currently Unavailable
                                            </span>
                                        )}

                                        {hasDiscount && (
                                            <span
                                                className="px-2.5 py-1 rounded-full text-xs font-bold"
                                                style={{
                                                    background: "rgba(240,78,55,0.15)",
                                                    color: "#F04E37",
                                                    border: "1px solid rgba(240,78,55,0.3)",
                                                }}
                                            >
                                                Save {discountPct}%
                                            </span>
                                        )}
                                    </div>

                                    {/* Product Title */}
                                    <h1
                                        className="text-2xl sm:text-3xl lg:text-4xl font-black mb-2"
                                        style={{ color: "#E8EDF5", fontFamily: "'Outfit', sans-serif", lineHeight: 1.25 }}
                                    >
                                        {product.name}
                                    </h1>

                                    {/* Alternate Names */}
                                    {Array.isArray(product.altNames) && product.altNames.length > 0 && (
                                        <p className="text-xs sm:text-sm mb-4" style={{ color: "#7A8BA3" }}>
                                            Also known as:{" "}
                                            <span style={{ color: "#A0AEC0" }}>{product.altNames.join(" • ")}</span>
                                        </p>
                                    )}

                                    {/* Product ID Pill */}
                                    <div className="flex items-center gap-2 flex-wrap mb-6">
                                        <span className="text-xs font-mono font-medium px-2.5 py-1 rounded-md"
                                            style={{ background: "#151D2E", color: "#7A8BA3", border: "1px solid #1E2D45" }}
                                        >
                                            SKU: {product.productId}
                                        </span>
                                        {product.brand && (
                                            <span className="text-xs font-semibold px-2.5 py-1 rounded-md"
                                                style={{ background: "#151D2E", color: "#E8EDF5", border: "1px solid #1E2D45" }}
                                            >
                                                Brand: {product.brand}
                                            </span>
                                        )}
                                        {product.model && (
                                            <span className="text-xs font-medium px-2.5 py-1 rounded-md"
                                                style={{ background: "#151D2E", color: "#7A8BA3", border: "1px solid #1E2D45" }}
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
                                            style={{ background: "#151D2E", color: "#F59E0B", border: "1px solid #1E2D45" }}
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.borderColor = "#F59E0B";
                                                e.currentTarget.style.background = "rgba(245,158,11,0.1)";
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.borderColor = "#1E2D45";
                                                e.currentTarget.style.background = "#151D2E";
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
                                        style={{ background: "#151D2E", border: "1px solid #1E2D45" }}
                                    >
                                        <div className="flex items-baseline gap-3 flex-wrap">
                                            <p className="text-3xl sm:text-4xl font-black" style={{ color: "#10B981" }}>
                                                {getFormattedPrice(product.price)}
                                            </p>
                                            {hasDiscount && (
                                                <span className="text-base sm:text-lg line-through" style={{ color: "#7A8BA3" }}>
                                                    {getFormattedPrice(product.labelledPrice)}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs mt-1" style={{ color: "#7A8BA3" }}>
                                            Includes all applicable taxes. Official manufacturer warranty included.
                                        </p>
                                    </div>

                                    {/* Description */}
                                    {product.description && (
                                        <div className="mb-6">
                                            <h3 className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: "#7A8BA3" }}>
                                                Product Overview
                                            </h3>
                                            <p className="text-sm leading-relaxed whitespace-pre-line" style={{ color: "#A0AEC0" }}>
                                                {product.description}
                                            </p>
                                        </div>
                                    )}
                                </div>

                                {/* Purchase controls (Quantity + Add to Cart + Buy Now) */}
                                <div className="pt-6 border-t" style={{ borderColor: "#1E2D45" }}>
                                    {/* Quantity selector */}
                                    <div className="flex items-center gap-4 mb-4">
                                        <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "#7A8BA3" }}>
                                            Quantity:
                                        </span>
                                        <div
                                            className="flex items-center rounded-xl overflow-hidden"
                                            style={{ background: "#151D2E", border: "1px solid #1E2D45" }}
                                        >
                                            <button
                                                type="button"
                                                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                                                className="w-10 h-10 flex items-center justify-center font-bold text-base transition-colors hover:text-white cursor-pointer"
                                                style={{ color: "#7A8BA3" }}
                                                aria-label="Decrease quantity"
                                            >
                                                -
                                            </button>
                                            <span
                                                className="w-12 h-10 flex items-center justify-center font-bold text-sm"
                                                style={{ color: "#E8EDF5" }}
                                            >
                                                {quantity}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => setQuantity((q) => Math.min(product.stock || 99, q + 1))}
                                                className="w-10 h-10 flex items-center justify-center font-bold text-base transition-colors hover:text-white cursor-pointer"
                                                style={{ color: "#7A8BA3" }}
                                                aria-label="Increase quantity"
                                            >
                                                +
                                            </button>
                                        </div>
                                        <span className="text-xs" style={{ color: "#7A8BA3" }}>
                                            Total:{" "}
                                            <span className="font-bold" style={{ color: "#E8EDF5" }}>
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
                                                background: "linear-gradient(135deg, #4F8EF7 0%, #3B72D4 100%)",
                                                color: "#FFFFFF",
                                                boxShadow: "0 8px 24px rgba(79,142,247,0.3)",
                                            }}
                                            onMouseEnter={(e) => {
                                                if (product.isAvailable) {
                                                    e.currentTarget.style.transform = "translateY(-2px)";
                                                    e.currentTarget.style.boxShadow = "0 12px 30px rgba(79,142,247,0.45)";
                                                }
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.transform = "translateY(0)";
                                                e.currentTarget.style.boxShadow = "0 8px 24px rgba(79,142,247,0.3)";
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
                                                background: "linear-gradient(135deg, #10B981 0%, #059669 100%)",
                                                color: "#FFFFFF",
                                                boxShadow: "0 8px 24px rgba(16,185,129,0.3)",
                                            }}
                                            onMouseEnter={(e) => {
                                                if (product.isAvailable) {
                                                    e.currentTarget.style.transform = "translateY(-2px)";
                                                    e.currentTarget.style.boxShadow = "0 12px 30px rgba(16,185,129,0.45)";
                                                }
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.transform = "translateY(0)";
                                                e.currentTarget.style.boxShadow = "0 8px 24px rgba(16,185,129,0.3)";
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
                                        style={{ color: "#7A8BA3" }}
                                    >
                                        Browse Neighboring Hardware
                                    </h3>
                                    <Link
                                        to="/products"
                                        className="text-xs font-semibold hover:underline"
                                        style={{ color: "#4F8EF7" }}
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
                                                background: "#0F1623",
                                                border: "1px solid #1E2D45",
                                                textDecoration: "none",
                                            }}
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.borderColor = "#4F8EF7";
                                                e.currentTarget.style.transform = "translateX(-4px)";
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.borderColor = "#1E2D45";
                                                e.currentTarget.style.transform = "translateX(0)";
                                            }}
                                        >
                                            <div
                                                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                                                style={{ background: "rgba(79,142,247,0.1)", color: "#4F8EF7", border: "1px solid rgba(79,142,247,0.2)" }}
                                            >
                                                <HiChevronLeft className="text-xl group-hover:-translate-x-1 transition-transform" />
                                            </div>
                                            <div
                                                className="w-16 h-16 rounded-xl overflow-hidden shrink-0 p-1 flex items-center justify-center"
                                                style={{ background: "#151D2E", border: "1px solid #1E2D45" }}
                                            >
                                                <img
                                                    src={prevProduct.images?.[0] || "/placeholder.png"}
                                                    alt={prevProduct.name}
                                                    className="w-full h-full object-contain"
                                                />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-[10px] uppercase font-bold tracking-wider" style={{ color: "#4F8EF7" }}>
                                                    Previous Product
                                                </p>
                                                <p className="text-sm font-semibold truncate" style={{ color: "#E8EDF5" }}>
                                                    {prevProduct.name}
                                                </p>
                                                <p className="text-xs font-bold" style={{ color: "#10B981" }}>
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
                                                background: "#0F1623",
                                                border: "1px solid #1E2D45",
                                                textDecoration: "none",
                                            }}
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.borderColor = "#4F8EF7";
                                                e.currentTarget.style.transform = "translateX(4px)";
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.borderColor = "#1E2D45";
                                                e.currentTarget.style.transform = "translateX(0)";
                                            }}
                                        >
                                            <div className="flex-1 min-w-0 text-left md:text-right">
                                                <p className="text-[10px] uppercase font-bold tracking-wider" style={{ color: "#4F8EF7" }}>
                                                    Next Product
                                                </p>
                                                <p className="text-sm font-semibold truncate" style={{ color: "#E8EDF5" }}>
                                                    {nextProduct.name}
                                                </p>
                                                <p className="text-xs font-bold" style={{ color: "#10B981" }}>
                                                    {getFormattedPrice(nextProduct.price)}
                                                </p>
                                            </div>
                                            <div
                                                className="w-16 h-16 rounded-xl overflow-hidden shrink-0 p-1 flex items-center justify-center order-first md:order-last"
                                                style={{ background: "#151D2E", border: "1px solid #1E2D45" }}
                                            >
                                                <img
                                                    src={nextProduct.images?.[0] || "/placeholder.png"}
                                                    alt={nextProduct.name}
                                                    className="w-full h-full object-contain"
                                                />
                                            </div>
                                            <div
                                                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 order-first md:order-last"
                                                style={{ background: "rgba(79,142,247,0.1)", color: "#4F8EF7", border: "1px solid rgba(79,142,247,0.2)" }}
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
                            style={{ background: "#0F1623", border: "1px solid #1E2D45" }}
                        >
                            {/* Section Title */}
                            <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span
                                            className="w-2.5 h-2.5 rounded-full"
                                            style={{ background: "#F59E0B" }}
                                        />
                                        <h2
                                            className="text-xl sm:text-2xl font-black"
                                            style={{ color: "#E8EDF5", fontFamily: "'Outfit', sans-serif" }}
                                        >
                                            Customer Reviews & Ratings
                                        </h2>
                                    </div>
                                    <p className="text-xs" style={{ color: "#7A8BA3" }}>
                                        Real feedback from verified purchasers of this hardware
                                    </p>
                                </div>

                                <div className="flex items-center gap-2">
                                    <span
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold"
                                        style={{
                                            background: "rgba(16,185,129,0.1)",
                                            color: "#10B981",
                                            border: "1px solid rgba(16,185,129,0.25)",
                                        }}
                                    >
                                        <HiCheckCircle className="text-sm" /> 100% Verified Buyers
                                    </span>
                                </div>
                            </div>

                            {/* Top Summary: Rating Score + Breakdown Bars */}
                            <div
                                className="grid grid-cols-1 md:grid-cols-12 gap-6 p-6 rounded-2xl mb-8"
                                style={{ background: "#151D2E", border: "1px solid #1E2D45" }}
                            >
                                {/* Left: Score */}
                                <div className="md:col-span-4 flex flex-col items-center justify-center text-center p-4 border-b md:border-b-0 md:border-r border-[#1E2D45]">
                                    <p
                                        className="text-5xl font-black mb-1"
                                        style={{ color: "#E8EDF5", fontFamily: "'Outfit', sans-serif" }}
                                    >
                                        {averageRating > 0 ? averageRating.toFixed(1) : "0.0"}
                                    </p>
                                    <div className="flex items-center gap-1 mb-2">
                                        {[1, 2, 3, 4, 5].map((s) => (
                                            <HiStar
                                                key={s}
                                                className="text-lg"
                                                style={{
                                                    color: s <= Math.round(averageRating) ? "#F59E0B" : "#1E2D45",
                                                }}
                                            />
                                        ))}
                                    </div>
                                    <p className="text-xs" style={{ color: "#7A8BA3" }}>
                                        Based on{" "}
                                        <span className="font-semibold text-[#E8EDF5]">
                                            {totalReviews} {totalReviews === 1 ? "review" : "reviews"}
                                        </span>
                                    </p>
                                </div>

                                {/* Right: Breakdown bars */}
                                <div className="md:col-span-8 flex flex-col justify-center space-y-2">
                                    {ratingDistribution.map(({ star, count, percentage }) => (
                                        <div key={star} className="flex items-center gap-3 text-xs">
                                            <span className="w-12 font-medium shrink-0 flex items-center gap-1" style={{ color: "#CAD5E2" }}>
                                                <span>{star}</span>
                                                <HiStar className="text-xs text-[#F59E0B]" />
                                            </span>
                                            <div
                                                className="flex-1 h-2 rounded-full overflow-hidden"
                                                style={{ background: "#0F1623" }}
                                            >
                                                <div
                                                    className="h-full rounded-full transition-all duration-500"
                                                    style={{
                                                        width: `${percentage}%`,
                                                        background: star >= 4 ? "#10B981" : star === 3 ? "#F59E0B" : "#F04E37",
                                                    }}
                                                />
                                            </div>
                                            <span className="w-16 text-right font-mono text-[11px]" style={{ color: "#7A8BA3" }}>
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
                                        style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.25)" }}
                                    >
                                        <div
                                            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                                            style={{ background: "rgba(16,185,129,0.15)", color: "#10B981" }}
                                        >
                                            <HiCheckCircle className="text-xl" />
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-bold" style={{ color: "#10B981" }}>
                                                Review Submitted
                                            </h4>
                                            <p className="text-xs" style={{ color: "#7A8BA3" }}>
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
                                        style={{ background: "#151D2E", border: "1px solid rgba(16,185,129,0.3)" }}
                                    >
                                        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                                            <div className="flex items-center gap-2">
                                                <span
                                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold"
                                                    style={{ background: "rgba(16,185,129,0.12)", color: "#10B981", border: "1px solid rgba(16,185,129,0.25)" }}
                                                >
                                                    <HiCheckCircle className="text-sm" /> Verified Buyer
                                                </span>
                                                <h3 className="text-sm sm:text-base font-bold" style={{ color: "#E8EDF5" }}>
                                                    Write a Review for this Product
                                                </h3>
                                            </div>
                                            <span className="text-xs" style={{ color: "#7A8BA3" }}>
                                                Your verified review will be displayed publicly
                                            </span>
                                        </div>

                                        {/* Interactive Star Picker */}
                                        <div className="mb-4">
                                            <label className="block text-xs font-medium mb-1.5" style={{ color: "#CAD5E2" }}>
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
                                                                    style={{ color: active ? "#F59E0B" : "#1E2D45" }}
                                                                />
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                                <span className="text-xs font-semibold px-2 py-0.5 rounded ml-2" style={{ background: "#0F1623", color: "#F59E0B", border: "1px solid #1E2D45" }}>
                                                    {hoverRating || newRating} / 5 Stars
                                                </span>
                                            </div>
                                        </div>

                                        {/* Review Text */}
                                        <div className="mb-4">
                                            <label className="block text-xs font-medium mb-1.5" style={{ color: "#CAD5E2" }}>
                                                Your Feedback & Experience
                                            </label>
                                            <textarea
                                                rows={3}
                                                value={newComment}
                                                onChange={(e) => setNewComment(e.target.value)}
                                                placeholder="What do you think about the performance, thermals, build quality, or setup?"
                                                className="w-full px-4 py-3 rounded-xl text-sm transition-all focus:outline-none"
                                                style={{
                                                    background: "#0F1623",
                                                    color: "#E8EDF5",
                                                    border: "1px solid #1E2D45",
                                                    resize: "vertical",
                                                }}
                                                onFocus={(e) => (e.target.style.borderColor = "#4F8EF7")}
                                                onBlur={(e) => (e.target.style.borderColor = "#1E2D45")}
                                                required
                                            />
                                        </div>

                                        {/* Submit button */}
                                        <div className="flex justify-end">
                                            <button
                                                type="submit"
                                                disabled={submittingReview}
                                                className="px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
                                                style={{ background: "#4F8EF7", color: "#FFFFFF" }}
                                                onMouseEnter={(e) => !submittingReview && (e.currentTarget.style.background = "#3B7CE8")}
                                                onMouseLeave={(e) => !submittingReview && (e.currentTarget.style.background = "#4F8EF7")}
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
                                        style={{ background: "rgba(79,142,247,0.06)", border: "1px solid rgba(79,142,247,0.2)" }}
                                    >
                                        <div className="flex items-center gap-3.5">
                                            <div
                                                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                                                style={{ background: "rgba(79,142,247,0.15)", color: "#4F8EF7" }}
                                            >
                                                <HiLockClosed className="text-xl" />
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-bold" style={{ color: "#E8EDF5" }}>
                                                    Have you purchased this product?
                                                </h4>
                                                <p className="text-xs" style={{ color: "#7A8BA3" }}>
                                                    Only verified purchasers can submit reviews. Sign in to your account to leave your feedback.
                                                </p>
                                            </div>
                                        </div>
                                        <Link
                                            to="/login"
                                            className="px-4 py-2 rounded-xl text-xs font-bold transition-all"
                                            style={{ background: "#4F8EF7", color: "#FFFFFF" }}
                                        >
                                            Log In to Review
                                        </Link>
                                    </div>
                                )}

                                {/* State 4: Logged in but not a purchaser */}
                                {localStorage.getItem("token") && !eligibility.hasReviewed && !eligibility.canReview && (
                                    <div
                                        className="p-5 rounded-2xl flex items-center gap-3.5"
                                        style={{ background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.2)" }}
                                    >
                                        <div
                                            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                                            style={{ background: "rgba(245,158,11,0.15)", color: "#F59E0B" }}
                                        >
                                            <HiInformationCircle className="text-xl" />
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-bold" style={{ color: "#F59E0B" }}>
                                                Verified Buyers Only
                                            </h4>
                                            <p className="text-xs" style={{ color: "#7A8BA3" }}>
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
                                        style={{ background: "#151D2E", border: "1px dashed #1E2D45" }}
                                    >
                                        <HiAnnotation className="text-3xl text-[#7A8BA3]" />
                                        <h4 className="text-sm font-bold" style={{ color: "#E8EDF5" }}>
                                            No reviews yet
                                        </h4>
                                        <p className="text-xs max-w-sm" style={{ color: "#7A8BA3" }}>
                                            Be the first verified customer to purchase and share feedback on this hardware!
                                        </p>
                                    </div>
                                ) : (
                                    reviews.map((rev) => (
                                        <div
                                            key={rev._id}
                                            className="p-5 sm:p-6 rounded-2xl transition-all"
                                            style={{ background: "#151D2E", border: "1px solid #1E2D45" }}
                                        >
                                            <div className="flex items-start justify-between gap-4 flex-wrap mb-3">
                                                <div className="flex items-center gap-3">
                                                    <div
                                                        className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0"
                                                        style={{
                                                            background: "rgba(79,142,247,0.15)",
                                                            color: "#4F8EF7",
                                                            border: "1px solid rgba(79,142,247,0.25)",
                                                        }}
                                                    >
                                                        {rev.userName ? rev.userName.charAt(0).toUpperCase() : "U"}
                                                    </div>
                                                    <div>
                                                        <div className="flex items-center gap-2 flex-wrap">
                                                            <span className="text-sm font-bold" style={{ color: "#E8EDF5" }}>
                                                                {rev.userName}
                                                            </span>
                                                            <span
                                                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold"
                                                                style={{
                                                                    background: "rgba(16,185,129,0.12)",
                                                                    color: "#10B981",
                                                                    border: "1px solid rgba(16,185,129,0.25)",
                                                                }}
                                                            >
                                                                <HiCheckCircle className="text-xs" /> Verified Buyer
                                                            </span>
                                                        </div>
                                                        <span className="text-[11px]" style={{ color: "#7A8BA3" }}>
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
                                                                color: s <= rev.rating ? "#F59E0B" : "#1E2D45",
                                                            }}
                                                        />
                                                    ))}
                                                </div>
                                            </div>

                                            {/* Comment */}
                                            <p className="text-sm leading-relaxed" style={{ color: "#CAD5E2" }}>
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
                                style={{ background: "#0F1623", border: "1px solid #1E2D45" }}
                            >
                                <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <span
                                                className="w-2.5 h-2.5 rounded-full"
                                                style={{ background: "#4F8EF7" }}
                                            />
                                            <h2
                                                className="text-xl sm:text-2xl font-black"
                                                style={{ color: "#E8EDF5", fontFamily: "'Outfit', sans-serif" }}
                                            >
                                                {product.category
                                                    ? `More in ${product.category}`
                                                    : "Related Hardware"}
                                            </h2>
                                        </div>
                                        <p className="text-xs" style={{ color: "#7A8BA3" }}>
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
                                                background: "#151D2E",
                                                color: "#7A8BA3",
                                                border: "1px solid #1E2D45",
                                            }}
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.color = "#E8EDF5";
                                                e.currentTarget.style.borderColor = "#4F8EF7";
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.color = "#7A8BA3";
                                                e.currentTarget.style.borderColor = "#1E2D45";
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
                                                background: "#151D2E",
                                                color: "#7A8BA3",
                                                border: "1px solid #1E2D45",
                                            }}
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.color = "#E8EDF5";
                                                e.currentTarget.style.borderColor = "#4F8EF7";
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.color = "#7A8BA3";
                                                e.currentTarget.style.borderColor = "#1E2D45";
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
