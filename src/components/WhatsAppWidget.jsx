import { useLocation } from "react-router-dom";
import { useSettings } from "../context/settingsContext";

export default function WhatsAppWidget() {
    const { settings } = useSettings();
    const location = useLocation();

    // Restricted WhatsApp widget visibility
    const hiddenRoutes = [
        "/admin",
        "/login",
        "/register",
        "/cart",
        "/checkout",
        "/settings",
        "/my-orders",
        "/privacy-policy",
        "/terms-of-service",
        "/sitemap"
    ];
    const shouldHide = hiddenRoutes.some((route) =>
        location.pathname.startsWith(route)
    );
    if (shouldHide) {
        return null;
    }

    const token = localStorage.getItem("token");
    if (!token) {
        return null;
    }

    // Remove spaces, '+', '-' and convert 07... number to 947...
    function formatWhatsAppNumber(num) {
        if (!num) return "";
        let cleaned = num.replace(/\D/g, "");
        if (cleaned.startsWith("0")) {
            cleaned = "94" + cleaned.slice(1);
        }
        return cleaned;
    }

    const phone = formatWhatsAppNumber(settings?.contactPhone);

    if (!phone) {
        return null;
    }

    const storeName = settings?.storeName || "your store";
    const defaultMessage = `Hi ${storeName}! I would like to get more information about your products.`;
    const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(defaultMessage)}`;

    return (
        <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="fixed bottom-24 lg:bottom-6 left-4 lg:left-6 z-50 w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white shadow-lg flex items-center justify-center transition-transform hover:scale-105"
            aria-label="Chat on WhatsApp"
            title="Chat with us on WhatsApp"
        >
            <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 32 32"
                className="w-8 h-8 fill-current"
            >
                <path d="M16.002 2.667C8.64 2.667 2.667 8.64 2.667 16c0 2.353.613 4.653 1.773 6.68L2.56 29.44l6.933-1.813A13.28 13.28 0 0 0 16.002 29.333c7.36 0 13.333-5.973 13.333-13.333S23.362 2.667 16.002 2.667zm0 24.24a10.91 10.91 0 0 1-5.56-1.52l-.4-.24-4.12 1.08 1.107-4.013-.267-.413A10.89 10.89 0 0 1 5.095 16c0-6.013 4.893-10.907 10.907-10.907 6.013 0 10.907 4.894 10.907 10.907 0 6.013-4.894 10.907-10.907 10.907zm5.986-8.174c-.32-.16-1.933-.946-2.226-1.053-.294-.107-.52-.16-.734.16-.213.32-.84 1.053-1.04 1.267-.186.213-.386.24-.706.08-.32-.16-1.374-.507-2.614-1.614-.96-.853-1.613-1.92-1.8-2.24-.187-.32-.02-.493.147-.653.146-.147.32-.387.48-.573.16-.187.213-.32.32-.534.107-.213.053-.4-.027-.56-.08-.16-.733-1.76-1.013-2.413-.267-.64-.533-.547-.733-.56h-.627c-.213 0-.56.08-.853.4-.294.32-1.12 1.093-1.12 2.667s1.146 3.093 1.306 3.306c.16.214 2.254 3.44 5.467 4.827.76.333 1.36.533 1.827.68.76.24 1.466.2 2.013.12.613-.093 1.933-.787 2.2-1.547.267-.76.267-1.413.187-1.546-.08-.134-.294-.214-.614-.374z" />
            </svg>
        </a>
    );
}