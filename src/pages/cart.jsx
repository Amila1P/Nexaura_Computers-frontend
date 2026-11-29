import { useState } from "react";
import { getCart, getCartTotal, saveCart } from "../utils/cart.js";
import getFormattedPrice from "../utils/priceFormat.js";
import { Link } from "react-router-dom";
import { useSettings } from "../context/settingsContext.jsx";

export default function CartPage() {
    const { settings } = useSettings();
    const [cart, setCart] = useState(() => getCart() || []);

    if (!cart || cart.length === 0) {
        return (
            <div className="w-full h-full min-h-[60vh] overflow-y-auto bg-white p-6 flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center text-3xl mb-4">
                    🛒
                </div>
                <h1 className="text-2xl font-bold text-gray-800 mb-2">Your Cart is Empty</h1>
                <p className="text-sm text-gray-500 mb-6 max-w-sm">
                    You haven't added any items to your shopping cart yet.
                </p>
                <Link to="/products" className="bg-[var(--color-brand-primary)] hover:bg-[var(--color-brand-primary-hover)] text-white px-6 py-2.5 rounded-xl font-semibold text-sm transition-colors shadow-md shadow-blue-500/20">
                    Browse Products
                </Link>
            </div>
        );
    }

    return (
        <div className="w-full h-full overflow-y-auto bg-white p-4 sm:p-5 md:p-6 pb-40">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-5 sm:mb-6">
                Your Cart
            </h1>

            <div className="w-full max-w-5xl mx-auto flex flex-col gap-4">

                {cart.length > 0 && settings?.freeShippingThreshold > 0 && (
                    <div
                        className="w-full p-3 sm:p-4 rounded-xl border flex items-center justify-between flex-wrap gap-2 text-xs sm:text-sm font-semibold"
                        style={{
                            background: getCartTotal(cart) >= settings.freeShippingThreshold ? "color-mix(in srgb, var(--color-success) 8%, transparent)" : "color-mix(in srgb, var(--color-brand-primary) 8%, transparent)",
                            borderColor: getCartTotal(cart) >= settings.freeShippingThreshold ? "color-mix(in srgb, var(--color-success) 25%, transparent)" : "color-mix(in srgb, var(--color-brand-primary) 25%, transparent)",
                            color: getCartTotal(cart) >= settings.freeShippingThreshold ? "var(--color-success)" : "var(--color-brand-primary)"
                        }}
                    >
                        <div className="flex items-center gap-2">
                            <span className="text-base">🚚</span>
                            <span>
                                {getCartTotal(cart) >= settings.freeShippingThreshold
                                    ? "Congratulations! Your order qualifies for FREE Standard Delivery."
                                    : `Add ${getFormattedPrice(settings.freeShippingThreshold - getCartTotal(cart))} more to get FREE Standard Delivery!`}
                            </span>
                        </div>
                        <span className="text-[11px] font-normal text-gray-500">
                            Threshold: {getFormattedPrice(settings.freeShippingThreshold)}
                        </span>
                    </div>
                )}

                {
                    cart.map(
                        (item) => {
                            return (
                                <div
                                    key={item.product.productId}
                                    className="w-full min-h-44 bg-white flex flex-wrap lg:flex-nowrap items-center rounded-xl border border-gray-200 px-3 sm:px-5 lg:px-6 py-4 sm:py-5 shadow-sm"
                                >

                                    <div className="w-24 sm:w-32 lg:w-40 h-24 sm:h-28 lg:h-32 flex items-center justify-center shrink-0">
                                        <img
                                            src={item.product.image}
                                            alt={item.product.productName}
                                            className="w-full h-full object-contain"
                                        />
                                    </div>

                                    <div className="flex-1 min-w-0 h-auto lg:h-full flex flex-col justify-center pl-3 sm:pl-5 lg:pl-6 gap-1 text-left">
                                        <h2 className="text-base sm:text-lg lg:text-xl font-semibold text-gray-800 break-words">
                                            {item.product.productName}
                                        </h2>

                                        <p className="text-xs sm:text-sm text-gray-500 break-words">
                                            {item.product.productId}
                                        </p>

                                        <div className="flex items-center justify-between lg:block mt-1 sm:mt-2">

                                            <p className="text-sm sm:text-base lg:text-lg font-semibold text-gray-700">
                                                {getFormattedPrice(item.product.price)}
                                            </p>

                                            <div className="flex lg:hidden items-center border border-gray-300 rounded-full overflow-hidden">
                                                <button
                                                    className="w-8 sm:w-9 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-100 text-base sm:text-lg"
                                                    onClick={() => {

                                                        if (item.quantity <= 1) {
                                                            return;
                                                        }

                                                        const updatedCart = cart.map(
                                                            cartItem => {
                                                                if (
                                                                    cartItem.product.productId ===
                                                                    item.product.productId
                                                                ) {
                                                                    return {
                                                                        ...cartItem,
                                                                        quantity: cartItem.quantity - 1
                                                                    };
                                                                }

                                                                return cartItem;
                                                            }
                                                        );

                                                        setCart(updatedCart);

                                                        saveCart(updatedCart);
                                                    }}
                                                >
                                                    -
                                                </button>

                                                <span className="w-8 sm:w-9 h-8 flex items-center justify-center text-gray-700 font-medium text-sm">
                                                    {item.quantity}
                                                </span>

                                                <button
                                                    className="w-8 sm:w-9 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-100 text-base sm:text-lg"
                                                    onClick={() => {

                                                        const updatedCart = cart.map(
                                                            cartItem => {
                                                                if (
                                                                    cartItem.product.productId ===
                                                                    item.product.productId
                                                                ) {
                                                                    return {
                                                                        ...cartItem,
                                                                        quantity: cartItem.quantity + 1
                                                                    };
                                                                }

                                                                return cartItem;
                                                            }
                                                        );

                                                        setCart(updatedCart);

                                                        saveCart(updatedCart);
                                                    }}
                                                >
                                                    +
                                                </button>
                                            </div>

                                        </div>

                                        <button
                                            className="text-xs sm:text-sm text-red-500 hover:text-red-700 font-medium w-fit mt-1"
                                            onClick={() => {
                                                const updatedCart = cart.filter(
                                                    cartItem =>
                                                        cartItem.product.productId !==
                                                        item.product.productId
                                                );

                                                setCart(updatedCart);

                                                saveCart(updatedCart);
                                            }}
                                        >
                                            Remove
                                        </button>
                                    </div>

                                    <div className="hidden lg:flex flex-col items-center justify-center gap-3 px-6">

                                        <div className="flex items-center border border-gray-300 rounded-full overflow-hidden">

                                            <button
                                                className="w-10 h-9 flex items-center justify-center text-gray-500 hover:bg-gray-100 text-lg"
                                                onClick={() => {

                                                    if (item.quantity <= 1) {
                                                        return;
                                                    }

                                                    const updatedCart = cart.map(
                                                        cartItem => {
                                                            if (
                                                                cartItem.product.productId ===
                                                                item.product.productId
                                                            ) {
                                                                return {
                                                                    ...cartItem,
                                                                    quantity: cartItem.quantity - 1
                                                                };
                                                            }

                                                            return cartItem;
                                                        }
                                                    );

                                                    setCart(updatedCart);

                                                    saveCart(updatedCart);
                                                }}
                                            >
                                                -
                                            </button>

                                            <span className="w-10 h-9 flex items-center justify-center text-gray-700 font-medium">
                                                {item.quantity}
                                            </span>

                                            <button
                                                className="w-10 h-9 flex items-center justify-center text-gray-500 hover:bg-gray-100 text-lg"
                                                onClick={() => {

                                                    const updatedCart = cart.map(
                                                        cartItem => {
                                                            if (
                                                                cartItem.product.productId ===
                                                                item.product.productId
                                                            ) {
                                                                return {
                                                                    ...cartItem,
                                                                    quantity: cartItem.quantity + 1
                                                                };
                                                            }

                                                            return cartItem;
                                                        }
                                                    );

                                                    setCart(updatedCart);

                                                    saveCart(updatedCart);
                                                }}
                                            >
                                                +
                                            </button>

                                        </div>

                                    </div>

                                    <div className="w-full lg:w-44 flex items-center justify-center lg:justify-end pl-0 lg:pl-4 mt-3 lg:mt-0">
                                        <p className="text-lg sm:text-xl font-semibold text-gray-800">
                                            {getFormattedPrice(
                                                item.product.price * item.quantity
                                            )}
                                        </p>
                                    </div>

                                </div>
                            );
                        }
                    )
                }

                <div className="w-full fixed bottom-[82px] lg:bottom-0 left-0 right-0 z-40 border-t border-gray-200 bg-white/95 backdrop-blur-sm shadow-[0_-8px_30px_rgba(0,0,0,0.08)]">
                    <div className="w-full max-w-5xl mx-auto px-4 sm:px-5 lg:px-6 py-3 sm:py-4 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-0">
                        <p className="text-base sm:text-lg font-semibold text-gray-800">
                            Total: {getFormattedPrice(getCartTotal(cart))}
                        </p>

                        <Link
                            to="/checkout"
                            className="w-full sm:w-auto text-center bg-[var(--color-brand-primary)] hover:bg-[var(--color-brand-primary-hover)] text-white font-bold py-2 px-6 rounded"
                        >
                            Checkout
                        </Link>
                    </div>
                </div>

            </div>

        </div>
    );
}