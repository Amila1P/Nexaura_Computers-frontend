import NexBotAvatar from "./NexBotAvatar";

function getQuickQuestions(category = "") {
    const cat = category.toLowerCase();

    if (cat.includes("laptop") || cat.includes("pc") || cat.includes("desktop")) {
        return [
            "Good for gaming & video editing?",
            "Good for coding & university work?",
            "Summarize pros & cons",
        ];
    }

    if (cat.includes("gpu") || cat.includes("graphic") || cat.includes("cpu") || cat.includes("processor")) {
        return [
            "What games can this handle?",
            "Recommended PSU & compatibility?",
            "Summarize pros & cons",
        ];
    }

    return [
        "Summarize key highlights & pros/cons",
        "Who is this best suited for?",
        "Any better alternatives in stock?",
    ];
}

export default function AskAiTrigger({ productId, productName, category = "" }) {
    const quickQuestions = getQuickQuestions(category);

    function triggerNexBot(question = "") {
        window.dispatchEvent(
            new CustomEvent("open-nexbot", {
                detail: {
                    productId,
                    productName,
                    question,
                },
            })
        );
    }

    return (
        <div className="mt-6 p-4 rounded-2xl border border-[var(--color-border,#27272A)] bg-[var(--color-bg-surface,#141417)] text-[var(--color-text-primary,#FAFAFA)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center bg-[var(--color-bg-main,#0A0A0B)] border border-[var(--color-brand-primary,#10B981)] shrink-0">
                        <NexBotAvatar className="w-6 h-6" />
                    </div>
                    <div>
                        <h4 className="text-sm font-bold leading-tight">
                            Have questions about this product?
                        </h4>
                        <p className="text-xs text-[var(--color-text-secondary,#A1A1AA)]">
                            Ask NexBot for instant specs, performance & compatibility help
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => triggerNexBot("")}
                    className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[var(--color-brand-primary,#10B981)] hover:bg-[var(--color-brand-primary-hover,#059669)] text-[#0A0A0B] transition cursor-pointer shrink-0"
                >
                    ✨ Ask NexBot
                </button>
            </div>

            {/* 1-Click Quick Question Chips */}
            <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-[var(--color-border,#27272A)]">
                {quickQuestions.map((q) => (
                    <button
                        key={q}
                        type="button"
                        onClick={() => triggerNexBot(q)}
                        className="text-xs px-3 py-1.5 rounded-full border border-[var(--color-border,#27272A)] bg-[var(--color-bg-main,#0A0A0B)] text-[var(--color-text-secondary,#A1A1AA)] hover:border-[var(--color-brand-primary,#10B981)] hover:text-[var(--color-brand-primary,#10B981)] transition cursor-pointer"
                    >
                        {q}
                    </button>
                ))}
            </div>
        </div>
    );
}