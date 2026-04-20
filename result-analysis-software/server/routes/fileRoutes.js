import express from "express";
import multer from "multer";
import csvParser from "csv-parser";
import XLSX from "xlsx";
import fs from "fs";
import { Readable } from "stream";
import { auth } from "../middleware/auth.js";
import Dataset from "../models/Dataset.js";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024 } });

function parseCSV(buffer) {
  return new Promise((resolve, reject) => {
    const results = [];
    const stream = Readable.from(buffer.toString());
    stream.pipe(csvParser())
      .on("data", (row) => results.push(row))
      .on("end", () => resolve(results))
      .on("error", reject);
  });
}

function parseExcel(buffer) {
  const workbook = XLSX.read(buffer, { type: "buffer" });
  const sheetName = workbook.SheetNames[0];
  return XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
}

function parseJSON(buffer) {
  const parsed = JSON.parse(buffer.toString());
  return Array.isArray(parsed) ? parsed : [parsed];
}

function detectFileType(filename) {
  const ext = filename.split(".").pop().toLowerCase();
  if (["csv", "tsv"].includes(ext)) return "csv";
  if (["xlsx", "xls"].includes(ext)) return "excel";
  if (ext === "json") return "json";
  return "unknown";
}

function validateData(data) {
  const issues = [];
  if (!Array.isArray(data) || data.length === 0) {
    issues.push("File contains no data rows");
    return { valid: false, issues };
  }
  const columns = Object.keys(data[0]);
  if (columns.length === 0) issues.push("No columns detected");
  const emptyRows = data.filter((row) => Object.values(row).every((v) => v === "" || v === null || v === undefined)).length;
  if (emptyRows > 0) issues.push(`${emptyRows} empty row(s) detected`);
  return { valid: issues.length === 0, issues, columns, rowCount: data.length };
}

router.post("/upload", auth, upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });
    const fileType = detectFileType(req.file.originalname);
    if (fileType === "unknown") return res.status(400).json({ error: "Unsupported file format. Use CSV, Excel, or JSON." });

    let data;
    if (fileType === "csv") data = await parseCSV(req.file.buffer);
    else if (fileType === "excel") data = parseExcel(req.file.buffer);
    else data = parseJSON(req.file.buffer);

    // Convert numeric strings to numbers
    data = data.map((row) => {
      const newRow = {};
      for (const [key, value] of Object.entries(row)) {
        const num = Number(value);
        newRow[key] = value !== "" && !isNaN(num) ? num : value;
      }
      return newRow;
    });

    const validation = validateData(data);
    if (!validation.valid && validation.issues.includes("File contains no data rows")) {
      return res.status(400).json({ error: "File contains no data", issues: validation.issues });
    }

    const dataset = await Dataset.create({
      userId: req.userId,
      fileName: `${Date.now()}_${req.file.originalname}`,
      originalName: req.file.originalname,
      fileType,
      fileSize: req.file.size,
      rowCount: data.length,
      columnCount: Object.keys(data[0] || {}).length,
      columns: Object.keys(data[0] || {}),
      data,
    });

    res.json({
      success: true,
      dataset: {
        id: dataset._id,
        fileName: dataset.originalName,
        fileType: dataset.fileType,
        rowCount: dataset.rowCount,
        columnCount: dataset.columnCount,
        columns: dataset.columns,
        preview: data.slice(0, 10),
        validation,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/", auth, async (req, res) => {
  try {
    const datasets = await Dataset.find({ userId: req.userId })
      .select("-data")
      .sort({ createdAt: -1 });
    res.json({ datasets });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/:id", auth, async (req, res) => {
  try {
    const dataset = await Dataset.findOne({ _id: req.params.id, userId: req.userId });
    if (!dataset) return res.status(404).json({ error: "Dataset not found" });
    res.json({ dataset });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/:id", auth, async (req, res) => {
  try {
    await Dataset.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
