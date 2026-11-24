import { createContext, useContext, useState, useEffect, useCallback } from "react";
import api from "../utils/api";

export const DEFAULT_STORE_SETTINGS = {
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
    paymentMode: "sandbox",
    merchantId: "MERCHANT_NEXA_7894",
    publishableKey: "pk_test_51NexaSampleKeySecureToken9901"
};

const SettingsContext = createContext({
    settings: DEFAULT_STORE_SETTINGS,
    loading: true,
    refreshSettings: async () => {}
});

export function SettingsProvider({ children }) {
    const [settings, setSettings] = useState(DEFAULT_STORE_SETTINGS);
    const [loading, setLoading] = useState(true);

    const refreshSettings = useCallback(async () => {
        try {
            const response = await api.get("/settings");
            if (response.data) {
                setSettings({ ...DEFAULT_STORE_SETTINGS, ...response.data });
            }
        } catch (error) {
            console.error("Failed to load store settings from server, using fallback defaults:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        refreshSettings();
    }, [refreshSettings]);

    return (
        <SettingsContext.Provider value={{ settings, loading, refreshSettings }}>
            {children}
        </SettingsContext.Provider>
    );
}

export function useSettings() {
    const context = useContext(SettingsContext);
    if (!context) {
        throw new Error("useSettings must be used within a SettingsProvider");
    }
    return context;
}

