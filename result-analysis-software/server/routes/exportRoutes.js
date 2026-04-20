import express from "express";
import PDFDocument from "pdfkit";
import { auth } from "../middleware/auth.js";
import Dataset from "../models/Dataset.js";
import AnalysisResult from "../models/AnalysisResult.js";

const router = express.Router();

router.get("/pdf/:datasetId", auth, async (req, res) => {
  try {
    const dataset = await Dataset.findOne({ _id: req.params.datasetId, userId: req.userId });
    if (!dataset) return res.status(404).json({ error: "Dataset not found" });
    const analyses = await AnalysisResult.find({ datasetId: dataset._id, userId: req.userId }).sort({ createdAt: -1 });

    const doc = new PDFDocument({ margin: 50, size: "A4" });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${dataset.originalName}_report.pdf"`);
    doc.pipe(res);

    // Title
    doc.fontSize(24).font("Helvetica-Bold").fillColor("#1e293b").text("Data Analysis Report", { align: "center" });
    doc.moveDown(0.5);
    doc.fontSize(10).font("Helvetica").fillColor("#64748b").text(`Generated: ${new Date().toLocaleString()}`, { align: "center" });
    doc.moveDown(0.3);
    doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor("#e2e8f0").stroke();
    doc.moveDown(1);

    // Dataset Info
    doc.fontSize(16).font("Helvetica-Bold").fillColor("#0f172a").text("Dataset Overview");
    doc.moveDown(0.5);
    const infoItems = [
      ["File Name", dataset.originalName],
      ["File Type", dataset.fileType.toUpperCase()],
      ["Total Rows", String(dataset.rowCount)],
      ["Total Columns", String(dataset.columnCount)],
      ["Columns", dataset.columns.join(", ")],
      ["Upload Date", new Date(dataset.createdAt).toLocaleString()],
    ];
    for (const [label, value] of infoItems) {
      doc.fontSize(10).font("Helvetica-Bold").fillColor("#334155").text(`${label}: `, { continued: true });
      doc.font("Helvetica").fillColor("#475569").text(value);
    }
    doc.moveDown(1);

    // Data Preview Table
    if (dataset.data && dataset.data.length > 0) {
      doc.fontSize(16).font("Helvetica-Bold").fillColor("#0f172a").text("Data Preview (First 10 Rows)");
      doc.moveDown(0.5);
      const previewData = dataset.data.slice(0, 10);
      const cols = dataset.columns.slice(0, 6); // Limit columns for PDF width
      const colWidth = Math.min(80, (495 / cols.length));
      const startX = 50;
      let y = doc.y;

      // Header
      doc.rect(startX, y, cols.length * colWidth, 18).fill("#1e40af");
      cols.forEach((col, i) => {
        doc.fontSize(7).font("Helvetica-Bold").fillColor("#ffffff").text(col.substring(0, 12), startX + i * colWidth + 3, y + 4, { width: colWidth - 6, ellipsis: true });
      });
      y += 18;

      // Rows
      previewData.forEach((row, rowIdx) => {
        if (y > 750) { doc.addPage(); y = 50; }
        const bgColor = rowIdx % 2 === 0 ? "#f8fafc" : "#ffffff";
        doc.rect(startX, y, cols.length * colWidth, 16).fill(bgColor);
        cols.forEach((col, i) => {
          const val = row[col] != null ? String(row[col]) : "";
          doc.fontSize(7).font("Helvetica").fillColor("#334155").text(val.substring(0, 14), startX + i * colWidth + 3, y + 3, { width: colWidth - 6, ellipsis: true });
        });
        y += 16;
      });
      doc.y = y;
      doc.moveDown(1);
    }

    // Analysis Results
    for (const analysis of analyses) {
      if (doc.y > 680) doc.addPage();
      doc.fontSize(14).font("Helvetica-Bold").fillColor("#0f172a").text(`Analysis: ${analysis.analysisType.charAt(0).toUpperCase() + analysis.analysisType.slice(1)}`);
      doc.moveDown(0.3);
      doc.fontSize(8).font("Helvetica").fillColor("#94a3b8").text(`Run at: ${new Date(analysis.createdAt).toLocaleString()}`);
      doc.moveDown(0.5);

      const result = analysis.result;

      if (analysis.analysisType === "summary" && result.summary) {
        const s = result.summary;
        doc.fontSize(10).font("Helvetica").fillColor("#334155");
        doc.text(`Total Rows: ${s.totalRows}  |  Total Columns: ${s.totalColumns}  |  Missing Values: ${s.totalMissing}  |  Duplicates: ${s.duplicateRows}`);
        if (s.statistics) {
          doc.moveDown(0.5);
          doc.fontSize(11).font("Helvetica-Bold").text("Statistical Summary");
          doc.moveDown(0.3);
          for (const [col, stats] of Object.entries(s.statistics)) {
            if (doc.y > 720) doc.addPage();
            doc.fontSize(9).font("Helvetica-Bold").fillColor("#1e40af").text(col);
            doc.fontSize(8).font("Helvetica").fillColor("#475569")
              .text(`  Mean: ${stats.mean}  |  Median: ${stats.median}  |  Std: ${stats.std}  |  Min: ${stats.min}  |  Max: ${stats.max}  |  Q1: ${stats.q1}  |  Q3: ${stats.q3}`);
            doc.moveDown(0.2);
          }
        }
      } else if (analysis.analysisType === "insights" && result.insights) {
        for (const insight of result.insights) {
          if (doc.y > 720) doc.addPage();
          const color = insight.severity === "warning" ? "#d97706" : insight.severity === "important" ? "#dc2626" : "#2563eb";
          doc.fontSize(9).font("Helvetica-Bold").fillColor(color).text(`[${insight.type.toUpperCase()}] `, { continued: true });
          doc.font("Helvetica").fillColor("#334155").text(insight.message);
          doc.moveDown(0.2);
        }
      } else if (analysis.analysisType === "cleaning" && result.suggestions) {
        for (const s of result.suggestions) {
          if (doc.y > 720) doc.addPage();
          const prColor = s.priority === "high" ? "#dc2626" : s.priority === "medium" ? "#d97706" : "#16a34a";
          doc.fontSize(9).font("Helvetica-Bold").fillColor(prColor).text(`[${s.priority.toUpperCase()}] `, { continued: true });
          doc.font("Helvetica").fillColor("#334155").text(`${s.column}: ${s.action}`);
          doc.moveDown(0.2);
        }
      } else if (analysis.analysisType === "outliers" && result.outliers) {
        for (const [col, info] of Object.entries(result.outliers)) {
          if (doc.y > 720) doc.addPage();
          doc.fontSize(9).font("Helvetica-Bold").fillColor("#334155").text(`${col}: `, { continued: true });
          doc.font("Helvetica").text(`${info.count} outlier(s) detected`);
          if (info.values.length > 0) {
            doc.fontSize(8).fillColor("#64748b").text(`  Values: ${info.values.slice(0, 10).join(", ")}`);
          }
          doc.moveDown(0.2);
        }
      } else if (analysis.analysisType === "predict") {
        doc.fontSize(10).font("Helvetica").fillColor("#334155");
        doc.text(`Model: ${result.model || "Linear Regression"}`);
        doc.text(`Training Score: ${result.trainScore}  |  Test Score: ${result.testScore}`);
        if (result.featureImportance) {
          doc.moveDown(0.3);
          doc.font("Helvetica-Bold").text("Feature Importance:");
          for (const [feat, imp] of Object.entries(result.featureImportance)) {
            doc.font("Helvetica").text(`  ${feat}: ${imp}`);
          }
        }
      } else if (analysis.analysisType === "correlation" && result.matrix) {
        doc.fontSize(10).font("Helvetica").fillColor("#334155").text("Correlation matrix computed for numeric columns.");
        if (result.columns) {
          doc.text(`Columns: ${result.columns.join(", ")}`);
        }
      } else if (analysis.analysisType === "recommendations" && result.recommendations) {
        for (const rec of result.recommendations) {
          if (doc.y > 720) doc.addPage();
          doc.fontSize(9).font("Helvetica-Bold").fillColor("#1e40af").text(`[${rec.category}] `, { continued: true });
          doc.font("Helvetica").fillColor("#334155").text(rec.recommendation);
          doc.fontSize(8).fillColor("#64748b").text(`  Impact: ${rec.impact}`);
          doc.moveDown(0.2);
        }
      } else {
        doc.fontSize(9).font("Helvetica").fillColor("#475569").text(JSON.stringify(result, null, 2).substring(0, 500));
      }
      doc.moveDown(1);
    }

    // Footer
    doc.moveDown(2);
    doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor("#e2e8f0").stroke();
    doc.moveDown(0.5);
    doc.fontSize(8).font("Helvetica").fillColor("#94a3b8").text("Generated by Result Analysis Software", { align: "center" });

    doc.end();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/csv/:datasetId", auth, async (req, res) => {
  try {
    const dataset = await Dataset.findOne({ _id: req.params.datasetId, userId: req.userId });
    if (!dataset) return res.status(404).json({ error: "Dataset not found" });
    const header = dataset.columns.join(",");
    const rows = dataset.data.map((row) => dataset.columns.map((col) => {
      const val = row[col] != null ? String(row[col]) : "";
      return val.includes(",") ? `"${val}"` : val;
    }).join(","));
    const csv = [header, ...rows].join("\n");
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename="${dataset.originalName}_export.csv"`);
    res.send(csv);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
