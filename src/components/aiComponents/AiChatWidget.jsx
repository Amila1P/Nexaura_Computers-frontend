import { useState, useRef, useEffect } from "react";
import { useLocation, Link } from "react-router-dom";
import axios from "axios";
import NexBotAvatar from "./NexBotAvatar";

const QUICK_PROMPTS = [
    "Best laptops for coding?",
    "Best Gaming GPU in stock?",
    "Budget PC accessories",
];

export default function AiChatWidget() {
    const location = useLocation();
    const [isOpen, setIsOpen] = useState(false);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [activeProduct, setActiveProduct] = useState(null); // { id, name }
    const [messages, setMessages] = useState([
        {
            role: "ai",
            text: "Hi! I'm NexBot. Ask me anything to find the right PC parts or laptops for your budget and needs!",
            products: [],
        },
    ]);

    const messagesEndRef = useRef(null);
    const sendMessageRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isLoading, isOpen]);

    // clear prouct context when user visit other product
    useEffect(() => {
        setActiveProduct(null);
    }, [location.pathname]);

    async function sendMessage(customText, overrideProductId) {
        const textToSend = (customText ?? input).trim();
        if (!textToSend || isLoading) return;

        const productIdToUse =
            overrideProductId !== undefined
                ? overrideProductId
                : activeProduct?.id || null;

        const updatedHistory = messages.map((m) => ({
            role: m.role,
            text: m.text,
        }));

        setMessages((prev) => [
            ...prev,
            { role: "user", text: textToSend, products: [] },
        ]);
        setInput("");
        setIsLoading(true);

        try {
            const response = await axios.post(
                `${import.meta.env.VITE_API_URL}/ai/chat`,
                {
                    message: textToSend,
                    history: updatedHistory,
                    currentProductId: productIdToUse,
                }
            );

            setMessages((prev) => [
                ...prev,
                {
                    role: "ai",
                    text: response.data?.reply || "Sorry, I couldn't understand that.",
                    products: response.data?.products || [],
                },
            ]);
        } catch (error) {
            console.error("Chat Error:", error);
            const errMsg =
                error.response?.data?.message ||
                "Connection error. Please try again in a moment.";
            setMessages((prev) => [
                ...prev,
                { role: "ai", text: errMsg, products: [] },
            ]);
        } finally {
            setIsLoading(false);
        }
    }

    sendMessageRef.current = sendMessage;

    useEffect(() => {
        function handleOpenNexBot(e) {
            const { productId, productName, question } = e.detail || {};
            setIsOpen(true);

            if (productId) {
                setActiveProduct({
                    id: productId,
                    name: productName || "Selected Product",
                });
            }

            if (question && question.trim()) {
                sendMessageRef.current?.(question.trim(), productId || null);
            }
        }

        window.addEventListener("open-nexbot", handleOpenNexBot);
        return () => window.removeEventListener("open-nexbot", handleOpenNexBot);
    }, []);

    // Hide chatBot widget for Admin Panel
    if (location.pathname.startsWith("/admin")) {
        return null;
    }

    function handleSubmit(e) {
        e.preventDefault();
        sendMessage();
    }

    return (
        <div className="fixed bottom-36 md:bottom-24 right-4 md:right-6 z-50 flex flex-col items-end">
            {/* Chat Drawer Window */}
            {isOpen && (
                <div className="mb-3 w-[calc(100vw-2rem)] sm:w-[380px] h-[440px] md:h-[500px] max-h-[60vh] md:max-h-[75vh] flex flex-col rounded-2xl overflow-hidden shadow-2xl border border-[var(--color-border,#27272A)] bg-[var(--color-bg-surface,#141417)] text-[var(--color-text-primary,#FAFAFA)]">
                    {/* Header */}
                    <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--color-border,#27272A)] bg-[var(--color-bg-main,#0A0A0B)]">
                        <div className="flex items-center gap-2.5">
                            <div className="relative">
                                <NexBotAvatar className="w-9 h-9" />
                                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[var(--color-brand-primary,#10B981)] ring-2 ring-[#0A0A0B]" />
                            </div>
                            <div>
                                <h3 className="text-sm font-bold leading-tight">
                                    NexBot AI
                                </h3>
                                <p className="text-[11px] text-[var(--color-brand-primary,#10B981)]">
                                    Online • Shopping Assistant
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => setIsOpen(false)}
                            className="p-1.5 rounded-lg text-[var(--color-text-secondary,#A1A1AA)] hover:text-white hover:bg-[var(--color-bg-elevated,#1C1C21)] transition cursor-pointer"
                            aria-label="Close chat"
                        >
                            ✕
                        </button>
                    </div>

                    {/* Active Product Context Banner */}
                    {activeProduct && (
                        <div className="flex items-center justify-between gap-2 px-3.5 py-2 text-xs bg-[var(--color-brand-primary,#10B981)]/10 border-b border-[var(--color-brand-primary,#10B981)]/30">
                            <span className="truncate text-[var(--color-text-primary,#FAFAFA)]">
                                Asking about:{" "}
                                <strong className="text-[var(--color-brand-primary,#10B981)]">
                                    {activeProduct.name}
                                </strong>
                            </span>
                            <button
                                type="button"
                                onClick={() => setActiveProduct(null)}
                                className="text-[11px] text-[var(--color-text-secondary,#A1A1AA)] hover:text-white shrink-0 cursor-pointer"
                                title="Switch back to general store chat"
                            >
                                Clear ✕
                            </button>
                        </div>
                    )}

                    {/* Messages Area */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-3">
                        {messages.map((msg, idx) => (
                            <div
                                key={idx}
                                className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"
                                    }`}
                            >
                                <div className="flex items-end gap-2 max-w-[85%]">
                                    {msg.role === "ai" && (
                                        <NexBotAvatar className="w-6 h-6 shrink-0 mb-0.5" />
                                    )}
                                    <div
                                        className={`px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${msg.role === "user"
                                            ? "bg-[var(--color-brand-primary,#10B981)] text-[#0A0A0B] font-medium rounded-br-sm"
                                            : "bg-[var(--color-bg-elevated,#1C1C21)] text-[var(--color-text-primary,#FAFAFA)] border border-[var(--color-border,#27272A)] rounded-bl-sm"
                                            }`}
                                    >
                                        {msg.text}
                                    </div>
                                </div>

                                {/* Clickable Recommended Mini Product Cards */}
                                {msg.products && msg.products.length > 0 && (
                                    <div className="mt-2 ml-8 w-[82%] space-y-2">
                                        {msg.products.map((prod) => (
                                            <Link key={prod.id} to={`/overview/${prod.id}`} onClick={() => setIsOpen(false)}
                                                className="flex items-center gap-2.5 p-2 rounded-xl border border-[var(--color-border,#27272A)] bg-[var(--color-bg-main,#0A0A0B)] hover:border-[var(--color-brand-primary,#10B981)] transition"
                                            >
                                                {prod.image && (
                                                    <img
                                                        src={prod.image}
                                                        alt={prod.name}
                                                        className="w-11 h-11 rounded-lg object-cover shrink-0 bg-[#1C1C21]"
                                                    />
                                                )}
                                                <div className="min-w-0 flex-1">
                                                    <p className="text-xs font-semibold truncate">
                                                        {prod.name}
                                                    </p>
                                                    <p className="text-xs font-bold text-[var(--color-accent,#F59E0B)]">
                                                        LKR {Number(prod.price).toLocaleString()}
                                                    </p>
                                                </div>
                                                <span className="text-[11px] font-semibold text-[var(--color-brand-primary,#10B981)] shrink-0">
                                                    View →
                                                </span>
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}

                        {/* Quick Prompt Chips */}
                        {messages.length === 1 && !isLoading && !activeProduct && (
                            <div className="flex flex-wrap gap-1.5 pt-1 pl-8">
                                {QUICK_PROMPTS.map((q) => (
                                    <button
                                        key={q}
                                        type="button"
                                        onClick={() => sendMessage(q)}
                                        className="text-[11px] px-2.5 py-1 rounded-full border border-[var(--color-border,#27272A)] bg-[var(--color-bg-main,#0A0A0B)] text-[var(--color-text-secondary,#A1A1AA)] hover:border-[var(--color-brand-primary,#10B981)] hover:text-[var(--color-brand-primary,#10B981)] transition cursor-pointer"
                                    >
                                        {q}
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* Typing Indicator */}
                        {isLoading && (
                            <div className="flex items-center gap-2">
                                <NexBotAvatar className="w-6 h-6 shrink-0" />
                                <div className="px-3.5 py-2.5 rounded-2xl bg-[var(--color-bg-elevated,#1C1C21)] border border-[var(--color-border,#27272A)] flex items-center gap-1.5">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-brand-primary,#10B981)] animate-bounce" />
                                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-brand-primary,#10B981)] animate-bounce [animation-delay:150ms]" />
                                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-brand-primary,#10B981)] animate-bounce [animation-delay:300ms]" />
                                </div>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Box */}
                    <form
                        onSubmit={handleSubmit}
                        className="p-3 border-t border-[var(--color-border,#27272A)] bg-[var(--color-bg-main,#0A0A0B)] flex items-center gap-2"
                    >
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder={
                                activeProduct
                                    ? `Ask about ${activeProduct.name}...`
                                    : "Ask about laptops, GPUs, prices..."
                            }
                            className="flex-1 px-3 py-2 text-sm rounded-xl bg-[var(--color-bg-elevated,#1C1C21)] border border-[var(--color-border,#27272A)] text-[var(--color-text-primary,#FAFAFA)] placeholder-[var(--color-text-secondary,#A1A1AA)] focus:outline-none focus:border-[var(--color-brand-primary,#10B981)]"
                        />
                        <button
                            type="submit"
                            disabled={isLoading || !input.trim()}
                            className="px-3.5 py-2 rounded-xl text-sm font-semibold bg-[var(--color-brand-primary,#10B981)] hover:bg-[var(--color-brand-primary-hover,#059669)] text-[#0A0A0B] disabled:opacity-40 transition cursor-pointer"
                        >
                            Send
                        </button>
                    </form>
                </div>
            )}

            {/* Floating Mascot Trigger + Hover Speech Bubble */}
            <div className="relative group flex items-center">
                {!isOpen && (
                    <div className="pointer-events-none hidden md:block absolute right-[70px] whitespace-nowrap opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200">
                        <div className="relative px-3.5 py-2 rounded-xl text-xs font-semibold bg-[var(--color-bg-surface,#141417)] text-[var(--color-text-primary,#FAFAFA)] border border-[var(--color-brand-primary,#10B981)] shadow-lg">
                            Need help picking a PC? ✨
                            <span className="absolute top-1/2 -right-1.5 -translate-y-1/2 w-2.5 h-2.5 rotate-45 bg-[var(--color-bg-surface,#141417)] border-t border-r border-[var(--color-brand-primary,#10B981)]" />
                        </div>
                    </div>
                )}

                <button
                    type="button"
                    onClick={() => setIsOpen((prev) => !prev)}
                    className={`relative w-14 h-14 rounded-full flex items-center justify-center bg-[var(--color-bg-surface,#141417)] border-2 border-[var(--color-brand-primary,#10B981)] shadow-[0_0_18px_rgba(16,185,129,0.35)] hover:scale-110 transition-transform cursor-pointer ${!isOpen ? "animate-nexbot-float" : ""
                        }`}
                    aria-label="Open NexBot AI Chat"
                >
                    <NexBotAvatar className="w-10 h-10" />
                    <span className="absolute -top-0.5 -right-0.5 flex h-3.5 w-3.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--color-accent,#F59E0B)] opacity-75" />
                        <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-[var(--color-accent,#F59E0B)] border-2 border-[#0A0A0B]" />
                    </span>
                </button>
            </div>
        </div>
    );
}