import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import getFormattedPrice from "../utils/priceFormat.js";
import { getCartTotal, clearCart } from "../utils/cart.js";
import { toast } from "react-hot-toast";
import axios from "axios";
import { HiX, HiTruck, HiCreditCard, HiCheckCircle } from "react-icons/hi";
import { useSettings } from "../context/settingsContext.jsx";

export default function CreateOrderModel(props) {
    const { settings } = useSettings();
    const [isModelOpen, setIsModelOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const navigate = useNavigate();

    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [addressLineOne, setAddressLineOne] = useState("");
    const [addressLineTwo, setAddressLineTwo] = useState("");
    const [city, setCity] = useState("");
    const [state, setState] = useState("");
    const [postalCode, setPostalCode] = useState("");
    const [phone, setPhone] = useState("");
    const [country, setCountry] = useState("");

    const [deliveryOption, setDeliveryOption] = useState("standard");
    const [paymentMethod, setPaymentMethod] = useState("cod");

    useEffect(() => {
        if (settings) {
            if (settings.codEnabled) setPaymentMethod("cod");
            else if (settings.onlineCardEnabled) setPaymentMethod("card");
            else if (settings.bankTransferEnabled) setPaymentMethod("bank");
        }
    }, [settings]);

    const cart = Array.isArray(props.cart) ? props.cart : [];
    const isBuyNow = Boolean(props.isBuyNow);

    const subtotal = getCartTotal(cart);
    const freeThreshold = settings?.freeShippingThreshold ?? 75000;
    const isFreeStandard = subtotal >= freeThreshold;
    const standardFee = isFreeStandard ? 0 : (settings?.standardShippingFee ?? 500);
    const expressFee = settings?.expressShippingFee ?? 1500;
    const shippingFee = deliveryOption === "express" ? expressFee : standardFee;
    const codSurcharge = paymentMethod === "cod" && settings?.codFee ? Number(settings.codFee) : 0;
    const grandTotal = subtotal + shippingFee + codSurcharge;

    // Lock body scroll when modal is open on mobile
    useEffect(() => {
        if (isModelOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "unset";
        }
        return () => {
            document.body.style.overflow = "unset";
        };
    }, [isModelOpen]);

    async function createOrder() {
        if (!firstName.trim() || !lastName.trim() || !addressLineOne.trim() || !city.trim() || !state.trim() || !postalCode.trim() || !phone.trim() || !country.trim()) {
            toast.error("Please fill all the required fields");
            return;
        }

        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("You need to be logged in to place an order");
            navigate("/login");
            return;
        }

        try {
            setIsSubmitting(true);
            const data = {
                firstName: firstName.trim(),
                lastName: lastName.trim(),
                addressLineOne: addressLineOne.trim(),
                addressLineTwo: addressLineTwo.trim(),
                city: city.trim(),
                state: state.trim(),
                postalCode: postalCode.trim(),
                phone: phone.trim(),
                country: country.trim(),
                notes: `Delivery: ${deliveryOption === "express" ? "Express (" + (settings?.estimatedExpressDays || "24h") + ")" : "Standard (" + (settings?.estimatedStandardDays || "2-4 days") + ")"} | Payment: ${paymentMethod.toUpperCase()} | Subtotal: ${getFormattedPrice(subtotal)} | Shipping: ${shippingFee === 0 ? "FREE" : getFormattedPrice(shippingFee)} | Total: ${getFormattedPrice(grandTotal)}`,
                items: []
            };

            for (let i = 0; i < cart.length; i++) {
                const item = cart[i];
                data.items.push({
                    productId: item.product.productId,
                    quantity: item.quantity
                });
            }

            await axios.post(import.meta.env.VITE_API_URL + "/orders", data, {
                headers: {
                    "Authorization": "Bearer " + token
                }
            });

            toast.success("Order placed successfully!");
            setIsModelOpen(false);
            if (!isBuyNow) {
                clearCart();
            }
            navigate("/my-orders");

        } catch (error) {
            const errorMessage = error.response?.data?.message || "Failed to place order";
            toast.error(errorMessage);
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <>
            {/* Fixed Bottom Checkout Bar - Fully visible & accessible on all screens (mobile & desktop) */}
            <div
                className="w-full fixed bottom-0 left-0 right-0 z-50 border-t border-gray-200 bg-white/95 backdrop-blur-md shadow-[0_-8px_30px_rgba(0,0,0,0.1)] px-4 sm:px-6 py-3 sm:py-4"
                style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
            >
                <div className="w-full max-w-5xl mx-auto flex items-center justify-between gap-3">
                    <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                            <span className="text-xs text-gray-500 font-medium">Total Amount</span>
                            {isFreeStandard && (
                                <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                    FREE Delivery
                                </span>
                            )}
                        </div>
                        <p className="text-base sm:text-xl font-bold text-gray-900 leading-tight">
                            {getFormattedPrice(grandTotal)}
                        </p>
                    </div>

                    <button
                        type="button"
                        id="order-now-btn"
                        className="bg-[var(--color-brand-primary)] hover:bg-[var(--color-brand-primary-hover)] active:scale-95 text-white px-6 sm:px-8 py-2.5 sm:py-3 rounded-xl font-bold text-sm sm:text-base transition-all shadow-md shadow-blue-500/25 cursor-pointer shrink-0"
                        onClick={() => setIsModelOpen(true)}
                    >
                        Order Now
                    </button>
                </div>
            </div>

            {/* Shipping Details Modal - Responsive, properly scrollable on all mobile viewports */}
            {isModelOpen && (
                <div
                    className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm overflow-y-auto p-3 sm:p-4 md:p-6 flex items-start sm:items-center justify-center"
                    onClick={(e) => {
                        if (e.target === e.currentTarget && !isSubmitting) setIsModelOpen(false);
                    }}
                >
                    <div
                        className="relative z-[10000] w-full max-w-lg my-auto bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden pointer-events-auto border border-gray-100 transition-all"
                        style={{ maxHeight: "calc(100dvh - 2rem)" }}
                    >
                        {/* Modal Header (Pinned at top) */}
                        <div className="p-4 sm:p-5 border-b border-gray-100 flex items-center justify-between shrink-0 bg-white">
                            <div>
                                <h2 className="text-lg sm:text-xl font-bold text-gray-800">
                                    Shipping Details
                                </h2>
                                <p className="text-xs text-gray-500">
                                    Please enter your delivery address to proceed
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsModelOpen(false)}
                                disabled={isSubmitting}
                                className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
                                aria-label="Close modal"
                            >
                                <HiX className="text-lg" />
                            </button>
                        </div>

                        {/* Modal Form Body (Scrollable on small viewports) */}
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                createOrder();
                            }}
                            className="p-4 sm:p-6 overflow-y-auto flex-1 flex flex-col gap-3.5"
                            style={{ WebkitOverflowScrolling: "touch" }}
                        >
                            {/* First & Last Name */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-semibold text-gray-700">First Name <span className="text-red-500">*</span></label>
                                    <input
                                        type="text"
                                        placeholder="e.g. John"
                                        value={firstName}
                                        onChange={(e) => setFirstName(e.target.value)}
                                        className="border border-gray-300 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[var(--color-brand-primary)] focus:ring-1 focus:ring-[var(--color-brand-primary)]"
                                    />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-semibold text-gray-700">Last Name <span className="text-red-500">*</span></label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Doe"
                                        value={lastName}
                                        onChange={(e) => setLastName(e.target.value)}
                                        className="border border-gray-300 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[var(--color-brand-primary)] focus:ring-1 focus:ring-[var(--color-brand-primary)]"
                                    />
                                </div>
                            </div>

                            {/* Address Line 1 */}
                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-semibold text-gray-700">Address Line 1 <span className="text-red-500">*</span></label>
                                <input
                                    type="text"
                                    placeholder="Street address or P.O. Box"
                                    value={addressLineOne}
                                    onChange={(e) => setAddressLineOne(e.target.value)}
                                    className="border border-gray-300 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[var(--color-brand-primary)] focus:ring-1 focus:ring-[var(--color-brand-primary)]"
                                />
                            </div>

                            {/* Address Line 2 */}
                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-semibold text-gray-700">Address Line 2 <span className="text-gray-400 font-normal">(Optional)</span></label>
                                <input
                                    type="text"
                                    placeholder="Apartment, suite, unit, building, floor, etc."
                                    value={addressLineTwo}
                                    onChange={(e) => setAddressLineTwo(e.target.value)}
                                    className="border border-gray-300 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[var(--color-brand-primary)] focus:ring-1 focus:ring-[var(--color-brand-primary)]"
                                />
                            </div>

                            {/* City & State */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-semibold text-gray-700">City <span className="text-red-500">*</span></label>
                                    <input
                                        type="text"
                                        placeholder="City"
                                        value={city}
                                        onChange={(e) => setCity(e.target.value)}
                                        className="border border-gray-300 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[var(--color-brand-primary)] focus:ring-1 focus:ring-[var(--color-brand-primary)]"
                                    />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-semibold text-gray-700">State / Province <span className="text-red-500">*</span></label>
                                    <input
                                        type="text"
                                        placeholder="State / Province"
                                        value={state}
                                        onChange={(e) => setState(e.target.value)}
                                        className="border border-gray-300 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[var(--color-brand-primary)] focus:ring-1 focus:ring-[var(--color-brand-primary)]"
                                    />
                                </div>
                            </div>

                            {/* Postal Code & Country */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-semibold text-gray-700">Postal Code <span className="text-red-500">*</span></label>
                                    <input
                                        type="text"
                                        placeholder="Postal Code"
                                        value={postalCode}
                                        onChange={(e) => setPostalCode(e.target.value)}
                                        className="border border-gray-300 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[var(--color-brand-primary)] focus:ring-1 focus:ring-[var(--color-brand-primary)]"
                                    />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-semibold text-gray-700">Country <span className="text-red-500">*</span></label>
                                    <input
                                        type="text"
                                        placeholder="Country"
                                        value={country}
                                        onChange={(e) => setCountry(e.target.value)}
                                        className="border border-gray-300 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[var(--color-brand-primary)] focus:ring-1 focus:ring-[var(--color-brand-primary)]"
                                    />
                                </div>
                            </div>

                            {/* Phone */}
                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-semibold text-gray-700">Phone Number <span className="text-red-500">*</span></label>
                                <input
                                    type="tel"
                                    placeholder="+94 7X XXX XXXX"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    className="border border-gray-300 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[var(--color-brand-primary)] focus:ring-1 focus:ring-[var(--color-brand-primary)]"
                                />
                            </div>

                            {/* Delivery Method Selection */}
                            <div className="flex flex-col gap-1.5 pt-2 border-t border-gray-100">
                                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                                    <HiTruck className="text-sm text-[var(--color-brand-primary)]" /> Delivery Method
                                </label>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                    <div
                                        onClick={() => setDeliveryOption("standard")}
                                        className={`p-3 rounded-xl border flex flex-col justify-between cursor-pointer transition-all ${
                                            deliveryOption === "standard"
                                                ? "border-[var(--color-brand-primary)] bg-emerald-50/50 ring-1 ring-[var(--color-brand-primary)]"
                                                : "border-gray-200 hover:border-gray-300"
                                        }`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold text-gray-800">Standard Courier</span>
                                            <span className={`text-xs font-bold ${isFreeStandard ? "text-emerald-600" : "text-gray-700"}`}>
                                                {isFreeStandard ? "FREE" : getFormattedPrice(settings?.standardShippingFee ?? 500)}
                                            </span>
                                        </div>
                                        <span className="text-[11px] text-gray-500 mt-1">
                                            {settings?.estimatedStandardDays || "2 - 4 business days"}
                                        </span>
                                    </div>

                                    <div
                                        onClick={() => setDeliveryOption("express")}
                                        className={`p-3 rounded-xl border flex flex-col justify-between cursor-pointer transition-all ${
                                            deliveryOption === "express"
                                                ? "border-[var(--color-brand-primary)] bg-emerald-50/50 ring-1 ring-[var(--color-brand-primary)]"
                                                : "border-gray-200 hover:border-gray-300"
                                        }`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold text-gray-800">Express Courier</span>
                                            <span className="text-xs font-bold text-gray-700">
                                                {getFormattedPrice(settings?.expressShippingFee ?? 1500)}
                                            </span>
                                        </div>
                                        <span className="text-[11px] text-gray-500 mt-1">
                                            {settings?.estimatedExpressDays || "24 hours (Same-Day Colombo)"}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Payment Method Selection */}
                            <div className="flex flex-col gap-1.5 pt-2 border-t border-gray-100">
                                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                                    <HiCreditCard className="text-sm text-[var(--color-brand-primary)]" /> Payment Method
                                </label>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                    {settings?.codEnabled && (
                                        <div
                                            onClick={() => setPaymentMethod("cod")}
                                            className={`p-2.5 rounded-xl border flex flex-col items-center text-center cursor-pointer transition-all ${
                                                paymentMethod === "cod"
                                                    ? "border-[var(--color-brand-primary)] bg-emerald-50/50 ring-1 ring-[var(--color-brand-primary)]"
                                                    : "border-gray-200 hover:border-gray-300"
                                            }`}
                                        >
                                            <span className="text-xs font-bold text-gray-800">Cash on Delivery</span>
                                            <span className="text-[10px] text-gray-500 mt-0.5">
                                                {settings.codFee > 0 ? `+${getFormattedPrice(settings.codFee)} fee` : "Pay upon receipt"}
                                            </span>
                                        </div>
                                    )}

                                    {settings?.bankTransferEnabled && (
                                        <div
                                            onClick={() => setPaymentMethod("bank")}
                                            className={`p-2.5 rounded-xl border flex flex-col items-center text-center cursor-pointer transition-all ${
                                                paymentMethod === "bank"
                                                    ? "border-amber-500 bg-amber-50/50 ring-1 ring-amber-500"
                                                    : "border-gray-200 hover:border-gray-300"
                                            }`}
                                        >
                                            <span className="text-xs font-bold text-gray-800">Bank Transfer</span>
                                            <span className="text-[10px] text-gray-500 mt-0.5">Wire deposit</span>
                                        </div>
                                    )}

                                    {settings?.onlineCardEnabled && (
                                        <div
                                            onClick={() => setPaymentMethod("card")}
                                            className={`p-2.5 rounded-xl border flex flex-col items-center text-center cursor-pointer transition-all ${
                                                paymentMethod === "card"
                                                    ? "border-emerald-600 bg-emerald-50/50 ring-1 ring-emerald-600"
                                                    : "border-gray-200 hover:border-gray-300"
                                            }`}
                                        >
                                            <span className="text-xs font-bold text-gray-800">Card Payment</span>
                                            <span className="text-[10px] text-gray-500 mt-0.5">Visa / Mastercard</span>
                                        </div>
                                    )}
                                </div>

                                {/* Bank Wire Details Box */}
                                {paymentMethod === "bank" && settings?.bankTransferEnabled && (
                                    <div className="mt-1.5 p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-xs space-y-1">
                                        <p className="font-bold text-amber-900">Direct Bank Deposit Details:</p>
                                        <p className="text-gray-700">Bank: <strong className="text-gray-900">{settings.bankName}</strong></p>
                                        <p className="text-gray-700">Account No: <strong className="text-gray-900">{settings.accountNumber}</strong></p>
                                        <p className="text-gray-700">Account Name: <strong className="text-gray-900">{settings.accountName}</strong></p>
                                        <p className="text-gray-700">Branch: <strong className="text-gray-900">{settings.branchName}</strong></p>
                                    </div>
                                )}
                            </div>

                            {/* Order Total Breakdown */}
                            <div className="mt-2 p-3 rounded-xl bg-gray-50 border border-gray-200 text-xs space-y-1.5">
                                <div className="flex justify-between text-gray-600">
                                    <span>Items Subtotal</span>
                                    <span>{getFormattedPrice(subtotal)}</span>
                                </div>
                                <div className="flex justify-between text-gray-600">
                                    <span>Delivery Fee ({deliveryOption === "express" ? "Express" : "Standard"})</span>
                                    <span className={shippingFee === 0 ? "text-emerald-600 font-bold" : ""}>
                                        {shippingFee === 0 ? "FREE" : getFormattedPrice(shippingFee)}
                                    </span>
                                </div>
                                {codSurcharge > 0 && (
                                    <div className="flex justify-between text-gray-600">
                                        <span>COD Surcharge</span>
                                        <span>{getFormattedPrice(codSurcharge)}</span>
                                    </div>
                                )}
                                <div className="flex justify-between font-bold text-sm text-gray-900 pt-1.5 border-t border-gray-200">
                                    <span>Total Payable</span>
                                    <span className="text-[var(--color-brand-primary)]">{getFormattedPrice(grandTotal)}</span>
                                </div>
                            </div>
                        </form>

                        {/* Modal Footer (Pinned at bottom of modal) */}
                        <div
                            className="p-4 sm:p-5 border-t border-gray-100 bg-gray-50 flex items-center justify-between gap-3 shrink-0"
                            style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
                        >
                            <button
                                type="button"
                                className="px-4 py-2.5 rounded-xl text-sm font-semibold text-gray-600 hover:text-gray-900 hover:bg-gray-200 transition-colors cursor-pointer"
                                onClick={() => setIsModelOpen(false)}
                                disabled={isSubmitting}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                className="bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-md shadow-emerald-600/20 flex items-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                                onClick={createOrder}
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? (
                                    <>
                                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                        Placing Order...
                                    </>
                                ) : (
                                    "Place Order"
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
