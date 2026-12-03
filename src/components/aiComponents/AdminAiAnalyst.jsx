import { useState, useEffect, useRef } from "react";
import axios from "axios";
import NexBotAvatar from "./NexBotAvatar";
import {
    exportReportToPDF,
    exportReportToWord,
} from "../../utils/exportAnalystReport";

const TIMEFRAMES = [
    { value: "7d", label: "Last 7 Days" },
    { value: "30d", label: "Last 30 Days" },
    { value: "all", label: "All Time" },
];

const HEALTH_STYLES = {
    healthy: {
        label: "Store Health: Strong",
        badge: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    },
    attention: {
        label: "Store Health: Needs Attention",
        badge: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    },
    critical: {
        label: "Store Health: Urgent Action Needed",
        badge: "bg-red-500/15 text-red-400 border-red-500/30",
    },
};

const PRIORITY_STYLES = {
    high: "bg-red-500/15 text-red-400 border-red-500/30",
    medium: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    low: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
};

export default function AdminAiAnalyst() {
    const [timeframe, setTimeframe] = useState("30d");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [report, setReport] = useState(null);
    const [exportOpen, setExportOpen] = useState(false);
    const [isExporting, setIsExporting] = useState(false);
    const exportMenuRef = useRef(null);

    // Dropdown automatically closed, when click the outside
    useEffect(() => {
        function handleOutsideClick(e) {
            if (exportMenuRef.current && !exportMenuRef.current.contains(e.target)) {
                setExportOpen(false);
            }
        }
        document.addEventListener("mousedown", handleOutsideClick);
        return () => document.removeEventListener("mousedown", handleOutsideClick);
    }, []);

    async function handleExport(format) {
        if (!report || isExporting) return;
        setIsExporting(true);
        setExportOpen(false);

        try {
            if (format === "pdf") {
                exportReportToPDF(report);
            } else if (format === "docx") {
                await exportReportToWord(report);
            }
        } catch (err) {
            console.error("Report Export Error:", err);
            setError("Failed to export report. Please try again.");
        } finally {
            setIsExporting(false);
        }
    }


    async function handleGenerateReport() {
        setIsLoading(true);
        setError("");

        try {
            const token = localStorage.getItem("token");
            const response = await axios.post(
                `${import.meta.env.VITE_API_URL}/ai/analytics`,
                { timeframe },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            setReport(response.data);
        } catch (err) {
            console.error("Admin AI Analyst Error:", err);
            const msg =
                err.response?.data?.message ||
                "Could not generate AI report. Please check your connection and try again.";
            setError(msg);
        } finally {
            setIsLoading(false);
        }
    }

    const healthConfig =
        HEALTH_STYLES[report?.analysis?.healthStatus] || HEALTH_STYLES.attention;

    return (
        <section className="rounded-2xl border border-[var(--color-border,#27272A)] bg-[var(--color-bg-surface,#141417)] text-[var(--color-text-primary,#FAFAFA)] shadow-xl">
            {/* Header Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-6 py-4 rounded-t-2xl border-b border-[var(--color-border,#27272A)] bg-[var(--color-bg-main,#0A0A0B)]">
                <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full flex items-center justify-center bg-[var(--color-bg-surface,#141417)] border border-[var(--color-brand-primary,#10B981)] shrink-0">
                        <NexBotAvatar className="w-8 h-8" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h2 className="text-base sm:text-lg font-bold tracking-tight">
                                AI Sales & Inventory Analyst
                            </h2>
                            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[var(--color-accent,#F59E0B)]/15 text-[var(--color-accent,#F59E0B)] border border-[var(--color-accent,#F59E0B)]/30">
                                NexBot BI
                            </span>
                        </div>
                        <p className="text-xs text-[var(--color-text-secondary,#A1A1AA)]">
                            Live order trends, restock priorities & weekly business action plan
                        </p>
                    </div>
                </div>

                {/* Controls: Timeframe Selector + Generate Button + Export report*/}
                <div className="flex flex-wrap items-center gap-2.5">
                    <div className="inline-flex rounded-xl p-1 bg-[var(--color-bg-elevated,#1C1C21)] border border-[var(--color-border,#27272A)]">
                        {TIMEFRAMES.map((tf) => (
                            <button
                                key={tf.value}
                                type="button"
                                disabled={isLoading}
                                onClick={() => setTimeframe(tf.value)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${timeframe === tf.value
                                    ? "bg-[var(--color-brand-primary,#10B981)] text-[#0A0A0B]"
                                    : "text-[var(--color-text-secondary,#A1A1AA)] hover:text-white"
                                    }`}
                            >
                                {tf.label}
                            </button>
                        ))}
                    </div>

                    <button
                        type="button"
                        onClick={handleGenerateReport}
                        disabled={isLoading}
                        className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-[var(--color-brand-primary,#10B981)] hover:bg-[var(--color-brand-primary-hover,#059669)] text-[#0A0A0B] disabled:opacity-50 transition cursor-pointer"
                    >
                        {isLoading
                            ? "Analyzing Store Data..."
                            : report
                                ? "↻ Refresh AI Report"
                                : "✨ Generate AI Report"}
                    </button>

                    {report && !isLoading && (
                        <div ref={exportMenuRef} className="relative">
                            <button
                                type="button"
                                disabled={isExporting}
                                onClick={() => setExportOpen((prev) => !prev)}
                                className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border border-[var(--color-brand-primary,#10B981)] bg-[var(--color-bg-elevated,#1C1C21)] text-[var(--color-brand-primary,#10B981)] hover:bg-[var(--color-brand-primary,#10B981)] hover:text-[#0A0A0B] disabled:opacity-50 transition cursor-pointer flex items-center gap-1.5"
                            >
                                <span>{isExporting ? "Exporting..." : "Export"}</span>
                                <span className="text-[10px]">{exportOpen ? "▲" : "▼"}</span>
                            </button>

                            {exportOpen && (
                                <div className="absolute right-0 mt-2 w-52 rounded-xl border border-[var(--color-border,#27272A)] bg-[var(--color-bg-elevated,#1C1C21)] shadow-2xl py-1.5 z-40">
                                    <button
                                        type="button"
                                        onClick={() => handleExport("pdf")}
                                        className="w-full px-3.5 py-2.5 text-left hover:bg-[var(--color-bg-main,#0A0A0B)] transition cursor-pointer flex flex-col"
                                    >
                                        <span className="text-xs font-semibold text-[var(--color-text-primary,#FAFAFA)]">
                                            PDF Document (.pdf)
                                        </span>
                                        <span className="text-[11px] text-[var(--color-text-secondary,#A1A1AA)]">
                                            Print-ready executive report
                                        </span>
                                    </button>

                                    <div className="my-1 border-t border-[var(--color-border,#27272A)]" />

                                    <button
                                        type="button"
                                        onClick={() => handleExport("docx")}
                                        className="w-full px-3.5 py-2.5 text-left hover:bg-[var(--color-bg-main,#0A0A0B)] transition cursor-pointer flex flex-col"
                                    >
                                        <span className="text-xs font-semibold text-[var(--color-text-primary,#FAFAFA)]">
                                            Word Document (.docx)
                                        </span>
                                        <span className="text-[11px] text-[var(--color-text-secondary,#A1A1AA)]">
                                            Editable business document
                                        </span>
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                </div>
            </div>

            {/* Body */}
            <div className="p-6">
                {/* Error Alert */}
                {error && (
                    <div className="mb-4 px-4 py-3 rounded-xl text-sm bg-red-500/10 border border-red-500/30 text-red-400">
                        {error}
                    </div>
                )}

                {/* Initial Empty State */}
                {!report && !isLoading && !error && (
                    <div className="py-10 text-center space-y-2">
                        <p className="text-sm font-medium text-[var(--color-text-primary,#FAFAFA)]">
                            Ready to audit NexAura Computers inventory & sales
                        </p>
                        <p className="text-xs text-[var(--color-text-secondary,#A1A1AA)] max-w-md mx-auto">
                            Select a timeframe above and click{" "}
                            <span className="text-[var(--color-brand-primary,#10B981)] font-semibold">
                                Generate AI Report
                            </span>{" "}
                            to inspect low-stock risks, top sellers, slow-moving capital, and weekly actions.
                        </p>
                    </div>
                )}

                {/* Loading Skeleton */}
                {isLoading && (
                    <div className="py-10 flex flex-col items-center justify-center gap-3">
                        <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-[var(--color-brand-primary,#10B981)] animate-bounce" />
                            <span className="w-2.5 h-2.5 rounded-full bg-[var(--color-brand-primary,#10B981)] animate-bounce [animation-delay:150ms]" />
                            <span className="w-2.5 h-2.5 rounded-full bg-[var(--color-brand-primary,#10B981)] animate-bounce [animation-delay:300ms]" />
                        </div>
                        <p className="text-xs text-[var(--color-text-secondary,#A1A1AA)]">
                            Aggregating live orders & inventory and generating insights...
                        </p>
                    </div>
                )}

                {/* Report Results */}
                {report && !isLoading && (
                    <div className="space-y-6">
                        {/* Live KPI Strip */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                            <div className="p-4 rounded-xl bg-[var(--color-bg-main,#0A0A0B)] border border-[var(--color-border,#27272A)]">
                                <p className="text-[11px] uppercase tracking-wider text-[var(--color-text-secondary,#A1A1AA)]">
                                    Revenue ({report.metrics.timeframe})
                                </p>
                                <p className="mt-1 text-lg font-bold text-[var(--color-brand-primary,#10B981)]">
                                    LKR {Number(report.metrics.totalRevenueLKR).toLocaleString()}
                                </p>
                            </div>

                            <div className="p-4 rounded-xl bg-[var(--color-bg-main,#0A0A0B)] border border-[var(--color-border,#27272A)]">
                                <p className="text-[11px] uppercase tracking-wider text-[var(--color-text-secondary,#A1A1AA)]">
                                    Orders / Pending
                                </p>
                                <p className="mt-1 text-lg font-bold">
                                    {report.metrics.totalOrders}{" "}
                                    <span className="text-xs font-medium text-[var(--color-accent,#F59E0B)]">
                                        ({report.metrics.pendingOrders} pending)
                                    </span>
                                </p>
                            </div>

                            <div className="p-4 rounded-xl bg-[var(--color-bg-main,#0A0A0B)] border border-[var(--color-border,#27272A)]">
                                <p className="text-[11px] uppercase tracking-wider text-[var(--color-text-secondary,#A1A1AA)]">
                                    Avg. Order Value
                                </p>
                                <p className="mt-1 text-lg font-bold">
                                    LKR {Number(report.metrics.averageOrderValueLKR).toLocaleString()}
                                </p>
                            </div>

                            <div className="p-4 rounded-xl bg-[var(--color-bg-main,#0A0A0B)] border border-[var(--color-border,#27272A)]">
                                <p className="text-[11px] uppercase tracking-wider text-[var(--color-text-secondary,#A1A1AA)]">
                                    Stock Alerts
                                </p>
                                <p className="mt-1 text-lg font-bold">
                                    <span className="text-red-400">
                                        {report.metrics.outOfStockCount} out
                                    </span>{" "}
                                    <span className="text-xs text-[var(--color-text-secondary,#A1A1AA)]">
                                        /
                                    </span>{" "}
                                    <span className="text-[var(--color-accent,#F59E0B)]">
                                        {report.metrics.lowStockCount} low
                                    </span>
                                </p>
                            </div>
                        </div>

                        {/* Executive Summary Card */}
                        <div className="p-4 rounded-xl bg-[var(--color-bg-elevated,#1C1C21)] border border-[var(--color-border,#27272A)] space-y-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-secondary,#A1A1AA)]">
                                    Executive Summary
                                </span>
                                <span
                                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${healthConfig.badge}`}
                                >
                                    {healthConfig.label}
                                </span>
                            </div>
                            <p className="text-sm leading-relaxed text-[var(--color-text-primary,#FAFAFA)]">
                                {report.analysis.executiveSummary}
                            </p>
                        </div>

                        {/* 3-Column Insight Grid */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                            {/* Column 1: Restock Alerts */}
                            <div className="p-4 rounded-xl bg-[var(--color-bg-main,#0A0A0B)] border border-[var(--color-border,#27272A)] space-y-3">
                                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-accent,#F59E0B)]">
                                    Restock Priorities
                                </h3>
                                {report.analysis.restockAlerts?.length > 0 ? (
                                    <div className="space-y-2.5">
                                        {report.analysis.restockAlerts.map((item, idx) => (
                                            <div
                                                key={idx}
                                                className="p-3 rounded-lg bg-[var(--color-bg-elevated,#1C1C21)] border border-[var(--color-border,#27272A)] space-y-1"
                                            >
                                                <div className="flex items-center justify-between gap-2">
                                                    <p className="text-xs font-semibold truncate">
                                                        {item.productName}
                                                    </p>
                                                    <span
                                                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border shrink-0 ${PRIORITY_STYLES[item.urgency] ||
                                                            PRIORITY_STYLES.medium
                                                            }`}
                                                    >
                                                        {item.urgency}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-[var(--color-text-secondary,#A1A1AA)] leading-relaxed">
                                                    {item.reason}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-xs text-[var(--color-text-secondary,#A1A1AA)]">
                                        No urgent restock alerts for this period.
                                    </p>
                                )}
                            </div>

                            {/* Column 2: Sales Insights */}
                            <div className="p-4 rounded-xl bg-[var(--color-bg-main,#0A0A0B)] border border-[var(--color-border,#27272A)] space-y-3">
                                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-brand-primary,#10B981)]">
                                    Sales & Margin Insights
                                </h3>
                                {report.analysis.salesInsights?.length > 0 ? (
                                    <div className="space-y-2.5">
                                        {report.analysis.salesInsights.map((insight, idx) => (
                                            <div
                                                key={idx}
                                                className="p-3 rounded-lg bg-[var(--color-bg-elevated,#1C1C21)] border border-[var(--color-border,#27272A)] space-y-1"
                                            >
                                                <p className="text-xs font-semibold text-[var(--color-text-primary,#FAFAFA)]">
                                                    {insight.title}
                                                </p>
                                                <p className="text-xs text-[var(--color-text-secondary,#A1A1AA)] leading-relaxed">
                                                    {insight.detail}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-xs text-[var(--color-text-secondary,#A1A1AA)]">
                                        Not enough order data yet to identify trends.
                                    </p>
                                )}
                            </div>

                            {/* Column 3: Weekly Action Plan */}
                            <div className="p-4 rounded-xl bg-[var(--color-bg-main,#0A0A0B)] border border-[var(--color-border,#27272A)] space-y-3">
                                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-primary,#FAFAFA)]">
                                    Recommended Action Plan
                                </h3>
                                {report.analysis.actionPlan?.length > 0 ? (
                                    <div className="space-y-2.5">
                                        {report.analysis.actionPlan.map((step, idx) => (
                                            <div
                                                key={idx}
                                                className="p-3 rounded-lg bg-[var(--color-bg-elevated,#1C1C21)] border border-[var(--color-border,#27272A)] flex items-start gap-2.5"
                                            >
                                                <span
                                                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border shrink-0 mt-0.5 ${PRIORITY_STYLES[step.priority] ||
                                                        PRIORITY_STYLES.medium
                                                        }`}
                                                >
                                                    {step.priority}
                                                </span>
                                                <p className="text-xs text-[var(--color-text-secondary,#A1A1AA)] leading-relaxed">
                                                    {step.action}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-xs text-[var(--color-text-secondary,#A1A1AA)]">
                                        No specific actions suggested right now.
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Timestamp Footer */}
                        <p className="text-[11px] text-right text-[var(--color-text-secondary,#A1A1AA)]">
                            Last analyzed: {new Date(report.generatedAt).toLocaleString()}
                        </p>
                    </div>
                )}
            </div>
        </section>
    );
}