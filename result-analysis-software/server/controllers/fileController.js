import UploadedFile from '../models/UploadedFile.js';
import ProcessedData from '../models/ProcessedData.js';
import AnalysisResult from '../models/AnalysisResult.js';
import axios from 'axios';
import fs from 'fs';
import path from 'path';
import csvParser from 'csv-parser';
import XLSX from 'xlsx';

const parseCSV = (filePath) => new Promise((resolve, reject) => {
  const rows = [];
  fs.createReadStream(filePath).pipe(csvParser())
    .on('data', (row) => rows.push(row))
    .on('end', () => resolve(rows))
    .on('error', reject);
});

const parseExcel = (filePath) => {
  const wb = XLSX.readFile(filePath);
  return XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
};

const parseJSON = (filePath) => {
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  return Array.isArray(data) ? data : [data];
};

const detectDataType = (headers) => {
  const lower = headers.map(h => h.toLowerCase());
  const stu = ['student', 'roll', 'marks', 'grade', 'subject', 'exam', 'score', 'math', 'science'];
  const biz = ['revenue', 'sales', 'profit', 'expense', 'cost', 'income', 'budget', 'quarter'];
  if (stu.filter(k => lower.some(h => h.includes(k))).length >= 2) return 'student';
  if (biz.filter(k => lower.some(h => h.includes(k))).length >= 2) return 'business';
  return 'generic';
};

const validateFileData = (rows, headers) => {
  const errors = [];
  const suggestions = [];
  if (rows.length === 0) errors.push('File contains no data rows');
  if (headers.length === 0) errors.push('No column headers detected');

  let totalMissing = 0;
  headers.forEach(h => {
    const missing = rows.filter(r => r[h] === undefined || r[h] === null || r[h] === '').length;
    if (missing > 0) {
      totalMissing += missing;
      const pct = ((missing / rows.length) * 100).toFixed(1);
      suggestions.push({ type: 'missing_values', column: h, description: 'Column "' + h + '" has ' + missing + ' missing values (' + pct + '%)', severity: pct > 30 ? 'high' : pct > 10 ? 'medium' : 'low', affectedRows: missing });
    }
  });

  const seen = new Set();
  let dupes = 0;
  rows.forEach(r => { const k = JSON.stringify(r); if (seen.has(k)) dupes++; else seen.add(k); });
  if (dupes > 0) suggestions.push({ type: 'duplicates', column: 'all', description: dupes + ' duplicate rows detected', severity: dupes > rows.length * 0.1 ? 'high' : 'medium', affectedRows: dupes });

  return { errors, suggestions, missingValues: totalMissing, duplicateRows: dupes };
};

export const uploadFile = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    const file = await UploadedFile.create({
      userId: req.user._id, originalName: req.file.originalname, fileName: req.file.filename,
      fileType: path.extname(req.file.originalname).toLowerCase().replace('.', ''),
      fileSize: req.file.size, filePath: req.file.path, status: 'uploaded',
    });
    res.status(201).json(file);
  } catch (err) {
    res.status(500).json({ message: 'File upload failed: ' + err.message });
  }
};

export const getFilePreview = async (req, res) => {
  try {
    const file = await UploadedFile.findOne({ _id: req.params.id, userId: req.user._id });
    if (!file) return res.status(404).json({ message: 'File not found' });
    let rows = [];
    if (file.fileType === 'csv') rows = await parseCSV(file.filePath);
    else if (['xlsx', 'xls'].includes(file.fileType)) rows = parseExcel(file.filePath);
    else if (file.fileType === 'json') rows = parseJSON(file.filePath);
    else return res.status(400).json({ message: 'Preview not available for this file type' });
    const headers = rows.length > 0 ? Object.keys(rows[0]) : [];
    res.json({ headers, rows: rows.slice(0, 20), totalRows: rows.length });
  } catch (err) {
    res.status(500).json({ message: 'Preview failed: ' + err.message });
  }
};

export const processFile = async (req, res) => {
  try {
    const file = await UploadedFile.findOne({ _id: req.params.id, userId: req.user._id });
    if (!file) return res.status(404).json({ message: 'File not found' });
    file.status = 'validating';
    await file.save();

    let rows = [];
    if (file.fileType === 'csv') rows = await parseCSV(file.filePath);
    else if (['xlsx', 'xls'].includes(file.fileType)) rows = parseExcel(file.filePath);
    else if (file.fileType === 'json') rows = parseJSON(file.filePath);
    else return res.status(400).json({ message: 'Unsupported file type' });

    const headers = rows.length > 0 ? Object.keys(rows[0]) : [];
    const dataType = detectDataType(headers);
    const validation = validateFileData(rows, headers);

    if (validation.errors.length > 0) {
      file.status = 'error';
      file.validationErrors = validation.errors;
      await file.save();
      return res.status(400).json({ message: 'Validation failed', errors: validation.errors });
    }

    file.status = 'processing';
    file.metadata = { rowCount: rows.length, columnCount: headers.length, headers, missingValues: validation.missingValues, duplicateRows: validation.duplicateRows };
    await file.save();

    const processed = await ProcessedData.create({
      fileId: file._id, userId: req.user._id, headers, rows, dataType,
      rowCount: rows.length, columnCount: headers.length, cleaningSuggestions: validation.suggestions,
    });

    try {
      const mlUrl = process.env.ML_SERVICE_URL || 'http://localhost:5001';
      const { data: analysis } = await axios.post(mlUrl + '/analyze', { headers, rows, dataType }, { timeout: 60000 });
      await AnalysisResult.create({
        fileId: file._id, userId: req.user._id, dataType,
        summary: analysis.summary, charts: analysis.charts, explanations: analysis.explanations,
        predictions: analysis.predictions, statistics: analysis.statistics,
        outliers: analysis.outliers, correlations: analysis.correlations,
        recommendations: analysis.recommendations, cleaningSuggestions: validation.suggestions,
      });
      file.status = 'processed';
      await file.save();
      res.json({ message: 'File processed successfully', fileId: file._id });
    } catch (mlErr) {
      console.error('ML Service error:', mlErr.message);
      await AnalysisResult.create({
        fileId: file._id, userId: req.user._id, dataType,
        summary: { rows: rows.length, columns: headers.length, headers },
        charts: {}, explanations: ['ML service unavailable. Basic analysis provided.'],
        cleaningSuggestions: validation.suggestions,
      });
      file.status = 'processed';
      await file.save();
      res.json({ message: 'File processed (basic - ML service unavailable)', fileId: file._id });
    }
  } catch (err) {
    res.status(500).json({ message: 'Processing failed: ' + err.message });
  }
};

export const getFiles = async (req, res) => {
  try {
    const files = await UploadedFile.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(files);
  } catch (err) { res.status(500).json({ message: 'Failed to fetch files' }); }
};

export const getAnalysis = async (req, res) => {
  try {
    const result = await AnalysisResult.findOne({ fileId: req.params.fileId, userId: req.user._id });
    if (!result) return res.status(404).json({ message: 'Analysis not found' });
    res.json(result);
  } catch (err) { res.status(500).json({ message: 'Failed to fetch analysis' }); }
};

export const getProcessedData = async (req, res) => {
  try {
    const data = await ProcessedData.findOne({ fileId: req.params.fileId, userId: req.user._id });
    if (!data) return res.status(404).json({ message: 'Processed data not found' });
    res.json(data);
  } catch (err) { res.status(500).json({ message: 'Failed to fetch processed data' }); }
};

export const deleteFile = async (req, res) => {
  try {
    const file = await UploadedFile.findOne({ _id: req.params.id, userId: req.user._id });
    if (!file) return res.status(404).json({ message: 'File not found' });
    try { fs.unlinkSync(file.filePath); } catch (e) {}
    await AnalysisResult.deleteMany({ fileId: file._id });
    await ProcessedData.deleteMany({ fileId: file._id });
    await UploadedFile.deleteOne({ _id: file._id });
    res.json({ message: 'File and analysis deleted' });
  } catch (err) { res.status(500).json({ message: 'Delete failed' }); }
};
