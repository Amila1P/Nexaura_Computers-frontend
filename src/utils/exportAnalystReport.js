import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import {
    Document,
    Packer,
    Paragraph,
    TextRun,
    Table,
    TableRow,
    TableCell,
    WidthType,
    AlignmentType,
    BorderStyle,
    ShadingType,
} from "docx";
import { saveAs } from "file-saver";

const TIMEFRAME_LABELS = {
    "7d": "Last 7 Days",
    "30d": "Last 30 Days",
    all: "All Time",
};

const HEALTH_LABELS = {
    healthy: "STRONG",
    attention: "NEEDS ATTENTION",
    critical: "CRITICAL - URGENT ACTION",
};

const formatLKR = (val) => `LKR ${Number(val || 0).toLocaleString()}`;

// Standard PDF fonts වල නොපෙනෙන emojis ඉවත් කර පිරිසිදු text ලබාදෙයි
const cleanText = (str) =>
    String(str || "")
        .replace(/[^\x20-\x7E\n\r\t]/g, "")
        .trim();

/**
 * Single Source of Truth: PDF සහ Word දෙකම සඳහා පොදු Business Report දත්ත සැකිල්ල
 */
function buildReportModel(report) {
    const metrics = report?.metrics || {};
    const analysis = report?.analysis || {};
    const tables = report?.tables || {};

    const generatedDate = report?.generatedAt
        ? new Date(report.generatedAt)
        : new Date();
    const dateSlug = generatedDate.toISOString().slice(0, 10);
    const timeframeKey = metrics.timeframe || "30d";
    const timeframeLabel = TIMEFRAME_LABELS[timeframeKey] || timeframeKey;

    const restockRows = (analysis.restockAlerts || []).map((item) => [
        cleanText(item.productName),
        cleanText(item.urgency).toUpperCase(),
        cleanText(item.reason),
    ]);

    const topProductRows = (tables.topSellingProducts || []).map((p) => [
        cleanText(p.name),
        cleanText(p.category),
        String(p.unitsSold ?? 0),
        formatLKR(p.revenue),
        p.currentStock !== null && p.currentStock !== undefined
            ? String(p.currentStock)
            : "N/A",
    ]);

    const stockRiskRows = [
        ...(tables.outOfStockItems || []).map((p) => [
            cleanText(p.name),
            cleanText(p.category),
            "0",
            "OUT OF STOCK",
        ]),
        ...(tables.lowStockItems || []).map((p) => [
            cleanText(p.name),
            cleanText(p.category),
            String(p.stock ?? 0),
            "LOW STOCK",
        ]),
    ];

    const slowMovingRows = (tables.slowMovingItems || []).map((p) => [
        cleanText(p.name),
        cleanText(p.category),
        String(p.stock ?? 0),
        formatLKR(p.tiedUpValueLKR),
    ]);

    const regionalRows = (tables.topCities || []).map((c) => [
        cleanText(c.city),
        String(c.orders ?? 0),
        formatLKR(c.revenue),
    ]);

    return {
        company: "NEXAURA COMPUTERS",
        subtitle: "Executive Sales & Inventory Audit Report",
        reportId: `NXA-BI-${dateSlug.replace(/-/g, "")}`,
        generatedAtFormatted: generatedDate.toLocaleString(),
        timeframeLabel,
        fileNameBase: `NexAura_Business_Report_${timeframeKey}_${dateSlug}`,
        healthStatus:
            HEALTH_LABELS[analysis.healthStatus] || HEALTH_LABELS.attention,
        executiveSummary: cleanText(
            analysis.executiveSummary || "No executive summary available."
        ),
        kpis: [
            { label: "Total Revenue", value: formatLKR(metrics.totalRevenueLKR) },
            {
                label: "Total Orders",
                value: `${metrics.totalOrders ?? 0} (${metrics.pendingOrders ?? 0} Pending)`,
            },
            {
                label: "Average Order Value",
                value: formatLKR(metrics.averageOrderValueLKR),
            },
            {
                label: "Inventory Alerts",
                value: `${metrics.outOfStockCount ?? 0} Out / ${metrics.lowStockCount ?? 0} Low`,
            },
        ],
        sections: [
            {
                title: "Top Selling Products",
                headers: ["Product", "Category", "Units Sold", "Revenue", "Stock Left"],
                rows: topProductRows,
                emptyText: "No completed product sales recorded for this period.",
            },
            {
                title: "AI Restock Priorities",
                headers: ["Product", "Urgency", "Analyst Reasoning"],
                rows: restockRows,
                emptyText: "No urgent restock priorities flagged.",
            },
            {
                title: "Out-of-Stock & Low-Stock Register",
                headers: ["Product", "Category", "Current Stock", "Status"],
                rows: stockRiskRows,
                emptyText: "All catalog products have healthy stock levels.",
            },
            {
                title: "Slow-Moving Stock (Tied-Up Capital)",
                headers: ["Product", "Category", "Units Held", "Tied-Up Value"],
                rows: slowMovingRows,
                emptyText: "No significant slow-moving inventory identified.",
            },
            {
                title: "Regional Sales Breakdown (Top Cities)",
                headers: ["City", "Orders", "Revenue"],
                rows: regionalRows,
                emptyText: "No regional order distribution available for this period.",
            },
        ],
        salesInsights: (analysis.salesInsights || []).map((i) => ({
            title: cleanText(i.title),
            detail: cleanText(i.detail),
        })),
        actionPlan: (analysis.actionPlan || []).map((a) => ({
            priority: cleanText(a.priority || "medium").toUpperCase(),
            action: cleanText(a.action),
        })),
    };
}

/**
 * 1. Professional Print-Ready Business PDF Export
 */
export function exportReportToPDF(report) {
    const model = buildReportModel(report);
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 14;
    const contentWidth = pageWidth - margin * 2;

    // Header Letterhead (Clean White + Charcoal + Emerald Accent)
    doc.setFillColor(16, 185, 129); // Emerald #10B981
    doc.rect(0, 0, pageWidth, 4, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor(15, 23, 42);
    doc.text(model.company, margin, 16);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text(model.subtitle, margin, 22);

    // Metadata (Right-aligned)
    doc.setFontSize(8.5);
    doc.text(`Report ID: ${model.reportId}`, pageWidth - margin, 14, { align: "right" });
    doc.text(`Period: ${model.timeframeLabel}`, pageWidth - margin, 19, { align: "right" });
    doc.text(`Generated: ${model.generatedAtFormatted}`, pageWidth - margin, 24, { align: "right" });

    doc.setDrawColor(226, 232, 240);
    doc.line(margin, 28, pageWidth - margin, 28);

    let y = 34;

    const ensureSpace = (needed = 24) => {
        if (y + needed > pageHeight - 18) {
            doc.addPage();
            y = 18;
        }
    };

    const drawSectionHeading = (title) => {
        ensureSpace(16);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        doc.setTextColor(15, 23, 42);
        doc.text(title, margin, y);
        doc.setDrawColor(16, 185, 129);
        doc.setLineWidth(0.6);
        doc.line(margin, y + 1.8, margin + 28, y + 1.8);
        doc.setLineWidth(0.2);
        y += 7;
    };

    // Executive Summary Box
    drawSectionHeading(`Executive Summary  |  Store Health: ${model.healthStatus}`);
    const summaryLines = doc.splitTextToSize(model.executiveSummary, contentWidth - 8);
    const boxHeight = summaryLines.length * 4.8 + 7;
    ensureSpace(boxHeight);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(margin, y - 2, contentWidth, boxHeight, 2, 2, "FD");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(30, 41, 59);
    doc.text(summaryLines, margin + 4, y + 3.5);
    y += boxHeight + 6;

    // KPI Summary Table
    drawSectionHeading("Key Performance Indicators (KPIs)");
    autoTable(doc, {
        startY: y,
        margin: { left: margin, right: margin },
        head: [model.kpis.map((k) => k.label)],
        body: [model.kpis.map((k) => k.value)],
        theme: "grid",
        headStyles: {
            fillColor: [24, 24, 27],
            textColor: [255, 255, 255],
            fontSize: 8.5,
            fontStyle: "bold",
            halign: "center",
        },
        bodyStyles: {
            fontSize: 9.5,
            fontStyle: "bold",
            textColor: [15, 23, 42],
            halign: "center",
            cellPadding: 4,
        },
    });
    y = doc.lastAutoTable.finalY + 9;

    // Data Tables (Loop over shared sections)
    for (const sec of model.sections) {
        drawSectionHeading(sec.title);
        if (sec.rows.length > 0) {
            autoTable(doc, {
                startY: y,
                margin: { left: margin, right: margin },
                head: [sec.headers],
                body: sec.rows,
                theme: "striped",
                headStyles: {
                    fillColor: [16, 185, 129],
                    textColor: [10, 10, 11],
                    fontSize: 8.5,
                    fontStyle: "bold",
                },
                bodyStyles: {
                    fontSize: 8.5,
                    textColor: [30, 41, 59],
                    cellPadding: 3,
                },
                alternateRowStyles: { fillColor: [248, 250, 252] },
            });
            y = doc.lastAutoTable.finalY + 9;
        } else {
            doc.setFont("helvetica", "italic");
            doc.setFontSize(9);
            doc.setTextColor(100, 116, 139);
            doc.text(sec.emptyText, margin, y);
            y += 8;
        }
    }

    // Strategic Sales Insights
    if (model.salesInsights.length > 0) {
        drawSectionHeading("Strategic Sales & Margin Insights");
        for (const ins of model.salesInsights) {
            const detailLines = doc.splitTextToSize(ins.detail, contentWidth - 4);
            ensureSpace(detailLines.length * 4.5 + 8);
            doc.setFont("helvetica", "bold");
            doc.setFontSize(9.5);
            doc.setTextColor(15, 23, 42);
            doc.text(`• ${ins.title}`, margin, y);
            y += 4.5;
            doc.setFont("helvetica", "normal");
            doc.setFontSize(9);
            doc.setTextColor(51, 65, 85);
            doc.text(detailLines, margin + 4, y);
            y += detailLines.length * 4.5 + 3;
        }
        y += 3;
    }

    // Recommended Action Plan
    if (model.actionPlan.length > 0) {
        drawSectionHeading("Recommended Weekly Action Plan");
        autoTable(doc, {
            startY: y,
            margin: { left: margin, right: margin },
            head: [["Priority", "Recommended Action"]],
            body: model.actionPlan.map((a) => [a.priority, a.action]),
            theme: "grid",
            columnStyles: {
                0: { cellWidth: 26, fontStyle: "bold", halign: "center" },
            },
            headStyles: {
                fillColor: [24, 24, 27],
                textColor: [255, 255, 255],
                fontSize: 8.5,
            },
            bodyStyles: { fontSize: 8.8, textColor: [30, 41, 59], cellPadding: 3 },
        });
    }

    // Page Footers
    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setDrawColor(226, 232, 240);
        doc.line(margin, pageHeight - 13, pageWidth - margin, pageHeight - 13);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text(
            "Confidential - Generated by NexAura Computers AI Analyst",
            margin,
            pageHeight - 8
        );
        doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin, pageHeight - 8, {
            align: "right",
        });
    }

    doc.save(`${model.fileNameBase}.pdf`);
}

/**
 * 2. Editable Microsoft Word (.docx) Business Report Export
 */
export async function exportReportToWord(report) {
    const model = buildReportModel(report);

    const cellBorders = {
        top: { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1" },
        bottom: { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1" },
        left: { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1" },
        right: { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1" },
    };

    const makeHeading = (text) =>
        new Paragraph({
            spacing: { before: 280, after: 120 },
            border: {
                bottom: { style: BorderStyle.SINGLE, size: 8, color: "10B981" },
            },
            children: [
                new TextRun({
                    text,
                    bold: true,
                    size: 24,
                    color: "0F172A",
                    font: "Calibri",
                }),
            ],
        });

    const makeTable = (headers, rows, headerFill = "10B981", headerText = "0A0A0B") =>
        new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
                new TableRow({
                    tableHeader: true,
                    children: headers.map(
                        (h) =>
                            new TableCell({
                                borders: cellBorders,
                                shading: { type: ShadingType.CLEAR, fill: headerFill },
                                margins: { top: 100, bottom: 100, left: 120, right: 120 },
                                children: [
                                    new Paragraph({
                                        children: [
                                            new TextRun({
                                                text: h,
                                                bold: true,
                                                size: 19,
                                                color: headerText,
                                                font: "Calibri",
                                            }),
                                        ],
                                    }),
                                ],
                            })
                    ),
                }),
                ...rows.map(
                    (row, rIdx) =>
                        new TableRow({
                            children: row.map(
                                (cellVal) =>
                                    new TableCell({
                                        borders: cellBorders,
                                        shading:
                                            rIdx % 2 === 1
                                                ? { type: ShadingType.CLEAR, fill: "F8FAFC" }
                                                : undefined,
                                        margins: { top: 80, bottom: 80, left: 120, right: 120 },
                                        children: [
                                            new Paragraph({
                                                children: [
                                                    new TextRun({
                                                        text: String(cellVal ?? ""),
                                                        size: 19,
                                                        color: "1E293B",
                                                        font: "Calibri",
                                                    }),
                                                ],
                                            }),
                                        ],
                                    })
                            ),
                        })
                ),
            ],
        });

    const children = [
        // Letterhead Title
        new Paragraph({
            spacing: { after: 40 },
            children: [
                new TextRun({
                    text: model.company,
                    bold: true,
                    size: 36,
                    color: "0F172A",
                    font: "Calibri",
                }),
            ],
        }),
        new Paragraph({
            spacing: { after: 120 },
            children: [
                new TextRun({
                    text: model.subtitle,
                    size: 22,
                    color: "10B981",
                    bold: true,
                    font: "Calibri",
                }),
            ],
        }),
        new Paragraph({
            spacing: { after: 200 },
            border: {
                bottom: { style: BorderStyle.SINGLE, size: 6, color: "CBD5E1" },
            },
            children: [
                new TextRun({
                    text: `Report ID: ${model.reportId}   |   Period: ${model.timeframeLabel}   |   Generated: ${model.generatedAtFormatted}`,
                    size: 18,
                    color: "64748B",
                    font: "Calibri",
                }),
            ],
        }),

        // Executive Summary
        makeHeading(`Executive Summary (Store Health: ${model.healthStatus})`),
        new Paragraph({
            spacing: { after: 180 },
            children: [
                new TextRun({
                    text: model.executiveSummary,
                    size: 21,
                    color: "1E293B",
                    font: "Calibri",
                }),
            ],
        }),

        // KPIs
        makeHeading("Key Performance Indicators (KPIs)"),
        makeTable(
            model.kpis.map((k) => k.label),
            [model.kpis.map((k) => k.value)],
            "18181B",
            "FFFFFF"
        ),
    ];

    // Data Tables
    for (const sec of model.sections) {
        children.push(makeHeading(sec.title));
        if (sec.rows.length > 0) {
            children.push(makeTable(sec.headers, sec.rows));
        } else {
            children.push(
                new Paragraph({
                    spacing: { after: 120 },
                    children: [
                        new TextRun({
                            text: sec.emptyText,
                            italics: true,
                            size: 19,
                            color: "64748B",
                            font: "Calibri",
                        }),
                    ],
                })
            );
        }
    }

    // Sales Insights
    if (model.salesInsights.length > 0) {
        children.push(makeHeading("Strategic Sales & Margin Insights"));
        for (const ins of model.salesInsights) {
            children.push(
                new Paragraph({
                    spacing: { before: 80, after: 100 },
                    bullet: { level: 0 },
                    children: [
                        new TextRun({
                            text: `${ins.title}: `,
                            bold: true,
                            size: 20,
                            color: "0F172A",
                            font: "Calibri",
                        }),
                        new TextRun({
                            text: ins.detail,
                            size: 20,
                            color: "334155",
                            font: "Calibri",
                        }),
                    ],
                })
            );
        }
    }

    // Weekly Action Plan
    if (model.actionPlan.length > 0) {
        children.push(makeHeading("Recommended Weekly Action Plan"));
        children.push(
            makeTable(
                ["Priority", "Recommended Action"],
                model.actionPlan.map((a) => [a.priority, a.action]),
                "18181B",
                "FFFFFF"
            )
        );
    }

    // Footer Note
    children.push(
        new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 400 },
            children: [
                new TextRun({
                    text: "Confidential - Generated by NexAura Computers AI Analyst",
                    italics: true,
                    size: 17,
                    color: "94A3B8",
                    font: "Calibri",
                }),
            ],
        })
    );

    const doc = new Document({
        sections: [{ children }],
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, `${model.fileNameBase}.docx`);
}