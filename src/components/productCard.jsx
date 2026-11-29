import { Link } from "react-router-dom"
import getFormattedPrice from "../utils/priceFormat";

export default function ProductCard({ product }) {

    const hasDiscount = product.labelledPrice > product.price;
    const discountPct = hasDiscount
        ? Math.round(((product.labelledPrice - product.price) / product.labelledPrice) * 100)
        : 0;

    return (
        <Link
            to={"/overview/" + product.productId}
            state={{ product }}
            className="group flex flex-col overflow-hidden rounded-2xl cursor-pointer"
            style={{
                background: "var(--color-bg-card)",
                border: "1px solid var(--color-border)",
                textDecoration: "none",
                transition: "transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease",
            }}
            onMouseEnter={e => {
                e.currentTarget.style.transform = "translateY(-6px)";
                e.currentTarget.style.boxShadow = "0 20px 50px rgba(0,0,0,0.5)";
                e.currentTarget.style.borderColor = "var(--color-brand-primary)";
            }}
            onMouseLeave={e => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "none";
                e.currentTarget.style.borderColor = "var(--color-border)";
            }}
        >
            {/* Image container */}
            <div
                className="relative w-full overflow-hidden"
                style={{ background: "var(--color-bg-surface)", aspectRatio: "1 / 1" }}
            >
                {/* Discount badge */}
                {hasDiscount && (
                    <span
                        className="absolute top-2.5 left-2.5 z-10 px-2 py-0.5 rounded-md text-xs font-bold"
                        style={{ background: "color-mix(in srgb, var(--color-danger) 15%, transparent)", color: "var(--color-danger)", border: "1px solid color-mix(in srgb, var(--color-danger) 30%, transparent)" }}
                    >
                        -{discountPct}%
                    </span>
                )}

                {/* Hover image (secondary) */}
                <img
                    src={product.images[1] || product.images[0]}
                    alt={product.name}
                    className="w-full h-full object-cover absolute inset-0"
                />
                {/* Primary image — fades out on hover */}
                <img
                    src={product.images[0]}
                    alt={product.name}
                    className="w-full h-full object-cover absolute inset-0 transition-opacity duration-500 group-hover:opacity-0"
                />
            </div>

            {/* Info */}
            <div className="flex flex-col gap-2 p-4">
                <p
                    className="text-sm font-semibold line-clamp-2"
                    style={{ color: "var(--color-text-primary)", lineHeight: 1.4 }}
                >
                    {product.name}
                </p>

                {/* Brand tag */}
                {product.brand && (
                    <span className="text-xs" style={{ color: "var(--color-text-muted)" }}>{product.brand}</span>
                )}

                {/* Pricing */}
                <div className="flex flex-col mt-auto gap-0.5">
                    {hasDiscount && (
                        <span className="text-xs line-through" style={{ color: "var(--color-text-muted)" }}>
                            {getFormattedPrice(product.labelledPrice)}
                        </span>
                    )}
                    <span className="text-base font-bold" style={{ color: "var(--color-success)" }}>
                        {getFormattedPrice(product.price)}
                    </span>
                </div>
            </div>
        </Link>
    );
}