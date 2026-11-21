import { useState, useEffect } from "react";  
import { useNavigate } from "react-router-dom";
import getFormattedPrice from "../utils/priceFormat.js";
import { getCartTotal } from "../utils/cart.js";
import { toast } from "react-hot-toast";
import axios from "axios";
import { HiX } from "react-icons/hi";

export default function CreateOrderModel(props) {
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
        
    const cart = Array.isArray(props.cart) ? props.cart : [];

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
            localStorage.removeItem("cart");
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
                        <span className="text-xs text-gray-500 font-medium">Total Amount</span>
                        <p className="text-base sm:text-xl font-bold text-gray-900 leading-tight">
                            {getFormattedPrice(getCartTotal(cart))}
                        </p>
                    </div>

                    <button 
                        type="button"
                        id="order-now-btn"
                        className="bg-[#4F8EF7] hover:bg-[#3B7EE8] active:scale-95 text-white px-6 sm:px-8 py-2.5 sm:py-3 rounded-xl font-bold text-sm sm:text-base transition-all shadow-md shadow-blue-500/25 cursor-pointer shrink-0"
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
                                        className="border border-gray-300 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#4F8EF7] focus:ring-1 focus:ring-[#4F8EF7]" 
                                    />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-semibold text-gray-700">Last Name <span className="text-red-500">*</span></label>
                                    <input 
                                        type="text" 
                                        placeholder="e.g. Doe" 
                                        value={lastName} 
                                        onChange={(e) => setLastName(e.target.value)} 
                                        className="border border-gray-300 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#4F8EF7] focus:ring-1 focus:ring-[#4F8EF7]" 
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
                                    className="border border-gray-300 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#4F8EF7] focus:ring-1 focus:ring-[#4F8EF7]" 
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
                                    className="border border-gray-300 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#4F8EF7] focus:ring-1 focus:ring-[#4F8EF7]" 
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
                                        className="border border-gray-300 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#4F8EF7] focus:ring-1 focus:ring-[#4F8EF7]" 
                                    />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-semibold text-gray-700">State / Province <span className="text-red-500">*</span></label>
                                    <input 
                                        type="text" 
                                        placeholder="State / Province" 
                                        value={state} 
                                        onChange={(e) => setState(e.target.value)} 
                                        className="border border-gray-300 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#4F8EF7] focus:ring-1 focus:ring-[#4F8EF7]" 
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
                                        className="border border-gray-300 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#4F8EF7] focus:ring-1 focus:ring-[#4F8EF7]" 
                                    />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-semibold text-gray-700">Country <span className="text-red-500">*</span></label>
                                    <input 
                                        type="text" 
                                        placeholder="Country" 
                                        value={country} 
                                        onChange={(e) => setCountry(e.target.value)} 
                                        className="border border-gray-300 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#4F8EF7] focus:ring-1 focus:ring-[#4F8EF7]" 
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
                                    className="border border-gray-300 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#4F8EF7] focus:ring-1 focus:ring-[#4F8EF7]" 
                                />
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
