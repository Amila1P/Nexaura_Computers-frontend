import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

export default function AiDescriptionButton({
    name,
    category,
    brand,
    price,
    altNames,
    onGenerated,
}) {
    const [isGenerating, setIsGenerating] = useState(false);

    async function handleGenerate() {
        if (!name || name.trim() === "") {
            toast.error("Please enter a product name first");
            return;
        }

        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("Admin authentication required");
            return;
        }

        setIsGenerating(true);

        try {
            const response = await axios.post(
                `${import.meta.env.VITE_API_URL}/ai/generate-description`,
                {
                    name,
                    category,
                    brand,
                    price,
                    altNames,
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.data?.description) {
                onGenerated(response.data.description);
                toast.success("Description generated!");
            }
        } catch (error) {
            console.error(error);
            const errMsg =
                error.response?.data?.message || "Failed to generate description";
            toast.error(errMsg);
        } finally {
            setIsGenerating(false);
        }
    }

    return (
        <button
            type="button"
            onClick={handleGenerate}
            disabled={isGenerating}
            className="inline-flex items-center gap-2 px-2 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed btn-primary hover:bg-[var(--color-primary-hover,#059669)] text-[#0A0A0B]"
        >
            {isGenerating ? (
                <>
                    <span className="w-3.5 h-3.5 border-2 border-[#0A0A0B] border-t-transparent rounded-full animate-spin" />
                    Generating...
                </>
            ) : (
                <>✨ Generate with AI</>
            )}
        </button>
    );
}