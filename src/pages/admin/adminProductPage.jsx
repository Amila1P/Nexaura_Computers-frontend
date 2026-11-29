import { Link } from "react-router-dom";
import { FaPlus } from "react-icons/fa6";
import { BiEdit } from "react-icons/bi";
import { HiCube } from "react-icons/hi";
import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import LoadingAnimation from "../../components/loadingAnimation.jsx";
import ProductDeleteModal from "../../components/productDeleteModal.jsx";

export default function AdminProductPage() {

    /* ══ LOGIC — unchanged ══ */
    const [products,           setProducts]           = useState([]);
    const [isProductAreLoaded, setIsProductAreLoaded] = useState(false);

    useEffect(() => {
        if (!isProductAreLoaded) {
            const token = localStorage.getItem("token");
            axios.get(import.meta.env.VITE_API_URL + "/products", {
                headers: { "Authorization": "Bearer " + token }
            }).then(response => {
                setProducts(Array.isArray(response.data) ? response.data : []);
                setIsProductAreLoaded(true);
            }).catch(error => {
                console.log(error);
            });
        }
    }, [isProductAreLoaded]);

    const handleToggleFeatured = async (product) => {
        const isCurrentlyFeatured = Boolean(product.isFeatured);

        // Strict limit: Maximum 5 featured products
        if (!isCurrentlyFeatured) {
            const currentFeaturedCount = products.filter(p => Boolean(p.isFeatured)).length;
            if (currentFeaturedCount >= 5) {
                toast.error("You can only feature up to 5 products in the slideshow.");
                return;
            }
        }

        const token = localStorage.getItem("token");
        const newFeaturedState = !isCurrentlyFeatured;

        // Optimistic UI state update
        setProducts(prevProducts =>
            prevProducts.map(p =>
                p.productId === product.productId ? { ...p, isFeatured: newFeaturedState } : p
            )
        );

        try {
            await axios.put(
                `${import.meta.env.VITE_API_URL}/products/${product.productId}`,
                { isFeatured: newFeaturedState },
                { headers: { Authorization: "Bearer " + token } }
            );
            toast.success(
                newFeaturedState
                    ? `"${product.name}" added to slideshow (Max 5)`
                    : `"${product.name}" removed from slideshow`
            );
        } catch (error) {
            // Revert state if the request fails
            setProducts(prevProducts =>
                prevProducts.map(p =>
                    p.productId === product.productId ? { ...p, isFeatured: isCurrentlyFeatured } : p
                )
            );
            toast.error(error?.response?.data?.message || "Failed to update featured status");
        }
    };
    /* ══ end LOGIC ══ */

    return (
        <div className="w-full min-h-full p-6" style={{ background: "var(--color-bg-main)" }}>

            {/* ── Page header ── */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                            style={{ background: "color-mix(in srgb, var(--color-brand-primary) 12%, transparent)", border: "1px solid color-mix(in srgb, var(--color-brand-primary) 20%, transparent)" }}>
                            <HiCube className="text-lg" style={{ color: "var(--color-brand-primary)" }} />
                        </div>
                        <h1 className="text-2xl font-black" style={{ color: "var(--color-text-primary)", fontFamily: "'Outfit', sans-serif" }}>
                            Products
                        </h1>
                    </div>
                    <p className="text-sm pl-12" style={{ color: "var(--color-text-muted)" }}>
                        {products.length} product{products.length !== 1 ? "s" : ""} in the catalogue
                    </p>
                </div>

                {/* Add product button */}
                <Link to="/admin/add-products" className="btn-primary text-sm gap-2">
                    <FaPlus className="text-sm" /> Add Product
                </Link>
            </div>

            {/* ── Content ── */}
            {isProductAreLoaded ? (
                <>
                    {/* Table card */}
                    <div className="rounded-2xl overflow-hidden"
                        style={{ background: "var(--color-bg-surface)", border: "1px solid var(--color-border)" }}>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr style={{ background: "var(--color-bg-card)", borderBottom: "1px solid var(--color-border)" }}>
                                        {["", "ID", "Name", "Category", "Brand", "Price", "Stock", "Status", "Featured", "Actions"].map(h => (
                                            <th key={h}
                                                className="text-left px-4 py-3.5 text-xs font-bold uppercase tracking-wider whitespace-nowrap"
                                                style={{ color: "var(--color-text-muted)" }}>
                                                {h === "Featured" ? `Featured (${products.filter(p => p.isFeatured).length}/5)` : h}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {Array.isArray(products) && products.map((item, idx) => (
                                        <tr
                                            key={item.productId}
                                            className="transition-colors duration-150"
                                            style={{
                                                borderBottom: "1px solid var(--color-border)",
                                                background: idx % 2 === 0 ? "transparent" : "color-mix(in srgb, var(--color-bg-card) 40%, transparent)",
                                            }}
                                            onMouseEnter={e => e.currentTarget.style.background = "color-mix(in srgb, var(--color-brand-primary) 4%, transparent)"}
                                            onMouseLeave={e => e.currentTarget.style.background = idx % 2 === 0 ? "transparent" : "color-mix(in srgb, var(--color-bg-card) 40%, transparent)"}
                                        >
                                            {/* Thumbnail */}
                                            <td className="px-4 py-3">
                                                <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0"
                                                    style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)" }}>
                                                    <img
                                                        src={item.images?.[0] || "/placeholder.png"}
                                                        alt={item.name}
                                                        className="w-full h-full object-cover"
                                                    />
                                                </div>
                                            </td>

                                            {/* Product ID */}
                                            <td className="px-4 py-3">
                                                <span className="text-xs font-mono font-semibold px-2 py-1 rounded-md"
                                                    style={{ background: "color-mix(in srgb, var(--color-border) 60%, transparent)", color: "var(--color-brand-primary)" }}>
                                                    {item.productId}
                                                </span>
                                            </td>

                                            {/* Name */}
                                            <td className="px-4 py-3" style={{ maxWidth: "200px" }}>
                                                <p className="text-sm font-semibold line-clamp-2" style={{ color: "var(--color-text-primary)" }}>
                                                    {item.name}
                                                </p>
                                                {item.model && (
                                                    <p className="text-xs mt-0.5" style={{ color: "var(--color-text-muted)" }}>{item.model}</p>
                                                )}
                                            </td>

                                            {/* Category */}
                                            <td className="px-4 py-3">
                                                <span className="text-xs font-semibold px-2.5 py-1 rounded-lg"
                                                    style={{ background: "color-mix(in srgb, var(--color-brand-secondary) 10%, transparent)", color: "var(--color-brand-secondary)", border: "1px solid color-mix(in srgb, var(--color-brand-secondary) 20%, transparent)" }}>
                                                    {item.category}
                                                </span>
                                            </td>

                                            {/* Brand */}
                                            <td className="px-4 py-3 text-sm" style={{ color: "var(--color-text-muted)" }}>
                                                {item.brand || "—"}
                                            </td>

                                            {/* Price */}
                                            <td className="px-4 py-3">
                                                <p className="text-sm font-bold" style={{ color: "var(--color-success)" }}>
                                                    LKR {Number(item.price).toLocaleString()}
                                                </p>
                                                {item.labelledPrice > item.price && (
                                                    <p className="text-xs line-through" style={{ color: "var(--color-danger)" }}>
                                                        LKR {Number(item.labelledPrice).toLocaleString()}
                                                    </p>
                                                )}
                                            </td>

                                            {/* Stock */}
                                            <td className="px-4 py-3">
                                                <span className="text-sm font-semibold"
                                                    style={{ color: item.stock > 10 ? "var(--color-success)" : item.stock > 0 ? "var(--color-warning)" : "var(--color-danger)" }}>
                                                    {item.stock}
                                                </span>
                                            </td>

                                            {/* Availability */}
                                            <td className="px-4 py-3">
                                                {item.availability || item.isAvailable ? (
                                                    <span className="text-xs font-bold px-2.5 py-1 rounded-lg"
                                                        style={{ background: "color-mix(in srgb, var(--color-success) 10%, transparent)", color: "var(--color-success)", border: "1px solid color-mix(in srgb, var(--color-success) 20%, transparent)" }}>
                                                        In Stock
                                                    </span>
                                                ) : (
                                                    <span className="text-xs font-bold px-2.5 py-1 rounded-lg"
                                                        style={{ background: "color-mix(in srgb, var(--color-danger) 10%, transparent)", color: "var(--color-danger)", border: "1px solid color-mix(in srgb, var(--color-danger) 20%, transparent)" }}>
                                                        Out of Stock
                                                    </span>
                                                )}
                                            </td>

                                            {/* Featured in Hero Slideshow */}
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleToggleFeatured(item)}
                                                        className="relative inline-flex items-center h-6 rounded-full w-11 transition-colors duration-200 focus:outline-none cursor-pointer"
                                                        style={{
                                                            background: item.isFeatured ? "var(--color-brand-primary)" : "var(--color-border)",
                                                            border: item.isFeatured ? "1px solid var(--color-brand-primary)" : "1px solid var(--color-border-muted)"
                                                        }}
                                                        title={item.isFeatured ? "Featured in Slideshow (Click to remove)" : "Click to feature in Slideshow (Max 5)"}
                                                    >
                                                        <span
                                                            className={`inline-block w-4 h-4 transform transition-transform duration-200 bg-white rounded-full shadow-md ${
                                                                item.isFeatured ? "translate-x-6" : "translate-x-1"
                                                            }`}
                                                        />
                                                    </button>
                                                    <span className="text-xs font-medium" style={{ color: item.isFeatured ? "var(--color-brand-primary)" : "var(--color-text-muted)" }}>
                                                        {item.isFeatured ? "Featured" : "No"}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Actions */}
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-2">
                                                    <ProductDeleteModal
                                                        product={item}
                                                        refresh={() => setIsProductAreLoaded(false)}
                                                    />
                                                    <Link
                                                        to="/admin/edit-products"
                                                        state={item}
                                                        className="flex items-center justify-center w-8 h-8 rounded-lg transition-all duration-200"
                                                        style={{ background: "color-mix(in srgb, var(--color-brand-primary) 10%, transparent)", color: "var(--color-brand-primary)", border: "1px solid color-mix(in srgb, var(--color-brand-primary) 20%, transparent)" }}
                                                        onMouseEnter={e => { e.currentTarget.style.background = "color-mix(in srgb, var(--color-brand-primary) 20%, transparent)"; }}
                                                        onMouseLeave={e => { e.currentTarget.style.background = "color-mix(in srgb, var(--color-brand-primary) 10%, transparent)"; }}
                                                        title="Edit product"
                                                    >
                                                        <BiEdit className="text-base" />
                                                    </Link>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Empty state */}
                        {products.length === 0 && (
                            <div className="flex flex-col items-center justify-center py-20 gap-3">
                                <span className="text-5xl">📦</span>
                                <p className="font-semibold" style={{ color: "var(--color-text-primary)" }}>No products yet</p>
                                <p className="text-sm" style={{ color: "var(--color-text-muted)" }}>Add your first product to get started.</p>
                                <Link to="/admin/add-products" className="btn-primary mt-2 text-sm">
                                    <FaPlus /> Add Product
                                </Link>
                            </div>
                        )}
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
