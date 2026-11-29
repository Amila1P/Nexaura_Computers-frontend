import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import api from "../../utils/api";
import { useSettings } from "../../context/settingsContext.jsx";
import LoadingAnimation from "../../components/loadingAnimation.jsx";
import {
    HiCog, HiTruck, HiCreditCard, HiCheck, HiRefresh,
    HiShieldCheck, HiCurrencyRupee, HiOfficeBuilding, HiMail,
    HiPhone, HiGlobe, HiInformationCircle,
} from "react-icons/hi";

const DEFAULT_SETTINGS = {
    /* Store Profile */
    storeName: "NexAura Computers",
    tagline: "Unleash Ultimate Computing Performance",
    supportEmail: "support@nexauracomputers.com",
    contactPhone: "+94 11 234 5678",
    storeAddress: "No. 42, Galle Road, Colombo 03, Sri Lanka",
    currency: "LKR",
    logoUrl: "/NexAura Logo.png",

    /* Shipping Rates */
    standardShippingFee: 500,
    expressShippingFee: 1500,
    freeShippingThreshold: 75000,
    estimatedStandardDays: "2 - 4 business days",
    estimatedExpressDays: "24 hours (Same-Day Colombo)",

    /* Payment Gateways */
    codEnabled: true,
    codFee: 0,

    bankTransferEnabled: true,
    bankName: "Commercial Bank of Ceylon",
    accountName: "NexAura Computers (Pvt) Ltd",
    accountNumber: "800192847101",
    branchName: "Kollupitiya Branch",

    onlineCardEnabled: true,
    paymentMode: "sandbox", // 'sandbox' | 'live'
    merchantId: "MERCHANT_NEXA_7894",
    publishableKey: "pk_test_51NexaSampleKeySecureToken9901",
};

export default function AdminSettingsPage() {
    const { refreshSettings } = useSettings();
    const [settings, setSettings] = useState(DEFAULT_SETTINGS);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [activeSection, setActiveSection] = useState("general"); // 'general' | 'shipping' | 'payments'

    // Fetch store settings from MongoDB
    useEffect(() => {
        setIsLoading(true);
        api.get("/settings")
            .then((res) => {
                if (res.data) {
                    setSettings((prev) => ({ ...prev, ...res.data }));
                }
            })
            .catch((err) => {
                console.error("Failed to fetch settings from backend:", err);
                toast.error("Failed to load store settings from server");
            })
            .finally(() => {
                setIsLoading(false);
            });
    }, []);

    function handleFieldChange(field, value) {
        setSettings((prev) => ({
            ...prev,
            [field]: value,
        }));
    }

    async function handleSave(e) {
        if (e) e.preventDefault();
        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("Authentication required. Please log in again.");
            return;
        }

        setIsSaving(true);
        try {
            const res = await api.put("/settings", settings, {
                headers: { Authorization: "Bearer " + token },
            });
            if (res.data?.settings) {
                setSettings((prev) => ({ ...prev, ...res.data.settings }));
            }
            await refreshSettings();
            toast.success(res.data?.message || "Store settings saved successfully!");
        } catch (error) {
            console.error("Error saving store settings:", error);
            toast.error(error.response?.data?.message || "Failed to save store settings");
        } finally {
            setIsSaving(false);
        }
    }

    async function handleResetDefaults() {
        if (!window.confirm("Are you sure you want to reset all store settings back to default values?")) {
            return;
        }

        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("Authentication required. Please log in again.");
            return;
        }

        setIsSaving(true);
        try {
            const res = await api.post("/settings/reset", {}, {
                headers: { Authorization: "Bearer " + token },
            });
            if (res.data?.settings) {
                setSettings((prev) => ({ ...prev, ...res.data.settings }));
            }
            await refreshSettings();
            toast.success(res.data?.message || "Settings restored to factory defaults");
        } catch (error) {
            console.error("Error resetting settings:", error);
            toast.error(error.response?.data?.message || "Failed to reset store settings");
        } finally {
            setIsSaving(false);
        }
    }

    return (
        <div className="w-full min-h-full p-6" style={{ background: "var(--color-bg-main)" }}>

            {/* ── Page Header ── */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                        style={{ background: "color-mix(in srgb, var(--color-brand-primary) 12%, transparent)", border: "1px solid color-mix(in srgb, var(--color-brand-primary) 20%, transparent)" }}>
                        <HiCog className="text-xl" style={{ color: "var(--color-brand-primary)" }} />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-2xl font-black" style={{ color: "var(--color-text-primary)", fontFamily: "'Outfit', sans-serif" }}>
                                Store Settings
                            </h1>
                            <span
                                className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold"
                                style={{
                                    background: "color-mix(in srgb, var(--color-success) 10%, transparent)",
                                    color: "var(--color-success)",
                                    border: "1px solid color-mix(in srgb, var(--color-success) 25%, transparent)",
                                }}
                            >
                                <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-success)] animate-pulse" />
                                MongoDB Synced
                            </span>
                        </div>
                        <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
                            Configure store identity, regional shipping rates, and payment gateway rules
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={handleResetDefaults}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all"
                        style={{ background: "var(--color-bg-card)", color: "var(--color-text-muted)", border: "1px solid var(--color-border)" }}
                        onMouseEnter={e => { e.currentTarget.style.color = "var(--color-text-primary)"; }}
                        onMouseLeave={e => { e.currentTarget.style.color = "var(--color-text-muted)"; }}
                    >
                        <HiRefresh className="text-sm" /> Reset Defaults
                    </button>
                    <button
                        type="button"
                        onClick={handleSave}
                        disabled={isSaving}
                        className="flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold text-white shadow-lg transition-all"
                        style={{
                            background: "linear-gradient(135deg, var(--color-brand-primary), var(--color-brand-primary-deep))",
                            boxShadow: "0 4px 15px color-mix(in srgb, var(--color-brand-primary) 30%, transparent)",
                            opacity: isSaving ? 0.7 : 1,
                        }}
                    >
                        <HiCheck className="text-base" />
                        {isSaving ? "Saving..." : "Save Changes"}
                    </button>
                </div>
            </div>

            {/* ── Section Navigation Tabs ── */}
            <div className="flex gap-2 p-1.5 rounded-2xl mb-8 max-w-xl"
                style={{ background: "var(--color-bg-surface)", border: "1px solid var(--color-border)" }}>
                {[
                    { id: "general",  label: "Store Identity", icon: HiOfficeBuilding },
                    { id: "shipping", label: "Shipping & Delivery", icon: HiTruck },
                    { id: "payments", label: "Payment Gateways", icon: HiCreditCard },
                ].map(({ id, label, icon: Icon }) => (
                    <button
                        key={id}
                        onClick={() => setActiveSection(id)}
                        className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all"
                        style={{
                            background: activeSection === id ? "color-mix(in srgb, var(--color-brand-primary) 15%, transparent)" : "transparent",
                            color: activeSection === id ? "var(--color-brand-primary)" : "var(--color-text-muted)",
                            border: activeSection === id ? "1px solid color-mix(in srgb, var(--color-brand-primary) 30%, transparent)" : "1px solid transparent",
                        }}
                    >
                        <Icon className="text-sm" />
                        <span>{label}</span>
                    </button>
                ))}
            </div>

            {isLoading ? (
                <div className="py-24 flex justify-center items-center">
                    <LoadingAnimation />
                </div>
            ) : (
                <form onSubmit={handleSave} className="space-y-6">

                {/* ══════════════════════════════════════
                    SECTION 1: Store Identity
                ══════════════════════════════════════ */}
                {activeSection === "general" && (
                    <div className="space-y-6">
                        <div className="p-6 rounded-2xl" style={{ background: "var(--color-bg-surface)", border: "1px solid var(--color-border)" }}>
                            <div className="flex items-center gap-2 mb-4 pb-3 border-b" style={{ borderColor: "var(--color-border)" }}>
                                <HiOfficeBuilding className="text-lg" style={{ color: "var(--color-brand-primary)" }} />
                                <h2 className="text-sm font-bold uppercase tracking-wider" style={{ color: "var(--color-text-primary)" }}>
                                    Brand & Store Profile
                                </h2>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: "var(--color-text-muted)" }}>
                                        Store Brand Name
                                    </label>
                                    <input
                                        type="text"
                                        value={settings.storeName}
                                        onChange={e => handleFieldChange("storeName", e.target.value)}
                                        className="w-full px-3 py-2.5 rounded-xl text-xs outline-none"
                                        style={{ background: "var(--color-bg-main)", color: "var(--color-text-primary)", border: "1px solid var(--color-border)" }}
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: "var(--color-text-muted)" }}>
                                        Brand Tagline
                                    </label>
                                    <input
                                        type="text"
                                        value={settings.tagline}
                                        onChange={e => handleFieldChange("tagline", e.target.value)}
                                        className="w-full px-3 py-2.5 rounded-xl text-xs outline-none"
                                        style={{ background: "var(--color-bg-main)", color: "var(--color-text-primary)", border: "1px solid var(--color-border)" }}
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: "var(--color-text-muted)" }}>
                                        Store Logo Path / URL
                                    </label>
                                    <input
                                        type="text"
                                        value={settings.logoUrl}
                                        onChange={e => handleFieldChange("logoUrl", e.target.value)}
                                        className="w-full px-3 py-2.5 rounded-xl text-xs outline-none"
                                        style={{ background: "var(--color-bg-main)", color: "var(--color-text-primary)", border: "1px solid var(--color-border)" }}
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: "var(--color-text-muted)" }}>
                                        Default Base Currency
                                    </label>
                                    <select
                                        value={settings.currency}
                                        onChange={e => handleFieldChange("currency", e.target.value)}
                                        className="w-full px-3 py-2.5 rounded-xl text-xs outline-none"
                                        style={{ background: "var(--color-bg-main)", color: "var(--color-text-primary)", border: "1px solid var(--color-border)" }}
                                    >
                                        <option value="LKR">LKR (Sri Lankan Rupee)</option>
                                        <option value="USD">USD ($)</option>
                                        <option value="EUR">EUR (€)</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div className="p-6 rounded-2xl" style={{ background: "var(--color-bg-surface)", border: "1px solid var(--color-border)" }}>
                            <div className="flex items-center gap-2 mb-4 pb-3 border-b" style={{ borderColor: "var(--color-border)" }}>
                                <HiMail className="text-lg" style={{ color: "var(--color-brand-secondary)" }} />
                                <h2 className="text-sm font-bold uppercase tracking-wider" style={{ color: "var(--color-text-primary)" }}>
                                    Contact & Support Details
                                </h2>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: "var(--color-text-muted)" }}>
                                        Customer Support Email
                                    </label>
                                    <input
                                        type="email"
                                        value={settings.supportEmail}
                                        onChange={e => handleFieldChange("supportEmail", e.target.value)}
                                        className="w-full px-3 py-2.5 rounded-xl text-xs outline-none"
                                        style={{ background: "var(--color-bg-main)", color: "var(--color-text-primary)", border: "1px solid var(--color-border)" }}
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: "var(--color-text-muted)" }}>
                                        Customer Care Hotline
                                    </label>
                                    <input
                                        type="text"
                                        value={settings.contactPhone}
                                        onChange={e => handleFieldChange("contactPhone", e.target.value)}
                                        className="w-full px-3 py-2.5 rounded-xl text-xs outline-none"
                                        style={{ background: "var(--color-bg-main)", color: "var(--color-text-primary)", border: "1px solid var(--color-border)" }}
                                    />
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: "var(--color-text-muted)" }}>
                                        Store Head Office / Pickup Address
                                    </label>
                                    <input
                                        type="text"
                                        value={settings.storeAddress}
                                        onChange={e => handleFieldChange("storeAddress", e.target.value)}
                                        className="w-full px-3 py-2.5 rounded-xl text-xs outline-none"
                                        style={{ background: "var(--color-bg-main)", color: "var(--color-text-primary)", border: "1px solid var(--color-border)" }}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* ══════════════════════════════════════
                    SECTION 2: Shipping & Delivery
                ══════════════════════════════════════ */}
                {activeSection === "shipping" && (
                    <div className="space-y-6">
                        <div className="p-6 rounded-2xl" style={{ background: "var(--color-bg-surface)", border: "1px solid var(--color-border)" }}>
                            <div className="flex items-center gap-2 mb-4 pb-3 border-b" style={{ borderColor: "var(--color-border)" }}>
                                <HiTruck className="text-lg" style={{ color: "var(--color-success)" }} />
                                <h2 className="text-sm font-bold uppercase tracking-wider" style={{ color: "var(--color-text-primary)" }}>
                                    Shipping Methods & Rates
                                </h2>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: "var(--color-text-muted)" }}>
                                        Standard Courier Rate (LKR)
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={settings.standardShippingFee}
                                        onChange={e => handleFieldChange("standardShippingFee", Number(e.target.value))}
                                        className="w-full px-3 py-2.5 rounded-xl text-xs outline-none"
                                        style={{ background: "var(--color-bg-main)", color: "var(--color-text-primary)", border: "1px solid var(--color-border)" }}
                                    />
                                    <p className="text-[11px] mt-1" style={{ color: "var(--color-text-muted)" }}>
                                        Applied by default to islandwide deliveries
                                    </p>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: "var(--color-text-muted)" }}>
                                        Standard Delivery Window
                                    </label>
                                    <input
                                        type="text"
                                        value={settings.estimatedStandardDays}
                                        onChange={e => handleFieldChange("estimatedStandardDays", e.target.value)}
                                        className="w-full px-3 py-2.5 rounded-xl text-xs outline-none"
                                        style={{ background: "var(--color-bg-main)", color: "var(--color-text-primary)", border: "1px solid var(--color-border)" }}
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: "var(--color-text-muted)" }}>
                                        Express / Same-Day Courier Rate (LKR)
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={settings.expressShippingFee}
                                        onChange={e => handleFieldChange("expressShippingFee", Number(e.target.value))}
                                        className="w-full px-3 py-2.5 rounded-xl text-xs outline-none"
                                        style={{ background: "var(--color-bg-main)", color: "var(--color-text-primary)", border: "1px solid var(--color-border)" }}
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: "var(--color-text-muted)" }}>
                                        Express Delivery Window
                                    </label>
                                    <input
                                        type="text"
                                        value={settings.estimatedExpressDays}
                                        onChange={e => handleFieldChange("estimatedExpressDays", e.target.value)}
                                        className="w-full px-3 py-2.5 rounded-xl text-xs outline-none"
                                        style={{ background: "var(--color-bg-main)", color: "var(--color-text-primary)", border: "1px solid var(--color-border)" }}
                                    />
                                </div>

                                <div className="md:col-span-2 pt-2">
                                    <div className="p-4 rounded-xl" style={{ background: "color-mix(in srgb, var(--color-success) 6%, transparent)", border: "1px solid color-mix(in srgb, var(--color-success) 20%, transparent)" }}>
                                        <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: "var(--color-success)" }}>
                                            Free Shipping Minimum Order Qualifying Threshold (LKR)
                                        </label>
                                        <div className="flex items-center gap-3">
                                            <input
                                                type="number"
                                                min="0"
                                                value={settings.freeShippingThreshold}
                                                onChange={e => handleFieldChange("freeShippingThreshold", Number(e.target.value))}
                                                className="w-full max-w-xs px-3 py-2.5 rounded-xl text-xs outline-none"
                                                style={{ background: "var(--color-bg-main)", color: "var(--color-text-primary)", border: "1px solid var(--color-border)" }}
                                            />
                                            <span className="text-xs" style={{ color: "var(--color-text-muted)" }}>
                                                Orders above LKR {settings.freeShippingThreshold.toLocaleString()} automatically receive free shipping.
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* ══════════════════════════════════════
                    SECTION 3: Payment Gateways
                ══════════════════════════════════════ */}
                {activeSection === "payments" && (
                    <div className="space-y-6">

                        {/* Gateway 1: Cash on Delivery (COD) */}
                        <div className="p-6 rounded-2xl transition-all"
                            style={{
                                background: "var(--color-bg-surface)",
                                border: settings.codEnabled ? "1px solid color-mix(in srgb, var(--color-brand-primary) 30%, transparent)" : "1px solid var(--color-border)",
                            }}>
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl flex items-center justify-center font-bold"
                                        style={{ background: "color-mix(in srgb, var(--color-brand-primary) 12%, transparent)", color: "var(--color-brand-primary)" }}>
                                        COD
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-bold" style={{ color: "var(--color-text-primary)" }}>
                                            Cash on Delivery (COD)
                                        </h3>
                                        <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
                                            Collect cash payment when product is delivered to customer's door
                                        </p>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => handleFieldChange("codEnabled", !settings.codEnabled)}
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                        settings.codEnabled ? "bg-[var(--color-brand-primary)]" : "bg-gray-700"
                                    }`}
                                >
                                    <span
                                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                            settings.codEnabled ? "translate-x-6" : "translate-x-1"
                                        }`}
                                    />
                                </button>
                            </div>

                            {settings.codEnabled && (
                                <div className="pt-3 border-t grid grid-cols-1 md:grid-cols-2 gap-4" style={{ borderColor: "var(--color-border)" }}>
                                    <div>
                                        <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: "var(--color-text-muted)" }}>
                                            COD Handling Surcharge (LKR)
                                        </label>
                                        <input
                                            type="number"
                                            value={settings.codFee}
                                            onChange={e => handleFieldChange("codFee", Number(e.target.value))}
                                            placeholder="0 for free"
                                            className="w-full px-3 py-2 rounded-xl text-xs outline-none"
                                            style={{ background: "var(--color-bg-main)", color: "var(--color-text-primary)", border: "1px solid var(--color-border)" }}
                                        />
                                    </div>
                                    <div className="flex items-center text-xs" style={{ color: "var(--color-success)" }}>
                                        ✓ Currently active and available on checkout
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Gateway 2: Direct Bank Transfer */}
                        <div className="p-6 rounded-2xl transition-all"
                            style={{
                                background: "var(--color-bg-surface)",
                                border: settings.bankTransferEnabled ? "1px solid color-mix(in srgb, var(--color-brand-secondary) 30%, transparent)" : "1px solid var(--color-border)",
                            }}>
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl flex items-center justify-center font-bold"
                                        style={{ background: "color-mix(in srgb, var(--color-brand-secondary) 12%, transparent)", color: "var(--color-brand-secondary)" }}>
                                        BANK
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-bold" style={{ color: "var(--color-text-primary)" }}>
                                            Direct Bank Wire Transfer / Deposit
                                        </h3>
                                        <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
                                            Customers transfer directly to your corporate bank account and upload receipt
                                        </p>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => handleFieldChange("bankTransferEnabled", !settings.bankTransferEnabled)}
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                        settings.bankTransferEnabled ? "bg-[var(--color-brand-secondary)]" : "bg-gray-700"
                                    }`}
                                >
                                    <span
                                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                            settings.bankTransferEnabled ? "translate-x-6" : "translate-x-1"
                                        }`}
                                    />
                                </button>
                            </div>

                            {settings.bankTransferEnabled && (
                                <div className="pt-3 border-t grid grid-cols-1 md:grid-cols-2 gap-4" style={{ borderColor: "var(--color-border)" }}>
                                    <div>
                                        <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: "var(--color-text-muted)" }}>
                                            Bank Name
                                        </label>
                                        <input
                                            type="text"
                                            value={settings.bankName}
                                            onChange={e => handleFieldChange("bankName", e.target.value)}
                                            className="w-full px-3 py-2 rounded-xl text-xs outline-none"
                                            style={{ background: "var(--color-bg-main)", color: "var(--color-text-primary)", border: "1px solid var(--color-border)" }}
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: "var(--color-text-muted)" }}>
                                            Account Holder Name
                                        </label>
                                        <input
                                            type="text"
                                            value={settings.accountName}
                                            onChange={e => handleFieldChange("accountName", e.target.value)}
                                            className="w-full px-3 py-2 rounded-xl text-xs outline-none"
                                            style={{ background: "var(--color-bg-main)", color: "var(--color-text-primary)", border: "1px solid var(--color-border)" }}
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: "var(--color-text-muted)" }}>
                                            Account Number
                                        </label>
                                        <input
                                            type="text"
                                            value={settings.accountNumber}
                                            onChange={e => handleFieldChange("accountNumber", e.target.value)}
                                            className="w-full px-3 py-2 rounded-xl text-xs outline-none"
                                            style={{ background: "var(--color-bg-main)", color: "var(--color-text-primary)", border: "1px solid var(--color-border)" }}
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: "var(--color-text-muted)" }}>
                                            Branch
                                        </label>
                                        <input
                                            type="text"
                                            value={settings.branchName}
                                            onChange={e => handleFieldChange("branchName", e.target.value)}
                                            className="w-full px-3 py-2 rounded-xl text-xs outline-none"
                                            style={{ background: "var(--color-bg-main)", color: "var(--color-text-primary)", border: "1px solid var(--color-border)" }}
                                        />
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Gateway 3: Online Card Payment / Gateway */}
                        <div className="p-6 rounded-2xl transition-all"
                            style={{
                                background: "var(--color-bg-surface)",
                                border: settings.onlineCardEnabled ? "1px solid color-mix(in srgb, var(--color-success) 30%, transparent)" : "1px solid var(--color-border)",
                            }}>
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl flex items-center justify-center font-bold"
                                        style={{ background: "color-mix(in srgb, var(--color-success) 12%, transparent)", color: "var(--color-success)" }}>
                                        CARD
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-bold" style={{ color: "var(--color-text-primary)" }}>
                                            Online Card Gateway (Visa / Mastercard / Amex)
                                        </h3>
                                        <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
                                            Instant card processing via PayHere / Stripe gateway
                                        </p>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => handleFieldChange("onlineCardEnabled", !settings.onlineCardEnabled)}
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                        settings.onlineCardEnabled ? "bg-emerald-600" : "bg-gray-700"
                                    }`}
                                >
                                    <span
                                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                            settings.onlineCardEnabled ? "translate-x-6" : "translate-x-1"
                                        }`}
                                    />
                                </button>
                            </div>

                            {settings.onlineCardEnabled && (
                                <div className="pt-3 border-t space-y-4" style={{ borderColor: "var(--color-border)" }}>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: "var(--color-text-muted)" }}>
                                                Environment Mode
                                            </label>
                                            <select
                                                value={settings.paymentMode}
                                                onChange={e => handleFieldChange("paymentMode", e.target.value)}
                                                className="w-full px-3 py-2 rounded-xl text-xs outline-none"
                                                style={{ background: "var(--color-bg-main)", color: "var(--color-text-primary)", border: "1px solid var(--color-border)" }}
                                            >
                                                <option value="sandbox">Sandbox / Test Mode</option>
                                                <option value="live">Live Production Mode</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: "var(--color-text-muted)" }}>
                                                Merchant ID / Client App Key
                                            </label>
                                            <input
                                                type="text"
                                                value={settings.merchantId}
                                                onChange={e => handleFieldChange("merchantId", e.target.value)}
                                                className="w-full px-3 py-2 rounded-xl text-xs outline-none font-mono"
                                                style={{ background: "var(--color-bg-main)", color: "var(--color-text-primary)", border: "1px solid var(--color-border)" }}
                                            />
                                        </div>

                                        <div className="md:col-span-2">
                                            <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: "var(--color-text-muted)" }}>
                                                Public Publishable API Token
                                            </label>
                                            <input
                                                type="password"
                                                value={settings.publishableKey}
                                                onChange={e => handleFieldChange("publishableKey", e.target.value)}
                                                className="w-full px-3 py-2 rounded-xl text-xs outline-none font-mono"
                                                style={{ background: "var(--color-bg-main)", color: "var(--color-text-primary)", border: "1px solid var(--color-border)" }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </form>
            )}
        </div>
    );
}
