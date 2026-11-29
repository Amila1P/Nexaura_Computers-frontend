import { FaEyeSlash, FaHome, FaPhone } from "react-icons/fa";
import { useState } from "react";
import toast from "react-hot-toast";
import axios from "axios";
import getFormattedPrice from "../utils/priceFormat.js";
import api from "../utils/api.js";

export default function OrderDetailsModal({order, refresh}){

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [notes, setNotes] = useState(order.notes);
    const [status, setStatus] = useState(order.status);
    const [isUpdating, setIsUpdating] = useState(false);

    //const product = props.product;
    //const refresh = props.refresh;

    async function updateOrder(){
        const token = localStorage.getItem('token');
        setIsUpdating(true);
        try{
            await api.put(`/orders/` + order.orderId, {
                status: status,
                notes: notes
            }, {
                headers:{
                "Authorization": "Bearer " + token
                }
            })
            toast.success("Order updated successfully");
            refresh();
            setIsUpdating(false);
            
        }catch(error){
            console.error("Error updating order:", error);
            toast.error("Error updating order");
            setIsUpdating(false);
        }

    }

    return (
        <>
            <button
                onClick={() => setIsModalOpen(true)}
                className="flex items-center justify-center w-8 h-8 rounded-lg transition-all duration-200"
                style={{
                    background: "color-mix(in srgb, var(--color-brand-primary) 10%, transparent)",
                    color: "var(--color-brand-primary)",
                    border: "1px solid color-mix(in srgb, var(--color-brand-primary) 25%, transparent)",
                    cursor: "pointer",
                }}
                onMouseEnter={e => { e.currentTarget.style.background = "color-mix(in srgb, var(--color-brand-primary) 22%, transparent)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "color-mix(in srgb, var(--color-brand-primary) 10%, transparent)"; }}
                title="View Order Details"
                aria-label="View Order Details"
            >
                <FaEyeSlash className="text-base" />
            </button>

            {isModalOpen && (
                <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex justify-center items-center p-4 animate-fade-in">
                    <div
                        className="w-full max-w-3xl rounded-2xl shadow-2xl flex flex-col overflow-hidden relative"
                        style={{
                            background: "var(--color-bg-surface)",
                            border: "1px solid var(--color-border)",
                            maxHeight: "90vh",
                        }}
                    >
                        {/* Close Button */}
                        <button 
                            className="absolute top-4 right-4 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] p-2 rounded-xl transition-colors cursor-pointer z-10" 
                            style={{ background: "color-mix(in srgb, var(--color-border) 60%, transparent)" }}
                            onClick={() => setIsModalOpen(false)}
                            aria-label="Close modal"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>

                        {/* Header section (Order Info) */}
                        <div className="px-6 py-5 flex flex-col gap-4 border-b shrink-0" style={{ background: "var(--color-bg-card)", borderColor: "var(--color-border)" }}>
                            <div>
                                <h2 className="text-2xl font-bold" style={{ color: "var(--color-text-primary)", fontFamily: "'Outfit', sans-serif" }}>
                                    Order #{order.orderId}
                                </h2>
                                <div className="flex flex-wrap items-center gap-2 mt-2">
                                    <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-mono font-semibold"
                                        style={{ background: "color-mix(in srgb, var(--color-brand-primary) 15%, transparent)", color: "var(--color-brand-primary)", border: "1px solid color-mix(in srgb, var(--color-brand-primary) 30%, transparent)" }}>
                                        {order.email}
                                    </span>
                                    <span className="text-xs px-2.5 py-1 rounded-md flex items-center gap-1.5"
                                        style={{ background: "var(--color-bg-elevated)", color: "var(--color-text-primary)", border: "1px solid var(--color-border)" }}>
                                        <FaPhone className="text-xs" style={{ color: "var(--color-text-muted)" }} /> 
                                        {order.phone}
                                    </span>
                                    <span className="text-xs px-2.5 py-1 rounded-md"
                                        style={{ background: "var(--color-bg-elevated)", color: "var(--color-text-muted)", border: "1px solid var(--color-border)" }}>
                                        {new Date(order.date).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                                    </span>
                                </div>
                            </div>

                            <div className="flex p-3.5 rounded-xl items-start gap-3"
                                style={{ background: "var(--color-bg-surface)", border: "1px solid var(--color-border)" }}>
                                <div className="mt-0.5 shrink-0" style={{ color: "var(--color-brand-primary)" }}>
                                    <FaHome size={18} />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[11px] font-bold uppercase tracking-wider mb-0.5" style={{ color: "var(--color-text-muted)" }}>
                                        Delivery Address
                                    </span>
                                    <span className="text-sm font-semibold" style={{ color: "var(--color-text-primary)" }}>
                                        {order.firstName} {order.lastName}
                                    </span>
                                    <span className="text-xs mt-0.5" style={{ color: "var(--color-text-muted)" }}>
                                        {order.addressLineOne}{order.addressLineTwo ? `, ${order.addressLineTwo}` : ""}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Body section (Items List) */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-3" style={{ background: "var(--color-bg-main)" }}>
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--color-text-muted)" }}>
                                    Purchased Items ({order.items?.length || 0})
                                </h3>
                                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full"
                                    style={{ background: "color-mix(in srgb, var(--color-brand-primary) 12%, transparent)", color: "var(--color-brand-primary)" }}>
                                    Status: {order.status}
                                </span>
                            </div>

                            {order.items?.map((item, index) => (
                                <div key={index} className="flex items-center gap-4 p-3.5 rounded-xl transition-all"
                                    style={{ background: "var(--color-bg-surface)", border: "1px solid var(--color-border)" }}>
                                    {/* Item Image */}
                                    <img 
                                        src={item.image} 
                                        alt={item.name} 
                                        className="w-16 h-16 object-cover rounded-lg shrink-0" 
                                        style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)" }}
                                    />
                                    
                                    {/* Item Details */}
                                    <div className="flex-1 min-w-0">
                                        <h4 className="text-sm font-semibold truncate" style={{ color: "var(--color-text-primary)" }}>
                                            {item.name}
                                        </h4>
                                        <div className="flex items-center gap-3 mt-1.5 text-xs" style={{ color: "var(--color-text-muted)" }}>
                                            <span>Qty: <strong style={{ color: "var(--color-text-primary)" }}>{item.quantity}</strong></span>
                                            <span>Unit Price: <strong style={{ color: "var(--color-text-primary)" }}>{getFormattedPrice(item.price)}</strong></span>
                                        </div>
                                    </div>

                                    {/* Item Total */}
                                    <div className="text-right pl-4 shrink-0" style={{ borderLeft: "1px solid var(--color-border)" }}>
                                        <div className="text-[10px] uppercase font-bold" style={{ color: "var(--color-text-muted)" }}>Line Total</div>
                                        <div className="text-sm font-bold mt-0.5" style={{ color: "var(--color-success)" }}>
                                            {getFormattedPrice(item.price * item.quantity)}
                                        </div>
                                    </div>
                                </div>
                            ))}

                            {order.notes && (
                                <div className="p-3.5 rounded-xl mt-3 text-xs"
                                    style={{ background: "color-mix(in srgb, var(--color-warning) 6%, transparent)", border: "1px solid color-mix(in srgb, var(--color-warning) 20%, transparent)" }}>
                                    <p className="font-bold mb-1" style={{ color: "var(--color-warning)" }}>Customer / Order Notes:</p>
                                    <p style={{ color: "var(--color-text-primary)" }}>{order.notes}</p>
                                </div>
                            )}
                        </div>

                        {/* Grand Total Bar */}
                        <div className="px-6 py-4 flex justify-between items-center border-t shrink-0"
                            style={{ background: "var(--color-bg-card)", borderColor: "var(--color-border)" }}>
                            <span className="text-sm font-medium" style={{ color: "var(--color-text-muted)" }}>Grand Total</span>
                            <span className="text-2xl font-black" style={{ color: "var(--color-success)", fontFamily: "'Outfit', sans-serif" }}>
                                {getFormattedPrice(order.total)}
                            </span>
                        </div>

                        {/* Edit Section Footer */}
                        <div className="px-6 py-4 border-t flex flex-col sm:flex-row items-stretch sm:items-end justify-between gap-4 shrink-0"
                            style={{ background: "var(--color-bg-surface)", borderColor: "var(--color-border)" }}>
                            <div className="flex-1 flex flex-col">
                                <label className="text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: "var(--color-text-muted)" }}>
                                    Admin Notes
                                </label>
                                <textarea
                                    className="w-full px-3 py-2 rounded-xl text-sm outline-none resize-none transition-colors"
                                    rows="2"
                                    style={{
                                        background: "var(--color-bg-card)",
                                        border: "1px solid var(--color-border)",
                                        color: "var(--color-text-primary)",
                                    }}
                                    placeholder="Add an internal note..."
                                    value={notes} 
                                    onChange={(e) => setNotes(e.target.value)}
                                />
                            </div>
                            
                            <div className="flex items-center gap-3 shrink-0">
                                <div className="flex flex-col">
                                    <label className="text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: "var(--color-text-muted)" }}>
                                        Order Status
                                    </label>
                                    <select
                                        className="px-3 py-2 rounded-xl text-sm outline-none cursor-pointer"
                                        style={{
                                            background: "var(--color-bg-card)",
                                            border: "1px solid var(--color-border)",
                                            color: "var(--color-text-primary)",
                                        }}
                                        value={status}
                                        onChange={(e) => setStatus(e.target.value)}
                                    >
                                        <option value="Pending">Pending</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="Shipped">Shipped</option>
                                        <option value="Delivered">Delivered</option>
                                        <option value="Completed">Completed</option>
                                        <option value="Cancelled">Cancelled</option>
                                    </select>
                                </div>
                                <button
                                    className="btn-primary text-sm px-5 py-2.5 mt-auto"
                                    onClick={() => updateOrder()}
                                    disabled={isUpdating}
                                    style={{ opacity: isUpdating ? 0.7 : 1 }}
                                > 
                                    {isUpdating ? "Updating..." : "Update Order"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}